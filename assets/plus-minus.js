"use strict";
/* Lektion Plus und Minus bis 100. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben: Blau = was schon da ist, Orange = was dazukommt oder weggeht, Lila = gesucht. Eine Stange sind immer 10 Punkte. */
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
const kleinst = (v, a, b) => Math.min(Math.max(v, a), b), D = 21;
const punkt = (add, x, y, f = BLAU, u = 1, r = 8.5) => add(el("circle", { cx: x, cy: y, r, fill: f, stroke: RAND, "stroke-width": 1.8, opacity: u }));
const loch = (add, x, y, u = 1) => add(el("circle", { cx: x, cy: y, r: 8.5, fill: "none", stroke: LILA, "stroke-width": 2.6, "stroke-dasharray": "4 4", opacity: u }));
/* Punkt i in einer Säule, von unten gezählt. x: Mitte, y0: Unterkante */
const Y = (y0, i) => y0 - (i + .5) * D;
const huelse = (add, x, y0, u = 1, f = LEISE) => add(kasten(x - 13, y0 - 10 * D - 3, 26, 10 * D + 6, { rx: 12, fill: "none", stroke: f, "stroke-width": 3, opacity: u, class: "stange" }));
function saeule(add, x, y0, n, f = BLAU, u = 1) { reihe(n).forEach(i => punkt(add, x, Y(y0, i), f, u)); }
function stangen(add, x, y0, n, f = BLAU, u = 1) { reihe(n).forEach(k => { saeule(add, x + k * 32, y0, 10, f, u); huelse(add, x + k * 32, y0, u); }); }
function zeilen(add, x, y, l, px = 36, ab = 56) { l.forEach(([t, kl = "", u = 1], i) => sicht(text(add, x, y + i * ab, t, px, kl), u)); }
const lesbar = l => l.filter(r => (r[2] ?? 1) > 0).map(r => r[0]).join("; ");

/* Zahlenstrich ohne Skala. marken: [Zahl, Text, Klasse, Deckkraft], boegen: [von, bis, Text, Klasse, wie weit gesprungen (0 bis 1)] */
const FARBE = { "t-klein": KL, "t-gross": GR, "t-z": ZZ, "": "var(--text)" };
function strahl(svg, a, b, marken, boegen, { h = 230, oben = [], dehn = null } = {}) { // dehn: Liste weiterer Orte. Dann bekommt jeder Sprung genug Platz, das Bild ist nur eine Skizze.
  let X = v => 46 + (v - a) / (b - a) * 628, krumm = false; const add = neuBild(svg, h + (dehn ? 40 : 0)), y = h - 62;
  if (dehn) { const P = [...new Set([...dehn, ...marken.map(k => k[0]), ...boegen.flatMap(k => [k[0], k[1]])])].sort((p, q) => p - q), g = P.slice(1).map((v, i) => v - P[i]), m = Math.min(90, 600 / g.length), fest = new Set(); let w = g;
    for (let k = 0; k <= g.length; k++) { const frei = 600 - fest.size * m, su = g.reduce((s, v, i) => s + (fest.has(i) ? 0 : v), 0); w = g.map((v, i) => fest.has(i) ? m : v / su * frei); const neu = w.findIndex((v, i) => !fest.has(i) && v < m - .01); if (neu < 0) break; fest.add(neu); krumm = true; }
    const O = w.reduce((l, v) => [...l, l[l.length - 1] + v], [60]); X = v => O[P.indexOf(v)]; let vor = -99; const letzte = Math.max(...marken.map(k => X(k[0]))); marken = [...marken].sort((p, q) => p[0] - q[0]).filter(k => { const x = X(k[0]), ja = x === letzte || x - vor > 56 && letzte - x > 56; if (ja) vor = x; return ja; });
    if (krumm) text(add, 360, h + 16, "Skizze: Abstände nicht genau", 30).style.fill = LEISE; }
   add(linie([14, y], [706, y], { stroke: "var(--text)", "stroke-width": 5 }));
  boegen.forEach(([von, bis, t, kl = "t-klein", u = 1, hf = 1], nr) => { if (u <= 0) return; const x0 = X(von), dx = X(bis) - x0, H = kleinst(Math.abs(dx) * .4, 26, h - 144 - oben.length * 46) * hf, n = Math.max(2, Math.round(24 * u)), p = reihe(n + 1).map(i => { const s = i / n * u; return [x0 + dx * s, y - 5 - 4 * H * s * (1 - s)]; }), f = FARBE[kl];
    add(el("polyline", { points: punkte(p), fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    const e = p[n], v = p[n - 2] || p[0], w = Math.atan2(e[1] - v[1], e[0] - v[0]), z = d => [e[0] - 15 * Math.cos(w + d), e[1] - 15 * Math.sin(w + d)]; add(el("polyline", { points: punkte([z(.5), e, z(-.5)]), fill: "none", stroke: f, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    const schmal = dehn && Math.abs(dx) < 82; if (t && Math.abs(dx) > 26 - (dehn ? 20 : 0) && (!schmal || nr === boegen.length - 1)) sicht(text(add, kleinst(x0 + dx / 2, 34, 686), y - 5 - H - (schmal ? 58 : 24), t, 34, kl), u < 1 ? kleinst(u * 2 - .6, 0, 1) : 1); });
  const m = [...marken].sort((p, q) => p[0] - q[0]).map(k => ({ k, x: X(k[0]), w: String(k[1]).length * 20 + 16 })); // Zahlen, die zu eng stehen, rücken auseinander
  for (let r = 0; r < 60; r++) m.forEach((p, i) => { const q = m[i + 1]; if (q) { const g = (p.w + q.w) / 2 - (q.x - p.x); if (g > 0) { p.x -= g / 2; q.x += g / 2; } } p.x = kleinst(p.x, 6 + p.w / 2, 714 - p.w / 2); });
  m.forEach(({ k: [v, t, kl = "", u = 1], x }) => { add(linie([X(v), y - 11], [X(v), y + 11], { stroke: FARBE[kl], "stroke-width": 5, opacity: u })); if (Math.abs(x - X(v)) > 12) add(linie([X(v), y + 13], [x, y + 22], { stroke: LEISE, "stroke-width": 2, opacity: u })); sicht(text(add, x, y + 40, t, 34, kl), u); });
  oben.forEach(([t, kl = "", u = 1], i) => sicht(text(add, 360, 28 + i * 46, t, 38, kl), u));
  name(svg, `Zahlenstrich mit den Zahlen ${marken.map(k => k[1]).join(", ")}. ${boegen.filter(k => k[2]).map(k => "Sprung " + k[2]).join(", ")} ${lesbar(oben)}`); return add;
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
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 && nummer ? `<span class="nr">Teil ${i + 1} von ${n}</span>` : "") + s.frage;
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
function mehrfach(ziel, { frage, klasse = "", dinge = ["Zahl", "Zahlen"], zahlen, ist, warum, fehlt, hilfen, ok, fertig, beiTipp = () => {} }) {
  const { box, aus, sag } = huelle(ziel, frage, `<div class="zahlen ${klasse}" role="group" aria-label="${dinge[1]} zum Antippen"></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), an = new Set(), h = box.querySelector(".hilfe"), stufe = hilfeKnopf(h, aus, hilfen);
  zahlen.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.setAttribute("aria-pressed", "false"); box.querySelector(".zahlen").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; an.has(n) ? an.delete(n) : an.add(n); b.classList.toggle("an", an.has(n)); b.setAttribute("aria-pressed", an.has(n)); if (an.has(n)) beiTipp(n); }; });
  box.querySelector(".haupt").onclick = () => { const falsch = zahlen.find(n => an.has(n) && !ist(n)), offen = zahlen.filter(n => ist(n) && !an.has(n));
    if (!an.size) return sag(false, `Tipp zuerst alle passenden ${dinge[1]} an. Dann auf „Prüfen“.`);
    if (falsch !== undefined) return sag(false, warum(falsch) + " Tipp sie noch einmal an, dann ist sie wieder weg.");
    if (offen.length) return sag(false, `Alles, was du angetippt hast, stimmt. ${offen.length === 1 ? `Eine ${dinge[0]} fehlt` : `${offen.length} ${dinge[1]} fehlen`} noch. ${fehlt ? fehlt(offen) : ""}`);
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
const HK = (t, haupt = true) => `<button type="button" class="${haupt ? "haupt" : ""}">${t}</button>`;
/* Zwei Zahlen antippen, die zusammen summe ergeben, bis keine Paare mehr da sind */
function paarSuche(ziel, s) {
  const { box, aus, sag } = huelle(ziel, s.frage, `<div class="zahlen${s.zahlen.length === 9 ? " drei" : ""}" role="group" aria-label="Zahlen zum Antippen"></div><div class="fuss-knoepfe">${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), da = []; let an = null;
  s.zahlen.forEach(v => { const b = document.createElement("button"); b.type = "button"; b.textContent = v; box.querySelector(".zahlen").append(b);
    b.onclick = () => { if (b.classList.contains("gut") || box.classList.contains("geloest")) return; if (!an) { an = { v, b }; b.classList.add("an"); return s.bild(da, v); } if (an.b === b) { b.classList.remove("an"); an = null; return s.bild(da); }
      const w = an.v; an.b.classList.remove("an"); if (v + w !== s.summe) { an = null; s.bild(da); return sag(false, s.warum(w, v)); }
      for (const e of [an.b, b]) e.classList.add("gut"); an = null; da.push([w, v]); s.bild(da); if (da.length < s.paare) { aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Passt.</strong> ${w} + ${v} = ${s.summe}. ${s.paare - da.length === 1 ? "Ein Paar fehlt" : `Noch ${s.paare - da.length} Paare fehlen`}.</p>`; return inSicht(aus); }
      box.classList.add("geloest"); box.querySelector(".fuss-knoepfe").hidden = true; sag(true, s.ok); s.fertig(aus, stufe()); }; });
}
const paarBild = (svg, summe) => (da, v) => { const add = neuBild(svg, 170); if (v) text(add, 360, 60, `${v} + ? = ${summe}`, 52, "t-z"); else if (!da.length) text(add, 360, 60, `zusammen ${summe}`, 52, "t-z"); da.forEach(([a, b], i) => text(add, da.length > 3 ? 100 + i * 173 : 130 + i * 230, v || !da.length ? 126 : 86, `${a} + ${b}`, 38, "t-gross")); name(svg, `Gesucht sind zwei Zahlen, die zusammen ${summe} ergeben. Gefunden: ${da.map(p => p.join(" + ")).join(", ") || "noch keine"}.`); };

/* ---------- 1 Der Teppich ---------- */
/* Ein Brett ist 6,4 breit. Der Flur geht von Brett 0 bis 100. Prof. Daumen misst dann etwa 20 Bretter, 2 m. */
const FL = 40, BR = 6.4, FO = 338, FU = 388, B = v => FL + v * BR;
/* Falte: Auf 9 Bretter Breite liegen 9 + e Bretter Teppich. Höhe so, dass die Bogenlänge genau stimmt. */
const FB = 9, faltenHoehe = (() => { const l = h => { let s = 0, v = 0; for (let i = 1; i <= 80; i++) { const y = h * Math.sin(Math.PI * i / 80) ** 2; s += Math.hypot(FB * BR / 80, y - v); v = y; } return s; }, tab = reihe(41).map(k => { const ziel = (FB + k / 4) * BR; let a = 0, b = 90; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; l(m) < ziel ? a = m : b = m; } return a; }); return e => tab[Math.round(kleinst(e, 0, 10) * 4)]; })();
/* falten: [[Mitte in Brettern, überschüssige Bretter]] */
function flur(svg, { neu = 0, falten = [], rolle = null, zettel = 0, blase = 0, prof = null, px = 52, py = 0, blick = 1, text47 = false, drei = false, notiz = "", haengt = 0, frage = false } = {}) {
  svg.setAttribute("viewBox", "0 0 720 446"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e), hub = v => falten.reduce((s, [m, e]) => s + (Math.abs(v - m) < FB / 2 ? faltenHoehe(e) * Math.cos(Math.PI * (v - m) / FB) ** 2 : 0), 0);
  add(kasten(0, 0, 720, 446, { fill: "#e9e3d3" })); add(kasten(0, FO - 14, 720, 14, { fill: "#fbf7ec", stroke: "#b5a98f", "stroke-width": 2 }));
  add(kasten(FL, FO, 100 * BR, FU - FO, { fill: "#d9b27c" })); reihe(101).forEach(i => add(linie([B(i), FO], [B(i), FU], { stroke: i % 10 ? "#a77f4a" : "#6d4a22", "stroke-width": i % 10 ? 1 : 2.6 })));
  for (const x of [0, B(100)]) add(kasten(x, 0, 40, FU, { fill: "#b9ab90", stroke: "#8b7d62", "stroke-width": 3 })); add(kasten(0, FU, 720, 60, { fill: "#fff" }));
  const bahn = (a, b, f) => { if (b <= a) return; const n = Math.max(2, Math.ceil((b - a) * 2)), v = reihe(n + 1).map(i => a + (b - a) * i / n); add(el("polygon", { points: punkte([...v.map(q => [B(q), FO + 5 - hub(q)]), ...v.reverse().map(q => [B(q), FU - 4 - hub(q)])]), fill: f, stroke: RAND, "stroke-width": 2.5, "stroke-linejoin": "round" })); };
  falten.forEach(([m, e]) => e > .5 && add(el("ellipse", { cx: B(m), cy: FU - 6, rx: FB * BR / 2, ry: 5, fill: "#4a3418" })));
  bahn(0, 63, BLAU); bahn(63, 63 + neu, ORANGE);
  const weiss = (x, y, t) => { const e = text(add, x, y, t, 34); e.style.fill = "#fff"; e.style.stroke = "#3b2c21"; }; weiss(B(24), (FO + FU) / 2, "63"); if (text47) weiss(B(falten.some(f => Math.abs(f[0] - 86) < 9) ? 72 : 86), (FO + FU) / 2, drei ? "37" : "47");
  if (rolle) { const [v, r] = rolle; add(el("ellipse", { cx: B(v), cy: FU - 6 - r, rx: r, ry: r, fill: ORANGE, stroke: RAND, "stroke-width": 3 })); reihe(3).forEach(i => add(el("circle", { cx: B(v), cy: FU - 6 - r, r: r * (.75 - i * .24), fill: "none", stroke: RAND, "stroke-width": 1.8 }))); }
  if (zettel > 0) { const g = add(el("g", { opacity: kleinst(zettel * 4, 0, 1) })), z = (y, t, ab, kl = "") => { const e = gr(schrift([176, y], t, kl), 34); if (zettel < ab) e.setAttribute("opacity", 0); g.append(e); }; g.append(kasten(56, 34, 240, 164, { rx: 6, fill: "#fff", stroke: "#8a6a3e", "stroke-width": 7 })); z(66, "60 + 40 = 100", .1); z(112, "3 + 7 = 10", .45); z(164, "40 + 7 = 47", .8, "t-klein"); }
  if (haengt > 0) { const g = add(el("g")); g.append(kasten(B(92) - 5 * BR + (1 - haengt) * 0, 60 + (1 - haengt) * 285, 10 * BR, 84, { fill: ORANGE, stroke: RAND, "stroke-width": 3 })); if (haengt === 1) g.append(linie([B(87) - 8, 60], [B(97) + 8, 60], { stroke: "#6d4a22", "stroke-width": 7 })); const e = gr(schrift([B(92), 102 + (1 - haengt) * 285], "10"), 34); e.style.fill = "#fff"; e.style.stroke = "#3b2c21"; g.append(e); }
  add(linie([B(0), 402], [B(0), 424], { stroke: "#24221f", "stroke-width": 3 })); add(linie([B(100), 402], [B(100), 424], { stroke: "#24221f", "stroke-width": 3 })); add(linie([B(0), 413], [B(100), 413], { stroke: "#24221f", "stroke-width": 3 })); add(kasten(262, 394, 196, 40, { fill: "#fff" })); text(add, 360, 416, "100 Bretter", 34);
  if (notiz) text(add, 360, 180, notiz, 38, "t-klein");
  if (frage) { const g = { stroke: "#8a1660", "stroke-width": 5 }; add(linie([B(63) + 3, FO - 34], [B(100) - 3, FO - 34], g)); for (const v of [B(63) + 3, B(100) - 3]) add(linie([v, FO - 46], [v, FO - 22], g)); text(add, B(81.5), FO - 66, frage, 44, "t-z"); }
  if (prof) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${B(px)} ${FU - 14 - py}) scale(${-.8 * blick} .8)` })); g.innerHTML = profBild(prof); }
  if (blase > 0) denkblase(add, blase, B(px), FU - 14 - py - 136, px);
  name(svg, `Ein Flur aus 100 Brettern. Auf 63 liegt blauer Teppich.${neu ? ` Auf ${neu} liegt oranger Teppich.` : " Der Rest ist frei."}${falten.some(f => f[1] > 1) ? " Der Teppich wirft eine große Falte." : ""}`);
}
function denkblase(add, u, kx, ky) { // Der Flur im Kleinen: Teppich bis 63, danach ein Pfeil mit Fragezeichen
  const g = add(el("g", { opacity: u })), K = [[372, 62, 38], [430, 46, 38], [500, 42, 38], [570, 44, 38], [630, 60, 38], [640, 104, 34], [580, 122, 36], [510, 126, 36], [440, 124, 36], [376, 106, 36]];
  for (const [f, w] of [[RAND, 4], ["#fff", 0]]) { K.forEach(([x, y, r]) => g.append(el("circle", { cx: x, cy: y, r: r + w, fill: f }))); g.append(kasten(372, 40, 262, 88, { fill: f })); }
  const zx = kleinst(kx, 380, 620); [[zx + (kx - zx) * .4, 168, 8], [zx + (kx - zx) * .8, Math.min(186, ky + 14), 5.5]].forEach(([x, y, r]) => g.append(el("circle", { cx: x, cy: y, r, fill: "#fff", stroke: RAND, "stroke-width": 3.5 })));
  const x0 = 362, b = 2.8, y = 104, l = v => x0 + v * b; g.append(kasten(x0, y, 100 * b, 24, { fill: "#d9b27c", stroke: RAND, "stroke-width": 2.5 })); reihe(9).forEach(i => g.append(linie([l(10 + i * 10), y], [l(10 + i * 10), y + 24], { stroke: "#6d4a22", "stroke-width": 1.6 }))); g.append(kasten(x0, y, 63 * b, 24, { fill: BLAU, stroke: RAND, "stroke-width": 2.5 }));
  const s = { stroke: "#8a1660", "stroke-width": 4.5 }, p = y - 14; g.append(linie([l(64), p], [l(99), p], s), linie([l(64), p - 9], [l(64), p + 9], s), linie([l(99), p - 9], [l(99), p + 9], s)); g.append(gr(schrift([l(81.5), 54], "?", "t-z"), 56));
}
const zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = kleinst((t - t0) / ms, 0, 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const OFFEN = { rolle: [57, 24], px: 46, prof: "verlegen" }, VOLL = { neu: 37, zettel: 1, text47: true }, ROLL = 24;
async function szeneTeppich(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; }, zeit = zeitlauf(alt);
  blase.hidden = true; ziel.innerHTML = "<svg role=\"img\"></svg>"; const svg = ziel.firstChild, SPRUCH = "„Der Teppich stimmt. Der Flur ist zu kurz.“";
  const ganz = () => { name(svg, "Ein Flur aus 100 Brettern. Auf 63 liegt blauer Teppich. Professor Daumen überlegt, wie viele Bretter noch frei sind. Er rechnet 60 + 40 = 100 und 3 + 7 = 10 und nimmt ein Stück für 47 Bretter. Es ist zu lang und wirft eine Falte. Er springt darauf, die Falte kommt woanders hoch. Die Falte hebt ihn hoch. Dann rollt sich das Stück wieder auf und schiebt ihn zurück. Er sieht still auf die Lücke. Dort steht ein Fragezeichen: Wie viele Bretter fehlen von 63 bis 100?"); };
  const schluss = () => { flur(svg, { ...OFFEN, frage: "? Bretter" }); ganz(); };
  if (ruhig) { sag(SPRUCH); schluss(); return fertig(); }
  const start = { rolle: [40, ROLL], px: 52, prof: "steht" };
  flur(svg, start); await warte(1000); if (alt()) return;
  await zeit(300, u => flur(svg, { ...start, blase: u })); if (alt()) return; await warte(2500); if (alt()) return;
  sag("„60 und 40. 3 und 7. Also 47.“"); await zeit(2300, u => flur(svg, { ...start, zettel: u, prof: ["steht", { arm: [120, 150, 1.1], gesicht: "peilt" }], blick: -1 })); if (alt()) return;
  // Er rollt aus. Ab der Wand ist der Boden voll, der Rest vom Stück wird zur Falte.
  await zeit(1900, u => { const v = u * 47, l = Math.min(v, 37); flur(svg, { zettel: 1, neu: l, rolle: v < 37 ? [63 + l, ROLL * (1 - v / 47) + 5] : null, falten: v > 37 ? [[93, v - 37]] : [], text47: v > 37, px: 53 + l * .72, prof: ["geht", { schritt: u * 18, arm: [70, 60], arm2: [60, 50] }] }); }); if (alt()) return;
  blase.hidden = true;
  const sprung = async (von, nach, falte, dann, blick) => { // springt auf die Falte: Sie verschwindet dort und kommt bei dann wieder hoch
    await zeit(480, u => { const w = weich(u, 0, 1); flur(svg, { ...VOLL, falten: [[falte, 10]], px: von + (nach - von) * w, py: 78 * Math.sin(Math.PI * u) + (faltenHoehe(10) - 4) * u, blick, prof: "erschrickt" }); }); if (alt()) return;
    await zeit(260, u => flur(svg, { ...VOLL, falten: [[falte, 10 * (1 - u)], [dann, 10 * u]], px: nach, py: (faltenHoehe(10 * (1 - u))), blick, prof: "steht" })); if (alt()) return;
    flur(svg, { ...VOLL, falten: [[dann, 10]], px: nach, blick, prof: "stolz" }); await warte(350); };
  await sprung(79.6, 93, 93, 72, 1); if (alt()) return; flur(svg, { ...VOLL, falten: [[72, 10]], px: 93, blick: -1, prof: "erschrickt" }); await warte(300); if (alt()) return;
  await sprung(93, 72, 72, 36, -1); if (alt()) return;
  await zeit(900, u => { const m = 36 + 34 * u * u, d = Math.abs(70 - m), h = d < FB / 2 ? faltenHoehe(10) * Math.cos(Math.PI * d / FB) ** 2 : 0; flur(svg, { ...VOLL, falten: [[m, 10]], px: 72 - 2 * u, py: Math.max(h - 4, 0), blick: 1, prof: h > 6 ? "erschrickt" : "stolz" }); }); if (alt()) return;
  sag(SPRUCH); flur(svg, { ...VOLL, falten: [[70, 10]], px: 70, py: faltenHoehe(10) - 4, prof: "verlegen" }); await warte(400); if (alt()) return;
  // Das Stück rollt sich wieder auf und schiebt ihn zurück. Die Lücke ist frei.
  await zeit(1000, u => { const w = u * u * (3 - 2 * u), v = 100 - 43 * w, f = 10 * kleinst(1 - u * 4, 0, 1); flur(svg, { zettel: 1 - w, neu: kleinst(v - 63, 0, 37), falten: f > .3 ? [[70, f]] : [], rolle: [v, 5 + 19 * w], px: Math.min(70, v - 11), py: Math.max(faltenHoehe(f) - 4, 0), prof: "erschrickt" }); }); if (alt()) return;
  // Stiller Blick auf die Lücke, dann steht dort die Frage
  blase.hidden = true; flur(svg, OFFEN); await warte(1100); if (alt()) return;
  schluss(); await warte(1200); if (!alt()) fertig();
}
beimZeigen["teppich-1"] = einmal(filmBuehne($("teppich-1"), szeneTeppich));
folge($("a-teppich-1"), [{ frage: "Warum geht die Falte nicht weg?", antworten: [["Das orange Stück ist zu kurz.", false, "Dann wären am Ende noch Bretter frei. Schau in den Flur: Er ist ganz bedeckt."], ["Das orange Stück passt genau.", false, "Dann läge es flach. Woher käme dann die Falte?"], ["Das orange Stück ist zu lang.", true, "Was nicht auf den Boden passt, steht als Falte hoch. Es fehlen also weniger als 47 Bretter. Wie viele genau, findest du mit den nächsten Seiten heraus."]] }], { zeig: () => flur($("b-teppich-1"), { neu: 37, falten: [[90, 10]], text47: true }) });

/* ---------- 2 Zehner und Einer ---------- */
const STREU = reihe(34).map(i => [34 + (i % 9) * 40 + (i * 7 % 13) - 6 + (Math.floor(i / 9) % 2) * 14, 48 + Math.floor(i / 9) * 56 + (i * 5 % 17) - 8]), ZX = k => 470 + k * 38;
function buendel(k, u = 1) { // k Stangen sind fertig, die letzte ist zu u fertig
  const svg = $("b-zehner-1"), add = neuBild(svg, 270); STREU.forEach(([x, y], i) => { const da = i >= 34 - k * 10, nr = Math.floor((33 - i) / 10), j = (33 - i) % 10, w = !da ? 0 : nr === k - 1 ? weich(u, j * .04, .6) : 1; punkt(add, x + (ZX(nr) - x) * w, y + (Y(246, j) - y) * w, BLAU, 1, 11 - 2.5 * w); });
  reihe(k).forEach(n => huelse(add, ZX(n), 246, n === k - 1 ? weich(u, .85, .15) : 1)); name(svg, `${k} Stangen mit je 10 Punkten und ${34 - k * 10} einzelne Punkte.`);
}
function zahlBild(z, e, unter = true) { const svg = $("b-zehner-1"), add = neuBild(svg, 290); stangen(add, 90, 240, z); saeule(add, 90 + z * 32 + 26, 240, e); text(add, 590, 90, unter ? (z === 1 ? "1 Stange" : `${z} Stangen`) : `${z} Zehner`, 36, "t-gross"); text(add, 590, 146, unter ? (e === 1 ? "1 Punkt" : `${e} Punkte`) : `${e} Einer`, 36, "t-klein"); if (!unter) text(add, 590, 214, `= ${z * 10 + e}`, 46, "t-z"); name(svg, `${z} Stangen und ${e} einzelne Punkte.`); }
function buendelBau(ziel, s) {
  let k = 0, zu = false; const { box, aus } = huelle(ziel, s.frage, `<div class="fuss-knoepfe">${HK("10 Punkte zusammenpacken")}</div>`), b = box.querySelector("button");
  b.onclick = async () => { if (zu) return; zu = true; k++; if (!ruhig) await zeitlauf(() => !b.isConnected)(800, u => buendel(k, u)); buendel(k); zu = false; aus.className = "antwort ok"; aus.innerHTML = `<p>${k === 1 ? "1 Stange" : k + " Stangen"}, also ${k * 10} Punkte.</p>`; if (k === 3) { b.disabled = true; setTimeout(() => s.fertig(aus), ruhig ? 0 : 700); } };
}
function zahlBau(ziel, s) {
  let z = 1, e = 1; const st = (w, a) => `<div class="stufen"><span class="was">${a}</span><button type="button" class="zahl" data-w="${w}" data-d="-1" aria-label="${a}: eins weniger">−</button><output data-o="${w}"></output><button type="button" class="zahl" data-w="${w}" data-d="1" aria-label="${a}: eins mehr">+</button></div>`;
  const { box, aus, sag } = huelle(ziel, s.frage, st("z", "Stangen") + st("e", "einzelne Punkte") + `<div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), stell = () => { zahlBild(z, e); box.querySelector("[data-o=z]").textContent = z; box.querySelector("[data-o=e]").textContent = e; };
  box.querySelectorAll(".zahl").forEach(b => { b.onclick = () => { if (box.classList.contains("geloest")) return; const d = +b.dataset.d; if (b.dataset.w === "z") z = kleinst(z + d, 0, 9); else e = kleinst(e + d, 0, 9); stell(); }; });
  box.querySelector(".haupt").onclick = () => { if (box.classList.contains("geloest")) return; const v = z * 10 + e; if (v === 52) { box.classList.add("geloest"); box.querySelector(".fuss-knoepfe").hidden = true; sag(true, s.ok); return s.fertig(aus, stufe()); } sag(false, v === 25 ? "Das ist 25. Bei 52 steht die 5 vorn. Vorn stehen die Stangen." : z !== 5 ? `Du hast ${z === 1 ? "1 Stange" : z + " Stangen"}, also ${z * 10}. Wie viele Zehner stecken in 52?` : `5 Stangen stimmen, das sind 50. Bis 52 brauchst du noch einzelne Punkte. Du hast ${e}.`); };
  stell();
}
folge($("a-zehner-1"), [
  { frage: "Pack so lange 10 Punkte zusammen, bis es nicht mehr geht.", bau: buendelBau, ok: "3 Stangen mit je 10. Für noch eine reichen die Punkte nicht." },
  { frage: "Wie viele Punkte sind es zusammen?", einheit: "Punkte", wert: 34, ok: "3 Stangen sind 30, und 4 einzelne dazu: 34. Die 3 sind die <strong>Zehner</strong>, die 4 sind die <strong>Einer</strong>.", fehler: [[43, "Du hast die Ziffern vertauscht. 3 Stangen sind 30, dazu 4."], [7, "Du hast 3 + 4 gerechnet. In jeder Stange sind aber 10 Punkte."], [30, "Das sind nur die Stangen. Die einzelnen Punkte kommen noch dazu."]], sonst: "In jeder Stange sind 10 Punkte. Zähl: 10, 20, 30. Dann die einzelnen.", hilfen: ["10, 20, 30: Das sind die 3 Stangen.", "Noch 4 einzelne: 31, 32, 33, 34."] },
  { frage: "Bau jetzt die Zahl 52.", bau: zahlBau, ok: "5 Zehner und 2 Einer: 50 + 2 = 52. Vorn stehen die Zehner, hinten die Einer.", hilfen: ["Bei 52 steht vorn die 5. Das sind 5 Stangen.", "Hinten steht die 2. Das sind 2 einzelne Punkte."] }],
  { zeig: i => { $("text-zehner").hidden = i > 1; $("titel-zehner").textContent = i < 2 ? "Wie zählst du viele Punkte schnell?" : "Wie sieht 52 aus?"; if (i === 0) buendel(0); if (i === 1) buendel(3); if (i === 3) zahlBild(5, 2, false); } });

function schachtel(n, u = 1) { const svg = $("b-partner-1"), add = neuBild(svg, 210), c = 78; reihe(10).forEach(i => { const x = 60 + (i % 5) * c, y = 24 + Math.floor(i / 5) * c; add(kasten(x, y, c, c, { fill: "none", stroke: RAND, "stroke-width": 3, style: "stroke:var(--leise)" })); if (i < 7) punkt(add, x + c / 2, y + c / 2, BLAU, 1, 26); else if (n > 7) punkt(add, x + c / 2, y + c / 2 - 60 * (1 - weich(u, (i - 7) * .25, .4)), ORANGE, weich(u, (i - 7) * .25, .3), 26); }); text(add, 590, 70, "7 sind da", 36, "t-gross"); text(add, 590, 136, n > 7 ? "3 fehlen" : "? fehlen", 36, n > 7 ? "t-klein" : "t-z"); name(svg, `Eine Schachtel mit 10 Plätzen. 7 sind belegt. ${n > 7 ? "3 kommen dazu." : "Wie viele fehlen?"}`); }
folge($("a-partner-1"), [
  { frage: "Wie viele Punkte fehlen, bis die Schachtel voll ist?", einheit: "Punkte", wert: 3, ok: "7 + 3 = 10.", fehler: [[7, "7 sind schon da. Gefragt sind die freien Plätze."], [4, "Zähl nur die freien Plätze, nicht den siebten Punkt."], [10, "10 passen insgesamt hinein. 7 davon sind schon belegt."]], sonst: "Zähl die leeren Plätze in der unteren Reihe.", hilfen: ["In der unteren Reihe sind 5 Plätze. 2 davon sind belegt.", "Es bleiben 3 leere Plätze."] },
  { frage: "Tipp zwei Zahlen an, die zusammen 10 ergeben. Es gibt vier Paare. Eine Zahl bleibt übrig.", bau: paarSuche, summe: 10, paare: 4, zahlen: [6, 9, 2, 5, 3, 4, 1, 8, 5], bild: paarBild($("b-partner-1"), 10), warum: (a, b) => `${a} + ${b} = ${a + b}. ${a + b > 10 ? "Das ist mehr als 10." : "Das ist weniger als 10."} Such zu ${a} eine ${a + b > 10 ? "kleinere" : "größere"} Zahl.`, hilfen: ["Fang bei 9 an: Da fehlt nur 1. Bei 8 fehlen 2.", "Die Paare sind 9 + 1, 8 + 2, 6 + 4 und 5 + 5."], ok: "Übrig bleibt die 3. Ihr Partner wäre die 7. Diese Paare brauchst du gleich ständig." }],
  { zeig: i => { $("text-partner").hidden = i > 0; $("titel-partner").textContent = i ? "Welche zwei Zahlen sind zusammen 10?" : "Wie viel fehlt bis 10?"; $("regel-partner").hidden = i < 2; if (i === 0) schachtel(7); if (i === 1) paarBild($("b-partner-1"), 10)([]); } });

/* ---------- 3 Plus ---------- */
function ueberBild(i, t = 9e3) { // 47 + 8: Drei orange Punkte füllen die Säule, fünf bleiben
  const svg = $("b-ueber-1"), y0 = 250, u = i > 0 ? weich(t, 200, 800) : 0, x = 212, o = i > 0 ? 270 : 320, add = neuBild(svg, 280); stangen(add, 50, y0, 4); saeule(add, x, y0, 7); if (i === 0) reihe(3).forEach(k => loch(add, x, Y(y0, 7 + k)));
  reihe(8).forEach(k => { const f = k >= 5, xa = 320 + (o - 320) * u; punkt(add, f ? 320 + (x - 320) * u : xa, f ? Y(y0, k) + (Y(y0, k + 2) - Y(y0, k)) * u : Y(y0, k), ORANGE); }); if (i > 0) huelse(add, x, y0, weich(t, 900, 300));
  zeilen(add, 545, 74, i === 0 ? [["47 + ? = 50", "t-z"]] : i === 1 ? [["47 + 3 = 50", ""], ["dazu noch: ?", "t-z"]] : i === 2 ? [["47 + 3 = 50", ""], ["50 + 5 = ?", "t-z"]] : [["47 + 3 = 50", ""], ["50 + 5 = 55", "t-z", weich(t, 1200, 400)]]); name(svg, i === 0 ? "4 Stangen, 7 blaue Punkte mit 3 freien Plätzen und 8 orange Punkte." : "3 orange Punkte haben die Säule gefüllt. 5 Stangen und 5 orange Punkte.");
}
folge($("a-ueber-1"), [
  { frage: "Füll zuerst den Zehner auf. Wie viele Punkte fehlen von 47 bis 50?", einheit: "Punkte", wert: 3, ok: "47 + 3 = 50.", fehler: [[8, "8 Punkte kommen insgesamt dazu. Wie viele davon brauchst du bis 50?"], [4, "Zähl die leeren Plätze: 48, 49, 50."], [5, "5 bleiben danach übrig. Gefragt ist, was bis 50 fehlt."]], sonst: "Zähl die leeren Plätze über den 7 blauen Punkten.", hilfen: ["7 und wie viel sind 10?", "7 + 3 = 10. Es fehlen 3."] },
  { frage: "3 von den 8 Punkten sind untergebracht. Wie viele sind noch übrig?", einheit: "Punkte", wert: 5, ok: "8 sind 3 und 5.", fehler: [[8, "Es waren 8. Davon sind schon 3 weg."], [11, "Du hast dazugezählt. Von den 8 sind 3 schon untergebracht."], [3, "3 sind untergebracht. Gefragt ist der Rest."]], sonst: "Von 8 Punkten sind 3 weg.", hilfen: ["Zähl die orangen Punkte, die noch einzeln stehen.", "8 − 3 = 5."] },
  { frage: "Jetzt sind es 50 und noch 5. Wie viel ist also 47 + 8?", wert: 55, ok: "47 + 3 = 50, dann 50 + 5 = 55. Du machst bei 50 eine kurze Pause.", fehler: [[45, "Es ist ein Zehner mehr geworden: Aus 4 Stangen wurden 5."], [58, "Von den 8 sind 3 schon in den 50 drin. Es kommen nur noch 5 dazu."], [54, "Das ist eins zu wenig. Zähl Sprünge: Von 47 springst du 8-mal weiter."]], sonst: "Rechne 50 + 5.", hilfen: ["5 Stangen sind 50.", "50 + 5 = 55."] }],
  { ende: 55, zeig: i => { if (i === 1 || i === 3) spiel($("b-ueber-1"), 1800, t => ueberBild(i, t)); else ueberBild(i); } });

function getrenntBild(i, t = 9e3) {
  const svg = $("b-getrennt-1"), y0 = 250, add = neuBild(svg, 280), zu = i >= 1 ? (i === 1 ? weich(t, 200, 800) : 1) : 0, e = i >= 2 ? (i === 2 ? weich(t, 200, 800) : 1) : 0, L = (a, b, u) => a + (b - a) * u, ex = 236;
  stangen(add, 40, y0, 3); stangen(add, L(236, 136, zu), y0, 2, ORANGE); const bx = L(144, ex, zu), ox = L(312, 290, zu); saeule(add, bx, y0, 6); reihe(7).forEach(k => { const f = k >= 3; punkt(add, f ? L(ox, bx, e) : ox, f ? L(Y(y0, k), Y(y0, k + 3), e) : Y(y0, k), ORANGE); }); if (i >= 2) huelse(add, ex, y0, i === 2 ? weich(t, 1000, 300) : 1);
  zeilen(add, 545, 60, [["30 + 20 = " + (i > 0 ? 50 : "?"), i ? "" : "t-z"], ["6 + 7 = " + (i > 1 ? 13 : "?"), i === 1 ? "t-z" : "", i > 0 ? 1 : 0], ["50 + 13 = " + (i > 2 ? 63 : "?"), "t-z", i > 1 ? 1 : 0]]); name(svg, `Blau 3 Stangen und 6 Punkte, orange 2 Stangen und 7 Punkte. ${i > 1 ? "10 einzelne Punkte sind zu einer Stange geworden, 3 bleiben." : ""}`);
}
folge($("a-getrennt-1"), [
  { frage: "Zuerst nur die Stangen: 30 + 20. Wie viele Punkte sind das?", einheit: "Punkte", wert: 50, ok: "3 Stangen und 2 Stangen sind 5 Stangen, also 50.", fehler: [[5, "5 Stangen, ja. Jede hat aber 10 Punkte."]], sonst: "Zähl die Stangen. Jede hat 10 Punkte.", hilfen: ["Es sind 3 Stangen und 2 Stangen, zusammen 5 Stangen.", "In jeder Stange sind 10 Punkte: 10, 20, 30, 40, 50."] },
  { frage: "Jetzt die einzelnen Punkte: Wie viel ist 6 + 7?", einheit: "Punkte", wert: 13, ok: "6 + 7 = 13. Zehn davon ergeben eine neue Stange, 3 bleiben einzeln.", fehler: [[3, "3 bleiben einzeln. Dazu kommt aber eine neue Stange, also 10 Punkte."], [12, "Eins zu wenig. 6 + 6 sind 12, und 7 ist eins mehr."], [14, "Eins zu viel. 7 + 7 sind 14, und 6 ist eins weniger."]], sonst: "Von 6 bis 10 fehlen 4. Nimm sie von der 7.", hilfen: ["6 + 4 = 10. Von der 7 bleiben noch 3.", "10 + 3 = 13."] },
  { frage: "Setz beides zusammen: 50 und 13. Wie viel ist 36 + 27?", wert: 63, ok: "50 + 13 = 63. Aus 10 einzelnen Punkten ist eine neue Stange geworden: 6 Stangen und 3 Punkte.", fehler: [[53, "Hier fehlt ein Zehner. In der 13 steckt noch eine ganze Stange."], [513, "Die 13 wird nicht angehängt. Rechne 50 plus 10, dann plus 3."], [73, "Das ist ein Zehner zu viel. 50 + 13 sind 5 Stangen und noch 1."]], sonst: "Rechne 50 + 10, dann + 3.", hilfen: ["50 + 10 = 60.", "60 + 3 = 63."] }],
  { ende: 63, zeig: i => { if (i === 1 || i === 2) spiel($("b-getrennt-1"), 1500, t => getrenntBild(i, t)); else getrenntBild(i); } });

strahl($("b-heft-1"), 0, 0, [28, 68, 70, 73].map(v => [v, v]), [[28, 68, "+ 40"], [68, 70, "+ 2"], [70, 73, "+ 3"]], { dehn: [] });
$("heft").innerHTML = heftSchritte([["Zeichne einen Strich. Schreib links die Zahl hin, bei der du startest: 28.", "28"], ["45 sind 40 und 5. Spring zuerst 40 weiter. Schreib hin, wo du landest.", "28 + 40 = 68"], ["Jetzt fehlen noch 5. Bis 70 sind es 2.", "68 + 2 = 70"], ["Von den 5 bleiben noch 3.", "70 + 3 = 73"], ["Dort, wo du ankommst, steht das Ergebnis.", "28 + 45 = 73"]]);

function strichStell(spr, i = 0) { // Das Fragezeichen kommt erst, wenn nach der Landestelle gefragt ist
  let v = 45; const m = [[45, "45"]], b = []; spr.forEach((s, k) => { const l = k === spr.length - 1; b.push([v, v + s, "+ " + s]); v += s; m.push([v, !l || i > 1 ? v : i ? "?" : "", l ? "t-z" : ""]); });
  strahl($("b-strich-1"), 0, 0, m, b, { dehn: [45, 83] });
}
let SPR = [];
function strichBau(ziel, s) {
  const spr = SPR = [], svg = $("b-strich-1"), { box, aus, sag } = huelle(ziel, s.frage, `<div class="zahlen drei" role="group" aria-label="Sprünge"></div><p class="meldung"></p><div class="fuss-knoepfe"><button type="button" class="zurueckspringen">Letzten Sprung löschen</button>${HILFE}</div>`), st = box.querySelector(".meldung"), summe = () => spr.reduce((a, b) => a + b, 0), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen);
  const stell = () => { strichStell(spr); st.innerHTML = spr.length ? `Deine Sprünge: ${spr.map(v => "+ " + v).join(", ")}. Das sind zusammen <strong>${summe()}</strong> von 38.` : "Noch kein Sprung."; };
  [1, 2, 5, 10, 20, 30].forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = "+ " + n; box.querySelector(".zahlen").append(b); b.onclick = () => { if (box.classList.contains("geloest")) return; if (summe() + n > 38) return sag(false, `Damit wärst du ${summe() + n} weit gesprungen. Es sollen genau 38 sein. Nimm einen kleineren Sprung.`); spr.push(n); aus.className = "antwort"; aus.innerHTML = ""; stell(); if (summe() === 38) { box.classList.add("geloest"); s.fertig(aus, stufe()); } }; });
  box.querySelector(".zurueckspringen").onclick = () => { if (box.classList.contains("geloest")) return; spr.pop(); aus.className = "antwort"; aus.innerHTML = ""; stell(); }; stell();
}
folge($("a-strich-1"), [
  { frage: "Tipp Sprünge an, bis du zusammen genau 38 weit gesprungen bist. Dann geht es von selbst weiter.", bau: strichBau, ok: "Deine Sprünge sind zusammen 38. Andere Sprünge gehen auch, du landest immer an derselben Stelle.", hilfen: ["38 sind 3 Zehner und 8 Einer. Spring zuerst + 30.", "Dann fehlen noch 8. Die kannst du aus 5, 2 und 1 legen."] },
  { frage: "Bei welcher Zahl bist du gelandet?", wert: 83, ok: "45 + 38 = 83. Zum Beispiel so: 45 + 30 = 75, dann bis 80 noch 5, dann noch 3.", fehler: [[73, "Hier fehlt ein Zehner. 45 + 30 ist schon 75, und dann kommen noch 8."], [82, "Eins zu wenig. Zähl die Sprünge, nicht die Zahl, bei der du startest."], [84, "Eins zu viel. Rechne 75 + 8 noch einmal: bis 80 sind es 5, dann noch 3."], [38, "38 ist die Weite aller Sprünge zusammen. Gestartet bist du bei 45."]], sonst: "Geh Sprung für Sprung vor. Fang bei 45 an.", hilfen: ["45 + 30 = 75.", "75 + 5 = 80, und noch 3 dazu.", "80 + 3 = 83."] }],
  { zeig: i => { if (i) strichStell(SPR, i); } });

/* ---------- 4 Minus ---------- */
function minusBild(i, t = 9e3) { const u = weich(t, 200, 800); strahl($("b-minus-1"), 42.5, 53.5, [[52, "52"], [50, "50"], ...(i > 1 ? [[45, i > 2 ? "45" : "?", "t-z", i > 2 ? weich(t, 900, 300) : 1]] : [])], [[52, 50, i > 0 ? "− 2" : "?", i > 0 ? "t-klein" : "t-z"], ...(i > 1 ? [[50, 45, "− 5", "t-klein", i > 2 ? u : 1]] : [])]); }
folge($("a-minus-1"), [
  { frage: "Spring zuerst zurück bis 50. Wie viel nimmst du dabei weg?", wert: 2, ok: "52 − 2 = 50.", fehler: [[7, "7 nimmst du insgesamt weg. Wie viel davon brauchst du bis 50?"], [3, "Zähl die Sprünge: von 52 zu 51, von 51 zu 50."], [8, "8 fehlen von 52 bis 60. Du springst aber zurück."]], sonst: "Wie weit ist es von 52 zurück bis 50?", hilfen: ["52, 51, 50.", "Das sind 2 Sprünge."] },
  { frage: "7 sollen weg, 2 sind schon weg. Wie viel musst du noch wegnehmen?", wert: 5, ok: "7 sind 2 und 5.", fehler: [[7, "2 von den 7 sind schon weg."], [9, "Du hast dazugezählt. 2 von den 7 sind schon weg."]], sonst: "Von den 7 sind 2 schon weg.", hilfen: ["2 und wie viel sind 7?", "2 + 5 = 7. Also noch 5."] },
  { frage: "Du bist bei 50 und nimmst noch 5 weg. Wie viel ist 52 − 7?", wert: 45, ok: "52 − 2 = 50, dann 50 − 5 = 45.", fehler: [[55, "55 ist mehr als 52. Du nimmst aber etwas weg, also muss es weniger werden. Von der 50 geht es weiter nach links."], [43, "Von den 7 sind 2 schon weg. Ab 50 nimmst du nur noch 5 weg."], [46, "Eins zu viel. Von 50 springst du 5-mal zurück: 49, 48, 47, 46, 45."], [35, "Das ist ein Zehner zu wenig. 50 − 5 liegt zwischen 40 und 50."]], sonst: "Rechne 50 − 5.", hilfen: ["50 − 5: Du landest zwischen 40 und 50.", "50 − 5 = 45."] }],
  { ende: 45, zeig: i => i === 3 ? spiel($("b-minus-1"), 1400, t => minusBild(3, t)) : minusBild(i) });

function nehmBild(i, t = 9e3) { // 64 − 28
  const svg = $("b-minus-2"), y0 = 250, add = neuBild(svg, 280), auf = i > 0, u = i === 2 ? weich(t, 0, 800) : i > 2 ? 1 : 0, e = i > 2 ? 1 - weich(t, 200, 800) : 0, z = i > 3 ? 1 - weich(t, 200, 700) : 1, n = 6;
  svg.classList.toggle("offen", i === 1); reihe(n).forEach(k => { const letzt = k === 5; if (letzt && u > 0) { reihe(10).forEach(j => { const w = j >= 2; punkt(add, 60 + 5 * 32 + 14 * u, Y(y0, j), BLAU, i > 2 && w ? e : 1); }); huelse(add, 60 + 5 * 32 + 14 * u, y0, 1 - u); return; } const wegg = i > 3 && k > 2 && k < 5; saeule(add, 60 + k * 32, y0, 10, BLAU, wegg ? z : 1); huelse(add, 60 + k * 32, y0, wegg ? z : 1, i === 1 && letzt ? ZZ : LEISE); }); saeule(add, 60 + 6 * 32 + 14 + 18 * u, y0, 4);
  zeilen(add, 545, 66, i < 2 ? [["64 − 28", ""]] : i === 2 ? [["5 Zehner", ""], ["14 Einer", ""], ["14 − 8 = ?", "t-z"]] : i === 3 ? [["14 − 8 = 6", ""], ["50 − 20 = ?", "t-z"]] : i === 4 ? [["14 − 8 = 6", ""], ["50 − 20 = 30", ""], ["30 + 6 = ?", "t-z"]] : [["14 − 8 = 6", ""], ["50 − 20 = 30", ""], ["64 − 28 = 36", "t-z"]]); name(svg, i < 2 ? "6 Stangen und 4 einzelne Punkte." : `Eine Stange ist aufgelöst. ${lesbar([[i > 3 ? "Es bleiben 3 Stangen und 6 Punkte." : i > 2 ? "8 Punkte sind weg." : "5 Stangen und 14 einzelne Punkte."]])}`);
}
function loesBau(ziel, s) { const svg = $("b-minus-2"), { box, aus } = huelle(ziel, s.frage, `<div class="fuss-knoepfe">${HK("Eine Stange auflösen")}</div>`), los = () => { if (box.classList.contains("geloest")) return; box.classList.add("geloest"); svg.onclick = null; s.fertig(aus); }; box.querySelector("button").onclick = los; svg.onclick = los; }
folge($("a-minus-2"), [
  { frage: "Du sollst 8 einzelne Punkte wegnehmen. Es sind aber nur 4 da. Was hilft?", antworten: [["Ich nehme nur 4 weg und höre auf.", false, "Dann hast du erst 4 weggenommen. Es sollen aber 8 weg, also fehlen noch 4."], ["Ich löse eine Stange in 10 Punkte auf.", true, "Eine Stange sind 10 Punkte. Löst du sie auf, hast du genug einzelne."], ["Es geht nicht.", false, "Einzelne Punkte sind zu wenige da. Aber in den Stangen stecken noch viele Punkte."]] },
  { frage: "Löse eine Stange auf. Tipp auf den Knopf oder ins Bild.", bau: loesBau, ok: "Es sind immer noch 64 Punkte, nur anders gepackt: 5 Stangen und 14 einzelne." },
  { frage: "Jetzt sind es 14 einzelne Punkte. Nimm 8 davon weg. Wie viele bleiben?", einheit: "Punkte", wert: 6, ok: "14 − 8 = 6.", fehler: [[36, "36 ist schon das Ergebnis von 64 − 28, das stimmt. Gefragt sind hier erst die einzelnen Punkte."], [4, "4 waren es vor dem Auflösen. Jetzt sind es 14."], [22, "Du hast dazugezählt. 8 sollen weg."], [7, "Eins zu viel. 14 − 4 = 10, dann noch 4 weg."]], sonst: "Geh über die 10: erst 4 weg, dann noch 4.", hilfen: ["14 − 4 = 10.", "10 − 4 = 6."] },
  { frage: "5 Stangen sind noch da. Von der 28 fehlen noch die 2 Stangen. Wie viel ist 50 − 20?", wert: 30, ok: "5 Stangen weniger 2 Stangen sind 3 Stangen: 30.", fehler: [[40, "60 − 20 wären 40. Eine Stange hast du aber aufgelöst. Es sind nur noch 5."], [3, "3 Stangen, ja. Jede hat 10 Punkte."]], sonst: "5 Stangen, 2 kommen weg. Jede hat 10 Punkte.", hilfen: ["5 − 2 = 3 Stangen.", "3 Stangen sind 30."] },
  { frage: "30 und 6 bleiben übrig. Wie viel ist 64 − 28?", wert: 36, ok: "Es bleiben 3 Stangen und 6 Punkte.", fehler: [[44, "44 kommt heraus, wenn man 8 − 4 rechnet und die Stangen nicht anrührt. Zähl im Bild, was noch da ist."], [46, "Eine Stange hast du aufgelöst. Es bleiben 3 Stangen, nicht 4."]], sonst: "Zähl im Bild, was noch da ist: 30 und 6.", hilfen: ["30 + 6 = 36."] }],
  { zeig: i => { $("regel-minus").hidden = i < 5; if (i === 2 || i === 3 || i === 4) spiel($("b-minus-2"), 1100, t => nehmBild(i, t)); else nehmBild(i); } });

function steinBild(i, t = 9e3) {
  const svg = $("b-zaehlen-1"), n = 5, X = k => 80 + k * 128, da = i > 0, add = neuBild(svg, da ? 246 : 210), y0 = da ? 166 : 130;
  reihe(n).forEach(k => { add(el("ellipse", { cx: X(k), cy: y0, rx: 50, ry: 27, fill: k === 0 ? BLAU : k === 4 ? LILA : "#a9a294", stroke: RAND, "stroke-width": 3 })); const e = text(add, X(k), y0 + 1, 14 + k, 34); e.style.fill = "#fff"; e.style.stroke = "#3b2c21"; });
  if (da) reihe(4).forEach(k => { const u = weich(t, 200 + k * 600, 400); if (u <= 0) return; const m = X(k) + 64; const p = reihe(21).map(j => { const s = j / 20 * u; return [X(k) + 128 * s, y0 - 32 - 4 * 46 * s * (1 - s)]; }); add(el("polyline", { points: punkte(p), fill: "none", stroke: KL, "stroke-width": 5, "stroke-linecap": "round" })); sicht(text(add, m, y0 - 104, k + 1, 36, "t-klein"), u); });
  if (da) sicht(text(add, 360, y0 + 58, "5 Zahlen, 4 Sprünge", 36), weich(t, 2700, 300)); else text(add, 360, 40, "Wie viele Sprünge?", 38, "t-z"); name(svg, "Fünf Steine mit den Zahlen 14 bis 18." + (da ? " Dazwischen sind 4 Sprünge." : ""));
}
function zaunBild(i, t = 9e3) {
  const svg = $("b-zaehlen-1"), add = neuBild(svg, 250), X = m => 60 + m * 30, y = 150, pf = m => { add(kasten(X(m) - 8, y - 92, 16, 96, { rx: 3, fill: "#9a7040", stroke: RAND, "stroke-width": 3 })); };
  add(linie([20, y + 4], [700, y + 4], { stroke: "#6d8f55", "stroke-width": 8 })); const da = i > 2 ? reihe(5).filter(k => k < 2 || t > 200 + (k - 1) * 500) : [0, 1]; if (i > 2) [30, 62].forEach(h => add(linie([X(0), y - h], [X(da[da.length - 1] * 5), y - h], { stroke: "#9a7040", "stroke-width": 7 }))); else [30, 62].forEach(h => add(linie([X(0), y - h], [X(5), y - h], { stroke: "#9a7040", "stroke-width": 7 })));
  da.forEach(k => { pf(k * 5); if (i > 2) text(add, X(k * 5), y - 116, k + 1, 34, "t-klein"); }); if (i < 3) spanne(add, X(0), X(5), y - 106 + 6, "5 m", { px: 32, farbe: KL, kl: "t-klein" }); for (const m of [0, 20]) add(linie([X(m), 186], [X(m), 210], { stroke: "var(--text)", "stroke-width": 3 })); add(linie([X(0), 198], [X(20), 198], { stroke: "var(--text)", "stroke-width": 3 })); add(aufLinie([360, 198], "20 m")).lastChild.style.fontSize = "34px"; name(svg, "Ein Zaun, 20 m lang. " + (i > 2 ? "5 Pfosten stehen, dazwischen sind 4 Lücken." : "Die ersten zwei Pfosten stehen 5 m auseinander."));
}
folge($("a-zaehlen-1"), [
  { frage: "Wie oft springst du, bis du auf der 18 stehst?", einheit: "Sprünge", wert: 4, ok: "Von 14 zu 15, zu 16, zu 17, zu 18: 4 Sprünge. Das ist auch 18 − 14 = 4.", fehler: [[5, "5 Steine siehst du. Auf dem ersten stehst du aber schon. Zähl die Sprünge dazwischen."], [3, "3 Steine liegen dazwischen. Der letzte Sprung auf die 18 zählt mit."]], sonst: "Leg den Finger auf die 14. Zähl bei jedem Sprung eins weiter.", hilfen: ["Der erste Sprung geht von 14 zu 15. Zähl: eins.", "Dann 16: zwei. 17: drei. 18: vier."] },
  { frage: "Ein gerader Zaun ist 20 m lang. Alle 5 m steht ein Pfosten, auch ganz am Anfang und ganz am Ende. Wie viele Lücken sind zwischen den Pfosten?", einheit: "Lücken", wert: 4, ok: "5 m, 10 m, 15 m, 20 m: Das sind 4 Lücken.", fehler: [[5, "Eine Lücke ist 5 m lang. Wie viele davon passen in 20 m?"], [3, "3 Lücken sind erst 15 m. Der Zaun ist 20 m lang."]], sonst: "Jede Lücke ist 5 m lang. Zähl in Fünfern bis 20.", hilfen: ["5, 10, 15, 20.", "Das sind 4 Lücken mit je 5 m."] },
  { frage: "Und wie viele Pfosten braucht der Zaun?", einheit: "Pfosten", wert: 5, ok: "4 Lücken, aber 5 Pfosten, denn am Anfang steht auch einer. Frag dich beim Zählen immer: Will ich die Pfosten wissen oder die Lücken?", fehler: [[4, "4 Lücken sind es. Am Anfang steht aber auch ein Pfosten."], [6, "Einer zu viel. Zeichne den Zaun: ein Pfosten am Anfang, dann nach jeder Lücke einer."]], sonst: "Ein Pfosten am Anfang, dann nach jeder Lücke noch einer.", hilfen: ["Ein Pfosten steht am Anfang.", "Nach jeder der 4 Lücken kommt noch einer: 1 + 4 = 5."] }],
  { zeig: i => { $("titel-zaehlen").textContent = i > 0 ? "Wie viele Lücken, wie viele Pfosten?" : "Was zählst du: Zahlen oder Sprünge?"; $("text-zaehlen").hidden = i > 0; if (i === 0) steinBild(0); if (i === 1) zaunBild(1); if (i === 2) zaunBild(2); if (i === 3) spiel($("b-zaehlen-1"), 2200, t => zaunBild(3, t)); } });

const unterBild = (i, t = 9e3) => i < 3 || i === 3 && t < 0 ? strahl($("b-unterschied-1"), 76.5, 84.5, [[78, "78"], [80, "80"], [83, "83"]], [[78, 80, i > 0 ? "+ 2" : "?", i > 0 ? "t-klein" : "t-z"], ...(i > 0 ? [[80, 83, i > 1 ? "+ 3" : "?", i > 1 ? "t-klein" : "t-z"]] : [])], { h: 270, oben: [[i > 1 ? "83 − 78 = ?" : "Opa 78, Oma 83", i > 1 ? "t-z" : ""]] })
  : zweiWege(i, t);
/* Zwei Strecken im selben Maßstab: von 88 bis 91 und von 4 bis 91 */
function zweiWege(i, t) {
  const add = neuBild($("b-unterschied-1"), 270), X = v => 50 + v * 6.6;
  [[88, 91, "91 − 88", "t-klein", 80], [4, 91, "91 − 4", "t-gross", 206]].forEach(([a, b, n, kl, y], k) => { const u = i > 3 ? weich(t, 300 + k * 900, 800) : 0; text(add, k ? X(47.5) : 130, y - 44, n, 38, i > 3 ? kl : ""); add(linie([X(0), y], [X(98), y], { stroke: LEISE, "stroke-width": 3 })); if (u > 0) add(linie([X(a), y], [X(a) + (X(b) - X(a)) * u, y], { stroke: FARBE[kl], "stroke-width": 13 }));
    for (const v of [a, b]) { add(linie([X(v), y - 13], [X(v), y + 13], { stroke: "var(--text)", "stroke-width": 5 })); text(add, X(v) + (k ? 0 : v === a ? -18 : 20), y + 36, v, 34); } }); name($("b-unterschied-1"), "Zwei Striche: Auf dem ersten sind 88 und 91 markiert, auf dem zweiten 4 und 91.");
}
folge($("a-unterschied-1"), [
  { frage: "Spring zuerst von 78 bis 80. Wie viele Jahre sind das?", einheit: "Jahre", wert: 2, ok: "78 + 2 = 80.", fehler: [[5, "5 Jahre sind es bis 83, das stimmt. Gefragt ist hier erst der Sprung bis 80."], [3, "Zähl die Sprünge: von 78 zu 79, von 79 zu 80."], [12, "Das ist ein Zehner zu viel. 80 ist der nächste Zehner nach 78."]], sonst: "Zähl die Sprünge: 79, 80.", hilfen: ["8 und wie viel sind 10?", "8 + 2 = 10, also 78 + 2 = 80."] },
  { frage: "Und wie viele Jahre sind es von 80 bis 83?", einheit: "Jahre", wert: 3, ok: "80 + 3 = 83.", fehler: [[4, "Zähl die Sprünge: 81, 82, 83."], [5, "Das ist schon alles zusammen. Gefragt ist nur der zweite Sprung."]], sonst: "Zähl von 80 weiter bis 83.", hilfen: ["81, 82, 83: Das sind 3 Sprünge."] },
  { frage: "Wie viele Jahre ist Oma älter als Opa?", einheit: "Jahre", wert: 5, ok: "2 + 3 = 5, also 83 − 78 = 5. Du musstest nicht 78 wegnehmen, zwei kleine Sprünge haben gereicht.", fehler: [[15, "8 − 3 = 5 und 80 − 70 = 10: So drehst du die Einer um. Zähl die zwei Sprünge zusammen: 2 und 3."], [6, "Du hast die Zahlen gezählt: 78, 79, 80, 81, 82, 83. Zähl die Sprünge."], [161, "Du hast beide zusammengezählt. Gefragt ist der Unterschied."]], sonst: "Zähl die zwei Sprünge zusammen.", hilfen: ["Der erste Sprung war 2, der zweite 3.", "2 + 3 = 5."] },
  { frage: "Bei welcher Aufgabe liegen die beiden Zahlen nah beieinander?", antworten: [["91 − 88", true, "Von 88 bis 91 sind es nur 3 Sprünge, also 91 − 88 = 3. Hier hilft Ergänzen. Bei 91 − 4 nimmst du lieber 4 weg und kommst zu 87."], ["91 − 4", false, "Von 4 bis 91 ist es ein weiter Weg. Hier nimmst du besser die 4 weg."]] }],
  { zeig: i => { $("regel-unter").hidden = i < 4; $("text-unter").hidden = i > 2; if (i === 4) spiel($("b-unterschied-1"), 2400, t => unterBild(4, t)); else unterBild(i); } });

/* ---------- 5 Ausgleichen ---------- */
function plusEins(i, t = 9e3) { // 46 + 29: Der freie Platz macht aus 29 eine 30
  const svg = $("b-ausgleich-1"), y0 = 250, add = neuBild(svg, 280), x = 372, w = i > 1 ? 1 - weich(t, 300, 700) : i > 0 ? weich(t, 200, 500) : 0;
  stangen(add, 40, y0, 4); saeule(add, 178, y0, 6); stangen(add, 292, y0, 2, ORANGE); saeule(add, x, y0, 9, ORANGE); loch(add, x, Y(y0, 9)); if (w > 0) punkt(add, x + (i > 1 ? 60 * (1 - w) : 0), Y(y0, 9) - (i > 1 ? 0 : 30 * (1 - w)), LILA, w); 
  text(add, 110, 20, "46", 32, "t-gross"); text(add, 332, 20, "29", 32, "t-klein"); zeilen(add, 555, 90, i === 0 ? [["46 + 30 = ?", "t-z"]] : i === 1 ? [["46 + 30 = 76", ""], ["46 + 29 = ?", "t-z"]] : [["46 + 30 = 76", ""], ["76 − 1 = 75", "t-z", weich(t, 1000, 400)]]); name(svg, "Blau die 46: 4 Stangen und 6 Punkte. Orange die 29: 2 Stangen und 9 Punkte. Bis zur dritten Stange fehlt ein Punkt.");
}
folge($("a-ausgleich-1"), [
  { frage: "Tu so, als wäre die 29 eine 30. Wie viel ist 46 + 30?", wert: 76, ok: "46 + 30 = 76. Nur die Zehner ändern sich.", fehler: [[49, "30 sind 3 Zehner, nicht 3 Einer."], [75, "75 ist schon das Ergebnis von 46 + 29, das stimmt. Gefragt ist erst einmal 46 + 30."], [16, "Du hast abgezogen. 30 kommen dazu."]], sonst: "Zähl in Zehnern weiter: 56, 66 …", hilfen: ["46, 56, 66 …", "46 + 30 = 76."] },
  { frage: "Der lila Punkt war geliehen, er gehört nicht zur 29. Wie viel ist also 46 + 29?", wert: 75, ok: "46 + 29 = 46 + 30 − 1 = 75. Du hast 1 zu viel dazugetan, also nimmst du 1 wieder weg.", fehler: [[77, "Mit der 30 hast du schon 1 zu viel dazugetan. Noch 1 dazu macht es schlimmer. Nimm sie wieder weg."], [76, "76 ist 46 + 30. Der lila Punkt ist da noch mitgezählt."], [65, "Der Zehner fehlt: 6 + 9 sind schon 15."]], sonst: "Nimm den lila Punkt von 76 wieder weg.", hilfen: ["30 ist 1 mehr als 29. 76 ist also 1 zu viel.", "76 − 1 = 75."] }],
  { zeig: i => i ? spiel($("b-ausgleich-1"), i > 1 ? 1500 : 800, t => plusEins(i, t)) : plusEins(0) });

const schein = (add, x, y, t, f, u = 1) => { const g = add(el("g", { opacity: u })); g.append(kasten(x, y, 104, 56, { rx: 5, fill: f, stroke: RAND, "stroke-width": 3 })); const e = gr(schrift([x + 52, y + 29], t), 32); e.style.fill = "#24221f"; e.style.stroke = "#fff"; g.append(e); };
const muenze = (add, x, y, t, u = 1) => { const g = add(el("g", { opacity: u })); g.append(el("circle", { cx: x, cy: y, r: 25, fill: "#ecd9a0", stroke: RAND, "stroke-width": 3 })); const e = gr(schrift([x, y + 1], t), 32); e.style.fill = "#24221f"; e.style.stroke = "#fff"; g.append(e); };
const SF = { 50: "#f2b277", 20: "#9ec4e8", 10: "#f0a9a0", 5: "#c9c6b8" };
function geldBild(i, t = 9e3) {
  const svg = $("b-ausgleich-2"), add = neuBild(svg, i ? 300 : 250), u = i > 0 ? (i === 1 ? weich(t, 200, 800) : 1) : 0, r = i > 1 ? (i === 2 ? weich(t, 200, 800) : 1) : 0;
  add(kasten(14, 60, 330, 170, { rx: 14, fill: "none", stroke: GR, "stroke-width": 4 })); text(add, 180, 32, "dein Geld", 34, "t-gross"); add(kasten(420, 60, 286, 170, { rx: 14, fill: "none", stroke: KL, "stroke-width": 4 })); text(add, 563, 32, "Kasse", 34, "t-klein");
  schein(add, 34, 78, 50, SF[50]); muenze(add, 70, 184, 2); muenze(add, 134, 184, 1); schein(add, 160 + 280 * u, 78, 20, SF[20]); add(kasten(590, 82, 88, 116, { rx: 4, fill: "#7a5a9a", stroke: RAND, "stroke-width": 3 })); const e = text(add, 634, 140, "19 €", 32); e.style.fill = "#fff"; e.style.stroke = "#3b2c21"; if (i > 1) muenze(add, 480 - 282 * r, 184, 1);
  if (i) text(add, 360, 268, ["73 − 20 = 53, Rückgeld: ?", "73 − 19 = ?", "73 − 20 + 1 = 54"][i - 1], 40, "t-z"); name(svg, i ? "Der 20-€-Schein liegt jetzt in der Kasse." + (i > 1 ? " 1 € kam zurück." : "") : "Dein Geld: 50 €, 20 €, 2 € und 1 €. In der Kasse liegt ein Buch für 19 €.");
}
folge($("a-ausgleich-2"), [
  { frage: "Du gibst den 20-€-Schein ab. Wie viel Geld hast du in diesem Moment noch?", einheit: "€", wert: 53, ok: "73 − 20 = 53.", fehler: [[93, "Du gibst den Schein weg. Es wird weniger."], [54, "54 € stimmt, aber erst mit Rückgeld. Gefragt ist der Moment davor."], [71, "20 sind 2 Zehner, nicht 2 Einer."]], sonst: "Zähl, was links noch liegt, wenn der Zwanziger weg ist.", hilfen: ["Ohne den Zwanziger liegen da 50 €, 2 € und 1 €.", "50 + 2 + 1 = 53."] },
  { frage: "Das Buch kostet nur 19 €. Wie viel Rückgeld bekommst du?", einheit: "€", wert: 1, ok: "19 + 1 = 20.", fehler: [[2, "Zähl die Sprünge von 19 bis 20: Es ist nur einer."], [39, "Du hast zusammengezählt. Wie viel fehlt von 19 bis 20?"]], sonst: "Wie viel fehlt von 19 bis 20?", hilfen: ["Von 19 bis 20 ist es 1."] },
  { frage: "Wie viel Geld hast du jetzt?", einheit: "€", wert: 54, ok: "53 + 1 = 54. Also 73 − 19 = 73 − 20 + 1. Du hast 1 € zu viel weggegeben, und der kommt zurück. Darum <strong>plus</strong> 1.", fehler: [[52, "Den einen Euro bekommst du zurück. Er kommt zu deinen 53 € dazu."], [53, "Das war vor dem Rückgeld. Jetzt kommt noch 1 € zurück."], [72, "Du hast nur 1 € abgezogen. Bezahlt hast du mit 20 €."]], sonst: "Du hattest noch 53 €. Dann kam 1 € zurück.", hilfen: ["53 € und 1 € Rückgeld.", "53 + 1 = 54."] }],
  { zeig: i => i === 1 || i === 2 ? spiel($("b-ausgleich-2"), 1100, t => geldBild(i, t)) : geldBild(i) });

const AK = [[38, 1, 19, 20], [54, -1, 29, 30], [27, 1, 48, 50], [65, -1, 18, 20]];
function ausBild(i, da) { const [a, v, b, c] = AK[i], svg = $("b-ausgleich-3"), add = neuBild(svg, 210), f = 340 / c, x = 310, wort = v > 0 ? "dazu" : "weg"; [[40, b, `${b} sollten ${wort}`, BLAU], [108, c, `${c} kamen ${wort}`, ORANGE]].forEach(([y, n, t, fa]) => { text(add, 290, y + 21, t, 34, "", "end"); add(kasten(x, y, n * f, 42, { fill: fa, stroke: RAND, "stroke-width": 3 }));}); add(kasten(x + b * f, 40, (c - b) * f, 42, { fill: "none", stroke: LILA, "stroke-width": 3, "stroke-dasharray": "4 4" })); add(linie([x + b * f, 34], [x + b * f, 156], { stroke: ZZ, "stroke-width": 3 })); if (da) text(add, 360, 184, `${c - b} zu viel ${wort}`, 34, "t-z"); name(svg, `${b} sollten ${wort}, ${c} kamen ${wort}.`); }
folge($("a-ausgleich-3"), [{ frage: "Was gehört in das leere Kästchen?", bau: (z, s) => karten(z, { ...s, beiKarte: i => { ausBild(Math.min(i, 3), i > 3); $("regel-aus").hidden = i < 4; }, tipp: k => k.tipp, karten: AK.map(([a, v, b, c]) => { const d = c - b, z1 = v > 0 ? "+" : "−"; return { t: `${a} ${z1} ${b} = ${a} ${z1} ${c} <span class="leer" role="img" aria-label="leeres Kästchen"></span>`, wahl: [`− ${d}`, `+ ${d}`], w: `${v > 0 ? "−" : "+"} ${d}`, tipp: `${c} ist ${d} mehr als ${b}. ${v > 0 ? "Hast du zu viel dazugetan oder zu wenig?" : "Hast du zu viel weggenommen oder zu wenig?"}`, ok: v > 0 ? `Du hast ${d} zu viel dazugetan. Die nimmst du wieder weg: ${a} + ${b} = ${a + c} − ${d} = ${a + b}.` : `Du hast ${d} zu viel weggenommen. Die gibst du zurück: ${a} − ${b} = ${a - c} + ${d} = ${a - b}.`, sonst: { [`${z1} ${d}`]: v > 0 ? `Mit ${c} hast du schon ${d} zu viel dazugetan. Noch mehr dazu ist die falsche Richtung.` : `Mit ${c} hast du schon ${d} zu viel weggenommen. Noch mehr weg ist die falsche Richtung.` } }; }) }) }]);

/* ---------- 6 Bis 100 ---------- */
const HX = 40, HB = 6.4, hx = v => HX + v * HB;
function bodenBild(k, i = 0, offen = false) { // Flur von oben: k Bretter bedeckt
  const svg = $("b-hundert-1"), add = neuBild(svg, 268), y = 84, h = 92; svg.classList.toggle("offen", offen);
  add(kasten(HX, y, 100 * HB, h, { fill: "#d9b27c" })); if (i > 1) add(kasten(hx(50), y, 50 * HB, h, { fill: ORANGE })); if (i > 2) add(kasten(hx(48), y, 2 * HB, h, { fill: LILA })); reihe(101).forEach(j => add(linie([hx(j), y], [hx(j), y + h], { stroke: j % 10 ? "#8f6a3c" : "#3b2c21", "stroke-width": j % 10 ? 1 : 4 })));
  add(kasten(HX, y + 5, k * HB, h - 10, { fill: BLAU, stroke: RAND, "stroke-width": 3 })); if (k > 12) { const e = text(add, hx(k / 2), y + h / 2, k, 38); e.style.fill = "#fff"; e.style.stroke = "#3b2c21"; }
  [0, 50, 100].forEach(v => text(add, hx(v), y + h + 30, v, 34));
  if (offen) { const g = add(el("g", { class: "griff" })); g.append(kasten(hx(k) - 34, y - 56, 68, h + 66, { fill: "transparent" }), linie([hx(k), y - 14], [hx(k), y + h], { stroke: ZZ, "stroke-width": 6 }), el("circle", { cx: hx(k), cy: y - 34, r: 23, fill: ZZ }), el("path", { d: `M${hx(k) - 5} ${y - 42}l-8 8l8 8M${hx(k) + 5} ${y - 42}l8 8l-8 8`, fill: "none", stroke: "var(--papier)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })); }
  else if (i > 1) spanne(add, hx(48), hx(i > 2 ? 100 : 50), y - 18, ["?", "? frei", "52 frei"][i - 2], { farbe: ZZ, kl: "t-z", px: 36 }); // geklammert ist immer das, wonach gerade gefragt ist
  if (i > 1) text(add, 360, y + h + 68, i > 2 ? "2 einzelne und 5 Zehner" : "5 ganze Zehner", 34, "t-klein"); name(svg, `Ein Flur aus 100 Brettern, ${k} sind bedeckt. Nach je 10 Brettern kommt ein dicker Strich.`);
}
function ziehBau(ziel, s) {
  let k = 20, zieht = false; const svg = $("b-hundert-1"), { box, aus, sag } = huelle(ziel, s.frage, `<div class="stufen"><button type="button" class="zahl" data-d="-10" aria-label="10 Bretter weniger">− 10</button><button type="button" class="zahl" data-d="-1" aria-label="1 Brett weniger">− 1</button><button type="button" class="zahl" data-d="1" aria-label="1 Brett mehr">+ 1</button><button type="button" class="zahl" data-d="10" aria-label="10 Bretter mehr">+ 10</button></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), zu = () => box.classList.contains("geloest"), stell = v => { v = kleinst(v, 1, 100); if (v !== k) { k = v; bodenBild(k, 0, true); } };
  box.querySelectorAll(".zahl").forEach(b => { b.onclick = () => zu() || stell(k + +b.dataset.d); });
  svg.onpointerdown = e => { if (zu() || !e.target.closest(".griff")) return; e.preventDefault(); zieht = true; svg.setPointerCapture(e.pointerId); }; svg.onpointermove = e => { if (!zieht) return; const r = svg.getBoundingClientRect(); stell(Math.round(((e.clientX - r.left) * 720 / r.width - HX) / HB)); }; svg.onpointerup = svg.onpointercancel = () => { zieht = false; };
  box.querySelector(".haupt").onclick = () => { if (zu()) return; if (k !== 48) return sag(false, k === 52 ? "52 sind bedeckt. Es sollen 48 sein." : `Jetzt sind ${k} Bretter bedeckt. Es sollen 48 sein. Mit den Knöpfen kannst du genau einstellen.`); box.classList.add("geloest"); svg.onpointerdown = svg.onpointermove = null; s.fertig(aus, stufe()); };
  bodenBild(k, 0, true);
}
folge($("a-hundert-1"), [
  { frage: "Zieh am lila Griff, bis der Teppich auf 48 Brettern liegt. Oder nimm die Knöpfe.", bau: ziehBau, ok: "48 Bretter sind bedeckt. Der Teppich endet kurz vor dem dicken Strich bei 50.", hilfen: ["Geh mit + 10 bis 40 oder 50.", "Von 50 aus gehst du mit − 1 zweimal zurück."] },
  { frage: "Wie viele Zehner sind noch ganz frei? Ein Zehner sind die 10 Bretter zwischen zwei dicken Strichen.", einheit: "Zehner", wert: 5, ok: "Von 50 bis 100 sind es 5 ganze Zehner.", fehler: [[6, "In dem Zehner von 40 bis 50 liegt schon Teppich. Er ist nicht ganz frei. Genau hier passiert der häufigste Fehler."], [50, "50 Bretter, ja. Gefragt sind die Zehner."], [52, "Zusammen sind es 52 Bretter, das stimmt. Gefragt sind hier erst die ganz freien Zehner."], [4, "Zähl: 50 bis 60, 60 bis 70, 70 bis 80, 80 bis 90, 90 bis 100."]], sonst: "Zähl die Felder zwischen den dicken Strichen, auf denen gar kein Teppich liegt.", hilfen: ["Der erste ganz freie Zehner beginnt bei 50.", "50 bis 60, 60 bis 70, 70 bis 80, 80 bis 90, 90 bis 100: Das sind 5."] },
  { frage: "Wie viele einzelne Bretter sind zwischen dem Teppich und der 50 noch frei?", einheit: "Bretter", wert: 2, ok: "48 + 2 = 50.", fehler: [[12, "Das ist ein Zehner zu viel. Von 48 bis 50 sind es nur zwei."], [3, "Zähl die Sprünge: 49, 50."], [1, "Von 48 bis 49 ist es eins. Bis 50 kommt noch eins dazu."], [52, "Zusammen sind es 52, das stimmt. Gefragt sind hier erst die einzelnen bis zur 50."]], sonst: "Wie viel fehlt von 48 bis 50?", hilfen: ["8 und wie viel sind 10?", "8 + 2 = 10."] },
  { frage: "Wie viele Bretter sind also zusammen noch frei?", einheit: "Bretter", wert: 52, ok: "2 und 50 sind 52. Und 48 + 52 = 100.", fehler: [[62, "48 + 62 wären 110. Ein Zehner ist zu viel. Ganz frei sind nur 5 Zehner."], [7, "Du hast 5 + 2 gerechnet. Die 5 sind aber Zehner, also 50 Bretter."], [48, "48 sind bedeckt. Gefragt sind die freien."]], sonst: "5 Zehner und 2 einzelne Bretter.", hilfen: ["5 Zehner sind 50 Bretter.", "50 + 2 = 52."] }],
  { zeig: i => { if (i) bodenBild(48, i); } });

const hundertBild = (i, t = 9e3) => strahl($("b-hundert-2"), 0, 0, [[26, "26"], [30, "30"], [100, "100"]], [[26, 30, i > 0 ? "+ 4" : "?", i > 0 ? "t-klein" : "t-z"], ...(i > 0 ? [[30, 100, i > 1 ? "+ 70" : "?", i > 1 ? "t-klein" : "t-z"]] : [])], { h: 300, dehn: [], oben: [[i > 2 ? "26 + 74 = 100" : i > 1 ? "26 + ? = 100" : "von 26 bis 100", i > 1 ? "t-z" : "", i > 2 ? weich(t, 200, 500) : 1]] });
folge($("a-hundert-2"), [
  { frage: "Der erste Sprung geht zum nächsten Zehner. Wie viel fehlt von 26 bis 30?", wert: 4, ok: "26 + 4 = 30.", fehler: [[74, "Bis 100 sind es 74, das stimmt. Gefragt ist hier erst der Sprung bis 30."], [14, "Das ist ein Zehner zu viel. 26 + 14 = 40. Der nächste Zehner ist 30."], [5, "Zähl die Sprünge: 27, 28, 29, 30."], [3, "Zähl bis zur 30: 27, 28, 29, 30."]], sonst: "6 und wie viel sind 10?", hilfen: ["6 + 4 = 10.", "Also 26 + 4 = 30."] },
  { frage: "Jetzt stehst du bei 30. Wie viel fehlt noch bis 100?", wert: 70, ok: "30 + 70 = 100.", fehler: [[80, "Von 20 aus wären es 80. Du stehst aber schon bei 30."], [7, "7 Zehner, ja. Als Zahl sind das 70."], [74, "Das ist schon alles zusammen. Gefragt ist nur der zweite Sprung."]], sonst: "3 Zehner und wie viele Zehner sind 10 Zehner?", hilfen: ["3 + 7 = 10.", "Also 30 + 70 = 100."] },
  { frage: "Wie viel fehlt zusammen von 26 bis 100?", wert: 74, ok: "4 + 70 = 74. Probe: 26 + 74 = 100.", fehler: [[84, "26 + 84 = 110. Das ist ein Zehner zu viel. Du stehst nach dem ersten Sprung schon bei 30, nicht mehr bei 20."], [11, "Du hast 4 + 7 gerechnet. Der zweite Sprung ist aber 70."], [66, "Du hast 4 abgezogen. Beide Sprünge gehen nach rechts."]], sonst: "Zähl beide Sprünge zusammen: 4 und 70.", hilfen: ["70 + 4 = 74."] },
  { frage: "Schau dir 26 + 74 = 100 an. Vorn stehen die Zehner: 2 Zehner und 7 Zehner. Wie viele Zehner sind das?", einheit: "Zehner", wert: 9, ok: "Nur 9 Zehner. Den zehnten machen die Einer: 6 + 4 = 10. Nimmst du schon 10 Zehner und dazu noch die Einer, bist du bei 110.", fehler: [[10, "Rechne nach: 2 + 7."], [90, "90 ist richtig als Zahl. Gefragt ist, wie viele Zehner das sind."]], sonst: "Rechne 2 + 7.", hilfen: ["2 + 7 = 9."] }],
  { zeig: i => { $("regel-hundert").hidden = i < 4; if (i === 3) spiel($("b-hundert-2"), 900, t => hundertBild(3, t)); else hundertBild(i); } });

folge($("a-hundert-3"), [{ frage: "Tipp zwei Zahlen an, die zusammen genau 100 ergeben.", bau: paarSuche, summe: 100, paare: 3, zahlen: [35, 72, 41, 28, 69, 65, 38, 59], bild: paarBild($("b-hundert-3"), 100), warum: (a, b) => `${a} + ${b} = ${a + b}. ${a + b === 110 ? "Fast, aber das ist ein Zehner zu viel." : a + b > 100 ? "Das ist mehr als 100." : "Das ist weniger als 100."} Von ${a} bis ${Math.ceil(a / 10) * 10} fehlen ${Math.ceil(a / 10) * 10 - a}. Auf welche Ziffer muss der Partner enden?`, hilfen: ["Schau zuerst auf die hinteren Ziffern, die Einer. Sie müssen zusammen 10 ergeben: 5 und 5, 2 und 8, 1 und 9.", "Dann die vorderen Ziffern, die Zehner. Sie müssen zusammen 9 ergeben, denn der zehnte Zehner kommt von den Einern. Bei 72 + 38 sind es schon 7 + 3 = 10, das ist einer zu viel.", "35 + 65, 72 + 28 und 41 + 59."], ok: "Übrig bleiben 38 und 69. Vielleicht wolltest du 72 + 38 oder 41 + 69 nehmen. Die Einer passen, aber zusammen sind es 110." }], { zeig: i => { if (!i) paarBild($("b-hundert-3"), 100)([]); } });

function kasseBild(l, da = 0) {
  const svg = $("b-rueckgeld-1"), add = neuBild(svg, 310); text(add, 130, 34, "Preis: 68 €", 34, "t-gross"); text(add, 545, 34, "gegeben: 100 €", 34); let s = 68, x = 14; const pl = l.length > 6 ? 88 : 116, zwei = l.length > 8; l.forEach((v, i) => { s += v; const cx = 60 + (zwei ? i % 8 : i) * pl * (zwei ? .98 : 1), y = 104 + (zwei ? Math.floor(i / 8) * 62 : 0); v > 2 ? schein(add, cx - 46, y - 28, v, SF[v]) : muenze(add, cx, y, v); });
  if (!l.length) text(add, 360, 110, "Leg das Rückgeld hier hin.", 34); if (da < 1) text(add, 360, 216, `Bisher hingelegt: ${s - 68} €`, 34, "t-klein"); text(add, 360, 272, da > 1 ? "68 € + 32 € = 100 €" : "68 € + ? = 100 €", 40, "t-z"); name(svg, `Preis 68 €, gegeben 100 €. Auf dem Tisch: ${l.join(" €, ") || "noch nichts"}. Preis und Rückgeld sind zusammen ${s} €.`);
}
let LEG = [];
function kasseBau(ziel, s) {
  const l = LEG = [], { box, aus, sag } = huelle(ziel, s.frage, `<div class="zahlen drei" role="group" aria-label="Geld zum Hinlegen"></div><div class="fuss-knoepfe">${HK("Letztes zurücknehmen", false)}${HILFE}</div>`), stufe = hilfeKnopf(box.querySelector(".hilfe"), aus, s.hilfen), summe = () => 68 + l.reduce((a, b) => a + b, 0), leer = () => { aus.className = "antwort"; aus.innerHTML = ""; };
  [1, 2, 5, 10, 20, 50].forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n + " €"; box.querySelector(".zahlen").append(b); b.onclick = () => { if (box.classList.contains("geloest")) return; if (summe() + n > 100) return sag(false, `Dann wären Preis und Rückgeld zusammen ${summe() + n} €. Du hast aber nur 100 € bekommen. Nimm etwas Kleineres.`); if (l.length > 14) return sag(false, "So viele Münzen passen nicht auf den Tisch. Nimm etwas zurück und leg Scheine."); l.push(n); leer(); kasseBild(l); if (summe() === 100) { box.classList.add("geloest"); s.fertig(aus, stufe()); } }; });
  box.querySelector(".fuss-knoepfe button").onclick = () => { if (box.classList.contains("geloest")) return; l.pop(); leer(); kasseBild(l); }; kasseBild(l);
}
folge($("a-rueckgeld-1"), [
  { frage: "Leg so viel Geld hin, dass Preis und Rückgeld zusammen genau 100 € sind. So machen es viele an der Kasse.", bau: kasseBau, ok: "Preis und Rückgeld sind zusammen 100 €. Du hast nichts abgezogen, nur ergänzt.", hilfen: ["Fang beim Preis an: 68 €. Leg zuerst Münzen, bis du bei 70 € bist.", "Von 68 € bis 70 € sind es 2 €. Dann noch 30 € in Scheinen, zum Beispiel 10 € und 20 €."] },
  { frage: "Wie viel Rückgeld ist das zusammen?", einheit: "€", wert: 32, ok: "100 − 68 = 32. Von 68 bis 70 sind es 2, bis 100 noch 30.", fehler: [[42, "68 + 42 wären 110. Das ist ein Zehner zu viel."], [68, "68 € ist der Preis. Gefragt ist das Rückgeld."], [100, "100 € sind Preis und Rückgeld zusammen."], [38, "68 + 38 = 106. Zähl das hingelegte Geld noch einmal."]], sonst: "Zähl das Geld, das du hingelegt hast.", hilfen: ["Von 68 bis 70 sind es 2, von 70 bis 100 sind es 30.", "2 + 30 = 32."] }],
  { zeig: i => { if (i) kasseBild(LEG, i); } });

/* ---------- 7 Prüfen ---------- */
function tauschBild(i, t = 9e3) {
  const svg = $("b-tauschen-1"); if (i < 2) { const u = i ? weich(t, 200, 1000) : 0, add = neuBild(svg, 190), f = 11, a = 4 * f, b = 57 * f, bl = (x, y, w, n, fa) => { add(kasten(x, y, w, 46, { fill: fa, stroke: RAND, "stroke-width": 3 })); const e = text(add, x + w / 2, y + 24, n, 32); e.style.fill = "#fff"; e.style.stroke = "#3b2c21"; }; bl(24 + a * (1 - u), 40, b, 57, ORANGE); bl(24 + b * u, 40 + 60 * Math.sin(Math.PI * u), a, 4, BLAU); if (u === 0 || u === 1) text(add, 360, 142, u ? "57 + 4 = ?" : "4 + 57", 42, "t-z"); return name(svg, u ? "Erst 57, dann 4: Der ganze Streifen ist gleich lang." : "Ein Streifen aus zwei Teilen: erst 4, dann 57."); }
  if (i === 2) { const add = neuBild(svg, 210); text(add, 175, 34, "du hast 8 €", 34, "t-gross"); text(add, 545, 34, "du hast 3 €", 34, "t-gross"); reihe(8).forEach(k => muenze(add, 80 + (k % 4) * 62, 90 + Math.floor(k / 4) * 62, 1)); reihe(3).forEach(k => muenze(add, 482 + k * 62, 90, 1)); text(add, 545, 156, "Preis: 8 €", 34, "t-klein"); add(linie([360, 14], [360, 196], { stroke: LEISE, "stroke-width": 3 })); return name(svg, "Links hast du 8 €. Rechts hast du 3 € und willst etwas für 8 € kaufen."); }
  const add = neuBild(svg, 220); text(add, 175, 34, "8 − 3 = 5", 38, "t-gross"); text(add, 175, 82, "5 € bleiben", 34); reihe(5).forEach(k => muenze(add, 55 + k * 60, 150, 1)); text(add, 545, 34, "3 − 8", 38, "t-klein"); text(add, 545, 82, "5 € fehlen", 34); reihe(5).forEach(k => add(el("circle", { cx: 425 + k * 60, cy: 150, r: 25, fill: "none", stroke: ZZ, "stroke-width": 3, "stroke-dasharray": "6 6" }))); add(linie([360, 14], [360, 200], { stroke: LEISE, "stroke-width": 3 })); name(svg, "8 − 3: 5 € bleiben. 3 − 8: 5 € fehlen.");
}
folge($("a-tauschen-1"), [
  { frage: "Welche Aufgabe hat dasselbe Ergebnis wie 4 + 57?", antworten: [["57 + 4", true, "Der ganze Streifen bleibt gleich lang, egal welches Stück zuerst liegt. Von 57 aus musst du nur 4 weiter."], ["57 − 4", false, "Hier nimmst du 4 weg. Bei 4 + 57 kommen beide zusammen."], ["45 + 7", false, "Hier sind Ziffern vertauscht. Die Zahlen sind aber 4 und 57."]] },
  { frage: "Wie viel ist 57 + 4?", wert: 61, ok: "57 + 3 = 60, dann noch 1: 61.", fehler: [[51, "Hier fehlt der neue Zehner. 57 + 3 ist schon 60."], [97, "Die 4 sind 4 Einer, keine 4 Zehner."], [60, "Bis 60 sind es 3. Eins kommt noch dazu."]], sonst: "Erst bis 60, dann weiter.", hilfen: ["57 + 3 = 60. Von der 4 bleibt noch 1.", "60 + 1 = 61."] },
  { frage: "Und bei Minus? Du hast 8 € und gibst 3 € aus: 8 − 3. Jemand hat 3 € und will 8 € ausgeben: 3 − 8. Ist das dasselbe?", antworten: [["Ja, beides ist 5.", false, "Bei 8 − 3 bleiben 5 € übrig. Kann der andere mit 3 € etwas für 8 € bezahlen?"], ["Nein.", true, "Bei 8 − 3 bleiben 5 € übrig. Bei 3 − 8 fehlen 5 €. Das ist etwas ganz anderes."]] }],
  { zeig: i => { $("text-tausch").hidden = i > 1; $("titel-tausch").textContent = i > 1 ? "Darf man bei Minus auch tauschen?" : "Geht 4 + 57 auch leichter?"; $("regel-tausch").hidden = i < 3; $("mehr-minus").hidden = i < 3; if (i === 1) spiel($("b-tauschen-1"), 1300, t => tauschBild(1, t)); else tauschBild(i); } });

const PK = [["91 − 46 = 45", "ja", "45 + 46 = 91. Du bist wieder bei 91.", "45 + 46: 40 + 40 = 80, 5 + 6 = 11. Das sind zusammen 91."], ["82 − 35 = 57", "nein", "57 + 35 = 92, nicht 82. Richtig wäre 47.", "Rechne 57 + 35. 50 + 30 = 80, 7 + 5 = 12. Kommt 82 heraus?"], ["60 − 24 = 44", "nein", "44 + 24 = 68, nicht 60. Richtig wäre 36.", "Rechne 44 + 24. Kommt 60 heraus?"]];
const FAM = ["28 + 45 = 73", "45 + 28 = 73", "28 − 45 = 73", "73 − 45 = 28", "73 − 28 = 45", "45 − 73 = 28"];
const probeBild = () => strahl($("b-probe-1"), 20, 81, [[28, "28"], [73, "73"]], [[28, 73, "+ 45", "t-klein", 1, .5], [73, 28, "− 45", "t-klein"]], { h: 310 });
folge($("a-probe-1"), [
  { frage: "Zu dem Bild 28 + 45 = 73 gehören vier richtige Aufgaben. Tipp alle vier an.", bau: mehrfach, klasse: "zwei", dinge: ["Aufgabe", "Aufgaben"], zahlen: FAM, ist: t => /\+|^73/.test(t), warum: t => `${t} stimmt nicht. ${t[0] === "2" ? "Nimmst du von 28 etwas weg, kommt nicht mehr heraus als 28." : "Von 45 kannst du nicht 73 wegnehmen und noch 28 übrig haben."}`, fehlt: () => "Bei Plus darfst du tauschen. Bei Minus steht die größte Zahl vorn.", hilfen: ["Zwei Aufgaben mit Plus: 28 + 45 und 45 + 28.", "Zwei mit Minus. Vorn steht die 73: 73 − 45 = 28 und 73 − 28 = 45."], ok: "Minus geht den Sprung von Plus zurück. Kennst du eine Aufgabe, hast du die anderen auch." },
  { frage: "Prüf mit Plus: Zähl das Ergebnis und die weggenommene Zahl zusammen. Stimmt die Rechnung?", bau: (z, s) => sortiere(z, { ...s, arten: [["ja", "stimmt"], ["nein", "stimmt nicht"]], beiKarte: i => { const add = neuBild($("b-probe-1"), 190), j = Math.min(i, 2), z2 = PK[j][0].split(" "), da = i > 2; text(add, 360, 50, PK[j][0], 50); text(add, 360, 130, `${z2[4]} + ${z2[2]} = ${da ? +z2[4] + +z2[2] : "?"}`, 50, "t-z"); name($("b-probe-1"), `${PK[j][0]}. Probe: ${z2[4]} + ${z2[2]}`); }, tipp: "Rechne die lila Aufgabe im Bild aus. Kommt die erste Zahl der Minusaufgabe heraus?", ok: "", karten: PK.map(([t, art, ok, sonst]) => ({ t, art, ok, sonst })) }) }],
  { zeig: i => { $("text-probe").hidden = i > 0; $("regel-probe").hidden = i < 2; if (i === 0) probeBild(); } });

/* ---------- 8 Üben ---------- */
const SU = $("b-ueben"), auf = v => Math.ceil(v / 10) * 10, ab = v => Math.floor(v / 10) * 10, FESTE = new Set(["47 + 8", "36 + 27", "28 + 45", "45 + 38", "52 − 7", "64 − 28", "46 + 29", "73 − 19", "38 + 19", "54 − 29", "27 + 48", "65 − 18", "91 − 46", "82 − 35", "60 − 24"]), NIE = [63, 48, 26, 58, 68, 37, 42, 74, 32, 52, 35, 65, 72, 28, 41, 59];
const gross = l => { const add = neuBild(SU, 30 + l.length * 66); l.forEach(([t, kl = ""], i) => text(add, 360, 50 + i * 66, t, t.length > 24 ? 34 : l.length === 1 ? 56 : 42, kl)); name(SU, l.map(z => z[0]).join("; ")); };
/* Sprünge nacheinander: orte = alle Zahlen, an denen man landet. t: Zeit in ms */
function spruenge(orte, oben, t = 9e3, offen = -1, ohne = false) { // offen: Dieser Sprung ist gesucht, spätere fehlen noch. ohne: Der letzte Sprung hat keine Zahl
  const n = orte.length - 1;
  strahl(SU, 0, 0, orte.map((v, i) => [v, v, i === n && offen < 0 && !ohne ? "t-z" : "", i && offen < 0 ? weich(t, i * 700 - 200, 300) : 1]), orte.slice(1).flatMap((v, i) => { const d = v - orte[i]; return offen >= 0 && i > offen ? [] : [[orte[i], v, i === offen ? "?" : ohne && i === n - 1 ? "" : (d < 0 ? "− " : "+ ") + Math.abs(d), i === offen ? "t-z" : "t-klein", offen < 0 ? weich(t, 200 + i * 700, 600) : 1]]; }), { h: 280, dehn: [], oben: [[oben, offen < 0 ? "t-z" : ""]] });
}
const wegPlus = (a, b) => b < 10 ? [a, auf(a), a + b] : [a, a + ab(b), a + b], wegMinus = (a, b) => b < 10 ? [a, ab(a), a - b] : [a, a - ab(b), a - b], ohneNull = o => o.filter((v, i) => !i || v !== o[i - 1]);
const sprungText = o => o.slice(1).map((v, i) => `${o[i]} ${v < o[i] ? "−" : "+"} ${Math.abs(v - o[i])} = ${v}`);
const rechnung = (a, z, b, mehr) => { const w = z === "+" ? a + b : a - b, o = ohneNull(z === "+" ? wegPlus(a, b) : wegMinus(a, b)), s = sprungText(o); return { was: "Nimm dir Zeit. Du kannst den Strich auch auf Papier zeichnen.", kurz: `${a} ${z} ${b}`, zeig: (i, t) => i ? spruenge(o, `${a} ${z} ${b} = ${w}`, t) : gross([[`${a} ${z} ${b} = ?`, "t-z"]]), film: 1900, frage: `Wie viel ist ${a} ${z} ${b}?`, wert: w, ok: `Zum Beispiel so: ${s.join(", dann ")}.`, fehler: [...mehr, [w + 10, z === "+" ? `Ein Zehner zu viel. ${s[0]}, dann nur noch ${w - o[1]} dazu.` : `Ein Zehner zu viel ist noch da. ${s[0]}, dann noch ${o[1] - w} weg.`], [w - 10, z === "+" ? "Ein Zehner fehlt. Aus den Einern ist ein neuer Zehner geworden." : "Ein Zehner zu wenig. Schau, wo du nach dem ersten Sprung stehst."], [w + 1, "Knapp daneben, eins zu viel. Zähl die Sprünge, nicht die Zahl, bei der du startest."], [w - 1, "Knapp daneben, eins zu wenig. Zähl die Sprünge, nicht die Zahl, bei der du startest."], [z === "+" ? a - b : a + b, z === "+" ? "Du hast abgezogen. Hier steht aber ein Plus." : "Du hast dazugezählt. Hier steht aber ein Minus."]], sonst: v => z === "+" && v < a ? `Es kommt etwas dazu. Das Ergebnis muss mehr als ${a} sein.` : z === "−" && v > a ? `Es kommt etwas weg. Das Ergebnis muss weniger als ${a} sein.` : `Mach zwei Sprünge. Der erste: ${s[0].split(" = ")[0]}.`, hilfen: s.map(x => x + ".") }; };
const ziehPaar = pruef => { let p; do p = pruef(); while (!p || FESTE.has(p.join(" "))); return p; };
const bis100 = a => ({ [110 - a]: `${a} + ${110 - a} = 110. Das ist ein Zehner zu viel. Nach dem ersten Sprung stehst du schon bei ${auf(a)}.` });
const SACHE = [["Du willst 100 Karten sammeln. # Karten hast du schon.", "Karten"], ["Im Saal sollen 100 Stühle stehen. # Stühle stehen schon da.", "Stühle"], ["Ein Akku ist zu # % geladen. Er soll auf 100 % kommen.", "%"], ["Ein Flur ist 100 Bretter lang. Auf # Brettern liegt schon Teppich.", "Bretter"]];
const ARTEN = {
  hundert(gefuehrt) { let a; do a = zw(12, 88); while (a % 10 === 0 || NIE.includes(a)); const z = auf(a), w = 100 - a, o = ohneNull([a, z, 100]), s = `${z - a} + ${100 - z} = ${w}`, F = [[110 - a, bis100(a)[110 - a]], [90 - a, `${a} + ${90 - a} = 90. Es fehlt noch ein Zehner.`], [100 - z, `Von ${z} bis 100 sind es ${100 - z}. Der erste Sprung von ${a} bis ${z} fehlt noch.`], [w + 1, "Eins zu viel. Zähl die Sprünge, nicht die Zahl, bei der du startest."], [w - 1, "Eins zu wenig. Rechne den ersten Sprung noch einmal."]];
    const [was, ding] = wuerfel(SACHE);
    return { was: was.replace("#", a), kurz: `${a} + ? = 100`, film: 1900, zeig: (i, t) => i === "ende" ? spruenge(o, `${a} + ${w} = 100`, t) : gefuehrt ? i ? spruenge(o, `${a} + ? = 100`, 9e3, -1, true) : spruenge(o, `von ${a} bis 100`, 9e3, 0) : gross([[`${a} + ? = 100`, "t-z"]]),
      teile: [...(gefuehrt ? [{ frage: `Spring zuerst zum nächsten Zehner. Wie viel fehlt von ${a} bis ${z}?`, einheit: ding, wert: z - a, ok: `${a} + ${z - a} = ${z}.`, fehler: [[z - a + 10, "Das ist ein Zehner zu viel."], [a % 10, `${a % 10} Einer sind schon da. Wie viele fehlen bis 10?`]], sonst: `${a % 10} und wie viel sind 10?`, hilfen: [`${a % 10} + ${z - a} = 10.`, `Also ${a} + ${z - a} = ${z}.`] }] : []),
        { frage: gefuehrt ? `Wie viel fehlt zusammen von ${a} bis 100?` : ding === "%" ? "Wie viel Prozent fehlen bis 100?" : `Wie viele ${ding} fehlen bis 100?`, einheit: ding, wert: w, ok: `${s}. Probe: ${a} + ${w} = 100.`, fehler: F, sonst: "Mach zwei Sprünge: erst zum nächsten Zehner, dann bis 100.", hilfen: [`Von ${a} bis ${z} sind es ${z - a}.`, `Von ${z} bis 100 sind es ${100 - z}.`, `${s}.`] }], ende: w }; },
  plusE() { const [a, , b] = ziehPaar(() => { const a = zw(14, 88), b = zw(4, 9); return a % 10 + b > 10 && a % 10 && [a, "+", b]; }); return rechnung(a, "+", b, []); },
  minusE() { const [a, , b] = ziehPaar(() => { const a = zw(21, 94), b = zw(4, 9); return a % 10 && a % 10 < b && [a, "−", b]; }); return rechnung(a, "−", b, [[ab(a) + b - a % 10, `Du hast ${b} − ${a % 10} gerechnet. ${b} sollen aber von ${a} weg. Geh erst zurück bis ${ab(a)}.`]]); },
  plusZ() { const [a, , b] = ziehPaar(() => { const a = zw(15, 68), b = zw(13, 57); return a % 10 + b % 10 > 10 && a + b < 100 && b % 10 < 9 && [a, "+", b]; }); return rechnung(a, "+", b, []); },
  minusZ() { const [a, , b] = ziehPaar(() => { const a = zw(41, 96), b = zw(13, 68); return a % 10 && a % 10 < b % 10 && a - b > 12 && b % 10 < 9 && [a, "−", b]; }); return rechnung(a, "−", b, [[ab(a) - ab(b) + b % 10 - a % 10, `Du hast bei den Einern ${b % 10} − ${a % 10} gerechnet. Es sollen aber ${b % 10} von ${a} weg. Rechne in Sprüngen: ${a} − ${ab(b)} = ${a - ab(b)}, dann noch ${b % 10} weg.`]]); },
  ausgleich() { const [a, z, b] = ziehPaar(() => { const v = wuerfel(["+", "−"]), b = wuerfel([18, 19, 28, 29, 39]), a = zw(33, 88); return a % 10 && (v === "+" ? a + b < 100 : a - b > 5) && [a, v, b]; }), c = auf(b), d = c - b, m = z === "+" ? a + c : a - c, w = z === "+" ? m - d : m + d, s = [`${a} ${z} ${c} = ${m}`, `${m} ${z === "+" ? "−" : "+"} ${d} = ${w}`], g = rechnung(a, z, b, [[z === "+" ? m + d : m - d, `Falsche Richtung. Mit ${c} hast du schon ${d} zu viel ${z === "+" ? "dazugetan. Nimm sie wieder weg" : "weggenommen. Gib sie zurück"}.`], [m, `${m} ist ${a} ${z} ${c}. Jetzt musst du noch ausgleichen.`]]);
    return { ...g, was: `${b} ist fast ${c}. Nutz das, wenn du magst.`, ok: `Zum Beispiel so: ${s.join(", dann ")}.`, sonst: `Rechne zuerst ${a} ${z} ${c}. Dann gleichst du aus.`, hilfen: [`${s[0]}.`, `${c} ist ${d} mehr als ${b}. Du hast also ${d} zu viel ${z === "+" ? "dazugetan" : "weggenommen"}.`, `${s[1]}.`] }; },
  unter() { let a, b; do { const z = zw(3, 9) * 10; a = z + zw(1, 6); b = z - zw(1, 5); } while (a - b < 3 || a === 83 && b === 78); const z = auf(b), w = a - b, [t, f, e] = wuerfel([[`Zwei Nachbarn sind ${a} und ${b} Jahre alt.`, "Wie viele Jahre ist der eine älter als der andere?", "Jahre"], [`Ada hat ${a} Punkte, Ben hat ${b} Punkte.`, "Wie viele Punkte hat Ada mehr als Ben?", "Punkte"], [`Eine Jacke kostet ${a} €, eine andere ${b} €.`, "Wie groß ist der Unterschied?", "€"]]);
    return { was: t, kurz: `${a} − ${b}`, einheit: e, film: 1900, zeig: (i, t) => i ? spruenge([b, z, a], `${a} − ${b} = ${w}`, t) : gross([[`${a} und ${b}`, ""], ["Unterschied: ?", "t-z"]]), frage: f, wert: w, ok: `Von ${b} bis ${z} sind es ${z - b}, bis ${a} noch ${a - z}. Zusammen ${w}.`, fehler: [[w + 1, "Du hast die Zahlen gezählt. Zähl die Sprünge dazwischen."], [w - 1, `Du hast nur die Zahlen dazwischen gezählt. Zähl die Sprünge von ${b} bis ${a}.`], [w + 10, "Ein Zehner zu viel. Zähl die zwei kleinen Sprünge zusammen."], [a + b, "Du hast zusammengezählt. Gefragt ist der Unterschied."]], sonst: `Spring von ${b} zuerst bis ${z}, dann bis ${a}.`, hilfen: [`Von ${b} bis ${z} sind es ${z - b}.`, `Von ${z} bis ${a} sind es ${a - z}.`, `${z - b} + ${a - z} = ${w}.`] }; },
  rueck() { const plus = Math.random() < .5; let x, b; do { x = zw(23, 78); b = zw(6, 19); } while (x % 10 === 0 || b === 10 || (plus ? x % 10 + b % 10 <= 10 : x % 10 >= b % 10)); const c = plus ? x + b : x - b, z = plus ? "+" : "−", u = plus ? "−" : "+", o = ohneNull(plus ? wegMinus(c, b) : wegPlus(c, b)), s = sprungText(o);
    return { was: `Rückwärts: Jemand denkt sich eine Zahl. ${plus ? `Er zählt ${b} dazu` : `Er nimmt ${b} weg`} und bekommt ${c}.`, kurz: `? ${z} ${b} = ${c}`, film: 1900, zeig: (i, t) => i ? spruenge(o, `${x} ${z} ${b} = ${c}`, t) : gross([[`? ${z} ${b} = ${c}`, "t-z"]]), frage: "Welche Zahl hat er sich gedacht?", wert: x, ok: `Geh den Weg zurück: ${c} ${u} ${b} = ${x}. Probe: ${x} ${z} ${b} = ${c}.`, fehler: [[plus ? c + b : c - b, plus ? `${c} ist schon mit den ${b}. Mach das Dazuzählen rückgängig.` : `Bei ${c} sind die ${b} schon weg. Mach das Wegnehmen rückgängig.`], [x + 10, `Prüf nach: ${x + 10} ${z} ${b} = ${plus ? c + 10 : c + 10}. Es soll ${c} herauskommen.`], [x - 10, `Prüf nach: ${x - 10} ${z} ${b} = ${c - 10}. Es soll ${c} herauskommen.`]], sonst: v => v >= 0 && v <= 100 && Number.isInteger(v) && (plus || v >= b) ? `Prüf nach: ${v} ${z} ${b} = ${plus ? v + b : v - b}. Es soll ${c} herauskommen.` : `${plus ? "Dazuzählen" : "Wegnehmen"} machst du mit ${plus ? "Wegnehmen" : "Dazuzählen"} rückgängig.`, hilfen: [`Mach es rückgängig: ${c} ${u} ${b}.`, `${s.join(", dann ")}.`] }; },
  geld() { const g = wuerfel([50, 100]); let p; do p = zw(g - 47, g - 6); while (p % 10 === 0 || NIE.includes(p)); const z = auf(p), w = g - p, o = ohneNull([p, z, g]); return { was: `Du kaufst für ${p} € ein und bezahlst mit einem ${g}-€-Schein.`, kurz: `${g} € − ${p} €`, einheit: "€", film: 1900, zeig: (i, t) => i ? spruenge(o, `${g} − ${p} = ${w}`, t) : gross([[`Preis ${p} €, gegeben ${g} €`, ""], ["Rückgeld: ?", "t-z"]]), frage: "Wie viel Rückgeld bekommst du?", wert: w, ok: `Von ${p} bis ${z} sind es ${z - p}${g > z ? `, bis ${g} noch ${g - z}` : ""}. Probe: ${p} + ${w} = ${g}.`, fehler: [[w + 10, `${p} + ${w + 10} = ${g + 10}. Das ist ein Zehner zu viel.`], [w - 10, `${p} + ${w - 10} = ${g - 10}. Es fehlt noch ein Zehner.`], [p + g, "Du hast zusammengezählt. Wie viel bekommst du zurück?"], [w + 1, "Eins zu viel. Zähl die Sprünge, nicht die Zahl, bei der du startest."]], sonst: `Ergänze von ${p} bis ${g}: erst zum nächsten Zehner.`, hilfen: [`Von ${p} bis ${z} sind es ${z - p}.`, g > z ? `Von ${z} bis ${g} sind es ${g - z}.` : "", `Zusammen ${w}.`] }; }
};
const PLAN = ["hundert*", "plusE", "rueck", "minusE", "hundert", "plusZ", "ausgleich", "unter", "minusZ", "geld"], wieder = [];
let richtig = 0, nr = 0, akt = null, soll = 0;
function naechste() {
  const i = wieder.findIndex(a => a !== akt); if (i >= 0 && nr % 2) return Object.assign(wieder.splice(i, 1)[0], { nochmal: true }); // nicht sofort, erst nach einer anderen Aufgabe
  let a; do { const k = PLAN[nr] || wuerfel(PLAN.slice(1)); a = ARTEN[k.replace("*", "")](k.endsWith("*")); } while (akt && a.kurz === akt.kurz); return a;
}
const standWieder = () => { const l = wieder.map(a => a.kurz); $("ueb-wieder").hidden = !l.length; $("ueb-wieder").textContent = "Kommt noch einmal: " + l.join(", "); };
function ueben() {
  const a = naechste(), teile = a.teile || [a], n = teile.length; akt = a; nr++; still(SU); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = (a.nochmal ? "Diese kennst du schon von vorhin. " : "") + a.was; standWieder();
  const alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false));
  folge($("a-ueben"), teile.map(s => ({ frage: s.frage, einheit: s.einheit || "", wert: s.wert, ok: s.ok, fehler: s.fehler.filter(f => f[1] && f[0] >= 0), sonst: s.sonst, hilfen: s.hilfen.filter(Boolean) })), { offen: true, ende: a.ende ?? null, zeig: i => { if (i < n) { soll = teile[i].wert; a.zeig(a.teile ? i : 0); } else spiel(SU, a.film, t => a.zeig(a.teile ? "ende" : 1, t)); }, dann: (verraten, daneben) => {
    if ((verraten || daneben) && (a.mal = (a.mal || 0) + 1) < 4) { wieder.push(a); standWieder(); } // höchstens dreimal, sonst hört es nie auf
    if (!verraten) richtig++; const st = richtig ? `Schon ${richtig} von 3 Aufgaben geschafft.` : "Dein Ziel: 3 richtige Aufgaben.";
    $("ueb-stand").textContent = verraten ? `Diese stand schon in der Hilfe. ${wieder.includes(a) ? "Sie kommt noch einmal. " : ""}${richtig < 3 ? st : ""}` : richtig >= 3 && wieder.length ? `${richtig} richtig. Was nicht gleich geklappt hat, kommt noch einmal dran.` : richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : st;
    if (richtig >= 3 && !wieder.length) fertigMit($("ueben")); if (richtig < 3 || wieder.length) $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn ---------- */
function saal(svg, dazu = 0, unten = "", t = 9e3) { // 10 Stühle in jeder Reihe
  const add = neuBild(svg, 60 + 10 * 33 + 60), stuhl = (i, f, u, dy) => { const x = 170 + (i % 10) * 38, y = 22 + Math.floor(i / 10) * 33 + dy; const g = add(el("g", { opacity: u })); g.append(kasten(x, y, 25, 20, { rx: 4, fill: f, stroke: RAND, "stroke-width": 2 }), kasten(x, y + 18, 25, 7, { rx: 2, fill: RAND })); };
  reihe(58).forEach(i => stuhl(i, BLAU, 1, 0)); reihe(dazu).forEach(k => { const w = weich(t, 300 + (k < 2 ? k * 300 : 1100 + Math.floor((k - 2) / 10) * 400), 350); if (w > 0) stuhl(58 + k, ORANGE, w, 30 * (1 - w)); });
  hoch(add, 22, 180, 150, "50", { kl: "t-gross", farbe: GR }); hoch(add, 188, 212, 150, "8", { kl: "t-gross", farbe: GR }); if (dazu) { const e = weich(t, 2900, 300); hoch(add, 220, 344, 150, "40", { kl: "t-klein", farbe: KL, u: e }); sicht(text(add, 610, 200, "+ 2", 36, "t-klein"), weich(t, 900, 200)); }
  text(add, 360, 410, unten, 40, "t-z"); name(svg, `58 Stühle in Reihen zu je 10. ${dazu ? `${dazu} kommen dazu.` : ""} ${unten}`);
}
saal($("b-erwisch-1"), 0, "58 da, 100 sollen es werden");
erwisch([["58 Stühle sind 5 volle Reihen mit je 10 und noch 8 einzelne Stühle.", "Diese Zeile stimmt. 50 und 8 sind 58."], ["In der angefangenen Reihe stehen 8 Stühle. Bis 10 fehlen 2.", "Diese Zeile stimmt. 8 + 2 = 10."], ["Mit den 2 dazu habe ich 60 Stühle.", "Diese Zeile stimmt. 58 + 2 = 60."], ["Von 60 bis 100 fehlen noch 50.", null], ["Also hole ich 2 + 50 = 52 Stühle.", "52 ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 4: "Von 60 bis 100 fehlen noch 40.", 5: "" }, tipp: "Rechne bei jeder Zeile mit Plus nach, ob es aufgeht.", ok: "60 + 50 sind 110. Er hat noch von der alten 50 aus gerechnet. Nach dem ersten Sprung steht er aber schon bei 60." });
folge($("a-erwisch-2"), [{ frage: "Wie viele Stühle muss er holen?", einheit: "Stühle", wert: 42, ok: "58 + 2 = 60 und 60 + 40 = 100. Zusammen 42. Probe: 58 + 42 = 100.", fehler: [[52, "Das sagt der Professor. 58 + 52 sind aber 110."], [40, "Von 60 bis 100 sind es 40. Die 2 vom ersten Sprung fehlen noch."], [32, "58 + 32 = 90. Es fehlt noch ein Zehner."], [43, "Eins zu viel. 58 + 43 = 101."], [48, "58 + 48 = 106. Von 8 bis 10 fehlen nur 2."]], sonst: "Erst von 58 bis 60, dann von 60 bis 100.", hilfen: ["Von 58 bis 60 sind es 2.", "Von 60 bis 100 sind es 40.", "2 + 40 = 42."] }], { zeig: i => i ? spiel($("b-erwisch-2"), 3300, t => saal($("b-erwisch-2"), 42, "58 + 42 = 100", t)) : saal($("b-erwisch-2"), 0, "58 + ? = 100") });

/* ---------- 10 Schluss: Das Stück passt, der Rest hängt an der Wand ---------- */
async function szenePasst() {
  const svg = $("b-ende"), blase = $("blase-ende"), lauf = (laeufe.get(svg) || 0) + 1; laeufe.set(svg, lauf); const alt = () => laeufe.get(svg) !== lauf || !svg.getBoundingClientRect().height, zeit = zeitlauf(alt), P = p => profAn ? p : null, SPRUCH = "„Zehn Bretter zu viel. Die hängen jetzt an der Wand. Dort passt es.“";
  const sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = !profAn; blase.style.setProperty("--sp", "46%"); };
  svg.closest(".rahmen").classList.add("klebt"); const ende = () => { flur(svg, { neu: 37, text47: true, drei: true, haengt: 1, prof: P("stolz"), px: 48 }); name(svg, "63 Bretter blauer Teppich und 37 Bretter oranger Teppich liegen flach. Das abgeschnittene Stück, 10 Bretter lang, hängt an der Wand. Professor Daumen steht stolz daneben."); };
  if (!ruhig) { await warte(600); if (alt()) return;
    await zeit(1700, u => flur(svg, { neu: 37 * u, rolle: u < 1 ? [63 + 37 * u, 18 * (1 - u) + 5] : null, text47: u > .7, drei: true, px: 53 + 24 * u, prof: P(["geht", { schritt: u * 16, arm: [70, 60], arm2: [60, 50] }]) })); if (alt()) return; await warte(300);
    await zeit(1000, u => flur(svg, { neu: 37, text47: true, drei: true, haengt: Math.max(.01, Math.min(u * u * (3 - 2 * u), .999)), px: 77, prof: P(["steht", { arm: [130 + 30 * u, 150 + 20 * u, 1.2] }]) })); if (alt()) return;
    await zeit(900, u => flur(svg, { neu: 37, text47: true, drei: true, haengt: 1, px: 77 - 29 * u, blick: -1, prof: P(["steht", { schritt: u * 11 }]) })); if (alt()) return; }
  sag(SPRUCH); ende();
}
folge($("a-ende"), [
  { frage: "Wie viele Bretter fehlen von 63 bis 100?", einheit: "Bretter", wert: 37, ok: "Von 63 bis 70 sind es 7, bis 100 noch 30. Zusammen 37.", fehler: [[47, "Das hat der Professor auch gesagt. 63 + 47 sind aber 110. Nach dem ersten Sprung stehst du schon bei 70. Wie weit ist es von dort bis 100?"], [30, "Von 70 bis 100 sind es 30. Der erste Sprung von 63 bis 70 fehlt noch."], [27, "63 + 27 = 90. Es fehlt noch ein Zehner."], [38, "Eins zu viel. 63 + 38 = 101. Zähl die Sprünge."], [43, "63 + 43 = 106. Von 3 bis 10 fehlen 7, nicht 3."]], sonst: "Spring zuerst zum nächsten Zehner, dann bis 100.", hilfen: ["Von 63 bis 70 sind es 7.", "Von 70 bis 100 sind es 30.", "7 + 30 = 37."] },
  { frage: "Das orange Stück ist 47 Bretter lang. Gebraucht werden 37. Wie viele Bretter muss er abschneiden?", einheit: "Bretter", wert: 10, ok: "47 − 37 = 10. Genau ein Zehner war zu viel. Er hatte 60 + 40 = 100 gerechnet und danach noch 3 + 7 = 10 dazugenommen. Zusammen waren das 110.", fehler: [[37, "37 Bretter sollen liegen bleiben. Gefragt ist, was übrig ist."], [84, "Du hast zusammengezählt. Gefragt ist der Unterschied."], [11, "Zähl die Sprünge von 37 bis 47."], [9, "Zähl die Sprünge von 37 bis 47."], [1, "1 Zehner, ja. Wie viele Bretter sind das?"]], sonst: "Wie groß ist der Unterschied zwischen 37 und 47?", hilfen: ["Die Einer sind gleich: 7 und 7. Nur die Zehner sind verschieden.", "47 − 37 = 10."] }],
  { zeig: i => { const s = $("b-ende"); $("ende-titel").textContent = i ? "Wie viel schneidet der Professor ab?" : "Wie viele Bretter sind noch frei?"; if (i < 2) flur(s, { rolle: [67.5, ROLL], frage: i ? "37" : "?", notiz: i ? "oranges Stück: 47 Bretter" : "" }); if (i === 2) { $("text-ende").hidden = true; $("schluss").hidden = false; szenePasst(); } } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-zaehlen-1", { gesicht: "verlegen", satz: "„Mein Zaun hat vier Pfosten. Das Ende halte ich selbst.“" });
nachAntwort("a-ausgleich-2", { gesicht: "erschrocken", satz: "„Man bekommt den Euro zurück? Ich habe immer noch einen dazugelegt.“" });
nachAntwort("a-erwisch-2", { gesicht: "verlegen", seite: "links", satz: "„Zehn Stühle standen im Flur. Auf der Falte.“" });
starten();

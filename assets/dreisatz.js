"use strict";
/* Lektion Dreisatz: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Rechts steht, wonach gefragt wird (blau), links das andere (orange). Das Gesuchte ist lila. */
const TEXT = "var(--text)", PAP = "var(--papier)", ORANGE = "var(--klein)", BLAU = "var(--gross)", ZF = "var(--z)", GRUEN = "var(--gut)", LEISE = "var(--leise)", NB = "\u00a0";
const leer = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const mix = (p, q, u) => p + (q - p) * u, bis = n => Array.from({ length: n }, (_, i) => i);
const rechteck = (x, y, width, height, attr) => el("rect", { x, y, width, height, ...attr });
const scheibe = (cx, cy, r, attr) => el("circle", { cx, cy, r, ...attr });
const gruppe = (tr, innen, attr = {}) => { const g = el("g", { transform: tr, "stroke-linecap": "round", "stroke-linejoin": "round", ...attr }); g.innerHTML = innen; return g; };
/* Text mit fester Größe, für Schilder und Anzeigen */
const fest = (p, t, px, f = "#24221f", anker = "middle") => { const e = schrift(p, t, "", anker); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; return e; };
const zz = n => zahl(n, 2), eur = n => (Number.isInteger(rund(n)) ? zahl(n) : rund(n).toFixed(2).replace(".", ",")) + NB + "€";
const ggt = (a, b) => b ? ggt(b, a % b) : a;

/* Maßlinie waagrecht mit Text darunter */
function mass(add, x1, x2, y, text, kl = "", f = TEXT) { const s = { stroke: f, "stroke-width": 3 }; add(linie([x1, y], [x2, y], s)); for (const x of [x1, x2]) add(linie([x, y - 9], [x, y + 9], s)); if (text) add(schrift([(x1 + x2) / 2, y + 30], text, kl)); }

/* ---------- Die Tabelle mit Pfeilen ----------
   kopf: [links, rechts]; zeilen: [[links, rechts], …]; links, rechts: Rechnung am Pfeil von Zeile i zu Zeile i + 1. "" = nur der Pfeil, "?" = gesucht.
   neu: Zeilen, deren rechter Wert erst mit der Zeit t erscheint. t: Zeit in ms, ohne t ist alles da. */
const DT = 1000;
function tafel(svg, { kopf, zeilen, links = null, rechts = null, neu = [], t = 1e6, titel = "" }) {
  const Y0 = titel ? 58 : 14, RH = 66, KH = 54, hoehe = Y0 + KH + RH * zeilen.length + 14, add = leer(svg, hoehe), A = 150, M = 360, B = 570, mitte = i => Y0 + KH + RH * (i + .5);
  if (titel) add(schrift([360, 30], titel)); const wo = (p, s, kl) => { if (s === null || s === undefined) return null; return add(schrift(p, s, s === "?" || /^\?/.test(s) ? "t-z" : kl)); };
  add(rechteck(A, Y0, B - A, KH, { fill: "var(--linie)", opacity: .45 }));
  add(rechteck(A, Y0, B - A, KH + RH * zeilen.length, { fill: "none", stroke: LEISE, "stroke-width": 3, rx: 4 })); add(linie([M, Y0], [M, Y0 + KH + RH * zeilen.length], { stroke: LEISE, "stroke-width": 3 }));
  bis(zeilen.length).forEach(i => add(linie([A, Y0 + KH + RH * i], [B, Y0 + KH + RH * i], { stroke: LEISE, "stroke-width": i ? 1.5 : 3 })));
  wo([(A + M) / 2, Y0 + KH / 2 + 2], kopf[0], "t-klein"); wo([(M + B) / 2, Y0 + KH / 2 + 2], kopf[1], "t-gross");
  zeilen.forEach(([l, r], i) => { wo([(A + M) / 2, mitte(i) + 2], l, "t-klein"); const e = wo([(M + B) / 2, mitte(i) + 2], r, "t-gross"); if (e && neu.includes(i)) e.setAttribute("opacity", weich(t, 650 + (i - 1) * DT, 350)); });
  for (const [liste, x, r, f] of [[links, A - 10, -1, ORANGE], [rechts, B + 10, 1, BLAU]]) if (liste) liste.forEach((s, i) => { if (s === null) return;
    const a = mitte(i) + 6, b = mitte(i + 1) - 6, k = { stroke: s === "?" ? ZF : f, "stroke-width": 4, fill: "none", "stroke-linecap": "round" };
    add(el("path", { d: `M${x} ${a}C${x + r * 46} ${a + 8} ${x + r * 46} ${b - 8} ${x + r * 3} ${b}`, ...k })); add(el("path", { d: `M${x + r * 17} ${b - 14}L${x + r * 3} ${b}L${x + r * 19} ${b + 6}`, ...k }));
    if (s) { const e = add(schrift([x + r * 46, (a + b) / 2 + 2], s, s === "?" ? "t-z" : "", r < 0 ? "end" : "start")); e.setAttribute("opacity", s === "?" ? 1 : weich(t, 200 + i * DT, 350)); } });
  return { add, mitte, A, M, B };
}
/* Nach der Antwort: erst die Rechnung an beiden Pfeilen, dann der Wert, Zeile für Zeile */
const tafelLauf = (id, o, ab = 0) => { const n = o.zeilen.length - 1; bewegung($(id), 700 + (n - ab) * DT, t => tafel($(id), { ...o, t: t + ab * DT })); };

/* ---------- Dinge ---------- */
const BREZE = "M-10 14C-7 6-3 2 0-2C5-9 4-17 12-17C20-17 22-6 20 2C17 14 8 19 0 19C-8 19-17 14-20 2C-22-6-20-17-12-17C-4-17-5-9 0-2C3 2 7 6 10 14";
const breze = (x, y, s = 1, w = 0) => gruppe(`translate(${x} ${y}) rotate(${w}) scale(${s})`, `<path d="${BREZE}" fill="none" stroke="#5e3413" stroke-width="9"/><path d="${BREZE}" fill="none" stroke="#b8702c" stroke-width="6"/><path d="M-14-15h.1M13-15h.1M-18 4h.1M18 4h.1M-7 16h.1M4 18h.1" stroke="#fff" stroke-width="2.6"/>`);
const EIS = ["#f4b6c4", "#b98a5e", "#f3e2a4", "#a9d8b8", "#c9b3e6"];
const kugel = (x, y, i, r = 40) => gruppe(`translate(${x} ${y})`, `<circle r="${r}" fill="${EIS[i % 5]}" stroke="#5c4a3c" stroke-width="3"/><path d="M${-r * .5}-${r * .35}q${r * .2}-${r * .3} ${r * .5}-${r * .35}" fill="none" stroke="#fff" stroke-width="5"/>`);
const kerze = (x, y, i) => gruppe(`translate(${x} ${y})`, `<rect x="-14" y="-14" width="28" height="54" rx="4" fill="${["#7fb3dc", "#e9a35f", "#94c794", "#d9a0c4"][i % 4]}" stroke="#3b3a38" stroke-width="3"/><path d="M0-14v-8" stroke="var(--text)" stroke-width="3"/><path d="M0-44Q10-31 0-22Q-10-31 0-44Z" fill="#f0a81c" stroke="#a8620a" stroke-width="2.5"/>`);
const los = (x, y) => gruppe(`translate(${x} ${y}) rotate(-6) scale(.68)`, `<rect x="-42" y="-24" width="84" height="48" rx="5" fill="#ffe08a" stroke="#7a5a10" stroke-width="3"/><path d="M-24-24v48" stroke="#7a5a10" stroke-width="2.5" stroke-dasharray="5 5"/><path d="M6-13l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#c22a22"/>`);
const keks = (x, y, r = 27) => gruppe(`translate(${x} ${y})`, `<circle r="${r}" fill="#d9a55c" stroke="#6b4417" stroke-width="3"/><path d="M-9-8h.1M8-10h.1M12 5h.1M-3 5h.1M-13 8h.1M3 15h.1" stroke="#4a2c10" stroke-width="7"/>`);
/* Kleine Person: Kopf, Rumpf, Beine. Füße bei y */
const mensch = (x, y, f = "#4a7fb5", s = 1, mehr = "") => gruppe(`translate(${x} ${y}) scale(${s})`, `<path d="M-6-24V-2M6-24V-2" stroke="#3b3a38" stroke-width="8"/><path d="M-13-58Q0-66 13-58L11-22H-11Z" fill="${f}" stroke="#3b3a38" stroke-width="2.5"/><circle cy="-76" r="13" fill="#f2c6a0" stroke="#3b3a38" stroke-width="2.5"/><path d="M-13-79Q0-96 13-79Q6-86 0-85Q-7-86-13-79Z" fill="#5b4030"/>${mehr}`);
const KLEIDER = ["#4a7fb5", "#c9713a", "#5c9a63", "#9a6bb0", "#c2606e", "#4f9a9a", "#b09a3c", "#7a7f8c"];
/* Der Professor im Bild: Füße bei x|y */
const prof = (x, y, s, h = "steht", tr = "") => gruppe(`translate(${x} ${y}) ${tr} scale(${s})`, profBild(h));

/* n Dinge in einer Reihe. je: Preis an jedem Ding, sichtbar bis zur Nummer da (Komma = wird gerade sichtbar) */
function reihe(add, { n, x, y, weit, ding, unten = 58, je = "", da = 0 }) { bis(n).forEach(i => { add(ding(x + i * weit, y, i)); if (je) { const e = add(schrift([x + i * weit, y + unten], je, "t-gross")); e.setAttribute("opacity", Math.min(Math.max(da - i, 0), 1)); } }); }

/* ---------- Aufgaben in Schritten ---------- */
/* Je Schritt ein eigenes Feld: basis-1, basis-2, … bild zeigt, was dieser Schritt fragt. Mit sprung: Wer gleich das Endergebnis eintippt, springt dorthin. Nur setzen, wenn die Überschrift schon nach dem Endergebnis fragt. */
function schritte(basis, liste, { ab = 1, von = liste.length + ab - 1, offen = false, sprung = false, dann } = {}) {
  const letzter = liste.length - 1, feld = i => $(`${basis}-${i + ab}`);
  const los = i => {
    const s = liste[i], ziel = feld(i); s.bild?.(); if (i || ab > 1) ziel.closest(".seite").querySelector(".rahmen").classList.add("klebt");
    aufgabe(ziel, { tol: .0041, ...s, frage: `<span class="schritt">Schritt ${i + ab} von ${von}</span>${s.frage}`, offen: offen || i < letzter, dann: () => {
      s.dann?.(); if (i < letzter) { los(i + 1); inSicht(feld(i + 1)); feld(i + 1).querySelector("input").focus({ preventScroll: true }); } else dann?.(); } });
    if (sprung && i < letzter) ziel.addEventListener("submit", e => {
      const z = liste[letzter], n = lies(ziel.querySelector("input").value); if (ziel.querySelector(".geloest") || !nahe(n, z.wert, .0041) || nahe(n, s.wert, .0041)) return;
      e.preventDefault(); e.stopPropagation(); ziel.innerHTML = `<p class="antwort ok">Du bist schon weiter. ${zz(z.wert)} ${z.einheit} gehört zum letzten Schritt.</p>`;
      los(letzter); const f = feld(letzter).querySelector("form"); f.querySelector("input").value = zahl(z.wert); f.requestSubmit();
    }, true);
  };
  los(0);
}
/* Rechnungen zum Antippen. fragen: [{ frage, chips: [[Text, Hinweis oder null]], ok, dann }], eine nach der anderen im selben Kasten */
function chips(ziel, fragen, { offen = false, dann, zaehlen = true, von = fragen.length } = {}) {
  const los = i => {
    const f = fragen[i], h = f.hilfe;
    f.bild?.(); ziel.innerHTML = `<div class="aufgabe"><p>${zaehlen && von > 1 ? `<span class="schritt">Schritt ${i + 1} von ${von}</span>` : ""}${f.frage}</p><div class="chips"></div>${h ? `<p><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></p>` : ""}<div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort"), hi = box.querySelector(".hilfe"), zeig = (t, art) => { aus.className = "antwort " + art; aus.innerHTML = t; inSicht(aus); };
    if (hi) hi.onclick = () => { zeig(`<p>${h}</p>`, "hinweis"); hi.parentNode.hidden = true; };
    for (const [t, hinweis] of f.chips) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".chips").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return; if (hinweis) return zeig(`<p>${hinweis}</p>`, "hinweis");
        box.classList.add("geloest"); b.classList.add("da"); if (hi) hi.parentNode.hidden = true; zeig(`<p><strong>Richtig.</strong> ${f.ok}</p>`, "ok"); f.dann?.();
        if (i < fragen.length - 1) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = "Weiter"; w.onclick = () => { los(i + 1); inSicht(ziel); }; aus.append(w); }
        else { if (!offen) geloest(ziel, aus); dann?.(); } }; }
  };
  los(0);
}
/* Tabelle zum Ausfüllen. zeilen: Text oder { wert, einheit, fehler, sonst, name } */
function fuellen(ziel, { frage, kopf, zeilen, hilfen, ok, dann }) {
  const zelle = c => typeof c === "string" ? c : `<input type="text" inputmode="decimal" autocomplete="off" aria-label="${c.name}">${NB}${c.einheit}`, loecher = zeilen.flat().filter(c => typeof c !== "string");
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form><table class="fuell"><tr><th scope="col">${kopf[0]}</th><th scope="col">${kopf[1]}</th></tr>${zeilen.map(z => `<tr>${z.map(c => `<td>${zelle(c)}</td>`).join("")}</tr>`).join("")}</table><div class="eingabe"><button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></div></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, felder = [...box.querySelectorAll("input")], aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); let stufe = 0, versuche = 0;
  const zeig = (t, art) => { aus.className = "antwort " + art; aus.innerHTML = t; inSicht(aus); }, mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; }, text = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  h.onclick = () => { mehr(); zeig(text(), "hinweis"); };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (box.classList.contains("geloest")) return; let erst = null, leerFeld = null; const t = [];
    felder.forEach((f, i) => { if (f.readOnly) return; const c = loecher[i], n = lies(f.value);
      if (isNaN(n)) { leerFeld ??= f; return; } if (nahe(n, c.wert, .0041)) { f.readOnly = true; return; }
      erst ??= f; const x = (c.fehler || []).find(x => nahe(n, x.wert, .0041)); t.push(`<p>${c.name}: ${x ? x.text : c.sonst}</p>`); });
    if (felder.every(f => f.readOnly)) { box.classList.add("geloest"); box.querySelector(".eingabe").hidden = true; zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); geloest(ziel, aus); dann?.(); return; }
    if (!erst) { leerFeld.focus(); return zeig(`<p>${felder.some(f => f.readOnly) ? "Bis hierher stimmt es. " : ""}Füll noch das leere Feld aus, zum Beispiel mit 7,5.</p>`, "hinweis"); }
    versuche++; let a = t.join(""); if (versuche >= 2) { mehr(); a += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + text(); } zeig(a, "hinweis"); erst.select();
  };
}
const F = (wert, text) => ({ wert, text });
const spricht = (blase, t) => { blase.textContent = t; blase.hidden = false; };

/* ---------- 1 Brezen: der Stand ---------- */
const BODEN = 392, PS = 1.36, BX = i => 292 + i * 62, BY = 226;
/* n: so viele Brezen liegen da. kasse: [Betrag, Wort, Farbe]. gruppen: 0 bis 1. weg: Brezen wandern an den Professor. */
function stand(svg, { n = 7, kasse = null, haltung = "steht", gruppen = 0, weg = 0 }) {
  const add = leer(svg, 410); add(rechteck(0, 0, 720, 410, { fill: "#fbf1dc" })); add(rechteck(0, BODEN - 12, 720, 40, { fill: "#d8c7a4" }));
  // Stand: Pfosten, Theke, Markise
  for (const x of [262, 700]) add(rechteck(x - 6, 60, 12, 320, { fill: "#8a5a30" }));
  add(rechteck(252, 250, 462, 130, { fill: "#b98350", stroke: "#5e3413", "stroke-width": 3 })); add(rechteck(244, 240, 476, 16, { fill: "#8a5a30" }));
  bis(8).forEach(i => add(el("path", { d: `M${244 + i * 59.5} 14h59.5v44q-29.75 26-59.5 0z`, fill: i % 2 ? "#fff" : "#c8402f", stroke: "#5e3413", "stroke-width": 2 })));
  add(rechteck(284, 92, 196, 96, { fill: "#2f3a35", stroke: "#8a5a30", "stroke-width": 6, rx: 4 })); add(fest([382, 122], "3 Brezen", 34, "#fff")); add(fest([382, 162], "4,50" + NB + "€", 38, "#ffe08a"));
  add(rechteck(516, 92, 172, 96, { fill: "#1d2320", stroke: "#625d55", "stroke-width": 5, rx: 8 })); if (kasse) { add(fest([602, 122], kasse[0], 38, "#fff")); add(fest([602, 163], kasse[1], 30, kasse[2])); } else add(fest([602, 141], "Kasse", 32, "#b9b2a6"));
  if (gruppen) { const o = gruppen; [[0, 2, "4,50" + NB + "€"], [3, 5, "4,50" + NB + "€"], [6, 6, "?"]].forEach(([a, b, t], i) => { const u = Math.min(Math.max(o * 3 - i, 0), 1); if (!u) return; const g = add(el("g", { opacity: u })), x1 = BX(a) - 26, x2 = BX(b) + 26, s = { stroke: "#fff", "stroke-width": 4 }; g.append(linie([x1, 276], [x2, 276], s), linie([x1, 266], [x1, 286], s), linie([x2, 266], [x2, 286], s), fest([(x1 + x2) / 2, 314], t, 36, "#fff")); }); }
  const px = 128;
  const arme = weg ? ["steht", { arm: [92, 92, 1.5], arm2: [-92, -92, 1.5], gesicht: weg === 1 ? "stolz" : "freundlich" }] : haltung;
  const ZIEL = [[-24, -78], [-44, -78], [-64, -78], [26, -78], [46, -78], [66, -78], [0, -150]];
  add(gruppe(`translate(${px} ${BODEN}) scale(${PS})`, profBild(arme)));
  bis(Math.ceil(n)).forEach(i => { const u = i < Math.floor(n) ? 1 : n - i, v = weg ? weich(weg * 2400, i * 230, 700) : 0, z = [px + ZIEL[i][0] * PS, BODEN + ZIEL[i][1] * PS]; const x = mix(BX(i), z[0], v), y = mix(BY - 130 * (1 - u) * (1 - u), z[1], v) - 60 * Math.sin(v * Math.PI); add(breze(x, y, mix(1.28, .86, v))); });
}
const ZUWENIG = ["8,50" + NB + "€", "zu wenig", "#ff9a8a"];
/* ---------- 1 Für jede Breze 1 € (Film) ----------
   Gezeichnet in Bögen von 390 Punkten Breite. Er legt für jede der vier Brezen mehr nur 1 €.
   Eine Breze kostet 1,50 €: Die Verkäuferin beißt darum von jeder ein Drittel ab. Der richtige Preis ist nie zu lesen. */
const brezenfilm = (() => {
  const RAND = "#3b2c21", LILA = "#8a1660", D = "#24221f", BLAU = "#1259a8", ROT = "#c22a22";
  const gruppe = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, flaeche = (d, fill, a = {}) => el("path", { d, fill, ...a }), zug = (d, st = RAND, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const kasten = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), schrift2 = (x, y, t, gr = 16, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  const striche = (farbe, w, ...d) => gruppe({}, ...d.map(p => zug(p, farbe, w)));
  { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779", br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; Object.assign(PROFFIGUR.GESICHT, { augenhoch: a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7), ratlos: `<ellipse cx="-9.8" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="-11" cy="-114" r="2" fill="#1d1a19"/><ellipse cx="4" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="2.6" cy="-114" r="2" fill="#1d1a19"/>` + s("M-15-122.4l7-1.6M.4-128.4q4.4-3 8 .4", G, 2.6) + s("M-8.4-97.4q3-3 5.6-.6t5.6-1.6", R, 1.9) }); }
function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
  const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
  const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
  if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
}
const HEMD = ["#2f9c57", "#e8730c", "#3f8fd2", "#b04a9c", "#d6402b", "#2a9a9a"], HAAR = ["#6d431a", "#2b211b", "#c98a2c", "#8b3a1c"];
function mensch({ x, y, gr = 100, nr = 0, helfer = false, zeigt = false, spiegel = false, mund = "froh", haelt = false, arm }) {
  const m = gr / (helfer ? 112 : 102), k = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": Math.max(1.6, .55 / m) });
  k.append(zug("M-7 0V-34M7 0V-34", helfer ? "#37312e" : "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", helfer ? "#f3f1ec" : HEMD[nr % 6]));
  if (helfer) k.append(flaeche("M-14-36Q-14-66-5-69L-3-36ZM14-36Q14-66 5-69L3-36Z", "#ff7a1a"));
  k.append(zug(`M-11-60L${arm || (haelt ? "-2-46L34-54" : "-24-42")}M11-60L${zeigt ? "36-84" : haelt ? "36-62" : "24-42"}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }));
  k.append(helfer ? flaeche("M-15-88Q-14-108 0-108Q14-108 15-88H24Q25-83 18-83H-15Z", "#d6402b") : flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", HAAR[(nr * 7 + 1) % 4]));
  for (const p of [-5, 5]) k.append(el("circle", { cx: p + (zeigt ? 2 : 0), cy: -82, r: 1.7, fill: "#1d1a19", stroke: "none" })); k.append(zug({ froh: "M-5-75.5Q0-72 5-75.5", ernst: "M-4-75H5", traurig: "M-5-74Q0-77.5 5-74", offen: "M-1-75.5a2.4 2.6 0 1 0 3 0z" }[mund], RAND, 1.6));
  return k;
}
function kind({ blick = [0, 0], spiegel = false, ...o }) {
  const m = (o.gr || 100) / 102, g = gruppe({ transform: `translate(${o.x} ${o.y}) scale(${spiegel ? -m : m} ${m})` });
  for (const p of [-5.6, 5.6]) g.append(el("circle", { cx: p + (o.zeigt ? 1 : 0), cy: -83, r: 4.3, fill: "#fff", stroke: RAND, "stroke-width": 1 }), el("circle", { cx: p + (o.zeigt ? 1 : 0) + blick[0] * 2.4, cy: -83 + blick[1] * 2.4, r: 2, fill: "#1d1a19" }));
  g.append(...[-7, 7].map(p => zug(`M${p}-2H${p - 6}`, "#37312e", 7)));
  return gruppe({}, mensch({ ...o, spiegel }), g);
}
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...t) { const g = gruppe({ opacity: op }); gedankenblase(e => g.append(gruppe({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...t); return g; }
  const mix = (a, b, u) => a + (b - a) * u, blass = (op, ...t) => gruppe({ opacity: op }, ...t);
  function buehne(svg) { svg.setAttribute("viewBox", "0 0 720 552"); const g = gruppe({ transform: `scale(${720 / 390})` }); svg.replaceChildren(g); return e => (g.append(e), e); }
  const brot = breze, BX = i => 134 + i * 38, BY = 164, geld = (x, y, u = 1) => blass(Math.min(1, u * 3), el("circle", { cx: x, cy: y, r: 13.5, fill: "#f0c04a", stroke: "#8a6414", "stroke-width": 2 }), schrift2(x, y + .5, "1 €", 14, "#4a3206"));
  /* Breze, von der rechts unten ein Drittel fehlt. biss: 0 bis 1 */
  let nr = 0;
  const stueck = (x, y, s, biss = 0, w = 0) => { if (biss <= 0) return brot(x, y, s, w); const id = "biss" + (nr = (nr + 1) % 90), m = el("mask", { id, maskUnits: "userSpaceOnUse", x: -40, y: -40, width: 80, height: 80 }); m.append(kasten(-40, -40, 80, 80, "#fff")); for (const [p, q, r] of [[24, 14, 13], [12, 25, 12], [27, 0, 10], [25, 26, 13]].slice(0, Math.ceil(biss * 4))) m.append(el("circle", { cx: p, cy: q, r, fill: "#000" })); return gruppe({ transform: `translate(${x} ${y}) scale(${s}) rotate(${w})` }, m, gruppe({ mask: `url(#${id})` }, brot(0, 0, 1))); };
  const kruemel = (x, y, u) => gruppe({ opacity: 1 - u * .6 }, ...[[-14, 9, 2], [-6, 16, 2.6], [5, 12, 1.8], [13, 18, 2.4], [18, 7, 1.7], [-20, 19, 1.8]].map(([a, c, r]) => el("circle", { cx: x + a * (.5 + u), cy: y + c * u * 2.2, r, fill: "#b8702c" })));
  const laden = () => { const g = gruppe({}, kasten(0, 0, 390, 300, "#fbf1dc"), kasten(0, 238, 390, 62, "#d8c7a4")); for (let i = 0; i < 7; i++) g.append(flaeche(`M${i * 56} 0h56v16q-28 14-56 0z`, i % 2 ? "#fff" : "#c8402f", { stroke: "#5e3413", "stroke-width": 1.4 })); return g; };
  const theke = () => gruppe({}, kasten(114, 210, 276, 48, "#b98350", { stroke: "#5e3413", "stroke-width": 2 }), flaeche("M122 144H390V213H103Z", "#dcb07a", { stroke: "#5e3413", "stroke-width": 2 }));
  /* Klammer unter den Brezen a bis b mit Preis */
  const klammer = (a, b, t, f = D, gr = 21, y = 187) => gruppe({}, zug(`M${BX(a) - 16} ${y - 4}v5H${BX(b) + 16}v-5`, f, 2.6), schrift2((BX(a) + BX(b)) / 2, y + 13, t, gr, f));
  /* Verkäuferin hinter der Theke. hand: [x, y] im Bild, backen: volle Backen */
  const frau = ({ x = 306, blick = [0, .8], mund = "froh", hand, isst = 0, voll = 0 }) => { const m = 176 / 102, y = 252, g = gruppe({}, kind({ x, y, gr: 176, nr: 5, blick, mund, arm: hand ? "-11-60" : undefined })), o = gruppe({ transform: `translate(${x} ${y}) scale(${m})` }); o.append(flaeche("M-11-62L-9-36H9L11-62Q0-56-11-62Z", "#fff", { stroke: RAND, "stroke-width": 1.2 }), flaeche("M-13-98Q-20-112-6-113Q0-120 7-113Q20-111 13-98Q0-104-13-98Z", "#fff", { stroke: RAND, "stroke-width": 1.4 }));
    if (voll) { const k = 1 + .14 * Math.sin(isst / 70); o.append(...[-8.5, 8.5].map(p => el("ellipse", { cx: p, cy: -76, rx: 5.4 * voll * k, ry: 5 * voll / k, fill: "#f2c6a0", stroke: "#8a5a3c", "stroke-width": .8 }))); }
    g.append(o); return g; };
  /* Ihr Arm liegt vor der Theke, damit man sieht, wer zugreift */
  const greift = ([hx, hy], x = 306) => gruppe({}, zug(`M${x - 19} 150Q${mix(x - 19, hx, .4) - 14} ${Math.max(150, hy) + 6} ${hx} ${hy}`, RAND, 14), zug(`M${x - 19} 150Q${mix(x - 19, hx, .4) - 14} ${Math.max(150, hy) + 6} ${hx} ${hy}`, "#f2c6a0", 11));
  const er = o => professor({ x: 58, y: 250, gr: 156, spiegel: true, ...o }), reihe = (n, bisse = []) => gruppe({}, ...Array.from({ length: n }, (_, i) => stueck(BX(i), BY, .68, bisse[i] || 0)));
  return {
    frage(svg, t) { // 3 Brezen kosten 4,50 €. Er will 7. Was kosten sie?
      const add = buehne(svg), op = weich(t, 500, 250); add(laden()); add(frau({ blick: [-.9, .1] })); add(theke()); add(reihe(3)); add(klammer(0, 2, "4,50 €")); add(er({ gesicht: "augenhoch" }));
      if (op) add(denkblase({ x: 4, y: 18, b: 214, h: 66, kopf: [66, 96], op }, schrift2(46, 51, "7", 34), brot(82, 51, .95), schrift2(118, 50, "=", 30), schrift2(168, 51, "? €", 34, LILA)));
    },
    legen(svg, t) { // Sie legt vier dazu. Er legt für jede 1 € hin
      const add = buehne(svg), n = Math.min(4, t / 640), k = Math.floor(n), q = n - k, h = k < 4 ? weich(q, 0, .35) : 1, g = k < 4 ? weich(q, .45, .3) : 0, ziel = BX(3 + Math.min(k, 3)); add(laden()); add(frau({ blick: [-.2, .9], hand: k < 4 ? [mix(270, ziel, h), mix(130, BY - 8, h)] : undefined })); add(theke()); add(reihe(3 + k)); if (k < 4 && q > .02) { const hx = mix(270, ziel, h), hy = mix(132, BY, h); if (q < .5) add(greift([hx, hy - 8])); add(stueck(hx, hy, .68)); } add(klammer(0, 2, "4,50 €"));
      for (let i = 0; i < k; i++) add(geld(BX(3 + i), 194)); if (g) add(geld(mix(120, ziel, g), mix(176, 194, g) - 26 * Math.sin(g * Math.PI), g)); add(er({ gesicht: "stolz", greift: [104 + 14 * Math.sin(g * Math.PI), 178] }));
    },
    still(svg, t) { // Sie schaut auf das Geld, dann auf ihn
      const add = buehne(svg); add(laden()); add(frau({ blick: t < 650 ? [-.2 - .5 * Math.sin(t / 100), .95] : [-.95, .1], mund: "ernst" })); add(theke()); add(reihe(7)); add(klammer(0, 2, "4,50 €")); for (let i = 3; i < 7; i++) add(geld(BX(i), 194)); add(er({ gesicht: "stolz" }));
    },
    beissen(svg, t) { // Für 1 € gibt es nur ein Stück: Sie beißt von jeder ab
      const add = buehne(svg), START = [0, 1500, 2400, 3050, 3600]; let k = 0; while (k < 4 && t >= START[k + 1]) k++; const d = k < 4 ? START[k + 1] - START[k] : 1, q = k < 4 ? (t - START[k]) / d : 1, X = BX(3 + Math.min(k, 3)), auf = weich(q, .05, .25) - weich(q, .72, .22), hx = mix(X, 292, auf), hy = mix(BY, 122, auf), biss = q > .42 ? 1 : 0, bisse = [0, 0, 0, ...[0, 1, 2, 3].map(i => i < k ? 1 : 0)];
      add(laden()); add(frau({ blick: [-.8, k < 4 && auf > .5 ? .4 : .2], mund: k < 4 && auf > .7 && !biss ? "offen" : "ernst", hand: k < 4 ? [hx - 4, hy + 6] : undefined, isst: t, voll: Math.min(1, (k + biss) * .34) })); add(theke()); for (let i = 0; i < 7; i++) if (i !== 3 + k) add(stueck(BX(i), BY, .68, bisse[i])); if (k < 4) { add(greift([hx - 13, hy + 10])); add(stueck(hx, hy, mix(.68, .95, auf), biss)); add(zug(`M${hx - 15} ${hy + 8}l7 2`, "#f2c6a0", 7)); if (q > .42 && q < .8) add(kruemel(302, 126, (q - .42) / .38)); if (q > .42 && q < .62) add(striche("#e0a800", 3.5, "M330 100l10-8", "M334 114h12", "M282 96l-8-9")); }
      add(klammer(0, 2, "4,50 €")); for (let i = 3; i < 7; i++) add(geld(BX(i), 194)); add(er({ gesicht: t < 550 ? "stolz" : "erschrocken" }));
    },
    vergleich(svg, t) { // Nah: Für 1 € bekommt er weniger als eine ganze Breze
      const add = buehne(svg), w = 5 * Math.sin(t / 260); add(kasten(0, 0, 390, 300, "#fbf1dc")); add(kasten(0, 238, 390, 62, "#d8c7a4")); add(professor({ x: 82, y: 372, gr: 320, spiegel: true, gesicht: "ratlos", greift: [196, 166] })); add(stueck(222, 122, 2.1, 1, w)); add(geld(222, 200)); add(zug("M202 160l10 -3M201 168l11 0", "#f2c6a0", 12)); add(brot(334, 122, 2.1)); if (t < 500) add(kruemel(240, 150, t / 500));
    },
    schluss(svg, t = 9e3) { // Vier ganze Brezen kommen auf die Theke. Was kosten alle 7?
      const add = buehne(svg), h = weich(t, 0, 500), op = weich(t, 650, 250); add(laden()); add(frau({ blick: [-.95, .1], voll: .8, isst: t < 2000 ? t : 0 })); add(theke()); add(reihe(3)); if (h < 1) { add(greift([BX(3) - 12, BY + 10 - 34 * (1 - h)])); add(kasten(BX(3) - 20, BY - 34 * (1 - h) - 16, 154, 32, "#f4ead6", { rx: 6, stroke: RAND, "stroke-width": 1.6 })); } for (let i = 3; i < 7; i++) add(brot(BX(i), BY - 34 * (1 - h), .68)); add(klammer(0, 2, "4,50 €", D, 21)); add(er({ gesicht: "verlegen", greift: [98, 150] })); add(stueck(100, 146, .68, 1, -10));
      if (op) add(blass(op, zug(`M${BX(0) - 18} 140v-7H${BX(6) + 18}v7`, LILA, 4), gruppe({}, kasten(164, 84, 98, 42, "#fff", { rx: 8, stroke: LILA, "stroke-width": 3 }), schrift2(213, 106, "? €", 32, LILA)), zug("M213 126v7", LILA, 4)));
    }
  };
})();
async function szeneBrezen(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Auf der Theke liegen 3 Brezen für 4,50 Euro. Professor Daumen will 7 Brezen. Die Verkäuferin legt vier dazu, und er legt für jede davon nur 1 Euro hin. Sie schaut auf das Geld. Dann beißt sie von jeder dieser vier Brezen ein Stück ab. Er hält eine angebissene Breze neben eine ganze. Am Ende liegen 7 ganze Brezen da, der Preis hat ein Fragezeichen."></svg>'; const svg = ziel.firstChild;
  if (ruhig) { brezenfilm.schluss(svg); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const v = Math.min(Math.max(t - t0, 0), ms); f(v); v < ms && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  for (const [ms, bild] of [[3400, "frage"], [2900, "legen"], [1300, "still"], [3500, "beissen"], [2100, "vergleich"], [2200, "schluss"]]) { await lauf(ms, t => brezenfilm[bild](svg, t)); if (alt()) return; }
  fertig();
}
const NACHFILM = { kasse: ZUWENIG, haltung: "verlegen" };
stand($("b1"), NACHFILM); beimZeigen["brezen-1"] = einmal(filmBuehne($("brezen-1"), szeneBrezen));
auswahl($("a-b1"), { frage: "Kosten 7 Brezen mehr oder weniger als 9 €?", antworten: [
  ["weniger als 9 €", false, "3 Brezen kosten 4,50 €. Und noch einmal 3 Brezen kosten wieder 4,50 €. Wie viel ist das zusammen für 6 Brezen?"],
  ["genau 9 €", false, "9 € kosten 6 Brezen: 4,50 € + 4,50 €. Der Professor will aber 7."],
  ["mehr als 9 €", true, "3 Brezen und noch einmal 3 Brezen: 4,50 € + 4,50 € = 9 €. Das sind erst 6 Brezen. Die siebte kommt noch dazu. Wie viel genau, rechnest du am Ende aus."]],
  dann: () => { // ohne bewegung(): Der Wiederholknopf vom Film bleibt stehen
    $("b1").closest(".rahmen").classList.add("klebt"); if (ruhig) return stand($("b1"), { ...NACHFILM, gruppen: 1 });
    const t0 = performance.now() + 700; requestAnimationFrame(function s(t) { const u = Math.min(Math.max((t - t0) / 1800, 0), 1); stand($("b1"), { ...NACHFILM, gruppen: u }); if (u < 1) requestAnimationFrame(s); }); } });

/* ---------- 2 Erst eine, dann viele ---------- */
const X3 = [110, 104];
function eisbild({ schritt, je = 0, je5 = 0, summe = false }) {
  const add = leer($("e1"), schritt === 1 ? 282 : 350); reihe(add, { n: 3, x: 70, y: 56, weit: X3[1], ding: kugel, je: "2" + NB + "€", da: je, unten: 0 }); add(schrift([366, 58], "3 Kugeln: 6" + NB + "€", "", "start"));
  add(linie([20, 128], [700, 128], { stroke: "var(--linie)", "stroke-width": 3 }));
  if (schritt === 1) { add(kugel(70, 210, 0)); add(schrift([366, 212], je ? "1 Kugel: 2" + NB + "€" : "1 Kugel: ?", je ? "t-gross" : "t-z", "start")); }
  else { reihe(add, { n: 5, x: 70, y: 204, weit: 104, ding: kugel, je: "2" + NB + "€", da: je5, unten: 0 }); add(schrift([278, 310], summe ? "5 Kugeln: 10" + NB + "€" : "5 Kugeln: ?", summe ? "t-gross" : "t-z")); }
}
eisbild({ schritt: 1 });
schritte("a-e1", [{ bild: () => eisbild({ schritt: 1 }), frage: "Was kostet 1 Kugel?", einheit: "€", wert: 2, ok: "6 € auf 3 Kugeln verteilt: 6 : 3 = 2.", fehler: [F(3, "3 ist die Anzahl der Kugeln. Verteil die 6 € auf die 3 Kugeln."), F(18, "Du hast mal genommen. 1 Kugel muss weniger kosten als 3 Kugeln."), F(4, "Du hast 2 abgezogen: 2 Kugeln weniger, also 2 € weniger. Eine Kugel kostet aber nicht 1 €. Verteil die 6 € auf die 3 Kugeln.")], sonst: "3 Kugeln kosten zusammen 6 €. Verteil die 6 € gleichmäßig auf die 3 Kugeln.", hilfen: ["Alle Kugeln kosten gleich viel. Teile den Preis auf 3 Kugeln auf.", "6 : 3 = 2."], dann: () => {} },
  { bild: () => eisbild({ schritt: 2, je: 3 }), frage: "Was kosten 5 Kugeln?", einheit: "€", wert: 10, ok: "Jede der 5 Kugeln kostet 2 €: 5 · 2 = 10.", fehler: [F(8, "Du hast 2 € dazugezählt. Es sind 2 Kugeln mehr, und jede kostet 2 €."), F(7, "Hier wird nicht zusammengezählt. Jede der 5 Kugeln kostet 2 €."), F(30, "6 € kosten 3 Kugeln, nicht eine. Eine Kugel kostet 2 €.")], sonst: "Eine Kugel kostet 2 €. Du kaufst 5 davon.", hilfen: ["Eine Kugel kostet 2 €. 5 Kugeln kosten 5-mal so viel.", "5 · 2 = 10."],
    dann: () => bewegung($("e1"), 2600, t => eisbild({ schritt: 2, je: 3, je5: Math.max(0, (t - 200) / 400), summe: t > 2300 })) }], { sprung: true });

/* ---------- 3 Die Pfeile ---------- */
const KARTEN = { kopf: ["Karten", "Preis"], zeilen: [["4", "12" + NB + "€"], ["1", "3" + NB + "€"], ["6", "18" + NB + "€"]] };
chips($("a-p1"), [
  { bild: () => tafel($("p1"), { ...KARTEN, links: ["?", ""], rechts: ["?", ""] }), frage: "Welche Rechnung passt an <strong>beide</strong> oberen Pfeile, links und rechts?", chips: [["− 3", "Links geht es: 4 − 3 = 1. Rechts nicht: 12 − 3 = 9, da steht aber 3. Such eine Rechnung, die links und rechts passt."], [": 4", null], ["− 9", "Rechts geht es: 12 − 9 = 3. Links nicht: Von 4 kannst du nicht 9 wegnehmen und 1 bekommen. Such eine Rechnung, die links und rechts passt."], ["· 4", "Mal 4 wäre der Weg nach oben, von 1 zu 4. Der Pfeil zeigt nach unten."]],
    ok: "4 : 4 = 1 und 12 : 4 = 3. Ein Viertel der Karten kostet ein Viertel vom Preis.", dann: () => bewegung($("p1"), 700, t => tafel($("p1"), { ...KARTEN, links: [": 4", ""], rechts: [": 4", ""], t })) },
  { bild: () => tafel($("p1"), { ...KARTEN, links: [": 4", "?"], rechts: [": 4", "?"] }), frage: "Welche Rechnung passt an <strong>beide</strong> unteren Pfeile?", chips: [["+ 5", "Links geht es: 1 + 5 = 6. Rechts nicht: 3 + 5 = 8, da steht aber 18. Such eine Rechnung, die links und rechts passt."], ["+ 15", "Rechts geht es: 3 + 15 = 18. Links nicht: 1 + 15 = 16, da steht aber 6."], [": 6", "Geteilt durch 6 macht die Zahl kleiner. Von 1 zu 6 wird sie größer."], ["· 6", null]],
    ok: "1 · 6 = 6 und 3 · 6 = 18. 6-mal so viele Karten kosten 6-mal so viel.", dann: () => { $("p1-merke").hidden = false; bewegung($("p1"), 1700, t => tafel($("p1"), { ...KARTEN, links: [": 4", "· 6"], rechts: [": 4", "· 6"], t: t + 700 })); } }]);

/* ---------- 4 Heft ---------- */
{ const add = leer($("h1a"), 236); reihe(add, { n: 4, x: 60, y: 60, weit: 76, ding: kerze }); add(schrift([366, 62], "4 Kerzen: 3,20" + NB + "€", "", "start")); reihe(add, { n: 7, x: 60, y: 176, weit: 60, ding: kerze }); add(schrift([486, 178], "7 Kerzen: ?", "t-z", "start")); }
$("heft-1").innerHTML = heftSchritte([["Schreib oben hin, worum es geht. Was gesucht ist, kommt nach rechts. Hier ist der Preis gesucht.", "Kerzen | Preis"], ["Schreib in die erste Zeile, was du weißt.", "4 | 3,20 €"], ["Rechne auf 1 Kerze. Links und rechts geteilt durch 4.", "1 | 3,20 € : 4 = 0,80 €"], ["Rechne auf 7 Kerzen. Links und rechts mal 7.", "7 | 0,80 € · 7 = 5,60 €"], ["Schreib einen Antwortsatz.", "7 Kerzen kosten 5,60 €."]]);
tafel($("h1b"), { kopf: ["Kerzen", "Preis"], zeilen: [["4", "3,20" + NB + "€"], ["1", "0,80" + NB + "€"], ["7", "5,60" + NB + "€"]], links: [": 4", "· 7"], rechts: [": 4", "· 7"] });

/* ---------- 5 Jetzt du: Lose ---------- */
{ const add = leer($("j1"), 170); reihe(add, { n: 5, x: 46, y: 46, weit: 64, ding: los }); add(schrift([400, 48], "5 Lose: 4,50" + NB + "€", "", "start")); reihe(add, { n: 8, x: 46, y: 122, weit: 64, ding: los }); add(schrift([560, 124], "8 Lose: ?", "t-z", "start")); }
fuellen($("a-j1"), { frage: "Füll die Tabelle aus. Was kosten 8 Lose?", kopf: ["Lose", "Preis"], zeilen: [["5", "4,50" + NB + "€"], ["1", { name: "Preis für 1 Los", einheit: "€", wert: .9, sonst: "Links geht es von 5 zu 1, also geteilt durch 5. Mach rechts dasselbe.", fehler: [F(.5, "Links hast du 4 weggenommen, rechts auch. Das passt nicht. Von 5 zu 1 heißt: geteilt durch 5."), F(22.5, "Du hast mal genommen. 1 Los kostet weniger als 5 Lose."), F(9, "Das Komma ist verrutscht. 5 Lose kosten 4,50 €, also kostet 1 Los weniger als 1 €.")] }], ["8", { name: "Preis für 8 Lose", einheit: "€", wert: 7.2, sonst: "Nimm den Preis für 1 Los mal 8.", fehler: [F(7.5, "Du hast 3 € dazugezählt, weil es 3 Lose mehr sind. Ein Los kostet aber keinen ganzen Euro."), F(36, "Du hast 4,50 € mal 8 genommen. 4,50 € kosten aber schon 5 Lose."), F(8.9, "Hier wird mal genommen, nicht plus.")] }]],
  hilfen: ["Von 5 zu 1: links geteilt durch 5. Rechts auch: 4,50 : 5.", "45 : 5 = 9, also 4,50 : 5 = 0,90.", "Von 1 zu 8: links mal 8. Rechts auch: 0,90 · 8 = 7,20."], ok: "Links und rechts dieselbe Rechnung. 8 Lose kosten 7,20 €.",
  dann: () => tafelLauf("j1", { kopf: ["Lose", "Preis"], zeilen: [["5", "4,50" + NB + "€"], ["1", "0,90" + NB + "€"], ["8", "7,20" + NB + "€"]], links: [": 5", "· 8"], rechts: [": 5", "· 8"], neu: [1, 2] }) });

/* ---------- 6 Nicht immer über 1 ---------- */
const KK = ["Kekse", "Gewicht"], g75 = "75" + NB + "g";
tafel($("k1"), { kopf: KK, zeilen: [["6", g75], ["?", ""], ["10", "?"]], links: ["", ""], rechts: ["", ""] });
chips($("a-k1-1"), [{ frage: "Such eine andere Zahl für die Mitte. Durch welche Zahl kann man 6 <strong>und</strong> 10 ohne Rest teilen?", chips: [["2", null], ["3", "6 : 3 geht, aber bei 10 : 3 bleibt ein Rest."], ["4", "Bei 6 : 4 und bei 10 : 4 bleibt ein Rest."], ["5", "10 : 5 geht, aber bei 6 : 5 bleibt ein Rest."]], ok: "6 : 2 = 3 und 10 : 2 = 5, beides ohne Rest. In der Mitte stehen also 2 Kekse.",
  bild: () => tafel($("k1"), { kopf: KK, zeilen: [["6", g75], ["?", ""], ["10", ""]], links: ["", ""], rechts: ["", ""] }) }], { von: 3, offen: true, dann: () => { schritte("a-k1", [
  { bild: () => tafel($("k1"), { kopf: KK, zeilen: [["6", g75], ["2", "?"], ["10", ""]], links: [": 3", "· 5"], rechts: ["", ""] }), frage: "Wie viel wiegen 2 Kekse?", einheit: "g", wert: 25, ok: "Links geteilt durch 3, rechts auch: 75 : 3 = 25.", fehler: [F(37.5, "Du hast durch 2 geteilt. Von 6 zu 2 heißt aber: geteilt durch 3."), F(71, "Du hast 4 abgezogen. Von 6 zu 2 heißt: geteilt durch 3."), F(12.5, "Das wiegt 1 Keks. Gefragt sind 2 Kekse.")], sonst: "Schau auf den linken Pfeil. Rechts machst du dasselbe.", hilfen: ["Links steht : 3. Rechts rechnest du auch geteilt durch 3.", "75 : 3 = 25."] },
  { bild: () => tafel($("k1"), { kopf: KK, zeilen: [["6", g75], ["2", "25" + NB + "g"], ["10", "?"]], links: [": 3", "· 5"], rechts: [": 3", ""] }), frage: "Wie viel wiegen 10 Kekse?", einheit: "g", wert: 125, ok: "25 · 5 = 125. Eine Division, eine Multiplikation, keine Kommazahl.", fehler: [F(250, "Du hast mal 10 genommen. 25 g wiegen aber 2 Kekse, nicht einer. Von 2 zu 10 heißt: mal 5."), F(79, "Du hast 4 dazugezählt, weil es 4 Kekse mehr sind. Ein Keks wiegt aber nicht 1 g."), F(33, "Du hast 8 dazugezählt. Links steht mal 5.")], sonst: "Von 2 zu 10 heißt mal 5. Rechts dasselbe.", hilfen: ["Links steht · 5. Rechts rechnest du auch mal 5.", "25 · 5 = 125."],
    dann: () => tafelLauf("k1", { kopf: KK, zeilen: [["6", g75], ["2", "25" + NB + "g"], ["10", "125" + NB + "g"]], links: [": 3", "· 5"], rechts: [": 3", "· 5"], neu: [1, 2] }) }], { ab: 2, sprung: true }); } });

/* ---------- 7 Erst am Ende runden ---------- */
const SEIL = ["Meter", "Preis"], ZEHN = "10" + NB + "€";
schritte("a-r1", [
  { bild: () => tafel($("r1"), { kopf: SEIL, zeilen: [["3", ZEHN], ["1", "≈ 3,30" + NB + "€"], ["90", "297" + NB + "€"]], links: [": 3", "· 90"], rechts: [": 3", "· 90"], titel: "So rechnet der Professor:" }), frage: "Was kosten 90 m wirklich?", einheit: "€", wert: 300, ok: "90 m sind 30-mal 3 m. Also 30 · 10 € = 300 €. Beim Professor fehlen 3 €. Sein kleiner Fehler vom Runden kam 90-mal vor.", fehler: [F(297, "Das hat der Professor heraus. Er hat vorher gerundet, darum stimmt es nicht genau."), F(97, "Du hast 87 dazugezählt. Von 3 zu 90 heißt: mal 30."), F(900, "10 € kosten 3 m, nicht 1 m."), F(299.7, "Du hast mit 3,33 gerechnet. Auch das ist schon gerundet. Wie oft passen 3 m in 90 m?")], sonst: "Wie oft passen 3 m in 90 m? So oft zahlst du 10 €.", hilfen: ["90 : 3 = 30. Es sind 30 Stücke zu je 3 m.", "Jedes Stück kostet 10 €: 30 · 10 = 300."] },
  { bild: () => tafel($("r1"), { kopf: SEIL, zeilen: [["3", ZEHN], ["1", "3,333…" + NB + "€"], ["7", "?"]], links: [": 3", "· 7"], rechts: [": 3", "· 7"] }), frage: "Jetzt 7 m vom selben Seil. Was kosten sie? Runde erst am Ende auf Cent.", einheit: "€", wert: 23.33, tol: .0041, ok: "10 : 3 · 7 = 23,333…, gerundet 23,33 €.", fehler: [F(23.31, "Du hast mit 3,33 weitergerechnet. Lass die lange Zahl im Taschenrechner stehen und nimm sie gleich mal 7."), F(23.1, "Du hast mit 3,30 weitergerechnet. Lass die lange Zahl im Taschenrechner stehen und nimm sie gleich mal 7."), F(21, "Du hast mit 3 weitergerechnet. Runde erst am Ende."), F(23.3, "Fast. Auf Cent runden heißt: zwei Stellen nach dem Komma."), F(14, "Du hast 4 € dazugezählt. Ein Meter kostet aber mehr als 3 €."), F(23, "Fast. Auf Cent runden heißt: zwei Stellen nach dem Komma.")], sonst: "Rechne 10 : 3 und nimm das Ergebnis gleich mal 7, ohne vorher zu runden.", hilfen: ["Taschenrechner: 10 : 3 = 3,333… Lösch nichts. Tipp gleich · 7 dazu.", "Ohne Taschenrechner: erst mal, dann geteilt. 10 · 7 = 70, dann 70 : 3.", "70 : 3 = 23,333… Auf Cent gerundet: 23,33."],
    dann: () => tafelLauf("r1", { kopf: SEIL, zeilen: [["3", ZEHN], ["1", "3,333…" + NB + "€"], ["7", "23,33" + NB + "€"]], links: [": 3", "· 7"], rechts: [": 3", "· 7"], neu: [1, 2] }) }]);

/* ---------- 8 Je mehr, desto weniger ---------- */
/* 12 Kästchen: jedes ist die Arbeit von einem Helfer an einem Tag. p, q: Zahl der Helfer vorher und nachher, u: 0 bis 1 */
function zaun({ p = 2, q = p, u = 0, text = null, fr = false }) {
  const add = leer($("w1"), 356), k = 44, X = 122, Y = 60, platz = (i, n) => { const s = 12 / n; return [X + (i % s) * (k + 4), Y + Math.floor(i / s) * 78]; }, n = u > .5 ? q : p;
  bis(n).forEach(i => add(mensch(66, Y + 48 + i * 78, KLEIDER[i], .72)));
  bis(12).forEach(i => { const a = platz(i, p), b = platz(i, q); add(rechteck(mix(a[0], b[0], u), mix(a[1], b[1], u), k, k, { fill: KLEIDER[Math.floor(i / 6)], opacity: .75, rx: 5, stroke: TEXT, "stroke-width": 2 })); });
  add(schrift([122, 26], `${n} Helfer`, "t-klein", "start")); if (u === 0 || u === 1) { const s = 12 / n, y = Y + n * 78 - 8; if (!fr) mass(add, X, X + s * 48 - 4, y, text || `${s}${NB}Tage`, text ? "t-z" : "t-gross"); else add(schrift([X + 100, y + 14], "Wie viele Tage?", "t-z", "start")); }
}
/* Gesucht: Die Helfer stehen da, ihre Kästchen noch nicht */
function zaunFrage(n) {
  const add = leer($("w1"), 356); add(schrift([30, 26], "2 Helfer", "t-klein", "start")); bis(2).forEach(i => { add(mensch(50, 112 + i * 62, KLEIDER[i], .6)); bis(6).forEach(j => add(rechteck(86 + j * 36, 78 + i * 62, 32, 32, { fill: KLEIDER[i], opacity: .75, rx: 4, stroke: TEXT, "stroke-width": 2 }))); }); mass(add, 86, 298, 200, "6" + NB + "Tage", "t-gross");
  add(linie([352, 20], [352, 336], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([390, 26], `${n} Helfer`, "t-klein", "start")); bis(n).forEach(i => add(mensch(412, 112 + i * 62, KLEIDER[(i + 2) % 8], .6))); add(schrift([560, 90 + (n - 1) * 31], "? Tage", "t-z"));
}
schritte("a-w1", [
  { bild: () => zaunFrage(1), frage: "Es kommt nur 1 Helfer. Wie viele Tage braucht er allein?", einheit: "Tage", wert: 12, ok: "Er muss auch die Arbeit vom anderen machen: 2 · 6 = 12 Tage.", fehler: [F(3, "Du hast geteilt. Dann wäre einer allein schneller fertig als zwei."), F(6, "Dann hätte der zweite Helfer nichts getan. Einer allein braucht länger."), F(7, "Einer weniger heißt nicht ein Tag mehr. Er muss die ganze Arbeit vom anderen mitmachen.")], sonst: "Zähl die Kästchen. Jedes ist die Arbeit von einem Helfer an einem Tag. Jetzt muss einer alle schaffen.", hilfen: ["Jedes Kästchen ist die Arbeit von einem Helfer an einem Tag. Das sind 2 Reihen mit je 6.", "2 · 6 = 12 Kästchen. Einer allein schafft eines am Tag, also braucht er 12 Tage."] },
  { bild: () => zaunFrage(3), frage: "Jetzt kommen 3 Helfer. Wie viele Tage brauchen sie zusammen?", einheit: "Tage", wert: 4, ok: "12 Kästchen auf 3 Helfer verteilt: 12 : 3 = 4 Tage.", fehler: [F(9, "Du hast so gerechnet, als würden 3 Helfer länger brauchen als 2. Sie teilen sich aber die Arbeit."), F(36, "Mal 3 wäre länger als einer allein. 3 Helfer teilen sich die Arbeit."), F(5, "Einer mehr heißt nicht ein Tag weniger. Verteil die 12 Kästchen auf 3 Helfer."), F(2, "Du hast 6 durch 3 geteilt. Die 6 Tage gelten für 2 Helfer. Einer allein braucht 12.")], sonst: "Einer allein braucht 12 Tage. Jetzt teilen sich 3 Helfer diese Arbeit.", hilfen: ["Die Arbeit bleibt gleich: 12 Kästchen. Verteil sie auf 3 Helfer.", "12 : 3 = 4."],
    dann: () => { $("w1-merke").hidden = false; bewegung($("w1"), 4200, t => t < 2100 ? zaun({ p: 2, q: 1, u: weich(t, 500, 1000) }) : zaun({ p: 1, q: 3, u: weich(t, 2300, 1200) })); } }]);
const HELFER = { kopf: ["Helfer", "Zeit"], zeilen: [["2", "6" + NB + "Tage"], ["1", "12" + NB + "Tage"], ["3", "4" + NB + "Tage"]] }, WT = { "· 2": "Mal 2 macht die Zahl doppelt so groß.", ": 2": "Geteilt durch 2 macht die Zahl halb so groß.", "· 3": "Mal 3 macht die Zahl 3-mal so groß.", ": 3": "Geteilt durch 3 macht die Zahl kleiner." };
const PF = [["links oben", "von 2 zu 1", ": 2", "2 : 2 = 1. Es ist nur noch die Hälfte der Helfer da."], ["rechts oben", "von 6 zu 12", "· 2", "6 · 2 = 12. Halb so viele Helfer brauchen doppelt so lang."], ["links unten", "von 1 zu 3", "· 3", "1 · 3 = 3. Jetzt sind 3-mal so viele Helfer da."], ["rechts unten", "von 12 zu 4", ": 3", "12 : 3 = 4. Sie sind in einem Drittel der Zeit fertig."]];
const pfeilStand = (k, frage) => { const s = PF.map((p, i) => i < k ? p[2] : i === k && frage ? "?" : ""); return { ...HELFER, links: [s[0], s[2]], rechts: [s[1], s[3]] }; };
chips($("a-w2"), PF.map(([wo, weg, r, ok], i) => ({ bild: () => tafel($("w2"), pfeilStand(i, true)), frage: `Welche Rechnung gehört an den Pfeil <strong>${wo}</strong>, ${weg}?`, chips: [": 2", "· 2", "· 3", ": 3"].map(c => [c, c === r ? null : `${WT[c]} Der Pfeil geht aber ${weg}.`]), ok, dann: () => { tafel($("w2"), pfeilStand(i + 1)); if (i === 3) $("w2-merke").hidden = false; } })));

/* ---------- 9 Heft: Pumpen ---------- */
const pumpe = (x, y) => gruppe(`translate(${x} ${y}) scale(.86)`, `<path d="M20-6h22v26" fill="none" stroke="#5b6672" stroke-width="11"/><rect x="-26" y="-26" width="50" height="42" rx="8" fill="#e07b2e" stroke="#3b3a38" stroke-width="3"/><circle cy="-5" r="10" fill="#fff" stroke="#3b3a38" stroke-width="3"/><path d="M-22 22h44" stroke="#3b3a38" stroke-width="6"/>`);
{ const add = leer($("h2a"), 226); reihe(add, { n: 6, x: 44, y: 54, weit: 78, ding: pumpe }); add(schrift([490, 36], "6 Pumpen:", "t-klein", "start")); add(schrift([490, 74], "10" + NB + "Stunden", "", "start")); reihe(add, { n: 4, x: 44, y: 164, weit: 78, ding: pumpe }); add(schrift([490, 146], "4 Pumpen:", "t-klein", "start")); add(schrift([490, 184], "?" + NB + "Stunden", "t-z", "start")); }
$("heft-2").innerHTML = heftSchritte([["Überleg zuerst: Weniger Pumpen brauchen länger. Also gilt: links geteilt, dann rechts mal. Links mal, dann rechts geteilt. Schreib nun den Tabellenkopf hin, das Gesuchte nach rechts.", "Pumpen | Zeit"], ["Schreib auf, was du weißt.", "6 | 10 h"], ["Rechne auf 1 Pumpe. Links geteilt durch 6, rechts mal 6.", "1 | 10 h · 6 = 60 h"], ["Rechne auf 4 Pumpen. Links mal 4, rechts geteilt durch 4.", "4 | 60 h : 4 = 15 h"], ["Prüf: Weniger Pumpen, mehr Stunden? Ja. Dann schreib den Antwortsatz.", "4 Pumpen brauchen 15 Stunden."]]);
tafel($("h2b"), { kopf: ["Pumpen", "Zeit"], zeilen: [["6", "10" + NB + "h"], ["1", "60" + NB + "h"], ["4", "15" + NB + "h"]], links: [": 6", "· 4"], rechts: ["· 6", ": 4"] });

/* ---------- 10 Jetzt du: Pferde ---------- */
const pferd = (x, y) => gruppe(`translate(${x} ${y}) scale(.68)`, `<path d="M-22 8V32M-12 8V32M12 8V32M21 8V32" stroke="#6b4423" stroke-width="7"/><path d="M-28-8Q-30 14-10 14H16Q28 12 26-6L36-30L48-22L52-30L36-44Q28-42 20-14H-16Q-26-14-28-8Z" fill="#9a6538" stroke="#4a2c14" stroke-width="2.5"/><path d="M-28-6Q-40 0-37 18M20-16Q22-34 34-44" fill="none" stroke="#3b2412" stroke-width="6"/><circle cx="40" cy="-32" r="2.4"/>`);
{ const add = leer($("j2"), 190); reihe(add, { n: 8, x: 40, y: 48, weit: 65, ding: pferd }); add(schrift([590, 48], "15" + NB + "Tage", "", "start")); reihe(add, { n: 5, x: 40, y: 142, weit: 65, ding: pferd }); add(schrift([590, 142], "?" + NB + "Tage", "t-z", "start")); }
fuellen($("a-j2"), { frage: "Füll die Tabelle aus. Wie viele Tage reicht das Heu für 5 Pferde?", kopf: ["Pferde", "Heu reicht"], zeilen: [["8", "15" + NB + "Tage"], ["1", { name: "Tage für 1 Pferd", einheit: "Tage", wert: 120, sonst: "Ein Pferd allein frisst viel langsamer am selben Heu. Links geteilt durch 8, rechts mal 8.", fehler: [F(1.875, "Du hast rechts geteilt. Dann wäre das Heu bei einem Pferd schneller weg als bei 8. Rechts musst du mal nehmen."), F(1.88, "Du hast rechts geteilt. Dann wäre das Heu bei einem Pferd schneller weg als bei 8. Rechts musst du mal nehmen."), F(22, "Du hast 7 dazugezählt. Rechne links geteilt durch 8, rechts mal 8.")] }], ["5", { name: "Tage für 5 Pferde", einheit: "Tage", wert: 24, sonst: "5 Pferde teilen sich das Heu, das für 1 Pferd so lange reicht.", fehler: [F(9.375, "Du hast links und rechts gleich gerechnet. Bei weniger Pferden muss das Heu aber länger reichen als 15 Tage."), F(9.38, "Du hast links und rechts gleich gerechnet. Bei weniger Pferden muss das Heu aber länger reichen als 15 Tage."), F(600, "Du hast mal 5 genommen. 5 Pferde fressen schneller als eines. Teile durch 5."), F(18, "Du hast 3 dazugezählt, weil es 3 Pferde weniger sind. Geh über 1 Pferd.")] }]],
  hilfen: ["Weniger Pferde, also reicht das Heu länger. Links geteilt, dann rechts mal. Links mal, dann rechts geteilt.", "Von 8 zu 1: links geteilt durch 8, rechts mal 8. 15 · 8 = 120.", "Von 1 zu 5: links mal 5, rechts geteilt durch 5. 120 : 5 = 24."], ok: "Weniger Pferde, mehr Tage. Das Heu reicht 24 Tage.",
  dann: () => tafelLauf("j2", { kopf: ["Pferde", "Heu reicht"], zeilen: [["8", "15" + NB + "Tage"], ["1", "120" + NB + "Tage"], ["5", "24" + NB + "Tage"]], links: [": 8", "· 5"], rechts: ["· 8", ": 5"], neu: [1, 2] }) });

/* ---------- 11 Mehr oder weniger? ---------- */
const LAGEN = [
  ["mehr Benzin", "zu bezahlen", 1, 1, "Du tankst <strong>mehr</strong> Benzin. Der Preis pro Liter bleibt gleich. Musst du mehr oder weniger bezahlen?", "Mehr Benzin kostet mehr. Beide Pfeile zeigen in dieselbe Richtung.", "Jeder Liter kostet Geld. Was passiert, wenn noch ein Liter dazukommt?"],
  ["mehr Katzen", "Futtertage", 1, -1, "<strong>Mehr</strong> Katzen fressen aus demselben Sack, jede gleich viel. Reicht der Sack mehr oder weniger Tage?", "Mehr Katzen, weniger Tage. Die Pfeile zeigen in verschiedene Richtungen.", "Der Sack wird nicht größer. Jeden Tag fressen aber mehr Katzen daraus."],
  ["mehr Tempo", "Fahrzeit", 1, -1, "Du fährst dieselbe Strecke mit <strong>mehr</strong> Tempo. Brauchst du mehr oder weniger Zeit?", "Wer schneller fährt, ist früher da.", "Die Strecke bleibt gleich. Wann bist du da, wenn du schneller fährst?"],
  ["mehr Stunden", "Lohn", 1, 1, "Mia arbeitet <strong>mehr</strong> Stunden. Jede Stunde bringt gleich viel Geld. Verdient sie mehr oder weniger?", "Mehr Stunden, mehr Lohn.", "Für jede Stunde bekommt sie Geld dazu."],
  ["weniger Helfer", "Arbeitszeit", -1, 1, "<strong>Weniger</strong> Helfer machen dieselbe Arbeit, alle arbeiten gleich schnell. Dauert es mehr oder weniger Zeit?", "Weniger Helfer, mehr Zeit. Auch hier zeigen die Pfeile in verschiedene Richtungen.", "Die Arbeit bleibt gleich. Jeder Helfer muss jetzt mehr davon machen."]];
function lage(i, t = null) {
  const [l, r, a, b] = LAGEN[i], add = leer($("m1"), 262), pf = (x, richt, f, u = 1) => { const m = 118, h = 74 * u * richt; add(el("path", { d: `M${x} ${m + h}V${m - h}M${x - 32} ${m - h + 32 * richt}L${x} ${m - h}L${x + 32} ${m - h + 32 * richt}`, fill: "none", stroke: f, "stroke-width": 17, "stroke-linecap": "round", "stroke-linejoin": "round" })); };
  pf(180, a, ORANGE); add(schrift([180, 232], l, "t-klein")); add(linie([360, 30], [360, 240], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([540, 232], r, "t-gross"));
  if (t === null) add(fest([540, 120], "?", 110, ZF)); else pf(540, b, BLAU, Math.max(.08, weich(t, 200, 700)));
}
function lagen(i) {
  const [, , , b, frage, ok, tipp] = LAGEN[i], ziel = $("a-m1"); lage(i);
  ziel.innerHTML = `<div class="aufgabe"><p><span class="schritt">Fall ${i + 1} von ${LAGEN.length}</span></p><p>${frage}</p><div class="zweiknopf"><button type="button">mehr</button><button type="button">weniger</button></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  box.querySelectorAll(".zweiknopf button").forEach((k, j) => { k.onclick = () => {
    if (box.classList.contains("geloest")) return; const stimmt = (j ? -1 : 1) === b; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " + ok : tipp}</p>`;
    if (stimmt) { box.classList.add("geloest"); k.style.borderColor = "var(--gut)"; bewegung($("m1"), 950, t => lage(i, t)); if (i < LAGEN.length - 1) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = "Nächster Fall"; w.onclick = () => { $("m1").closest(".rahmen").querySelector(".ecke")?.remove(); lagen(i + 1); inSicht(ziel); }; aus.append(w); } else { geloest(ziel, aus); $("m1-merke").hidden = false; } }
    inSicht(aus); }; });
}
lagen(0);

/* ---------- 12 Der Riese ---------- */
/* 54 Punkte sind 1 m. Haus 6 m hoch. gross: Größe vom erwachsenen Professor in m, 0 = noch nicht da */
function riese({ gross = 0, text = "?", haltung = "steht" }) {
  const add = leer($("g1"), 474), B = 408, m = 54; $("g1").setAttribute("viewBox", "0 -26 720 500"); add(rechteck(0, -26, 720, B + 26, { fill: "#d8eefb" })); add(rechteck(0, B, 720, 66, { fill: "#8cc36c" }));
  add(rechteck(520, B - 4.4 * m, 176, 4.4 * m, { fill: "#f0dcb8", stroke: "#6b4a2a", "stroke-width": 3 })); add(el("polygon", { points: punkte([[504, B - 4.4 * m], [608, B - 6 * m], [712, B - 4.4 * m]]), fill: "#b5482a", stroke: "#6b2a18", "stroke-width": 3 }));
  for (const [x, y] of [[540, 206], [632, 206], [632, 80]]) add(rechteck(x, B - y, 42, 42, { fill: "#a9d3ea", stroke: "#6b4a2a", "stroke-width": 3 })); add(rechteck(544, B - 100, 46, 100, { fill: "#8a5a30" }));
  const messen = (x, h, t, f = "#24221f") => { const s = { stroke: f, "stroke-width": 3 }; add(linie([x, B], [x, B - h * m], s)); for (const y of [B, B - h * m]) add(linie([x - 9, y], [x + 9, y], s)); const e = schrift([x, B - h * m - 24], t); e.style.fill = f; e.style.stroke = "#fff"; add(e); };
  add(prof(140, B, 1.4 * m / 160)); messen(70, 1.4, "1,40" + NB + "m"); add(fest([106, 442], "10 Jahre", 32));
  if (gross) { add(prof(340, B, gross * m / 160, haltung)); messen(gross > 3 ? 222 : 268, gross, text); } else { const e = schrift([340, B - 60], "Er rechnet: ?" + NB + "m", "t-z"); add(e); } add(fest([340, 442], "50 Jahre", 32));
}
aufgabe($("a-g1"), { frage: '<span class="schritt">Schritt 1 von 2</span>Wie groß wäre er mit 50 Jahren, wenn seine Rechnung stimmt?', bild: null, einheit: "m", wert: 7, tol: .004, offen: true, ok: "1,40 · 5 = 7. Das wäre höher als ein Haus.", fehler: [F(41.4, "Du hast 40 dazugezählt. Er rechnet mal: 5-mal so alt, also 5-mal so groß."), F(1.4, "So groß war er mit 10. Rechne wie er: mal 5."), F(70, "Das Komma ist verrutscht. 5-mal 1,40 m."), F(700, "Das sind Zentimeter. Gefragt sind Meter."), F(.28, "Du hast geteilt. Er rechnet mal 5.")], sonst: "Er rechnet: 5-mal so alt, also 5-mal so groß. Nimm 1,40 m mal 5.", hilfen: ["Von 10 zu 50 Jahren ist es mal 5. Er nimmt auch die Größe mal 5.", "1,40 · 5 = 7."],
  dann: () => { bewegung($("g1"), 1700, t => riese({ gross: mix(1.4, 7, weich(t, 300, 1200)), text: t > 1500 ? "7" + NB + "m" : "", haltung: t > 1500 ? "erschrickt" : "steht" }));
    auswahl($("a-g2"), { frage: '<span class="schritt">Schritt 2 von 2</span>Warum kann man die Größe hier nicht mit Dreisatz ausrechnen?', antworten: [["Er hat sich verrechnet. 1,40 · 5 ist nicht 7.", false, "Gerechnet hat er richtig. Schau, ob die Idee „5-mal so alt, also 5-mal so groß“ stimmt."], ["Er hätte geteilt rechnen müssen: je älter, desto kleiner.", false, "Dann wäre er mit 50 nur 28 cm groß. Das passt auch nicht."], ["Man wächst nicht jedes Jahr gleich viel und irgendwann gar nicht mehr.", true, "Doppelt so alt heißt nicht doppelt so groß. Hier hilft kein Dreisatz, man muss messen. In echt ist er 1,85 m groß."]],
      dann: () => bewegung($("g1"), 1700, t => riese({ gross: mix(7, 1.85, weich(t, 300, 1200)), text: t > 1500 ? "1,85" + NB + "m" : "", haltung: t > 1500 ? "verlegen" : "steht" })) }); inSicht($("a-g2")); } });
riese({});

/* ---------- 13 Eier und Musiker ---------- */
function eier(text) {
  const add = leer($("i1"), 300), topf = (x, n, t, kl) => { add(gruppe(`translate(${x} 168)`, `<path d="M-128-30h-22M128-30h22" stroke="#4b545c" stroke-width="14"/><path d="M-120-62H120V40Q120 58 100 58H-100Q-120 58-120 40Z" fill="#8f9aa3" stroke="#3b4248" stroke-width="4"/><path d="M-108-44H108V34Q108 46 94 46H-94Q-108 46-108 34Z" fill="#cfe9f7"/>`)); bis(n).forEach(i => { const px = n === 1 ? 0 : (i % 3 - 1) * 66, py = n === 1 ? 6 : Math.floor(i / 3) * 44 - 18; add(el("ellipse", { cx: x + px, cy: 168 + py, rx: 27, ry: 19, fill: "#f3d9bb", stroke: "#8a6238", "stroke-width": 3 })); }); add(schrift([x, 60], n === 1 ? "1 Ei" : `${n} Eier`, "t-klein")); add(schrift([x, 266], t, kl)); };
  topf(180, 1, "7" + NB + "Minuten", "t-gross"); topf(540, 6, text || "?" + NB + "Minuten", text ? "t-gross" : "t-z");
}
const TROMPETE = '<path d="M8-68L38-76M38-76l14-8v20z" fill="#e8b923" stroke="#7a5a10" stroke-width="4"/>';
function musiker(text, t = 0) {
  const add = leer($("i1"), 300), note = (x, y) => add(gruppe(`translate(${x} ${y - 7 * Math.abs(Math.sin(t / 260 + x))})`, '<path d="M0 0V-26L14-20" fill="none" stroke="var(--text)" stroke-width="4"/><ellipse cx="-6" rx="8" ry="6" fill="var(--text)"/>'));
  bis(2).forEach(i => add(mensch(110 + i * 92, 206, KLEIDER[i], 1, TROMPETE))); bis(8).forEach(i => add(mensch(396 + (i % 4) * 82, 158 + Math.floor(i / 4) * 62, KLEIDER[i], .72, TROMPETE)));
  add(schrift([170, 40], "2 Musiker", "t-klein")); add(schrift([530, 40], "8 Musiker", "t-klein")); if (t) { note(88, 92); note(270, 100); note(376, 78); note(626, 92); }
  add(linie([336, 20], [336, 280], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([170, 266], "4" + NB + "Minuten", "t-gross")); add(schrift([530, 266], text || "?" + NB + "Minuten", text ? "t-gross" : "t-z"));
}
schritte("a-i1", [
  { bild: () => eier(), frage: "1 Ei kocht 7 Minuten. Wie lange kochen 6 Eier zusammen im selben Topf?", einheit: "Minuten", wert: 7, ok: "Alle 6 Eier liegen gleichzeitig im heißen Wasser. Es bleibt bei 7 Minuten.", fehler: [F(42, "7 · 6 = 42 würde stimmen, wenn du ein Ei nach dem anderen kochst. Hier liegen alle zusammen im Topf."), F(12, "Du hast dazugezählt. Stell dir den Topf vor: Alle Eier liegen gleichzeitig darin.")], sonst: "Stell dir den Topf vor. Wartet ein Ei auf das andere?", hilfen: ["Die Eier kommen alle zusammen ins kochende Wasser und zusammen wieder heraus.", "Jedes Ei kocht 7 Minuten, und zwar gleichzeitig. Also 7."], dann: () => {} },
  { bild: () => musiker(), frage: "2 Musiker spielen ein Lied in 4 Minuten. Wie lange dauert dasselbe Lied mit 8 Musikern?", einheit: "Minuten", wert: 4, ok: "Das Lied bleibt gleich lang. Mit 8 Musikern wird es nur lauter.", fehler: [F(1, "Du hast gerechnet: mehr Leute, also weniger Zeit. Die Musiker teilen sich das Lied aber nicht auf. Alle spielen es ganz."), F(16, "Du hast mal 4 genommen. Die Musiker spielen aber gleichzeitig, nicht nacheinander.")], sonst: "Stell dir das Konzert vor. Ändert sich das Lied, wenn mehr mitspielen?", hilfen: ["Alle spielen dasselbe Lied gleichzeitig vom Anfang bis zum Ende.", "Das Lied dauert 4 Minuten, egal wie viele mitspielen."], dann: () => { $("i1-merke").hidden = false; bewegung($("i1"), 2600, t => musiker("4" + NB + "Minuten", t + 1)); } }]);

/* ---------- 14 Proportional: Tabelle ---------- */
const TAB = [["Kirschen", ["Menge", "Preis"], "kg", [[2, 8], [3, 12], [5, 20]]], ["Kletterhalle", ["Zeit", "Preis"], "h", [[2, 9], [3, 12], [5, 18]]]];
function zweiTafeln(t = null) {
  const svg = $("q1"), add = leer(svg, t === null || ruhig ? 330 : 404);
  TAB.forEach(([name, kopf, e, z], k) => {
    const X = 14 + k * 362, W = 238, LB = 128, g = el("g", { role: "button", tabindex: "0", "aria-label": `Tabelle ${name}: ${z.map(([a, b]) => `${a} ${e} kosten ${b} Euro`).join(", ")}` }), G = e => g.append(e);
    G(rechteck(X - 8, 4, 340, 320, { fill: PAP, "fill-opacity": .01 })); G(schrift([X + W / 2, 30], name)); G(rechteck(X, 58, W, 54, { fill: "var(--linie)", opacity: .45 })); G(rechteck(X, 58, W, 54 + 64 * 3, { fill: "none", stroke: LEISE, "stroke-width": 4, rx: 4, class: "rand" })); G(linie([X + LB, 58], [X + LB, 304], { stroke: LEISE, "stroke-width": 3 }));
    G(schrift([X + LB / 2, 87], kopf[0], "t-klein")); G(schrift([X + (LB + W) / 2, 87], kopf[1], "t-gross"));
    z.forEach(([a, b], i) => { const y = 112 + 64 * i; G(linie([X, y], [X + W, y], { stroke: LEISE, "stroke-width": i ? 1.5 : 3 })); G(schrift([X + LB / 2, y + 34], a + NB + e, "t-klein")); G(schrift([X + (LB + W) / 2, y + 34], b + NB + "€", "t-gross")); if (t !== null) { const s = schrift([X + W + 12, y + 34], zz(b / a), k ? "t-z" : "t-gut", "start"); s.setAttribute("opacity", weich(t, 200 + i * 500, 350)); G(s); } });
    if (t !== null) { const s = schrift([X + W + 12, 87], `je${NB}${e}`, "", "start"); G(s); }
    g.onclick = () => tippTafel(k); g.onkeydown = ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tippTafel(k); } }; add(g);
  });
}
function tippTafel(k) {
  const m = $("q1-text"); if (m.classList.contains("ok")) return;
  if (k) { m.className = "antwort hinweis"; m.innerHTML = "<p>Rechne nach: 9 : 2 = 4,5 und 12 : 3 = 4. Da kommt nicht dasselbe heraus. In der Kletterhalle zahlt man zuerst etwas für Leihschuhe, das ändert alles.</p>"; return inSicht(m); }
  m.className = "antwort ok"; m.innerHTML = "<p><strong>Richtig.</strong> 8 : 2 = 4, 12 : 3 = 4 und 20 : 5 = 4. Ein Kilo kostet immer 4 €. In der Kletterhalle kommt jedes Mal etwas anderes heraus.</p>"; geloest(m, m); $("q1-merke").hidden = false; bewegung($("q1"), 1700, zweiTafeln); inSicht(m);
}
zweiTafeln();

/* ---------- 15 Proportional: Graph ---------- */
const GR = [["A", x => 12 + 34 * x, "Bei A kosten 0 kg schon etwas. Wer nichts kauft, zahlt aber nichts."], ["B", x => 40 * x, null], ["C", x => 200 * (1 - (1 - x / 5) ** 2.2), "Bei C wird der Graph immer flacher. Dann würde jedes weitere Kilo weniger kosten als das davor. Es kostet aber immer 4 €."]];
GR[0][1] = x => 70 + 26 * x;
function dreiGraphen(t = null) {
  const add = leer($("q2"), t === null || ruhig ? 326 : 414);
  GR.forEach(([n, f], k) => { const X = 34 + k * 240, Y = 262, g = el("g", { role: "button", tabindex: "0", "aria-label": `Graph ${n}: ${["eine Gerade, die über der 0 beginnt", "eine Gerade, die bei 0 beginnt", "eine Kurve, die bei 0 beginnt und immer flacher wird"][k]}` }), G = e => g.append(e), a = { stroke: LEISE, "stroke-width": 3 };
    G(rechteck(X - 28, 4, 226, 318, { fill: PAP, "fill-opacity": .01, stroke: "var(--linie)", "stroke-width": 3, rx: 12, class: "rand" })); G(linie([X, Y], [X + 178, Y], a)); G(linie([X, Y], [X, 44], a)); G(schrift([X + 8, 28], "Preis", "t-gross", "start")); G(schrift([X + 184, Y + 30], "Menge", "t-klein", "end")); G(schrift([X - 4, Y + 28], "0", "", "middle"));
    if (t !== null && k === 1) bis(5).forEach(i => { const u = weich(t, 200 + i * 350, 300); if (!u) return; const s = { stroke: ZF, "stroke-width": 4, "stroke-dasharray": "6 6", opacity: u }; G(linie([X + i * 34, Y - f(i)], [X + i * 34 + 34, Y - f(i)], s)); G(linie([X + i * 34 + 34, Y - f(i)], [X + i * 34 + 34, Y - f(i + 1)], s)); });
    G(el("polyline", { points: punkte(bis(51).map(i => [X + i * 3.4, Y - f(i / 10)])), fill: "none", stroke: BLAU, "stroke-width": 6, "stroke-linejoin": "round" })); G(fest([X + 150, 210], n, 44, t !== null && k === 1 ? "var(--gut)" : TEXT));
    g.onclick = () => tippGraph(k); g.onkeydown = ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); tippGraph(k); } }; add(g); });
}
function tippGraph(k) {
  const m = $("q2-text"), h = GR[k][2]; if (m.classList.contains("ok")) return; if (h) { m.className = "antwort hinweis"; m.innerHTML = `<p>${h}</p>`; return inSicht(m); }
  m.className = "antwort ok"; m.innerHTML = "<p><strong>Richtig.</strong> 0 kg kosten 0 €. Und jedes weitere Kilo bringt eine gleich hohe Stufe. Das gibt eine Gerade.</p>"; geloest(m, m); $("q2-merke").hidden = false; bewegung($("q2"), 2100, dreiGraphen); inSicht(m);
}
/* Erst einen Punkt ablesen: 2 kg, 8 €. Danach kommt der Punkt bei 0 dazu */
function ablesen(t = null) {
  const add = leer($("q2"), t === null || ruhig ? 390 : 490), X = x => 96 + x * 112, Y = y => 296 - y * 12, a = { stroke: LEISE, "stroke-width": 3 }, s = { stroke: ZF, "stroke-width": 4, "stroke-dasharray": "8 8" };
  bis(6).forEach(i => { add(linie([X(i), Y(0)], [X(i), Y(0) + 8], a)); add(schrift([X(i), Y(0) + 28], String(i), "t-klein")); if (i) { add(linie([X(0) - 8, Y(i * 4)], [X(5), Y(i * 4)], { stroke: "var(--linie)", "stroke-width": 2 })); add(schrift([X(0) - 16, Y(i * 4)], String(i * 4), "t-gross", "end")); } });
  add(linie([X(0), Y(0)], [X(5.3), Y(0)], a)); add(linie([X(0), Y(0)], [X(0), Y(21)], a)); add(schrift([X(0) - 60, 22], "Preis in €", "t-gross", "start")); add(schrift([X(5.3), Y(0) + 62], "Menge in kg", "t-klein", "end"));
  add(linie([X(2), Y(0)], [X(2), Y(8)], s)); add(linie([X(2), Y(8)], [X(0), Y(8)], s)); add(scheibe(X(2), Y(8), 12, { fill: ZF }));
  if (t !== null) { const text = (p, z, u) => { const e = schrift(p, z, "t-gut", "start"); e.setAttribute("opacity", u); add(e); }, u = weich(t, 1000, 400); text([X(2) + 24, Y(8)], `2${NB}kg: 8${NB}€`, weich(t, 200, 400)); add(scheibe(X(0), Y(0), 12, { fill: GRUEN, opacity: u })); text([X(0) + 22, Y(0) - 24], `0${NB}kg: 0${NB}€`, u); }
}
ablesen();
aufgabe($("a-q2-1"), { frage: '<span class="schritt">Schritt 1 von 2</span>Der Punkt steht über 2 kg. Geh von ihm nach links. Wie viel kosten 2 kg Kirschen?', einheit: "€", wert: 8, offen: true, ok: "Der Punkt gehört zu 2 kg und 8 €. Und 0 kg kosten 0 €, darum liegt auch bei 0 ein Punkt.", fehler: [F(2, "2 sind die Kilo, sie stehen unten. Der Preis steht links an der Seite."), F(4, "So viel kostet 1 kg. Geh vom Punkt auf der gestrichelten Linie nach links.")], sonst: "Geh vom Punkt auf der gestrichelten Linie nach links. Dort steht der Preis.", hilfen: ["Leg den Finger auf den Punkt. Geh auf der gestrichelten Linie nach links bis zur Zahl.", "Dort steht 8. Also kosten 2 kg 8 €."],
  dann: () => { bewegung($("q2"), 1700, ablesen); const w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = "Weiter"; $("a-q2-1").querySelector(".antwort").append(w);
    w.onclick = () => { w.remove(); $("q2").closest(".rahmen").querySelector(".ecke")?.remove(); laeufe.set($("q2"), (laeufe.get($("q2")) || 0) + 1); $("q2").setAttribute("aria-label", "Drei Graphen mit Menge und Preis. A: eine Gerade, die über der 0 beginnt. B: eine Gerade, die bei 0 beginnt. C: eine Kurve, die bei 0 beginnt und immer flacher wird."); dreiGraphen(); $("a-q2-1").hidden = true; $("q2-tipp").hidden = false; $("q2-tipp").focus({ preventScroll: true }); inSicht($("q2-tipp")); }; } });

/* ---------- 16 Umgekehrt: Regler ---------- */
const geprueft = new Set();
/* Vor dem Prüfen nur Ziel und Regler. Geprüfte Zahlen bekommen einen Punkt. t: alle Punkte und die Kurve. kasten: Rechteck Personen mal Betrag, bei jedem Punkt gleich groß */
function geschenk(n, { t = null, kasten = false } = {}) {
  const add = leer($("u1"), 432), X = x => 76 + x * 51, Y = y => 344 - y * 8.1, a = { stroke: LEISE, "stroke-width": 3 };
  add(linie([X(0), Y(0)], [X(12.5), Y(0)], a)); add(linie([X(0), Y(0)], [X(0), Y(38.5)], a)); for (const x of [2, 4, 6, 8, 10, 12]) { add(linie([X(x), Y(0) - 6], [X(x), Y(0) + 6], a)); add(schrift([X(x), Y(0) + 24], String(x), "t-klein")); } for (const y of [12, 24, 36]) { add(linie([X(0) - 6, Y(y)], [X(0) + 6, Y(y)], a)); add(schrift([X(0) - 12, Y(y)], String(y), "t-gross", "end")); }
  add(schrift([X(12.5), Y(0) + 66], "Personen", "t-klein", "end")); add(schrift([X(0) + 20, 24], "€ für jeden", "t-gross", "start"));
  if (t !== null) { const u = weich(t, 1100, 900), p = bis(111).map(i => 1 + i / 10).filter(x => x <= 1 + 11 * u); if (p.length > 1) add(el("polyline", { points: punkte(p.map(x => [X(x), Y(36 / x)])), fill: "none", stroke: BLAU, "stroke-width": 4, "stroke-dasharray": "9 8" })); }
  if (kasten) { const k = [X(0), Y(36 / n), X(n) - X(0), Y(0) - Y(36 / n)]; add(rechteck(...k, { fill: ZF, opacity: .16 })); add(rechteck(...k, { fill: "none", stroke: ZF, "stroke-width": 3 })); add(schrift([420, 110], `${n} Personen · ${zz(36 / n)}${NB}€ = 36${NB}€`, "t-z")); }
  else { add(linie([X(0), Y(4)], [X(12.5), Y(4)], { stroke: GRUEN, "stroke-width": 3, "stroke-dasharray": "4 8" })); add(schrift([X(12.5), Y(4) - 28], `Ziel: 4${NB}€`, "t-gut", "end")); if (t === null) add(linie([X(n), Y(0)], [X(n), Y(36)], { stroke: ZF, "stroke-width": 4, "stroke-dasharray": "10 9" })); }
  bis(12).map(i => i + 1).forEach(x => { if (x !== n && (geprueft.has(x) || (t !== null && t > 200 + x * 70))) add(scheibe(X(x), Y(36 / x), 7, { fill: BLAU })); }); if (geprueft.has(n) || t !== null) add(scheibe(X(n), Y(36 / n), 12, { fill: ZF }));
}
$("leute").oninput = () => { const n = +$("leute").value; geschenk(n); $("leute-text").textContent = n; $("leute").setAttribute("aria-valuetext", `${n} ${n === 1 ? "Person" : "Personen"}`); const m = $("u1-text"); m.className = "meldung"; m.textContent = ""; };
$("leute").oninput();
$("u1-pruefen").onclick = () => {
  const m = $("u1-text"), n = +$("leute").value, w = 36 / n; if (m.classList.contains("ok")) return; geprueft.add(n);
  if (n !== 9) { geschenk(n); m.className = "antwort hinweis"; m.innerHTML = `<p>${n === 1 ? "1 Person zahlt alles allein: 36 €." : `${n} Personen: 36 € : ${n} ${nahe(w, rund(w), 1e-6) ? "=" : "≈"} ${eur(w)} für jeden.`} ${w > 4 ? "Das ist mehr als 4 €. Es müssen mehr Leute mitmachen." : "Das ist weniger als 4 €. Es dürfen nicht so viele mitmachen."}</p>`; return inSicht(m); }
  m.className = "antwort ok"; m.innerHTML = "<p><strong>Richtig.</strong> 36 € : 9 = 4 €. Bei 9 Personen zahlt jeder 4 €.</p>"; $("leute").disabled = true; $("u1-pruefen").hidden = true; bewegung($("u1"), 2100, t => geschenk(9, { t }));
  auswahl($("a-u1"), { frage: "Jeder Punkt gehört zu einer Zahl von Personen. Was ist bei allen Punkten gleich?", antworten: [["Personen plus Betrag für jeden", false, "Probier zwei Punkte: 1 + 36 = 37, aber 9 + 4 = 13. Das ist nicht gleich."], ["Betrag für jeden geteilt durch Personen", false, "Probier zwei Punkte: 36 : 1 = 36, aber 4 : 9 ist weniger als 1. Das ist nicht gleich."], ["Personen mal Betrag für jeden", true, "1 · 36 = 36, 2 · 18 = 36, 9 · 4 = 36. Es ist immer der Preis vom Geschenk. Im Bild hat das Rechteck darum immer dieselbe Fläche."]],
    dann: () => { $("u1-merke").hidden = false; const Z = [2, 3, 4, 6, 12, 9]; bewegung($("u1"), 4200, t => geschenk(Z[Math.min(5, Math.floor(t / 700))], { t: 1e6, kasten: true })); } }); inSicht($("a-u1"));
};

/* ---------- 17 Sparpackung ---------- */
/* je: [klein, groß] Text für 100 g. Volumen passt zu 300 g und 500 g: 1,186-mal so breit, hoch und tief */
function packung(je, { hell = -1 } = {}) {
  const add = leer($("v1"), 420), B = 262, kiste = (x, b, h, f, z, g, p, i) => { if (hell === i) add(rechteck(x - b / 2 - 16, B - h - 40, b + 62, h + 54, { fill: GRUEN, opacity: .18, rx: 14 })); add(el("polygon", { points: punkte([[x + b / 2, B], [x + b / 2 + 32, B - 20], [x + b / 2 + 32, B - h - 20], [x + b / 2, B - h]]), fill: "#a8894e", stroke: "#4a3a1c", "stroke-width": 3 })); add(el("polygon", { points: punkte([[x - b / 2, B - h], [x - b / 2 + 32, B - h - 20], [x + b / 2 + 32, B - h - 20], [x + b / 2, B - h]]), fill: "#e3cd94", stroke: "#4a3a1c", "stroke-width": 3 }));
    add(rechteck(x - b / 2, B - h, b, h, { fill: f, stroke: "#4a3a1c", "stroke-width": 3 })); add(fest([x, B - h + 34], "Müsli", 34)); if (z) { add(rechteck(x - b / 2, B - h + 58, b, 42, { fill: "#c22a22" })); add(fest([x, B - h + 80], z, 30, "#fff")); } add(fest([x, B - 34], g, 36)); add(schrift([x + 10, 298], p, "t-gross")); };
  kiste(170, 150, 186, "#f7dd90", "Angebot", "300" + NB + "g", "2,10" + NB + "€", 0); kiste(540, 178, 220, "#ffd257", "", "500" + NB + "g", "3,00" + NB + "€", 1);
  [180, 550].forEach((x, i) => { if (je[i]) { add(schrift([x, 352], "100" + NB + "g kosten")); add(schrift([x, 390], je[i], je[i][0] === "?" ? "t-z" : "t-gross")); } });
}
schritte("a-v1", [
  { bild: () => packung(["?", null]), frage: "Die kleine Packung: 300 g kosten 2,10 €. Was kosten 100 g?", einheit: "€", wert: .7, ok: "300 g : 3 = 100 g, also auch 2,10 € : 3 = 0,70 €.", fehler: [F(.007, "Das ist der Preis für 1 g. Gefragt sind 100 g."), F(6.3, "Du hast mal genommen. 100 g sind weniger als 300 g."), F(7, "Das Komma ist verrutscht. 300 g kosten nur 2,10 €."), F(70, "Das sind Cent. Gefragt sind Euro.")], sonst: "Von 300 g zu 100 g heißt: geteilt durch 3.", hilfen: ["Von 300 g zu 100 g: geteilt durch 3. Beim Preis auch.", "2,10 : 3 = 0,70."] },
  { bild: () => packung(["0,70" + NB + "€", "?"]), frage: "Die große Packung: 500 g kosten 3,00 €. Was kosten 100 g?", einheit: "€", wert: .6, ok: "500 g : 5 = 100 g, also auch 3,00 € : 5 = 0,60 €.", fehler: [F(.006, "Das ist der Preis für 1 g. Gefragt sind 100 g."), F(15, "Du hast mal genommen. 100 g sind weniger als 500 g."), F(6, "Das Komma ist verrutscht. 500 g kosten nur 3 €."), F(60, "Das sind Cent. Gefragt sind Euro."), F(1, "Du hast durch 3 geteilt wie bei der kleinen Packung. Von 500 g zu 100 g heißt: geteilt durch 5.")], sonst: "Von 500 g zu 100 g heißt: geteilt durch 5.", hilfen: ["Von 500 g zu 100 g: geteilt durch 5. Beim Preis auch.", "3,00 : 5 = 0,60."] }],
  { von: 3, offen: true, dann: () => { packung(["0,70" + NB + "€", "0,60" + NB + "€"]); auswahl($("a-v1-3"), { frage: '<span class="schritt">Schritt 3 von 3</span>Wo bekommst du 100 g billiger?', antworten: [["bei der kleinen Packung", false, "Auf ihrem Preisschild steht weniger, aber es ist auch weniger drin. Vergleich die Preise für 100 g: 0,70 € und 0,60 €."], ["bei der großen Packung", true, "100 g kosten dort nur 0,60 €, in der kleinen 0,70 €. Schau immer auf den Preis für 100 g, nicht auf das Preisschild und nicht auf das Wort „Angebot“."]], dann: () => packung(["0,70" + NB + "€", "0,60" + NB + "€"], { hell: 1 }) }); inSicht($("a-v1-3")); } });

/* ---------- 18 Tank: Das Gesuchte kommt nach rechts ---------- */
function auto() {
  const add = leer($("t1"), 450), kan = (y, n, t) => { bis(n).forEach(i => add(gruppe(`translate(${n === 1 ? 84 : 34 + (i % 3) * 50} ${n === 1 ? y + 8 : y - 44 + Math.floor(i / 3) * 52}) scale(.5)`, `<path d="M-46-34H18L44-12V46H-46Z" fill="#d6402b" stroke="#5e1a10" stroke-width="6"/><path d="M-30-34v-16h34v16" fill="none" stroke="#5e1a10" stroke-width="9"/>`))); add(schrift([174, y + 8], t, "t-klein", "start")); add(linie([336, y + 8], [404, y + 8], { stroke: TEXT, "stroke-width": 6 })); add(el("path", { d: `M388 ${y - 6}L406 ${y + 8}L388 ${y + 22}`, fill: "none", stroke: TEXT, "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" })); };
  const wagen = y => add(gruppe(`translate(476 ${y + 22})`, `<path d="M-48 0V-18L-28-22L-14-42H20L36-20L50-16V0Z" fill="#4a7fb5" stroke="#1f3a56" stroke-width="4"/><path d="M-20-22L-10-36H2V-22ZM8-22V-36H17L27-22Z" fill="#dff0fb"/><circle cx="-26" cy="2" r="11" fill="#2c2c2c"/><circle cx="28" cy="2" r="11" fill="#2c2c2c"/>`));
  kan(40, 1, "5" + NB + "Liter"); wagen(40); add(schrift([546, 48], "100" + NB + "km", "t-gross", "start")); kan(170, 7, "35" + NB + "Liter"); wagen(170); add(schrift([546, 178], "wie weit?", "t-z", "start"));
  // die Tabelle, noch leer
  const s = { stroke: LEISE, "stroke-width": 3 }; add(rechteck(150, 272, 420, 54, { fill: "var(--linie)", opacity: .45 })); add(rechteck(150, 272, 420, 164, { fill: "none", ...s, rx: 4 })); add(linie([360, 272], [360, 436], s)); add(linie([150, 326], [570, 326], s)); add(linie([150, 381], [570, 381], { ...s, "stroke-width": 1.5 })); add(schrift([255, 301], "?", "t-z")); add(schrift([465, 301], "?", "t-z"));
}
auto();
const TK = { kopf: ["Liter", "km"], zeilen: [["5", "100"], ["1", "20"], ["35", "700"]], links: [": 5", "· 35"], rechts: [": 5", "· 35"] };
chips($("a-t1-1"), [{ frage: "Wonach wird gefragt? Das kommt in die rechte Spalte.", chips: [["Liter", "Die Liter kennst du: 35 Liter sind im Tank. Gesucht ist, wie weit das Auto damit kommt."], ["km", null]], ok: "Gesucht sind die Kilometer. Darum stehen sie rechts." }], { von: 3, offen: true, dann: () => schritte("a-t1", [
  { bild: () => tafel($("t1"), { ...TK, zeilen: [["5", "100"], ["1", "?"], ["35", ""]], rechts: ["", ""] }), frage: "Wie weit kommt das Auto mit 1 Liter?", einheit: "km", wert: 20, ok: "100 : 5 = 20.", fehler: [F(.05, "Du hast 5 : 100 gerechnet. Das sind Liter für 1 km. Gefragt sind Kilometer für 1 Liter."), F(500, "Du hast mal genommen. Mit 1 Liter kommt es weniger weit als mit 5."), F(96, "Du hast 4 abgezogen. Von 5 zu 1 heißt: geteilt durch 5.")], sonst: "Von 5 Litern zu 1 Liter heißt: geteilt durch 5. Rechts auch.", hilfen: ["Links geteilt durch 5, rechts auch.", "100 : 5 = 20."] },
  { bild: () => tafel($("t1"), { ...TK, zeilen: [["5", "100"], ["1", "20"], ["35", "?"]], rechts: [": 5", ""] }), frage: "Wie weit kommt es mit 35 Litern?", einheit: "km", wert: 700, ok: "20 · 35 = 700. Kürzer geht es direkt: Von 5 zu 35 ist es mal 7, und 100 · 7 = 700.", fehler: [F(130, "Du hast 30 dazugezählt. Jeder weitere Liter bringt aber 20 km, nicht 1 km."), F(3500, "100 km schafft es mit 5 Litern, nicht mit einem.")], sonst: "Mit jedem Liter kommt es 20 km weit. Es sind 35 Liter.", hilfen: ["Links mal 35, rechts auch: 20 · 35.", "20 · 35 = 700."], dann: () => tafelLauf("t1", { ...TK, neu: [1, 2] }) }], { ab: 2, sprung: true }) });

/* ---------- 19 Üben ---------- */
/* Jede Aufgabe: { id, titel, geg, kopf, zeilen (rechts Werte, letzter gesucht), op: Rechnung an den Pfeilen, frage, einheit, wert, … } */
const zuf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const WAREN = [["Muffins", "Muffin", "1"], ["Postkarten", "Postkarte", "1"], ["Äpfel", "Apfel", "1"], ["Stifte", "Stift", "1"]];
const ARBEIT = [["Helfer", "Zeit", "Tage", (a, b) => `${a} Helfer streichen eine Halle in ${b} Tagen.`, c => `Wie viele Tage brauchen ${c} Helfer?`, "Alle arbeiten gleich schnell."], ["Kühe", "Futter reicht", "Tage", (a, b) => `Das Futter reicht für ${a} Kühe ${b} Tage.`, c => `Wie viele Tage reicht es für ${c} Kühe?`, "Alle Kühe fressen gleich viel, jeden Tag."], ["Bagger", "Zeit", "Stunden", (a, b) => `${a} Bagger graben ein Loch in ${b} Stunden.`, c => `Wie viele Stunden brauchen ${c} Bagger?`, "Alle graben gleich schnell."]];
const FEST = [["Musiker", "Zeit", "Minuten", (a, b) => `${a} Musiker spielen ein Lied in ${b} Minuten.`, c => `Wie viele Minuten dauert dasselbe Lied mit ${c} Musikern?`, "Alle spielen das Lied zusammen. Es wird nur lauter."], ["Hemden", "Zeit", "Stunden", (a, b) => `${a} nasse Hemden hängen nebeneinander in der Sonne. Nach ${b} Stunden sind sie trocken.`, c => `Wie viele Stunden brauchen ${c} solche Hemden nebeneinander?`, "Alle Hemden trocknen gleichzeitig."], ["Fahrgäste", "Zeit", "Minuten", (a, b) => `Ein Bus mit ${a} Fahrgästen braucht ${b} Minuten bis zum Bahnhof.`, c => `Wie viele Minuten braucht er mit ${c} Fahrgästen, wenn er genauso schnell fährt?`, "Der Bus fährt so schnell wie vorher."]];
const mitE = (n, e) => e === "€" ? eur(n) : zz(n) + NB + e;
/* a|p bekannt, über m|q zu c|w. gleich: je mehr, desto mehr */
function dreisatz({ id, titel, geg, kopf, le = "", re, a, p, m = 1, c, gleich = true, frage, zusatz = "", mitte = "", cent = false }) {
  const gz = n => re === "€" && !Number.isInteger(rund(n)) ? rund(n).toFixed(2).replace(".", ",") : zz(n), t1 = a / m, t2 = c / m, q = gleich ? p / t1 : p * t1, w = gleich ? q * t2 : q / t2, lz = n => le === "€" ? eur(n) : zz(n) + (le ? NB + le : ""), R1 = `: ${zz(t1)}`, R2 = `· ${zz(t2)}`, wert = cent ? rund(w) : rund(w, 4), krumm = !nahe(q, rund(q), 1e-9);
  const qt = krumm ? zahl(Math.floor(q * 1000) / 1000, 3) + "…" + (re === "€" ? NB + "€" : NB + re) : mitE(q, re), o = gleich ? [R1, R2] : [`· ${zz(t1)}`, `: ${zz(t2)}`];
  const f = [F(rund(p + (c - a)), "Du hast dazugezählt oder abgezogen. Beim Dreisatz rechnest du mal oder geteilt."), F(rund(gleich ? p * a / c : p * c / a), gleich ? "Doppelt so viel links heißt hier doppelt so viel rechts. Rechne rechts genauso wie links." : "Du hast rechts genauso gerechnet wie links. Überleg: Wird es mehr oder weniger?"), F(rund(p * c), `Der Wert ${mitE(p, re)} steht in der Zeile mit ${lz(a)}, nicht mit ${le ? lz(1) : 1}. Geh erst über die Mitte.`), F(rund(q), `Das ist der Zwischenschritt für ${lz(m)}. Gefragt ist ${lz(c)}.`)];
  if (cent) [rund(q), rund(q, 1), Math.round(q)].forEach(r => f.unshift(F(rund(r * t2), "Du hast den Zwischenschritt gerundet. Rechne mit der langen Zahl weiter und runde erst am Ende.")));
  const alle = f.filter((x, i) => Math.abs(x.wert - wert) > .0045 && !f.slice(0, i).some(y => nahe(y.wert, x.wert, .0045)));
  return { id, titel, geg, kopf, wert, einheit: re, frage, zusatz, q, qt, m, re, wegQ: rund(q, 4), fehler: alle, offenT: { kopf, zeilen: [[lz(a), mitE(p, re)], [lz(m), ""], [lz(c), "?"]], links: ["", ""], rechts: ["", ""] }, ganzT: { kopf, zeilen: [[lz(a), mitE(p, re)], [lz(m), qt], [lz(c), mitE(wert, re)]], links: [R1, R2], rechts: o, neu: [1, 2] }, mitteT: { kopf, zeilen: [[lz(a), mitE(p, re)], [lz(m), "?"], [lz(c), ""]], links: ["", ""], rechts: ["", ""] },
    frageQ: mitte, hilfen: [gleich ? `Doppelt so viel links heißt hier doppelt so viel rechts. Darum rechnest du rechts genauso wie links. Geh von ${lz(a)} zu ${lz(m)}.` : `Doppelt so viel links heißt hier halb so viel rechts. Links geteilt, dann rechts mal. Links mal, dann rechts geteilt. Geh von ${lz(a)} zu ${lz(m)}.`, `Links ${R1}, rechts ${o[0]}: ${gz(p)} ${o[0]} = ${krumm ? qt.split(NB)[0] : gz(q) + "."}`, `Links ${R2}, rechts ${o[1]}: ${krumm ? qt.split(NB)[0] : gz(q)} ${o[1]} ${cent ? "≈" : "="} ${gz(wert)}.`], ok: `${gz(p)} ${o[0]} ${o[1]} ${cent ? "≈" : "="} ${gz(wert)}. ${gleich ? "Links und rechts dieselbe Rechnung." : "Links geteilt, rechts mal. Links mal, rechts geteilt."}` };
}
const VERGEBEN = ["3 4.5", "4 3.2", "5 4.5"];
function baue(art, gef) {
  if (art === "D") { let a, c, e; do { a = zuf(3, 8); c = zuf(5, 12); e = zuf(5, 30) / (gef ? 10 : 20); } while (a === c || VERGEBEN.includes(`${a} ${rund(a * e)}`) || Number.isInteger(e)); const [n, s] = wuerfel(WAREN); return dreisatz({ id: `D${a}${c}${e}`, titel: "Preis gesucht", geg: `${a} ${n} kosten ${eur(a * e)}.`, kopf: [n, "Preis"], re: "€", a, p: rund(a * e), c, frage: `Was kosten ${c} ${n}?`, zusatz: `Alle ${n} kosten gleich viel.`, mitte: `Was kostet 1 ${s}?` }); }
  if (art === "R") { let a, c, e; do { a = zuf(3, 8); c = zuf(4, 12); e = zuf(3, 15) / 10; } while (a === c || e === 1); const [n] = wuerfel(WAREN), x = dreisatz({ id: `R${a}${c}${e}`, titel: "Anzahl gesucht", geg: `${a} ${n} kosten ${eur(a * e)}.`, kopf: ["Preis", n], le: "€", re: n, a: rund(a * e), p: a, m: e, c: rund(c * e), frage: `Wie viele ${n} bekommst du für ${eur(c * e)}?`, zusatz: `Alle ${n} kosten gleich viel.` }), nur = t => t.map(z => [z[0], z[1].split(NB)[0]]);
    x.offenT.zeilen[1][0] = ""; for (const k of ["offenT", "ganzT"]) x[k].zeilen = nur(x[k].zeilen); x.fehler = [F(rund(c * e * a), "Du hast alles mal genommen. Rechne zuerst aus, was ein Stück kostet."), F(rund(a * e / a), "Das ist der Preis für ein Stück. Gefragt ist die Anzahl."), F(rund(a + c * e - a * e), "Du hast den Unterschied beim Preis zur Anzahl gezählt. Ein Stück kostet aber nicht 1 €.")].filter((f, i, l) => Math.abs(f.wert - c) > .01 && !l.slice(0, i).some(g => nahe(g.wert, f.wert, .004))); x.hilfen = [`Gesucht ist die Anzahl, sie steht rechts. Rechne zuerst aus, was 1 Stück kostet: ${eur(a * e)} : ${a} = ${eur(e)}.`, `Wie oft passen ${eur(e)} in ${eur(c * e)}? ${eur(c * e)} : ${eur(e)} = ${c}.`]; x.ok = `Ein Stück kostet ${eur(e)}, und ${eur(c * e)} : ${eur(e)} = ${c}.`; return x; }
  if (art === "U") { let a, b, c; do { a = zuf(2, 9); b = zuf(4, 18); c = zuf(2, 10); } while (a === c || a * b % c || b * c % a === 0 && a * b / c === b * c / a || a * b > 150 || [`6 10`, `8 15`, `2 6`, `5 6`].includes(`${a} ${b}`) || a * b / c < 2); const [l, r, e, geg, fr, zu] = wuerfel(ARBEIT); return dreisatz({ id: `U${a}${b}${c}`, titel: r + " gesucht", geg: geg(a, b), kopf: [l, r], re: e, a, p: b, c, gleich: false, frage: fr(c), zusatz: zu, mitte: l === "Helfer" ? "Wie viele Tage braucht 1 Helfer allein?" : l === "Kühe" ? "Wie viele Tage reicht das Futter für 1 Kuh?" : "Wie viele Stunden braucht 1 Bagger allein?" }); }
  if (art === "Z") { let m, k, n, q; do { m = wuerfel([2, 3, 4]); k = zuf(2, 5); n = zuf(2, 6); q = wuerfel([15, 25, 35, 40, 50, 55, 70, 80]); } while (k === n || ggt(k, n) > 1 || Number.isInteger(q / m) || (m * k === 6 && m * n === 10)); const x = dreisatz({ id: `Z${m}${k}${n}${q}`, titel: "Gewicht gesucht", geg: `${m * k} gleiche Kekse wiegen ${k * q} g.`, kopf: ["Kekse", "Gewicht"], re: "g", a: m * k, p: k * q, m, c: m * n, frage: `Wie viel wiegen ${m * n} davon?`, zusatz: "Such eine Zahl für die Mitte, die in beide Anzahlen passt." }); x.offenT.zeilen[1][0] = ""; return x; }
  if (art === "W") { const [a, c] = wuerfel([[4, 6], [4, 10], [6, 9], [2, 5], [6, 4], [4, 3], [8, 6], [4, 7]]), m = ggt(a, c), [z, e, l] = wuerfel([["Mehl", "g", [200, 240, 300, 360]], ["Milch", "ml", [240, 400, 600]], ["Reis", "g", [240, 320, 480]]]); let p; do p = wuerfel(l); while (p % (a / m)); return dreisatz({ id: `W${a}${c}${z}${p}`, titel: "Rezept umrechnen", geg: `Ein Rezept für ${a} Personen braucht ${p} ${e} ${z}.`, kopf: ["Personen", z], re: e, a, p, m, c, frage: `Wie viel ${z} brauchst du für ${c} Personen?` }); }
  if (art === "G") { const [n, a, p] = wuerfel([["Zloty", 10, 43], ["Kronen", 10, 75], ["Dollar", 20, 22]]), c = wuerfel([15, 25, 30, 35, 45, 60]); return dreisatz({ id: `G${n}${c}`, titel: "Geld umtauschen", geg: `Auf der Reise bekommst du für ${a} € genau ${p} ${n}.`, kopf: ["Euro", n], re: n, le: "€", a, p, m: 1, c, frage: `Wie viele ${n} bekommst du für ${c} €?` }); }
  if (art === "B") { const v = zuf(5, 9), c = wuerfel([50, 150, 250, 300, 350, 450]); return dreisatz({ id: `B${v}${c}`, titel: "Benzin", geg: `Ein Auto verbraucht ${v} Liter Benzin auf 100 km.`, kopf: ["km", "Liter"], re: "Liter", a: 100, p: v, m: 50, c, frage: `Wie viele Liter verbraucht es auf ${c} km?`, zusatz: "Es fährt immer gleich sparsam." }); }
  if (art === "K") { let a, c, p; do { a = wuerfel([3, 6, 7, 9]); c = zuf(4, 11); p = zuf(5, 29); } while (a === c || c % a === 0 || p % a === 0 || p * 100 % a === 0 || p * c * 100 % a === 0 || (a === 3 && p === 10)); return dreisatz({ id: `K${a}${c}${p}`, titel: "Krumme Zahl", geg: `${a} m Seil kosten ${p} €.`, kopf: ["Meter", "Preis"], re: "€", a, p, c, cent: true, frage: `Was kosten ${c} m? Runde erst am Ende auf Cent.`, zusatz: "Jeder Meter kostet gleich viel." }); }
  const [l, r, e, geg, fr, warum] = wuerfel(FEST), a = zuf(2, 5), k = zuf(2, 4), c = l === "Fahrgäste" ? a * k * 2 : a * k, a2 = l === "Fahrgäste" ? a * 2 : a, b = zuf(3, 9) * (l === "Fahrgäste" ? 2 : 1), T = w => ({ kopf: [l, r], zeilen: [[String(a2), b + NB + e], [String(c), w]] });
  return { id: `F${l}${a}${k}${b}`, titel: "Was passiert wirklich?", geg: geg(a2, b), wert: b, einheit: e, frage: fr(c), zusatz: "Stell dir die Sache erst vor.", fehler: [F(b * k, `Du hast mal ${k} genommen. ${warum}`), F(rund(b / k), `Du hast durch ${k} geteilt. ${warum}`)].filter(f => f.wert !== b), hilfen: ["Stell dir vor, was wirklich passiert. Muss einer auf den anderen warten? Teilt man sich eine Arbeit?", `${warum} Es bleibt bei ${b}.`], ok: `${warum} Hier passt kein Dreisatz.`, offenT: T("?"), ganzT: { ...T(b + NB + e), neu: [1] } };
}
const PLAN = [["D", true], ["R", false], ["U", true]]; let nr = 0, richtig = 0, zuletzt = "", soll = 0, ueb = null;
function ueben() {
  const [art, gef] = PLAN[nr] || [wuerfel([..."DRUUZWGBKF"]), false], svg = $("s1"), ziel = $("a-ueben"); let A; nr++; do A = baue(art, gef); while (A.id === zuletzt); zuletzt = A.id; ueb = A;
  svg.closest(".rahmen").querySelector(".ecke")?.remove(); svg.closest(".rahmen").classList.remove("klebt"); laeufe.set(svg, (laeufe.get(svg) || 0) + 1);
  svg.setAttribute("aria-label", "Tabelle zur Aufgabe. " + A.geg + " " + A.frage); $("ueb-gegeben").innerHTML = `<strong class="auftrag">${A.titel}</strong> ${A.geg} ${A.zusatz || ""}`; $("ueb-neu").classList.remove("haupt");
  const lang = () => { soll = A.wert; tafel(svg, gef ? { ...A.ganzT, zeilen: A.ganzT.zeilen.map((z, i) => i === 2 ? [z[0], "?"] : z), links: [A.ganzT.links[0], ""], rechts: [A.ganzT.rechts[0], ""], neu: [] } : A.offenT); aufgabe(ziel, { offen: true, frage: (gef ? '<span class="schritt">Schritt 2 von 2</span>' : "") + A.frage, einheit: A.einheit, wert: A.wert, tol: .0041, fehler: A.fehler, sonst: gef ? "Was rechnest du links von der zweiten zur dritten Zeile? Überleg dann, was rechts passiert." : art === "F" ? "Stell dir vor, was wirklich passiert." : "Überleg zuerst: Wird es mehr oder weniger? Geh dann über eine Zahl in der Mitte.", hilfen: gef ? A.hilfen.slice(2) : A.hilfen, ok: A.ok,
    dann: (v, stufe) => { tafelLauf("s1", A.ganzT); if (stufe >= (gef ? 1 : A.hilfen.length)) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } }); };
  if (!gef) return lang();
  soll = A.wegQ; tafel(svg, A.mitteT); aufgabe(ziel, { offen: true, frage: `<span class="schritt">Schritt 1 von 2</span>${A.frageQ}`, einheit: A.einheit, wert: A.wegQ, tol: .0041, ok: "", fehler: art === "U" ? [F(rund(A.wegQ / (+A.offenT.zeilen[0][0]) ** 2), "Du hast geteilt. Dann ginge es zu wenigen schneller oder kürzer. Überleg: mehr oder weniger?")] : [], sonst: art === "U" ? "Es ist nur noch einer. Dauert es dann länger oder kürzer? Danach rechnest du rechts mal oder geteilt." : "Was rechnest du links von der ersten zur zweiten Zeile? Rechts rechnest du genauso.", hilfen: A.hilfen.slice(0, 2),
    dann: () => { lang(); $("ueb-gegeben").innerHTML = `<strong class="auftrag">${A.titel}</strong> ${A.geg} Schritt 1 ist richtig: ${mitE(A.wegQ, A.einheit)}.`; $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
/* Geführte Aufgabe: Wer in Schritt 1 gleich das Endergebnis eintippt, liegt nicht falsch. */
$("a-ueben").addEventListener("submit", e => {
  if (!/Schritt 1 von 2/.test($("a-ueben").querySelector(".aufgabe>p").textContent)) return; const f = $("a-ueben").querySelector("input"), n = lies(f.value); if (!nahe(n, ueb.wert, .0041) || nahe(ueb.wert, ueb.wegQ, .0041)) return;
  e.preventDefault(); e.stopPropagation(); f.value = zahl(ueb.wegQ, 4); const form = f.closest("form"); setTimeout(() => { form.requestSubmit(); const g = $("a-ueben").querySelector("input"); g.value = zahl(ueb.wert, 4); g.closest("form").requestSubmit(); });
}, true);
$("ueb-neu").onclick = () => { ueben(); $("s1").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 20 Erwisch ihn: Bücherkisten ---------- */
const kiste = (x, y, s = 1) => gruppe(`translate(${x} ${y}) scale(${s})`, '<rect x="-28" y="-44" width="56" height="44" fill="#c9995c" stroke="#5e3f1c" stroke-width="3"/><path d="M-28-26H28M0-44v18" stroke="#5e3f1c" stroke-width="3" fill="none"/>');
/* leute: Helfer neben dem Professor. gehen: 0 bis 1, die Helfer gehen nach rechts weg. da: 0 bis 1, zwei kommen zurück */
function kisten(id, { leute = 4, gehen = 0, da = 0, haltung = "steht", text = "", frage = false }) {
  const add = leer($(id), 330); add(rechteck(0, 0, 720, 330, { fill: "#f4ead8" })); add(rechteck(0, 262, 720, 68, { fill: "#cdb58c" }));
  [9, 9, 8, 9, 7, 8, 6, 5, 3].forEach((n, i) => bis(n).forEach(r => add(kiste(24 + i * 33 + (r % 2) * 3, 272 - r * 26, .56)))); add(prof(384, 288, 1.12, haltung));
  bis(leute).forEach(i => { const x = 480 + i * 62 + gehen * 330; if (x < 760) add(mensch(x, 288, KLEIDER[i], 1.25)); }); if (da) bis(2).forEach(i => add(mensch(mix(770, 500 + i * 80, da) + i * 20 * (1 - da), 288, KLEIDER[i], 1.25)));
  if (text) add(fest([526, 60], text, 34, frage ? "#8a1660" : "#1259a8"));
}
kisten("x1", { text: "5 Leute: 6" + NB + "Stunden" });
erwisch([["Zu fünft brauchen wir 6 Stunden.", "Diese Zeile stimmt. Das steht so in der Aufgabe."], ["Von 5 Leuten zu 1 Person rechne ich: 5 : 5 = 1.", "Diese Zeile stimmt. Es ist nur noch eine Person da."], ["Bei den Stunden rechne ich genauso: 6 : 5 = 1,2 Stunden.", null], ["Allein bin ich also nach 1,2 Stunden fertig. Ihr könnt heimgehen.", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Allein dauert es länger. Bei den Stunden rechne ich mal: 6 · 5.", 4: "" }, tipp: "Ist einer allein schneller fertig als fünf?", ok: "Einer allein braucht länger als fünf. Bei den Stunden muss er mal rechnen, nicht geteilt. Seine Helfer sind leider schon gegangen." });
new MutationObserver((l, w) => { if ($("zeilen-text").classList.contains("ok")) { w.disconnect(); bewegung($("x1"), 2100, t => kisten("x1", { gehen: weich(t, 300, 1600), haltung: t > 1800 ? "erschrickt" : "steht", text: t > 1800 ? "" : "5 Leute: 6" + NB + "Stunden" })); } }).observe($("zeilen-text"), { attributes: true, attributeFilter: ["class"] });
schritte("a-x2", [
  { bild: () => kisten("x2", { leute: 0, haltung: "verlegen", text: "allein: ? Stunden", frage: true }), frage: "Wie viele Stunden braucht er allein?", einheit: "Stunden", wert: 30, ok: "6 · 5 = 30. Er muss die Arbeit von allen fünf machen.", fehler: [F(1.2, "Das hat der Professor heraus. Einer allein ist aber nicht schneller als fünf."), F(10, "Vier weniger heißt nicht vier Stunden mehr. Er macht die Arbeit von fünf Leuten.")], sonst: "Er macht jetzt die Arbeit von allen fünf.", hilfen: ["Nur ein Fünftel der Leute, also 5-mal so lang.", "6 · 5 = 30."] },
  { bild: () => kisten("x2", { leute: 0, haltung: "verlegen", text: "zu dritt: ? Stunden", frage: true }), frage: "Er ruft zwei Helfer zurück. Noch ist keine Kiste weggeräumt. Wie viele Stunden brauchen sie zu dritt?", einheit: "Stunden", wert: 10, ok: "30 : 3 = 10. 3-mal so viele Leute, ein Drittel der Zeit.", fehler: [F(90, "Du hast mal 3 genommen. Zu dritt geht es aber schneller als allein."), F(15, "Du hast durch 2 geteilt. Der Professor arbeitet auch mit, es sind also 3 Leute."), F(3.6, "So rechnest du rechts genauso wie links. 3 Leute können aber nicht schneller sein als 5."), F(8, "Zwei Leute weniger als fünf heißt nicht zwei Stunden mehr. Geh über eine Person: 30 Stunden.")], sonst: "Einer allein braucht 30 Stunden. Jetzt teilen sich 3 Leute die Arbeit.", hilfen: ["Der Professor und zwei Helfer sind 3 Leute. Sie teilen sich 30 Stunden Arbeit.", "30 : 3 = 10."],
    dann: () => bewegung($("x2"), 1700, t => kisten("x2", { leute: 0, da: Math.max(.001, weich(t, 200, 1300)), haltung: t > 1500 ? "stolz" : "verlegen", text: t > 1500 ? "zu dritt: 10" + NB + "Stunden" : "" })) }]);

/* ---------- 21 Ende: Brezen ---------- */
stand($("z1"), NACHFILM);
schritte("a-z1", [
  { frage: "Was kostet 1 Breze?", einheit: "€", wert: 1.5, ok: "4,50 € : 3 = 1,50 €.", fehler: [F(1, "So hat der Professor gerechnet: für jede Breze mehr 1 €. Dann würden 3 Brezen aber nur 3 € kosten."), F(13.5, "Du hast mal genommen. 1 Breze kostet weniger als 3."), F(15, "Das Komma ist verrutscht. 3 Brezen kosten nur 4,50 €.")], sonst: "3 Brezen kosten 4,50 €. Von 3 zu 1 heißt: geteilt durch 3.", hilfen: ["Von 3 Brezen zu 1 Breze: geteilt durch 3. Beim Preis auch.", "4,50 : 3 = 1,50."] },
  { frage: "Was kosten 7 Brezen?", einheit: "€", wert: 10.5, ok: "7 · 1,50 € = 10,50 €. Bezahlt hat er 8,50 €. Es haben also 2 € gefehlt.", fehler: [F(8.5, "Das hat der Professor bezahlt. Er hat für 4 Brezen mehr nur 4 € dazugelegt."), F(31.5, "4,50 € kosten schon 3 Brezen. Nimm den Preis für eine mal 7."), F(9, "Das kosten 6 Brezen.")], sonst: "Eine Breze kostet 1,50 €. Er will 7 davon.", hilfen: ["Von 1 zu 7: mal 7. Beim Preis auch.", "1,50 · 7 = 10,50."],
    dann: () => { $("ende-merke").hidden = false; const K = ["10,50" + NB + "€", "danke", "#9fe0ae"]; bewegung($("z1"), 4600, t => t < 1200 ? stand($("z1"), { kasse: t > 400 ? K : ZUWENIG, haltung: t > 400 ? "stolz" : "verlegen" }) : stand($("z1"), { kasse: K, weg: Math.min(1, Math.max(.001, (t - 1500) / 2900)) })); if (profAn) spricht($("blase-ende"), "„Alle sieben richtig bezahlt. Kann mir bitte jemand die Tür aufmachen?“"); } }], { sprung: true });

/* Besuche vom Professor */
nachAntwort("a-r1-2", { gesicht: "verlegen", satz: "„Ich runde gern früh. Dann bin ich schneller falsch.“" });
nachAntwort("a-i1-2", { seite: "links", gesicht: "verlegen", satz: "„Ich habe acht Musiker bestellt, damit es schneller vorbei ist.“" });
nachAntwort("a-v1-3", { gesicht: "verlegen", satz: "„Ich habe zwölf Angebote im Keller.“" });
starten();

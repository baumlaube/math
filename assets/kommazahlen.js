"use strict";
/* Lektion Kommazahlen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben nach der Stelle: Zehntel orange, Hundertstel blau, Tausendstel grün, das Gesuchte lila.
   Alle Antworten werden genau verglichen (tol 0): 0,06 und 0,065 sind verschieden. */
const FARBE = { H: "var(--text)", Z: "var(--text)", E: "var(--text)", z: "var(--klein)", h: "var(--gross)", t: "var(--gut)" }, LILA = "var(--z)";
const WORT = { H: "Hunderter", Z: "Zehner", E: "Einer", z: "Zehntel", h: "Hundertstel", t: "Tausendstel" };
const k = (n, st = 4) => zahl(n, st), r6 = n => rund(n, 6);
const st2 = n => n.toFixed(2).replace(".", ",");
const leer = (svg, h, sag) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); delete svg.dataset.unten; if (sag) svg.setAttribute("aria-label", sag); return e => (svg.append(e), e); };
/* Text mit fester Größe (in Bildpunkten der Zeichnung) und freier Farbe */
const txt = (x, y, t, g = 32, farbe = "", anker = "middle") => { const e = schrift([x, y], t, "", anker); e.style.fontSize = g + "px"; if (farbe) e.style.fill = farbe; return e; };
const deck = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
/* aufgabe() lässt bei auch 0,006 Abweichung zu. Darum gilt auch hier nur, wenn genau diese Zahl im Feld steht. */
const genau = (ziel, n) => ({ valueOf: () => n != null && nahe(lies(ziel.querySelector("input").value), n, 0) ? n : NaN });
/* Zahl eintippen mit genauem Vergleich. auch (Endergebnis schon im ersten Schritt) bleibt möglich. */
const rechne = (ziel, o) => aufgabe(ziel, { tol: 0, einheit: "", ...o, auch: genau(ziel, o.auch), fehler: (o.fehler || []).filter((f, i, a) => Math.abs(f.wert - o.wert) > 1e-9 && a.findIndex(g => Math.abs(g.wert - f.wert) < 1e-9) === i) });

/* Mehrere kleine Fragen auf einer Seite: Zahl eintippen (wert), auswählen (antworten) oder im Bild antippen (tippe). Der Pfeil kommt nach der letzten.
   weiterVonSelbst: Nach der richtigen Antwort läuft nach() und meldet sich, wenn die nächste Frage kommen soll. */
function reihe(ziel, schritte, zaehlen = true) {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (zaehlen && schritte.length > 1 ? `<span class="neben">Frage ${i + 1} von ${schritte.length}</span><br>` : "") + s.frage;
    const naechste = fokus => { i++; los(); if (!fokus) return; ziel.querySelector("input, .auswahl button")?.focus({ preventScroll: true }); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); };
    const geschafft = () => {
      if (!letzte && s.auch != null && nahe(lies(ziel.querySelector("input").value), s.auch, 0)) { const n = s.auch; naechste(); ziel.querySelector("input").value = k(n); return ziel.querySelector("form").requestSubmit(); }
      if (s.weiterVonSelbst) return s.nach(() => naechste());
      s.nach?.(); if (letzte) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter || "Nächste Frage"; b.onclick = () => naechste(true);
      ziel.querySelector(".antwort").append(b);
    };
    if ("wert" in s) return rechne(ziel, { ...s, frage, offen: !letzte, dann: geschafft });
    ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort"); let daneben = 0;
    const nein = t => { if (box.classList.contains("geloest")) return; daneben++; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${t}${daneben > 1 && s.tipp ? ` <strong>Tipp:</strong> ${s.tipp}` : ""}</p>`; inSicht(aus); };
    const ja = t => { if (box.classList.contains("geloest")) return; box.classList.add("geloest"); aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Richtig.</strong> ${t}</p>`; geschafft(); if (letzte) geloest(ziel, aus); inSicht(aus); };
    if (s.tippe) return s.tippe(ja, nein);
    s.antworten.forEach(([t, stimmt, r]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = t; b.onclick = () => { if (box.classList.contains("geloest")) return; if (stimmt) b.style.borderColor = "var(--gut)"; (stimmt ? ja : nein)(r); }; box.querySelector(".auswahl").append(b); });
  };
  los();
}
/* Unsichtbares Feld zum Antippen, auch mit der Tastatur */
function tippfeld(svg, x, y, w, h, name, f) {
  svg.setAttribute("role", "group"); const e = el("rect", { x, y, width: w, height: h, rx: 8, class: "tipp", tabindex: 0, role: "button", "aria-label": name });
  e.onclick = f; e.onkeydown = v => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); f(); } }; svg.append(e);
}
const tippEnde = svg => { svg.setAttribute("role", "img"); svg.querySelectorAll(".tipp").forEach(e => e.remove()); };
/* Bewegung ohne Wiederholknopf, danach geht es weiter */
function spiel(svg, ms, bild, danach = () => {}) {
  if (ruhig) { bild(ms); return danach(); }
  const t0 = performance.now(); bild(0);
  requestAnimationFrame(function s(t) { const v = Math.min(Math.max(t - t0, 0), ms); if (!svg.getBoundingClientRect().height) { bild(ms); return danach(); } bild(v); v < ms ? requestAnimationFrame(s) : danach(); });
}

/* ---------- Der Zahlenstrahl zum Hineinzoomen ----------
   Striche von jeder Stelle, solange sie weit genug auseinander sind. beschriftet: diese Zahlen stehen unter dem Strahl.
   punkte: [{ w, t, farbe, hoch }] steht darüber, hoch = Stufe. band: [a, b] farbig. */
const SX = 44, SB = 632;
function strahl(svg, { von = 0, bis = 1, beschriftet = [], zehntel = true, punkte: P = [], band = null, bandFarbe = "var(--klein)", sag, H = 210 }) {
  const add = leer(svg, H, sag), y = H - 78, X = w => SX + SB * (w - von) / (bis - von), innen = w => w >= von - 1e-9 && w <= bis + 1e-9;
  if (band) { const a = Math.max(band[0], von), b = Math.min(band[1], bis); if (b > a) add(el("rect", { x: X(a), y: y - 26, width: X(b) - X(a), height: 52, fill: bandFarbe, "fill-opacity": .3 })); }
  add(linie([SX - 14, y], [SX + SB + 14, y], { stroke: "var(--text)", "stroke-width": 4 }));
  [["t", 1000, 14, 2.5], ["h", 100, 19, 3], ["z", 10, 25, 4], ["E", 1, 31, 5]].forEach(([s, je, lang, dick]) => {
    const abstand = SB / je / (bis - von); if (abstand < 8) return;
    for (let i = Math.ceil(von * je - 1e-6); i <= bis * je + 1e-6; i++) {
      if (s !== "E" && i % 10 === 0) continue; const x = X(i / je);
      deck(add(linie([x, y - lang], [x, y + lang], { stroke: FARBE[s], "stroke-width": dick })), (abstand - 8) / 16);
      if (s === "E" || (s === "z" && zehntel && abstand > 58)) add(txt(x, y + 54, k(i / je), 30, FARBE[s]));
    }
  });
  for (const w of beschriftet) if (innen(w)) add(txt(X(w), y + 54, k(w), 30, FARBE["Ezht"[k(w).split(",")[1]?.length || 0]]));
  for (const p of P) if (innen(p.w)) {
    const x = X(p.w), o = y - 58 - (p.hoch || 0) * 40; add(linie([x, o + 20], [x, y], { stroke: p.farbe || LILA, "stroke-width": 4 })); add(el("circle", { cx: x, cy: y, r: 9, fill: p.farbe || LILA })); add(txt(Math.min(Math.max(x, 46), 674), o, p.t, p.t === "?" ? 46 : 36, p.farbe || LILA));
  }
  return { add, X, y };
}
/* Ausschnitt zwischen zwei Ausschnitten: gleichmäßig näher heran, ein Punkt bleibt stehen */
function zoom([a0, b0], [a1, b1], u) { const w0 = b0 - a0, w1 = b1 - a1, f = (a1 * w0 - a0 * w1) / (w0 - w1), w = w0 * (w1 / w0) ** u, von = f - (f - a0) / w0 * w; return { von, bis: von + w }; }
/* n gleiche Stücke hüpfen nacheinander über den Strahl, ab der Zahl ab */
function stueckeAuf(S, t, n, ab, je, farbe, start = 300, ms = 450) { for (let i = 0; i < n; i++) { const u = weich(t, start + i * ms, ms * .8); if (u <= 0) break; const a = S.X(ab + i * je), b = S.X(ab + (i + 1) * je); S.add(el("rect", { x: a, y: S.y - 26, width: (b - a) * u, height: 52, fill: farbe, "fill-opacity": .35, stroke: farbe, "stroke-width": 2 })); } }

/* ---------- Die Stellenwerttafel ----------
   sp: Spalten, z. B. "Ezht". zeilen: [{ s: "3,5", voll: "3,50" (ergänzte Nullen blass), vor: "+", zeigt: so viele Ziffern von rechts, frage: true }]
   mark: Spalte hervorheben. groesser: Zeile mit dem Wort „größer“. strich: Rechenstrich vor dieser Zeile. merke: { Spalte: Deckkraft } kleine 1, platz: Höhe dafür über dem Rechenstrich. */
function tafelIn(p, y0, { sp = "Ezh", zeilen, worte = false, mark = "", groesser = -1, strich: rs = -1, merke = {}, wechsel = {}, platz = 0, w: breit = 0 }) {
  const n = sp.length, w = breit || (worte ? 200 : Math.min(120, 560 / n)), x0 = 360 - n * w / 2, kopf = 56, rh = 78, X = i => x0 + w * (i + .5), Y = j => y0 + kopf + rh * (j + .5) + 2 + (rs >= 0 && j >= rs ? platz : 0), add = e => (p.append(e), e), h = kopf + rh * zeilen.length + platz, ys = y0 + kopf + rh * rs + platz;
  [...sp].forEach((s, i) => {
    add(el("rect", { x: x0 + w * i, y: y0, width: w, height: h, fill: FARBE[s], "fill-opacity": s === mark ? .3 : .07, stroke: "var(--linie)", "stroke-width": 2 }));
    add(txt(X(i), y0 + kopf / 2 + 2, worte ? WORT[s] : s, worte ? 32 : 36, FARBE[s]));
  });
  add(linie([x0, y0 + kopf], [x0 + n * w, y0 + kopf], { stroke: "var(--text)", "stroke-width": 3 })); const e = sp.indexOf("E"), kx = x0 + w * (e + 1);
  if (rs >= 0) add(linie([x0, ys], [x0 + n * w, ys], { stroke: "var(--text)", "stroke-width": 4 }));
  for (const [s, u] of Object.entries(merke)) if (u > 0) deck(add(txt(X(sp.indexOf(s)), ys - 14, "1", 24, LILA)), u);
  zeilen.forEach((z, j) => {
    if (z.vor) add(txt(x0 - 34, Y(j), z.vor, 48));
    if (z.frage) { add(el("rect", { x: x0 + 6, y: Y(j) - 32, width: n * w - 12, height: 64, rx: 10, fill: "var(--papier)", stroke: LILA, "stroke-width": 3, "stroke-dasharray": "9 7" })); return add(txt(x0 + n * w / 2, Y(j), "?", 54, LILA)); }
    const voll = z.voll || z.s, [g, d = ""] = voll.split(","), echt = z.s.replace(",", "").length, alle = g + d, komma = z.komma ?? (d && voll.includes(","));
    [...alle].forEach((c, i) => { const s = e - g.length + 1 + i, sicht = z.zeigt == null ? 1 : z.zeigt - (alle.length - 1 - i); if (sicht > 0) deck(add(txt(X(s), Y(j), c, 48, i < echt ? FARBE[sp[s]] : "var(--leise)")), sicht * (i < echt ? 1 : (z.null ?? 1) * .75)); });
    if (komma && (z.zeigt == null || z.zeigt >= d.length)) deck(add(txt(kx, Y(j) + 5, ",", 58)), z.kommaDa ?? 1);
    if (j === 0) for (const [s, v] of Object.entries(wechsel)) { const x = X(sp.indexOf(s)); add(linie([x - 17, Y(0) + 16], [x + 17, Y(0) - 16], { stroke: LILA, "stroke-width": 4 })); add(txt(x + w * .3, Y(0) - 20, v, 26, LILA)); }
    if (j === groesser) add(txt(x0 + n * w + 14, Y(j), "größer", 30, "var(--gut)", "start"));
  });
  return { h, X, Y, w, x0, kx, e };
}
function tafel(svg, o) { const zeilen = o.zeilen.length, add = leer(svg, 56 + 78 * zeilen + 36, o.sag); return Object.assign(tafelIn(svg, 18, o), { add }); }
/* Plus oder minus in der Tafel: erst die blassen Nullen, dann das Ergebnis Ziffer für Ziffer von rechts */
function rechenTafel(p, y0, a, b, zeichen, t) {
  const e = zeichen === "+" ? r6(a + b) : r6(a - b), gross = Math.max(a, b, e) >= 10, sp = gross ? "ZEzh" : "Ezh", stellen = st2(e).replace(",", "").length, da = t < 500 ? 0 : Math.max(0, (t - 1100) / 700), kurz = n => k(n), merke = {}, wechsel = {}, roh = t < 500 ? -9 : (t - 1100) / 700;
  if (zeichen === "+") { const c = n => Math.round(n * 100); let u = 0; ["h", "z", "E"].forEach((s, i) => { u = Math.floor((Math.floor(c(a) / 10 ** i) % 10 + Math.floor(c(b) / 10 ** i) % 10 + u) / 10); const nach = { h: "z", z: "E", E: "Z" }[s]; if (u && sp.includes(nach)) merke[nach] = da - i - .5; }); }
  else { const z = (n, i) => Math.floor(Math.round(n * 100) / 10 ** i) % 10; let weg = 0; ["h", "z", "E", "Z"].forEach((s, i) => { if (!sp.includes(s)) return; let v = z(a, i) - weg, neu = weg && roh > i - 1.4; weg = v < z(b, i) ? 1 : 0; if (weg && roh > i - .4) { v += 10; neu = true; } if (neu) wechsel[s] = String(v); }); }
  return tafelIn(p, y0, { sp, strich: 2, merke, wechsel, platz: zeichen === "+" ? 16 : 0, zeilen: [{ s: kurz(a), voll: st2(a), null: weich(t, 200, 600) }, { s: kurz(b), voll: st2(b), vor: zeichen === "+" ? "+" : "−", null: weich(t, 200, 600) }, t < 0 ? { frage: true } : { s: st2(e), zeigt: Math.min(da, stellen) }] });
}
const TAFELZEIT = 4400;
/* Ziffern rücken: oben die Zahl, unten dieselben Ziffern um n Stellen verschoben (n > 0 nach links). t < 0: Ergebnis noch offen */
function rueckTafel(svg, a, n, t, { obenOffen = false } = {}) {
  const e = r6(a * 10 ** n), breit = Math.max(a, e), tief = Math.max((k(a, 6).split(",")[1] || "").length, (k(e, 6).split(",")[1] || "").length), sp = (breit >= 100 ? "HZE" : breit >= 10 ? "ZE" : "ZE") + "zht".slice(0, Math.max(tief, 1)), was = n > 0 ? `· ${10 ** n}` : `: ${10 ** -n}`;
  const add = leer(svg, 268, `${WORTZAHL(a, obenOffen && t < 0)} ${n > 0 ? "mal" : "geteilt durch"} ${10 ** Math.abs(n)} gleich ${WORTZAHL(e, !obenOffen && t < 0)}`);
  const offen = { frage: true }, T = tafelIn(svg, 14, { sp, w: Math.min(120, 460 / sp.length), zeilen: [obenOffen && t < 0 ? offen : { s: k(a) }, t < 0 && !obenOffen ? offen : t < 0 ? { s: k(e) } : { s: "", komma: false }] }); 
  add(txt(T.x0 - 14, T.Y(1), was, 38, "", "end")); if (t < 0) return;
  const [g, d = ""] = k(a).split(","), alle = g + d, u = weich(t, 500, 1500), da = weich(t, 2000, 400), start = T.e - g.length + 1;
  [...alle].forEach((c, i) => { const von = start + i, nach = von - n; if (c === "0" && i === 0 && g === "0" && n > 0) return; add(txt(T.X(von) + (T.X(nach) - T.X(von)) * u, T.Y(0) + (T.Y(1) - T.Y(0)) * u, c, 48, FARBE[sp[nach]] || "")); });
  const [eg, ed = ""] = k(e, 6).split(","), schon = [...alle].map((c, i) => c === "0" && i === 0 && g === "0" && n > 0 ? -1 : start + i - n);
  [...(eg + ed)].forEach((c, i) => { const s = T.e - eg.length + 1 + i; if (!schon.includes(s)) deck(add(txt(T.X(s), T.Y(1), c, 48, FARBE[sp[s]])), da); });
  if (ed) deck(add(txt(T.kx, T.Y(1) + 5, ",", 58)), da);
}
const WORTZAHL = (n, offen) => offen ? "gesucht" : k(n);
/* Große Rechnung als Bild, das Fragezeichen lila */
function rechnung(svg, t, { g = 58, klein = "" } = {}) { const add = leer(svg, klein ? 170 : 140, t.replace("?", "gesucht")), e = add(txt(360, klein ? 62 : 72, "", g)); t.split(/(\?)/).forEach(s => { if (s) { const x = el("tspan", {}, s); if (s === "?") x.style.fill = LILA; e.append(x); } }); const L = e.getComputedTextLength?.() || 0, ca = Math.max(L, t.length * g * .56); if (ca > 690) e.style.fontSize = g * 690 / ca + "px"; if (klein) add(txt(360, 132, klein, 32, "var(--leise)")); }
/* Quadrat mit Seitenlänge 1. felder(i, j) → Farbe oder "". raster: Deckkraft der 100 Felder */
function quadrat(p, x, y, s, { raster = 0, streifen = 0, felder = () => "" }) {
  const add = e => (p.append(e), e), f = s / 10; for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) { const c = felder(i, j); if (c) add(el("rect", { x: x + i * f, y: y + j * f, width: f + .4, height: f + .4, fill: c, "fill-opacity": .5 })); }
  for (let i = 1; i < 10; i++) { if (streifen) add(linie([x + i * f, y], [x + i * f, y + s], { stroke: "var(--klein)", "stroke-width": 3 })); if (raster > 0) { if (!streifen) deck(add(linie([x + i * f, y], [x + i * f, y + s], { stroke: "var(--gross)", "stroke-width": 2 })), raster); deck(add(linie([x, y + i * f], [x + s, y + i * f], { stroke: "var(--gross)", "stroke-width": streifen ? 3.5 : 2 })), raster); } }
  add(el("rect", { x, y, width: s, height: s, fill: "none", stroke: "var(--text)", "stroke-width": 4 }));
}
/* Maßpfeil waagrecht oder senkrecht mit Zahl darauf */
function mass(add, a, b, t, farbe = "var(--text)", g = 32, bei = .5) {
  const q = a[1] === b[1] ? [0, 11] : [11, 0], m = [a[0] + (b[0] - a[0]) * bei, a[1] + (b[1] - a[1]) * bei]; add(linie(a, b, { stroke: farbe, "stroke-width": 3 })); for (const p of [a, b]) add(linie([p[0] - q[0], p[1] - q[1]], [p[0] + q[0], p[1] + q[1]], { stroke: farbe, "stroke-width": 3 }));
  const w = t.length * g * .56 + 12; add(el("rect", { x: m[0] - w / 2, y: m[1] - g * .6, width: w, height: g * 1.2, rx: 5, fill: "var(--papier)" })); add(txt(m[0], m[1], t, t === "?" ? g * 1.3 : g, farbe));
}
const HOLZ = "#d9a866", HOLZRAND = "#7a4f24";
const brett = (add, x, y, w, h = 46) => { add(el("rect", { x, y, width: w, height: h, fill: HOLZ, stroke: HOLZRAND, "stroke-width": 3 })); add(el("path", { d: `M${x + 10} ${y + h * .35}H${x + w * .6}M${x + w * .35} ${y + h * .7}H${x + w - 10}`, stroke: HOLZRAND, "stroke-width": 1.5, opacity: .5, fill: "none" })); };
const aufHolz = (x, y, t, g = 32) => { const e = txt(x, y, t, g, "#24221f"); e.style.stroke = "none"; return e; };

/* ---------- Die Geschichte: Brett, Regenschirm und zwei Tritte ----------
   Maßstab 150 Punkte = 1 m, der Boden liegt bei 345. Der Professor ist doppelt so groß gezeichnet wie in professor.js.
   Er hält den Schirm in der vorderen Hand (-52|-99). Der Griff reicht bis 2,25 m, das Brett hängt bei 2,5 m. */
const M = 150, BODEN = 345, HAKEN = 226, BUECHER = [[140, 24, 40, "#2f7d46"], [166, 20, 46, "#e0a020"], [188, 25, 38, "#3b6fb0"], [215, 24, 44, "#c22a22"], [241, 20, 40, "#7a4fa0"], [263, 26, 46, "#2b8a8a"], [291, 22, 36, "#8a6a3e"], [315, 25, 43, "#4b5a78"]];
const LIEGT = [[196, 338, 90], [238, 332, 84], [262, 318, 96], null, [418, 338, 90], [402, 324, 78], [330, 0, 0], [382, 338, 94]];
function tritt(add, x, h, t, u = 1) { const H = h * M, g = add(el("g")); g.append(el("rect", { x: x - 46, y: BODEN - H, width: 92, height: 9, rx: 3, fill: "#3b6fb0", stroke: "#1d3a63", "stroke-width": 2.5 }), el("path", { d: `M${x - 38} ${BODEN - H + 9}V${BODEN}M${x + 38} ${BODEN - H + 9}V${BODEN}`, stroke: "#1d3a63", "stroke-width": 8 })); if (t) t.forEach((z, i) => g.append(txt(x, BODEN - H - 22 - 34 * (t.length - 1 - i), z, 32))); return deck(g, u); }
const buch = (x, y, w, h, farbe, dreh = 0, titel) => { const g = el("g", { transform: `translate(${x} ${y}) rotate(${dreh})` }); g.append(el("rect", { x: -w / 2, y: -h, width: w, height: h, rx: 2, fill: farbe, stroke: "#24221f", "stroke-width": 2 }), el("path", { d: `M${-w / 2 + 3} ${-h + 9}h${w - 6}M${-w / 2 + 3} -9h${w - 6}`, stroke: "#fff", "stroke-width": 2.5, opacity: .75 })); return g; };
function regal(svg, { x = 330, auf = 0, hub = 0, kipp = 0, faellt = 0, wahl = 0, katalog = true, neben = null, masse = null, schirm = true, gesicht = "", trittDa = 1, trittX = 330, leserBuch = false, sag }) {
  svg.classList.add("regalbild"); svg.setAttribute("viewBox", "0 -85 720 435"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", sag || ""); svg.replaceChildren(); const add = e => (svg.append(e), e), by = BODEN - 2.5 * M;
  add(el("rect", { y: -85, width: 720, height: BODEN + 85, fill: "#f6ecd6" })); add(el("rect", { y: BODEN, width: 720, height: 10, fill: "#a58c60" }));
  // Brett mit Büchern, der linke Haken hält, rechts rutscht es vom Haken
  const w = add(el("g", { transform: `rotate(${kipp} 128 ${by})` })); w.append(el("rect", { x: 118, y: by, width: 226, height: 11, fill: HOLZ, stroke: HOLZRAND, "stroke-width": 2.5 }));
  for (const bx of [134, 326]) add(el("path", { d: `M${bx} ${by + 12}v22q0 0 -8 0`, fill: "none", stroke: "#4c525c", "stroke-width": 5 }));
  const spaeter = [];
  BUECHER.forEach(([bx, bw, bh, f], i) => {
    if (i === 3) { if (!leserBuch) w.append(buch(bx + bw / 2, by, bw, bh, f)); return; }
    if (!faellt) return w.append(buch(bx + bw / 2, by, bw, bh, f));
    const u = weich(faellt, i * .05, .62), auf2 = i === 6, ziel = auf2 ? [x + 4, BODEN - auf - hub - 298, 0] : LIEGT[i], a = [bx + bw / 2, by + (bx - 128) * Math.sin(kipp * Math.PI / 180), kipp];
    const px = a[0] + (ziel[0] - a[0]) * u, py = a[1] + (ziel[1] - a[1]) * u * u, pw = a[2] + (ziel[2] - a[2]) * u;
    spaeter.push(auf2 && u > .85 ? el("path", { d: `M${px - 48} ${py + 26}L${px} ${py - 6}L${px + 48} ${py + 26}L${px} ${py + 6}Z`, fill: f, stroke: "#24221f", "stroke-width": 3, "stroke-linejoin": "round" }) : buch(px, py, bw, bh, f, pw));
  });
  if (katalog) {
    add(el("rect", { x: 432, y: 14, width: 276, height: 156, rx: 8, fill: "#fff", stroke: "#625d55", "stroke-width": 3 })); add(txt(570, 42, "Katalog", 28, "#625d55")); add(txt(570, 88, "Tritt A: 0,12 m", 34)); add(txt(570, 138, "Tritt B: 0,3 m", 34));
    if (wahl > 0) deck(add(el("rect", { x: 440, y: 64, width: 260, height: 46, rx: 23, fill: "none", stroke: "#b3261e", "stroke-width": 5 })), wahl);
  }
  if (auf && trittDa) tritt(add, trittX, auf / M);
  if (neben) for (const [nx, nh, t] of neben.liste) tritt(add, nx, nh, t, neben.u);
  const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${BODEN - auf - hub}) scale(2)` })); p.innerHTML = PROF + (schirm ? '<path d="M-52-62V-160Q-52-167.5-58.5-167.5Q-65-167.5-65-159" fill="none" stroke="#24221f" stroke-width="3.4"/><path d="M-52-150L-56.5-112L-52-68L-47.5-112Z" fill="#3a4a7a" stroke="#1d2744" stroke-width="1.4"/><circle cx="-52" cy="-99" r="6" fill="#f2c6a0"/>' : "");
  if (gesicht && typeof profGesicht === "function") profGesicht(p, gesicht);
  spaeter.forEach(add);
  if (leserBuch) { const g = add(el("g", { transform: `translate(${x - 136} ${BODEN - auf - 214})` })); g.append(el("rect", { x: -118, y: -112, width: 204, height: 118, rx: 5, fill: "#c22a22", stroke: "#24221f", "stroke-width": 3 })); for (const [i, z] of ["Kommazahlen", "leicht", "gemacht"].entries()) { const e = txt(-16, -84 + i * 32, z, 26, "#fff"); e.style.stroke = "none"; g.append(e); } }
  if (masse) { const { schirmText, brettText, zusammen } = masse, oben = BODEN - auf - 2.25 * M;
    if (brettText) mass(add, [52, BODEN], [52, by], brettText, undefined, 32, .75); if (schirmText) mass(add, [HAKEN - 26, BODEN - auf], [HAKEN - 26, oben], schirmText);
    if (zusammen) mass(add, [100, BODEN], [100, oben], zusammen, LILA, 32, .42); }
  return p;
}
const ENDE_A = { auf: .12 * M, kipp: 13, faellt: 1, wahl: 1, gesicht: "verlegen" };
/* ---------- Denkblase im Film: erst die Mathefrage, dann sein Denkfehler ---------- */
/* Die Blase ist auch im Dunkelmodus weiß, darum stehen hier feste Farben. bild(g) zeichnet den Inhalt in die Gruppe g */
const denkText = (g, x, y, t, px = 60, f = "#24221f") => { const e = schrift([x, y], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; g.append(e); };
const denkBlase = (svg, kasten, bild) => { const g = gedankenblase(e => svg.append(e), kasten); bild(g); return g; };
const denkBlende = (g, von, nach) => g.animate([{ opacity: von }, { opacity: nach }], { duration: von < nach ? 300 : 200, fill: "both" }).finished;
async function denkAblauf(svg, alt, kasten, frage, irrtum) {
  for (const [bild, ms] of [[frage, 2800], [irrtum, 1700]]) { const g = denkBlase(svg, kasten, bild); await denkBlende(g, 0, 1); await warte(ms); if (alt()) return; await denkBlende(g, 1, 0); g.remove(); }
}
const K_KASTEN = { x: 96, y: -274, b: 530, h: 184 }, denkTritt = (g, x) => g.append(el("rect", { x: x - 44, y: -152, width: 88, height: 10, rx: 3, fill: "#3b6fb0", stroke: "#1d3a63", "stroke-width": 3 }), el("path", { d: `M${x - 34} -142V-120M${x + 34} -142V-120`, stroke: "#1d3a63", "stroke-width": 9 }));
const welcherHoeher = g => { // Mathefrage: Was ist mehr, 0,12 m oder 0,3 m? Beide Tritte sind gleich gezeichnet, die Antwort bleibt offen
  denkText(g, 246, -196, "0,12 m", 52); denkTritt(g, 246); denkText(g, 372, -184, "?", 84, "#8a1660"); denkText(g, 486, -196, "0,3 m", 52); denkTritt(g, 486); };
const nurZiffern = g => denkText(g, 361, -180, "12 > 3", 80); // sein Denkfehler: ohne die Null und das Komma
async function szeneTritt(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; }; blase.hidden = true;
  ziel.innerHTML = "<svg></svg>"; const svg = ziel.firstChild, NAME = "Professor Daumen angelt mit dem Regenschirm nach einem roten Buch auf einem hohen Brett. Im Katalog stehen Tritt A mit 0,12 Meter und Tritt B mit 0,3 Meter. Er fragt sich, welcher höher ist, und denkt: 12 ist mehr als 3. Er nimmt Tritt A. Der ist zu niedrig. Er hüpft, bleibt am Brett hängen, und alle Bücher fallen herunter, nur das rote nicht. Er denkt wieder an seine Frage.";
  const bild = o => { regal(svg, { ...o, sag: NAME }); svg.setAttribute("viewBox", "0 -280 720 630"); svg.prepend(el("rect", { y: -280, width: 720, height: 200, fill: "#f6ecd6" })); }; // oben Platz für die Denkblase
  const frage = () => denkBlase(svg, { ...K_KASTEN, kopf: [392, -22] }, welcherHoeher), LETZT = "„Alle sind unten. Nur das rote nicht.“"; if (ruhig) { bild(ENDE_A); frage(); sag(LETZT); return fertig(); }
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); }), sanft = u => u * u * (3 - 2 * u), A = .12 * M;
  bild({}); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { ...K_KASTEN, kopf: [386, 0] }, welcherHoeher, nurZiffern); if (alt()) return;
  sag("„Tritt A, bitte.“"); await zeit(500, u => bild({ wahl: u })); await warte(500); if (alt()) return;
  await zeit(900, u => bild({ wahl: 1, auf: 0, neben: { u: 1, liste: [[790 - 370 * sanft(u), .12]] } })); if (alt()) return; // Der Tritt kommt von rechts
  await zeit(500, u => bild({ wahl: 1, auf: A, trittX: 420 - 90 * sanft(u), hub: 26 * Math.sin(Math.PI * u) - A * (1 - u) * (u < 1 ? 1 : 0) })); if (alt()) return;
  sag("„Fast.“"); await warte(800); if (alt()) return;
  sag("„Ein kleiner Hüpfer …“"); await zeit(420, u => bild({ auf: A, wahl: 1, hub: 34 * Math.sin(Math.PI / 2 * u) })); if (alt()) return;
  blase.hidden = true;
  await zeit(420, u => bild({ auf: A, wahl: 1, hub: 34 * (1 - u * u), kipp: 13 * sanft(u), gesicht: "erschrocken" })); if (alt()) return;
  await zeit(1100, u => bild({ ...ENDE_A, gesicht: "erschrocken", faellt: Math.max(u, .001) })); await warte(300); if (alt()) return;
  bild(ENDE_A); sag(LETZT); await denkBlende(frage(), 0, 1); await warte(1500); if (!alt()) fertig();
}
beimZeigen["tritt-1"] = einmal(filmBuehne($("tritt-1"), szeneTritt));
const ZWEI = [[536, .12, ["A:", "0,12 m"]], [656, .3, ["B:", "0,3 m"]]];
regal($("b-tritt"), { ...ENDE_A, sag: "Professor Daumen steht auf dem niedrigen Tritt A, ein Buch liegt wie ein Dach auf seinem Kopf. Das Brett hängt schief, nur das rote Buch ist noch oben. Im Katalog: Tritt A 0,12 Meter, Tritt B 0,3 Meter." });
reihe($("a-tritt"), [{ frage: "Welcher Tritt ist höher? Rate ruhig.", antworten: [
  ["Tritt A mit 0,12 m", false, "So hat der Professor auch gedacht: 12 ist mehr als 3. Hinter dem Komma zählt man aber anders. Probier eine andere Antwort."],
  ["Tritt B mit 0,3 m", true, "Im Bild stehen jetzt beide Tritte nebeneinander. Warum 0,3 mehr ist als 0,12, siehst du auf den nächsten Seiten."],
  ["Beide sind gleich hoch.", false, "Die Tritte sind verschieden hoch. Probier eine andere Antwort."]],
  nach: () => { $("b-tritt").closest(".rahmen").classList.add("klebt"); spiel($("b-tritt"), 2000, t => regal($("b-tritt"), { ...ENDE_A, neben: { u: weich(t, 700, 1000), liste: ZWEI }, sag: "Neben dem Professor stehen beide Tritte. Tritt B mit 0,3 Meter ist deutlich höher als Tritt A mit 0,12 Meter." })); } }]);

/* ---------- Feiner teilen ---------- */
{ const s = $("b-zehntel"), B = m => strahl(s, { zehntel: false, beschriftet: [.1], ...m });
  B({ band: [0, .1], punkte: [{ w: .7, t: "?" }], sag: "Zahlenstrahl von 0 bis 1 mit zehn gleichen Stücken. Der erste Strich ist mit 0,1 beschriftet. Ein späterer Strich trägt ein Fragezeichen." });
  rechne($("a-zehntel"), { frage: "Welche Zahl steht beim Fragezeichen?", wert: .7, ok: "Von der 0 bis dorthin sind es 7 Stücke. Jedes ist ein Zehntel. 7 Zehntel schreibt man 0,7.",
    fehler: [{ wert: 7, text: "Du hast 7 Stücke gezählt, das stimmt. Jedes Stück ist aber nur ein Zehntel. Die Zahl 7 liegt weit rechts außerhalb vom Bild." }, { wert: .8, text: "Knapp vorbei. Zähl die Stücke, nicht die Striche. Die 0 zählt nicht mit." }, { wert: .6, text: "Knapp vorbei. Zähl noch einmal die Stücke von der 0 bis zum Fragezeichen." }, { wert: .07, text: "0,07 sind 7 Hundertstel. Hier sind die Stücke Zehntel: Ein Stück ist 0,1." }, { wert: .3, text: "3 Stücke sind es vom Fragezeichen bis zur 1. Zähl von der 0 aus." }],
    sonst: "Zähl die Stücke von der 0 bis zum Fragezeichen. Jedes Stück ist 0,1.", hilfen: ["Das orange Stück ist ein Zehntel, also 0,1.", "Von der 0 bis zum Fragezeichen sind es 7 solche Stücke.", "7 Zehntel schreibt man 0,7."],
    dann: () => bewegung(s, 3900, t => { const S = B({ sag: "Sieben Stücke mit je einem Zehntel führen von 0 bis 0,7." }); stueckeAuf(S, t, 7, 0, .1, "var(--klein)"); const f = t > 3500; S.add(linie([S.X(.7), S.y - 38], [S.X(.7), S.y], { stroke: LILA, "stroke-width": 4 })); S.add(txt(S.X(.7), S.y - 58, f ? "0,7" : "?", f ? 36 : 46, LILA)); }, 93) }); }

{ const s = $("b-hundertstel"), GANZ = [0, 1], NAH = [.1, .2];
  reihe($("a-hundertstel"), [
    { frage: "Schritt 1 von 2: Zwischen welchen beiden Zehnteln liegt 0,12? Tipp den Abschnitt zwischen den beiden Zehnteln an. Gleich vergrößern wir ihn.", tipp: "0,12 fängt mit 0,1 an. Es ist also etwas mehr als 0,1.", weiterVonSelbst: true,
      vor: () => strahl(s, { sag: "Zahlenstrahl von 0 bis 1, an jedem Zehntel steht die Zahl." }),
      tippe: (ja, nein) => { for (let i = 0; i < 10; i++) tippfeld(s, SX + i * SB / 10, 84, SB / 10, 116, `Stück zwischen ${k(i / 10)} und ${k((i + 1) / 10)}`, () => i === 1 ? ja("0,12 ist etwas mehr als 0,1 und weniger als 0,2. Jetzt wird dieser Abschnitt vergrößert.") : nein(i ? `Hier liegen die Zahlen, die mit 0,${i} anfangen.` : "Hier liegen nur Zahlen, die kleiner sind als 0,1.")); },
      nach: weiter => { tippEnde(s); spiel(s, ruhig ? 0 : 3200, t => strahl(s, { ...zoom(GANZ, NAH, ruhig ? 1 : weich(t, 900, 1900)), band: NAH, sag: "Der Zahlenstrahl wird vergrößert, bis nur noch die Strecke von 0,1 bis 0,2 zu sehen ist." }), weiter); } },
    { frage: "Schritt 2 von 2: 0,12 liegt zwischen 0,1 und 0,2. Das Bild zeigt jetzt nur diesen Abschnitt, stark vergrößert. Jedes kleine Stück ist ein Hundertstel. Tipp auf die Stelle von 0,12.", tipp: "Fang bei 0,1 an und geh 2 kleine Stücke nach rechts.",
      vor: () => strahl(s, { von: .1, bis: .2, band: NAH, sag: "Vergrößerter Zahlenstrahl von 0,1 bis 0,2 mit zehn gleichen Stücken." }),
      tippe: (ja, nein) => { for (let i = 0; i <= 10; i++) tippfeld(s, SX + (i - .5) * SB / 10, 84, SB / 10, 116, `Strich Nummer ${i} nach 0,1`, () => i === 2 ? ja("0,12 sind 1 Zehntel und 2 Hundertstel. Im Bild siehst du jetzt wieder die ganze Strecke: 0,12 liegt links von 0,3. Weiter rechts heißt größer. Also ist 0,3 größer als 0,12.") : nein(i === 0 ? "Das ist 0,1. Von dort sind es noch 2 Hundertstel." : i === 10 ? "Das ist 0,2. So weit rechts liegt 0,12 nicht." : `Das ist 0,1${i}. Zähl die kleinen Stücke ab 0,1.`)); },
      nach: () => { tippEnde(s); bewegung(s, 5200, t => { const u = 1 - weich(t, 1200, 1900), da = t > 3300, S = strahl(s, { ...zoom(GANZ, NAH, u), band: NAH, punkte: [{ w: .12, t: "0,12", farbe: "var(--gross)" }, ...(da ? [{ w: .3, t: "0,3", farbe: "var(--klein)" }] : [])], sag: "Zahlenstrahl von 0 bis 1. 0,12 liegt kurz hinter 0,1. Die 0,3 liegt weiter rechts." }); stueckeAuf(S, t, 2, .1, .01, "var(--gross)", 100); }, 93); } }], false); }

{ const s = $("b-tausendstel"), F = { von: .12, bis: .13, beschriftet: [.12, .13], band: [.12, .121], bandFarbe: "var(--gut)" }, EINS = { w: .121, t: "0,121", farbe: "var(--gut)" };
  strahl(s, { ...F, punkte: [EINS, { w: .124, t: "?" }], sag: "Vergrößerter Zahlenstrahl von 0,12 bis 0,13 mit zehn gleichen Stücken. Ein Strich trägt ein Fragezeichen." });
  rechne($("a-tausendstel"), { frage: "Welche Zahl steht beim Fragezeichen?", wert: .124, ok: "Von 0,12 sind es 4 Tausendstel nach rechts. Das ist 0,124: 1 Zehntel, 2 Hundertstel, 4 Tausendstel. Die Zahl hat drei Stellen nach dem Komma und ist trotzdem kleiner als 0,13.",
    fehler: [{ wert: .16, text: "Du hast 4 Hundertstel dazugezählt. Die Stücke hier sind aber Tausendstel. 0,16 liegt weit rechts außerhalb vom Bild." }, { wert: .4, text: "0,4 sind 4 Zehntel. Hier geht es um die Strecke zwischen 0,12 und 0,13." }, { wert: .004, text: "4 Tausendstel sind es ab 0,12. Gefragt ist die Zahl an dieser Stelle." }, { wert: 4, text: "Du hast 4 Stücke gezählt, das stimmt. Gefragt ist die Zahl an dieser Stelle. Fang bei 0,12 an." }, { wert: .125, text: "0,125 liegt genau in der Mitte. Zähl die kleinen Stücke ab 0,12." }, { wert: .123, text: "Knapp vorbei. Zähl die kleinen Stücke ab 0,12." }, { wert: .1204, text: "Bei 0,1204 steht die 4 eine Stelle zu weit hinten. Die Tausendstel kommen direkt nach den Hundertsteln." }],
    sonst: "Fang bei 0,12 an und zähl die kleinen Stücke bis zum Fragezeichen.", hilfen: ["Am linken Rand steht 0,12.", "Von dort sind es 4 kleine Stücke, also 4 Tausendstel.", "Häng die 4 als dritte Stelle an 0,12 an: 0,124."],
    dann: () => bewegung(s, 2700, t => { const S = strahl(s, { ...F, punkte: [EINS], sag: "Vier Tausendstel führen von 0,12 bis 0,124." }), f = t > 2200; stueckeAuf(S, t, 4, .12, .001, "var(--gut)"); S.add(linie([S.X(.124), S.y - 38], [S.X(.124), S.y], { stroke: LILA, "stroke-width": 4 })); S.add(txt(S.X(.124), S.y - 58, f ? "0,124" : "?", f ? 36 : 46, LILA)); }, 93) }); }

{ const s = $("b-stellen"), T = t => { const add = leer(s, 170, t < 0 ? "Tafel mit den Spalten Einer, Zehntel, Hundertstel. Bei den Einern steht 2, bei den Zehnteln nichts, bei den Hundertsteln 7." : "In der Tafel steht 2,07."), da = weich(t, 900, 500), G = tafelIn(s, 18, { worte: true, zeilen: [{ s: "2", komma: false }] });
    add(txt(G.X(2), G.Y(0), "7", 48, FARBE.h)); if (t < 0) return; const n = deck(add(txt(G.X(1), G.Y(0), "0", 48, FARBE.z)), weich(t, 300, 400)), u = t - 300; if (u > 0 && u < 900) n.style.fontSize = 48 + 22 * Math.sin(u / 900 * Math.PI) + "px"; deck(add(txt(G.kx, G.Y(0) + 5, ",", 58)), da); };
  T(-1);
  rechne($("a-stellen"), { frage: "In der Tafel stehen 2 Einer und 7 Hundertstel. Wie schreibt man diese Zahl?", wert: 2.07, ok: "Bei den Zehnteln steht nichts. Dort schreibst du eine 0, sonst rutscht die 7 nach vorn. Gelesen wird die Zahl Ziffer für Ziffer: „zwei Komma null sieben“.",
    fehler: [{ wert: 2.7, text: "Bei 2,7 stehen 7 Zehntel. In der Tafel steht die 7 aber bei den Hundertsteln. Ein leerer Platz bekommt eine 0. Beispiel: 5 Zehner und 3 Zehntel, bei den Einern nichts. Das ist 50,3." }, { wert: 27, text: "27 sind 2 Zehner und 7 Einer. Hier steht die 7 rechts vom Komma." }, { wert: 207, text: "Die Ziffern stimmen. Es fehlt das Komma: Es steht direkt hinter den Einern." }, { wert: 20.7, text: "Das Komma steht direkt hinter den Einern, also hinter der 2." }, { wert: 7.2, text: "Die 2 steht bei den Einern. Sie kommt vor das Komma." }, { wert: 2.007, text: "Das sind 7 Tausendstel. Die Hundertstel sind die zweite Stelle nach dem Komma." }, { wert: .27, text: "Die 2 steht bei den Einern. Sie kommt vor das Komma." }],
    sonst: "Schreib die Ziffern von links nach rechts auf, das Komma kommt hinter die Einer. Ein leerer Platz bekommt eine 0. Beispiel: 5 Zehner und 3 Zehntel, bei den Einern nichts. Das ist 50,3.", hilfen: ["Fang bei den Einern an: 2. Danach kommt das Komma.", "Ein leerer Platz bekommt eine 0. Beispiel: 5 Zehner und 3 Zehntel, bei den Einern nichts. Das ist 50,3.", "Hier ist der Platz der Zehntel leer, also 0. Dann kommen die 7 Hundertstel: 2,07."], dann: () => bewegung(s, 1500, T, 93) }); }

/* ---------- Vergleichen ---------- */
{ const s = $("b-nullen"), Q = t => { const n = t < 0 ? 0 : [300, 1000, 1700].filter(a => t > a).length, add = leer(s, 340, `Quadrat aus zehn senkrechten Streifen, drei davon sind farbig. Blaue Querlinien teilen jeden Streifen in 10 Felder.${n ? " Farbig sind 30 Felder." : ""}`); quadrat(s, 40, 20, 300, { streifen: 1, raster: 1, felder: i => i < 3 ? "var(--klein)" : "" });
    for (let i = 0; i < n; i++) { add(el("rect", { x: 40 + i * 30, y: 20, width: 30, height: 300, fill: "var(--gross)", "fill-opacity": .3, stroke: "var(--gross)", "stroke-width": 5 })); }
    add(txt(530, 110, "3 Zehntel", 34, FARBE.z)); add(txt(530, 160, "0,3", 48, FARBE.z)); add(txt(530, 250, `${n ? n * 10 : "?"} Hundertstel`, 34, n ? FARBE.h : LILA)); if (t >= 0) deck(add(txt(530, 300, "0,30", 48, FARBE.h)), weich(t, 2100, 400)); };
  Q(-1);
  rechne($("a-nullen"), { frage: "Jedes kleine Feld ist ein Hundertstel. Wie viele Hundertstel sind farbig?", einheit: "Hundertstel", wert: 30, ok: "3 · 10 = 30. Und 30 Hundertstel schreibt man 0,30. Die farbige Fläche ist gleich geblieben, also ist 0,3 = 0,30. Eine Null ganz hinten nach dem Komma ändert den Wert nicht. Vorsicht: 0,03 ist etwas anderes, das sind nur 3 Hundertstel.",
    fehler: [{ wert: 3, text: "3 Streifen sind farbig. Jeder Streifen hat aber 10 Felder." }, { wert: 10, text: "10 Felder hat ein einziger Streifen." }, { wert: 100, text: "100 Felder hat das ganze Quadrat. Gefragt sind nur die farbigen." }, { wert: 70, text: "Das sind die weißen Felder. Gefragt sind die farbigen." }, { wert: .3, text: "So viel vom ganzen Quadrat ist farbig. Gefragt ist, wie viele kleine Felder das sind." }, { wert: 13, text: "Rechne nicht 3 + 10. Jeder von den 3 Streifen hat 10 Felder." }],
    sonst: "3 Streifen sind farbig, jeder hat 10 Felder.", hilfen: ["Ein Streifen hat 10 Felder.", "Farbig sind 3 Streifen.", "3 · 10 = 30."], dann: () => bewegung(s, 2600, Q, 93) }); }

{ const s = $("b-vergleichen"), auff = (a, n) => { const [g, d = ""] = a.split(","); return g + "," + d.padEnd(n, "0"); }, n = a => +a.replace(",", ".");
  /* Ein Paar: erst die erste verschiedene Stelle antippen, dann entscheiden. Danach stehen die leeren Stellen als blasse Nullen da. */
  const paar = (a, b, sp, stelle, gleich, warum, falsch) => {
    const st = sp.length - 1, B = (voll, mehr) => tafel(s, { sp, zeilen: [a, b].map(x => ({ s: x, voll: voll ? auff(x, st) : x })), sag: `Stellentafel mit den Zahlen ${a} und ${b} untereinander.`, ...mehr }), gr = n(a) > n(b) ? 0 : 1, [G, K] = gr ? [b, a] : [a, b];
    return [
      ...(gleich ? [] : [{ frage: "Tipp in der Tafel die erste Stelle an, an der sich die beiden Zahlen unterscheiden. Fang links an." + (sp.includes("t") ? " Neu ist die Spalte t, das sind die Tausendstel." : ""), weiter: "Und welche ist größer?", tipp: `Es ist die Stelle ${stelle}.`, vor: () => B(false),
        tippe: (ja, nein) => { const T = B(false); [...sp].forEach((c, i) => tippfeld(s, T.x0 + i * T.w, 18, T.w, T.h, WORT[c], () => c === stelle ? ja(`Bei den ${c === "E" ? "Einern" : WORT[c] + "n"} sind sie verschieden. Diese Stelle entscheidet.`) : sp.indexOf(c) < sp.indexOf(stelle) ? nein("Hier steht in beiden Zahlen dieselbe Ziffer. Geh eine Stelle weiter nach rechts.") : nein("Weiter links gibt es schon einen Unterschied. Die Stellen links sind mehr wert."))); },
        nach: () => { tippEnde(s); B(false, { mark: stelle }); } }]),
      { frage: `Welche Zahl ist größer: ${a} oder ${b}?`, weiter: "Nächstes Paar", vor: () => B(false, { mark: gleich ? "" : stelle }), nach: () => B(true, { mark: gleich ? "" : stelle, groesser: gleich ? -1 : gr }),
        antworten: [[a, !gleich && gr === 0, !gleich && gr === 0 ? warum : falsch], [b, !gleich && gr === 1, !gleich && gr === 1 ? warum : falsch], ["Beide sind gleich groß.", gleich, gleich ? warum : `An einer Stelle sind sie verschieden. ${falsch}`]] }];
  };
  reihe($("a-vergleichen"), [
    ...paar("0,6", "0,58", "Ezh", "z", false, "6 Zehntel sind mehr als 5 Zehntel. Was danach kommt, ändert daran nichts mehr. An der ersten verschiedenen Stelle gilt: Die größere Ziffer gewinnt.", "0,58 hat zwar mehr Ziffern. Bei den Zehnteln steht aber nur eine 5, bei 0,6 steht eine 6."),
    ...paar("2,405", "2,45", "Ezht", "h", false, "Einer und Zehntel sind gleich. Bei den Hundertsteln steht einmal 0 und einmal 5. Also ist 2,45 größer.", "2,405 ist länger, aber die Länge zählt nicht. Schau auf die Hundertstel: Dort steht einmal 0 und einmal 5."),
    ...paar("0,7", "0,70", "Ezh", "", true, "Die leere Stelle bei 0,7 ist eine 0. 7 Zehntel sind 70 Hundertstel. Für alle Vergleiche gilt: Geh von links bis zur ersten verschiedenen Stelle. Die größere Ziffer gewinnt.", "Denk dir bei 0,7 in die leere Stelle eine 0. Dann stehen in beiden Zahlen dieselben Ziffern.")]); }

{ const s = $("b-ordnen"), ziel = $("a-ordnen"), Z = [.45, .054, .4, .405], soll = [...Z].sort((a, b) => a - b), HOCH = { .054: 0, .4: 0, .405: 1, .45: 2 };
  const F = { .054: FARBE.t, .405: FARBE.t, .45: FARBE.h, .5: FARBE.z }, B = m => strahl(s, { H: 250, bis: .6, punkte: soll.slice(0, m).map(w => ({ w, t: k(w), farbe: F[w], hoch: HOCH[w] })), sag: m ? `Zahlenstrahl von 0 bis 0,6. Eingetragen: ${soll.slice(0, m).map(w => k(w)).join(", ")}.` : "Leerer Zahlenstrahl von 0 bis 0,6." });
  B(0); ziel.innerHTML = '<div class="aufgabe"><p>Tipp die Zahlen der Größe nach an. Fang mit der kleinsten an.</p><div class="chips"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), chips = box.querySelector(".chips"); let i = 0, daneben = 0;
  const WARUM = ["Hier steht bei den Zehnteln eine 0. Das hat keine andere Zahl.", "Zwei Zahlen haben 4 Zehntel. Bei den Hundertsteln steht hier eine 0, bei der anderen eine 5.", "Übrig sind Zahlen mit 4 und mit 5 Zehnteln.", ""];
  Z.forEach(w => { const b = document.createElement("button"); b.type = "button"; b.textContent = k(w); b.onclick = () => {
    if (b.classList.contains("ja")) return;
    if (w !== soll[i]) { daneben++; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${k(w)} ist noch nicht dran, eine kleinere Zahl ist noch übrig. ${daneben > 1 ? `Es ist ${k(soll[i])}. ${WARUM[i]}` : "Vergleich zuerst die Zehntel, dann die Hundertstel."}</p>`; return inSicht(aus); }
    b.classList.add("ja"); daneben = 0; B(++i);
    if (i < 4) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${k(w)} stimmt und steht jetzt auf dem Zahlenstrahl. Welche kommt als Nächste?</p>`; return; }
    box.classList.add("geloest"); aus.className = "antwort ok"; aus.innerHTML = "<p><strong>Richtig.</strong> 0,054 &lt; 0,4 &lt; 0,405 &lt; 0,45. Das Zeichen &lt; heißt „ist kleiner als“. Die kürzeste Zahl 0,4 steht mittendrin. Wie viele Ziffern eine Zahl hat, sagt nichts darüber, wie groß sie ist.</p>"; geloest(ziel, aus); inSicht(aus);
  }; chips.append(b); }); }

/* Runden im Bild: der Punkt zwischen den beiden Nachbarn, dann ein Bogen zum näheren */
function rundBild(svg, x, je, t) {
  const a = r6(Math.floor(r6(x * je)) / je), b = r6(a + 1 / je), z = r6(Math.round(r6(x * je)) / je), offen = t < 0, S = strahl(svg, { von: a, bis: b, zehntel: false, beschriftet: [a, b], punkte: [{ w: x, t: k(x) }], sag: `Zahlenstrahl von ${k(a)} bis ${k(b)}. ${k(x)} ist eingezeichnet.${offen ? "" : ` Näher liegt ${k(z)}.`}` });
  if (offen) return; const u = weich(t, 300, 900), p = S.X(x), q = p + (S.X(z) - p) * u; S.add(linie([p, S.y], [q, S.y], { stroke: "var(--gut)", "stroke-width": 11 })); if (u === 1) S.add(el("circle", { cx: q, cy: S.y, r: 14, fill: "none", stroke: "var(--gut)", "stroke-width": 6 }));
}
{ const s = $("b-runden"); reihe($("a-runden"), [
  { frage: "Runde 2,37 auf Zehntel. Liegt 2,37 näher bei 2,3 oder bei 2,4? Tipp diese Zahl ein.", wert: 2.4, vor: () => rundBild(s, 2.37, 10, -1), nach: () => bewegung(s, 1500, t => rundBild(s, 2.37, 10, t), 93), weiter: "Noch eine Zahl",
    ok: "Bis 2,4 sind es nur 3 Hundertstel, bis 2,3 sind es 7. Ohne Zeichnung geht es so: Schau auf die Ziffer direkt hinter der Stelle, auf die du rundest. Bei 0, 1, 2, 3, 4 bleibt die Stelle, bei 5, 6, 7, 8, 9 wird sie um 1 größer.",
    fehler: [{ wert: 2.3, text: "2,3 liegt weiter weg. Vergleich im Bild die beiden Abstände." }, { wert: 2, text: "2 hat keine Stelle nach dem Komma. Auf Zehntel heißt: genau eine." }, { wert: 2.37, text: "Das ist die Zahl selbst. Sie hat zwei Stellen nach dem Komma, es soll eine werden." }, { wert: 2.35, text: "2,35 hat zwei Stellen nach dem Komma, es soll eine werden." }],
    sonst: "Zur Wahl stehen 2,3 und 2,4. Welche Zahl liegt näher an 2,37?", hilfen: ["2,37 liegt zwischen 2,3 und 2,4.", "Bis 2,3 sind es 7 Hundertstel, bis 2,4 nur 3.", "2,4 liegt näher."] },
  { frage: "Runde 5,648 auf Zehntel. Schau auf die Ziffer direkt hinter den Zehnteln.", wert: 5.6, vor: () => tafel(s, { sp: "Ezht", mark: "z", zeilen: [{ s: "5,648" }], sag: "Stellentafel mit 5,648. Die Spalte Zehntel ist hervorgehoben." }), nach: () => bewegung(s, 1500, t => rundBild(s, 5.648, 10, t), 93),
    ok: "Hinter den Zehnteln steht eine 4, also bleibt die 6. Die 8 ganz hinten zählt nicht mit. 5,648 liegt näher an 5,6 als an 5,7.",
    fehler: [{ wert: 5.7, text: "Vielleicht hast du zuerst 5,65 daraus gemacht und dann noch einmal gerundet. Es zählt nur die eine Ziffer direkt hinter den Zehnteln." }, { wert: 5.65, text: "5,65 ist auf Hundertstel gerundet. Auf Zehntel heißt: eine Stelle nach dem Komma." }, { wert: 5.64, text: "5,64 hat zwei Stellen nach dem Komma, es soll eine werden." }, { wert: 6, text: "6 hat keine Stelle nach dem Komma. Auf Zehntel heißt: genau eine." }, { wert: 5, text: "5 hat keine Stelle nach dem Komma. Auf Zehntel heißt: genau eine." }, { wert: 4, text: "Ja, dort steht eine 4. Was wird damit aus 5,648, wenn du auf Zehntel rundest?" }],
    sonst: "Zur Wahl stehen 5,6 und 5,7. Schau auf die Ziffer hinter der 6.", hilfen: ["Die Zehntel sind die 6. Direkt dahinter steht eine 4.", "Bei 0, 1, 2, 3, 4 bleibt die Stelle, wie sie ist.", "Also 5,6."] }]); }

/* ---------- Umwandeln ---------- */
{ const s = $("b-geld"), G = t => { const add = leer(s, 200, t < 0 ? "Eine 2-Euro-Münze, eine 1-Euro-Münze und eine 5-Cent-Münze. Daneben ein leeres Preisschild mit Fragezeichen." : "Das Preisschild zeigt 3,05 Euro.");
    for (const [x, r, a, b, z] of [[80, 56, "#d9dbe0", "#e3b84a", "2 €"], [196, 50, "#e3b84a", "#d9dbe0", "1 €"], [300, 42, "#c98a55", "#c98a55", "5 ct"]]) { add(el("circle", { cx: x, cy: 100, r, fill: a, stroke: "#5b5348", "stroke-width": 3 })); add(el("circle", { cx: x, cy: 100, r: r * .72, fill: b })); add(aufHolz(x, 101, z, r > 45 ? 34 : 28)); }
    add(el("path", { d: "M400 100L446 42H700V158H446Z", fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("circle", { cx: 436, cy: 100, r: 8, fill: "var(--text)" })); add(t < 0 ? txt(576, 101, "? €", 52, LILA) : deck(txt(576, 101, "3,05 €", 52), weich(t, 200, 500))); };
  G(-1);
  rechne($("a-geld"), { frage: "Schreib 3 Euro und 5 Cent als Kommazahl in Euro.", einheit: "€", wert: 3.05, ok: "5 Cent sind 5 Hundertstel Euro. Die 5 gehört also an die zweite Stelle nach dem Komma: 3,05 €. Bei Geld schreibt man immer zwei Stellen, darum steht 3 Euro 50 Cent als 3,50 € da.",
    fehler: [{ wert: 3.5, text: "3,5 € ist dasselbe wie 3,50 €. Das wären 3 Euro und 50 Cent." }, { wert: 305, text: "305 sind die Cent. Gefragt sind Euro." }, { wert: 3.005, text: "Hier stehen 5 Tausendstel. Ein Cent ist ein Hundertstel, also die zweite Stelle nach dem Komma." }, { wert: 8, text: "3 Euro und 5 Cent darfst du nicht zusammenzählen. 5 Cent sind viel weniger als 5 Euro." }, { wert: .35, text: "Die 3 ganzen Euro stehen vor dem Komma." }],
    sonst: "Die ganzen Euro stehen vor dem Komma, dahinter kommen zwei Stellen für die Cent.", hilfen: ["Vor dem Komma stehen die 3 Euro.", "5 Cent sind 5 Hundertstel Euro. Hundertstel stehen an der zweiten Stelle nach dem Komma.", "Bei den Zehnteln steht eine 0: 3,05."], dann: () => bewegung(s, 900, G, 93) }); }

{ const s = $("b-meter"), B = t => { const add = leer(s, 250, t < 0 ? "Ein Brett reicht auf einem Maßband von 0 bis zur Mitte zwischen 1 und 2 Metern. Das erste Stück ist 1 Meter, das zweite Stück trägt ein Fragezeichen." : "Das zweite Stück ist in 5 Teile zu je 10 Zentimeter geteilt, zusammen 50 Zentimeter."), X = m => 40 + m * 320, y = 196;
    mass(add, [X(0), 40], [X(1) - 3, 40], "1 m"); mass(add, [X(1) + 3, 40], [X(1.5), 40], t < 0 || t < 2300 ? "? cm" : "50 cm", LILA, 30); brett(add, X(0), 78, X(1.5) - X(0), 58); add(aufHolz(X(.5), 108, "1,5 m", 36));
    add(el("rect", { x: X(0) - 6, y: 160, width: X(2) - X(0) + 12, height: 72, fill: "#ffe48a", stroke: "#7a6a20", "stroke-width": 2 })); for (let i = 0; i <= 20; i++) add(linie([X(i / 10), 160], [X(i / 10), i % 10 ? 174 : 186], { stroke: "#24221f", "stroke-width": i % 10 ? 2 : 4 })); for (const m of [0, 1, 2]) add(aufHolz(m === 2 ? X(2) - 26 : m ? X(1) : X(0) + 26, 210, m + " m", 30));
    if (t >= 0) for (let i = 0; i < 5; i++) { const u = weich(t, 300 + i * 380, 300); if (u > 0) { add(el("rect", { x: X(1 + i / 10), y: 78, width: 32 * u, height: 58, fill: "#fff", "fill-opacity": .6, stroke: "#24221f", "stroke-width": 2 })); if (u === 1) add(aufHolz(X(1 + i / 10) + 16, 108, "10", 24)); } } };
  B(-1);
  rechne($("a-meter"), { frage: "Das Brett ist 1 Meter und noch wie viele Zentimeter lang?", einheit: "cm", wert: 50, ok: "Die 5 nach dem Komma sind 5 Zehntel Meter. Ein Zehntel Meter sind 10 cm, also zusammen 50 cm. 1,5 m und 1,50 m sind gleich lang.",
    fehler: [{ wert: 5, text: "1 Meter und 5 Zentimeter wären 1,05 m. Im Bild ist das zweite Stück viel länger als 5 cm." }, { wert: 150, text: "150 cm ist das ganze Brett lang. Gefragt ist nur das Stück nach dem ersten Meter." }, { wert: .5, text: "Das Stück ist 0,5 m lang. Wie viele Zentimeter sind das?" }, { wert: 15, text: "Die 1 ist der ganze Meter, sie zählt nicht mit. Gefragt ist nur das Stück danach." }, { wert: 500, text: "Ein ganzer Meter hat nur 100 cm. Das Stück ist kürzer als 1 Meter." }],
    sonst: "Ein Meter hat 100 Zentimeter. Das zweite Stück ist 0,5 m lang.", hilfen: ["Nach dem ersten Meter kommen noch 5 Zehntel Meter.", "1 Meter sind 100 cm. Ein Zehntel davon sind 10 cm.", "5 · 10 cm = 50 cm."], dann: () => bewegung(s, 2700, B, 93) }); }

{ const s = $("b-bruch"), D = [[.35, 0], [.35, 1]], gross = "var(--gross)", neben = (...z) => z.forEach(([y, t, g, f]) => s.append(txt(530, y, t, g, f)));
  const bruchText = (x, y, o, u, f) => { s.append(txt(x, y - 27, o, 44, f), linie([x - 30, y], [x + 30, y], { stroke: f, "stroke-width": 4 }), txt(x, y + 31, u, 44, f)); };
  const zeh = d => { leer(s, 300, `Quadrat aus zehn Streifen, vier sind farbig.${d ? " 0,4 gleich 4 Zehntel." : ""}`); quadrat(s, 40, 20, 260, { streifen: 1, felder: i => i < 4 ? "var(--klein)" : "" }); s.append(txt(430, 150, "0,4", 52, FARBE.z), txt(520, 150, "=", 44)); bruchText(610, 150, d ? "4" : "?", "10", d ? FARBE.z : LILA); };
  const hun = (t, stufe) => { leer(s, 300, stufe === 0 ? "Quadrat aus 100 Feldern. Farbig sind zwei volle Spalten und die Hälfte der dritten." : "25 von 100 Feldern sind farbig, das ist 0,25."); const u = stufe < 2 ? 0 : weich(t, 300, 1500), f = 26;
    quadrat(s, 40, 20, 260, { raster: 1 }); const z = []; for (let i = 0; i < 25; i++) z.push([Math.floor(i / 10), i % 10]); const weg = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) weg.push([i, j]); const belegt = new Set(z.map(String)), frei = weg.filter(q => !belegt.has(String(q)));
    for (const q of z) { const ziel = q[0] < 5 && q[1] < 5 ? q : frei.shift() || q, x = q[0] + (ziel[0] - q[0]) * u, y = q[1] + (ziel[1] - q[1]) * u; s.append(el("rect", { x: 40 + x * f, y: 20 + y * f, width: f, height: f, fill: gross, "fill-opacity": .5 })); }
    if (u === 1) { s.append(linie([170, 20], [170, 280], { stroke: "var(--text)", "stroke-width": 5 }), linie([40, 150], [300, 150], { stroke: "var(--text)", "stroke-width": 5 })); s.append(txt(430, 150, "0,25", 48, gross), txt(520, 150, "=", 44)); bruchText(610, 150, "1", "4", gross); }
    else s.append(txt(510, 150, stufe === 0 ? "?" : "0,25", 52, stufe === 0 ? LILA : gross)); };
  const B = (o, u) => bruch(o, u);
  reihe($("a-bruch"), [
    { frage: "Wie viele Zehntel sind 0,4? Es ist die Zahl, die im Bild oben im Bruch fehlt.", einheit: "Zehntel", wert: 4, vor: () => zeh(0), nach: () => zeh(1), ok: `0,4 = ${B(4, 10)}. Eine Stelle nach dem Komma heißt: Der Nenner, also die Zahl unten, ist 10.`,
      fehler: [{ wert: 40, text: "40 Hundertstel sind es auch. Unten im Bruch steht hier aber 10, gefragt sind Zehntel." }, { wert: .4, text: "0,4 ist die ganze Zahl. Gefragt ist, wie viele Zehntel das sind." }, { wert: 6, text: "6 Streifen sind weiß. Gefragt sind die farbigen." }, { wert: 10, text: "10 Zehntel sind das ganze Quadrat." }], sonst: "Zähl die farbigen Streifen. Jeder ist ein Zehntel.", hilfen: ["Das Quadrat hat 10 Streifen. Jeder ist ein Zehntel.", "Farbig sind 4 Streifen.", "Also 4 Zehntel."] },
    { frage: "25 von 100 Feldern sind farbig. Welche Kommazahl ist das?", wert: .25, vor: () => hun(0, 0), nach: () => hun(0, 1), ok: `25 Hundertstel schreibt man 0,25. Als Bruch ist das ${B(25, 100)}.`,
      fehler: [{ wert: 2.5, text: "2,5 ist mehr als 2 ganze Quadrate. Farbig ist nur ein Teil von einem." }, { wert: 25, text: "25 ist die Zahl der Felder. Das ganze Quadrat ist 1, farbig ist also weniger als 1." }, { wert: .025, text: "Hundertstel haben zwei Stellen nach dem Komma, nicht drei." }, { wert: .75, text: "Das ist der weiße Teil. Gefragt ist der farbige." }, { wert: 4, text: "Das farbige Stück passt 4-mal hinein, das stimmt. Gefragt ist die Kommazahl für das farbige Stück." }], sonst: "Ein Feld ist ein Hundertstel, also 0,01.", hilfen: ["Ein Feld ist ein Hundertstel, also 0,01.", "Farbig sind 25 Hundertstel.", "Hundertstel haben zwei Stellen nach dem Komma: 0,25."] },
    { frage: "Welcher Bruch ist genauso viel wie 0,25?", tipp: "Wie oft passen 25 Felder in 100 Felder?", vor: () => hun(0, 1), nach: () => bewegung(s, 2000, t => hun(t, 2), 93), antworten: [
      [B(2, 5), false, "Die Ziffern 2 und 5 helfen hier nicht. Bei zwei Fünfteln teilst du das Quadrat in 5 gleiche Teile mit je 20 Feldern. Zwei davon sind 40 Felder, also 0,40."],
      [B(1, 4), true, "Die 25 Felder sind in die Ecke gerückt. Man sieht: Sie füllen genau ein Viertel vom Quadrat, denn 100 : 4 = 25."],
      [B(25, 10), false, "25 Zehntel sind 2,5. Das ist mehr als 2 ganze Quadrate."]] }]); }

/* ---------- Rechnen ---------- */
/* Zwei Bretter hintereinander und darüber, was zusammen herauskommt */
function bretterPlus(add, a, b, t) { const f = 640 / (a + b), x = 40 + a * f; mass(add, [40, 40], [680, 40], t, LILA, 34); brett(add, 40, 76, a * f, 60); brett(add, x, 76, b * f, 60); add(aufHolz(40 + a * f / 2, 107, k(a) + " m", 34)); add(aufHolz(x + b * f / 2, 107, k(b) + " m", Math.min(34, b * f / 4.2))); }
{ const s = $("b-plus"), a = 3.5, b = 1.25, B = t => { const add = leer(s, t < 0 ? 160 : 480, t < 0 ? "Zwei Bretter hintereinander: 3,5 Meter und 1,25 Meter. Gesucht ist die ganze Länge." : "Rechnung in der Stellentafel: 3,50 plus 1,25 ist 4,75."); s.dataset.unten = 1; bretterPlus(add, a, b, t < 0 || t < 3300 ? "?" : "4,75 m"); if (t >= 0) rechenTafel(s, 162, a, b, "+", t); };
  B(-1);
  rechne($("a-plus"), { frage: "Wie viele Meter sind beide Bretter zusammen lang?", einheit: "m", wert: 4.75, ok: "5 Zehntel und 2 Zehntel sind 7 Zehntel. Dazu kommen 5 Hundertstel. In der Tafel siehst du: Die Kommas stehen untereinander, und die leere Stelle bei 3,5 ist eine 0.",
    fehler: [{ wert: 4.3, text: "Vielleicht hast du hinter dem Komma 5 + 25 = 30 gerechnet. Die 5 sind aber Zehntel, die 25 sind Hundertstel. Schreib 3,5 als 3,50." }, { wert: 1.6, text: "Vielleicht hast du die letzten Ziffern untereinander geschrieben. Untereinander gehören die Kommas." }, { wert: 4.8, text: "Die 5 Zehntel und die 5 Hundertstel sind zwei verschiedene Stellen. Schreib 3,5 als 3,50." }, { wert: 475, text: "Die Ziffern stimmen, das Komma fehlt. Schätz: 3 + 1 ist ungefähr 4." }, { wert: 4.725, text: "Zähl jede Stelle für sich: Zehntel zu Zehnteln, Hundertstel zu Hundertsteln." }, { wert: 2.25, text: "Das ist der Unterschied. Gefragt ist die Länge zusammen." }],
    sonst: "Zähl zusammen, was zusammengehört: Meter zu Metern, Zehntel zu Zehnteln, Hundertstel zu Hundertsteln.", hilfen: ["Schreib 3,5 als 3,50. Dann haben beide Zahlen zwei Stellen nach dem Komma.", "Schreib sie untereinander, Komma unter Komma.", "3,50 + 1,25 = 4,75."], dann: () => bewegung(s, TAFELZEIT, B, 93) }); }

/* Untereinander: klein = Zeile mit kleinen Ziffern genau über oder unter den großen (Leerzeichen = nichts), oben oder unten */
const unter = (zeilen, erg, klein = "", oben = false) => { const kl = klein && `<i class="klein">${klein.split("|").map(z => z === "," ? "<em class='komma'>,</em>" : `<em>${z}</em>`).join("")}</i>`; return `<span class="unter">${oben ? kl : ""}${zeilen.map(z => `<i>${z}</i>`).join("")}${oben ? "" : kl}<i class="erg">${erg}</i></span>`; }, N0 = '<b class="leer">0</b>', weg = z => `<s>${z}</s>`;
/* Heftseite: Das Ergebnis im Bild kommt nach und nach, sooft man die Seite aufschlägt */
const heftBild = (id, a, b, zeichen) => { const s = $("b-" + id), B = t => { leer(s, 340, `Stellentafel: ${st2(a)} ${zeichen === "+" ? "plus" : "minus"} ${st2(b)} ist ${st2(zeichen === "+" ? a + b : a - b)}.`); rechenTafel(s, 18, a, b, zeichen, t < 0 ? t : t / 2); }; B(-1); beimZeigen[id] = () => { bewegung(s, 2 * TAFELZEIT, B, 7); }; };
heftBild("heft-plus", 2.7, 1.46, "+");
{ const Z = ["2,7" + N0, "+ 1,46"], M1 = "1|,| | ";
  $("heft-1").innerHTML = heftSchritte([
    ["Schreib Komma unter Komma. Die leere Stelle hinter der 7 bekommt eine 0.", unter(Z, "&nbsp;")],
    ["Fang rechts an. Bei den Hundertsteln: 0 + 6 = 6.", unter(Z, "6")],
    ["Bei den Zehnteln: 7 + 4 = 11. Zehn Zehntel sind ein Ganzes. Schreib 1 hin und merk dir 1 für die Einer.", unter(Z, ",16", M1)],
    ["Bei den Einern: 2 + 1 + 1 = 4. Das Komma steht genau unter den anderen Kommas.", unter(Z, "4,16", M1)],
    ["Prüf nach: 2,7 ist fast 3, und 1,46 ist ungefähr 1,5. Zusammen ungefähr 4,5. Das passt.", "3 + 1,5 = 4,5"]]); }
heftBild("heft-minus", 5.2, 1.38, "−");
$("heft-minus-1").innerHTML = heftSchritte([
  ["Schreib Komma unter Komma. Die leere Stelle bekommt eine 0.", unter(["5,2" + N0, "− 1,38"], "&nbsp;")],
  ["Hundertstel: 0 − 8 geht nicht. Wechsle 1 Zehntel in 10 Hundertstel: 10 − 8 = 2. Von den 2 Zehnteln bleibt 1.", unter(["5," + weg(2) + weg(0), "− 1,38"], "2", " |,|1|10", true)],
  ["Zehntel: 1 − 3 geht nicht. Wechsle 1 Ganzes in 10 Zehntel: 11 − 3 = 8. Von den 5 Einern bleiben 4.", unter([weg(5) + "," + weg(2) + weg(0), "− 1,38"], ",82", "4|,|11|10", true)],
  ["Einer: 4 − 1 = 3.", unter([weg(5) + "," + weg(2) + weg(0), "− 1,38"], "3,82", "4|,|11|10", true)],
  ["Mach die Probe: Ergebnis plus das, was du abgezogen hast.", "3,82 + 1,38 = 5,20"]]);

/* Vom ganzen Brett fällt rechts ein Stück weg */
function brettMinus(add, a, b, t, u = 0) { const f = 640 / a, r = (a - b) * f; mass(add, [40, 40], [680, 40], k(a) + " m"); brett(add, 40, 76, r - 2, 60); const g = el("g", { transform: `translate(0 ${u * 18}) rotate(${u * 3} ${40 + r} 136)`, opacity: 1 - .45 * u }); add(g); brett(e => (g.append(e), e), 40 + r + 2, 76, b * f - 2, 60); g.append(aufHolz(40 + r + b * f / 2, 107, k(b) + " m", 32)); add(linie([40 + r, 66], [40 + r, 146], { stroke: "#b3261e", "stroke-width": 4, "stroke-dasharray": "7 7" })); const e = aufHolz(40 + r / 2, 107, t, t === "?" ? 46 : 36); if (t === "?") e.style.fill = "#8a1660"; add(e); }
{ const s = $("b-minus"), a = 4.3, b = 1.75, B = t => { const add = leer(s, t < 0 ? 170 : 480, t < 0 ? "Ein Brett von 4,3 Metern. Rechts wird ein Stück von 1,75 Metern abgesägt. Gesucht ist der Rest." : "Rechnung in der Stellentafel: 4,30 minus 1,75 ist 2,55."); s.dataset.unten = 1; brettMinus(add, a, b, t < 3300 ? "?" : "2,55 m", t < 0 ? 0 : weich(t, 200, 600)); if (t >= 0) rechenTafel(s, 178, a, b, "−", t); };
  B(-1);
  rechne($("a-minus"), { frage: "Wie viele Meter bleiben übrig?", einheit: "m", wert: 2.55, ok: "4,3 ist 4,30. Bei den Hundertsteln reicht die 0 nicht für die 5. Darum wird ein Zehntel in 10 Hundertstel gewechselt: 10 − 5 = 5. Bei den Zehnteln bleiben 2, das reicht nicht für die 7. Also wird noch ein Ganzes gewechselt: 12 − 7 = 5. Die Probe stimmt: 2,55 + 1,75 = 4,30.",
    fehler: [{ wert: 2.65, text: "Bei den Hundertsteln steht oben eine 0. Du musst dort ein Zehntel wechseln. Dieses Zehntel fehlt dann bei den Zehnteln." }, { wert: 3.45, text: "Vielleicht hast du an jeder Stelle die kleinere Ziffer von der größeren abgezogen. Es geht aber immer oben minus unten: 4,30 − 1,75." }, { wert: 3.55, text: "Du hast dir ein Ganzes geholt. Zieh es bei den Einern auch ab." }, { wert: 6.05, text: "Du hast zusammengezählt. Es wird aber etwas abgesägt, der Rest ist kürzer als 4,3 m." }, { wert: 3.28, text: "3 minus 75 geht nicht, denn die 3 sind Zehntel. Schreib 4,3 als 4,30." }, { wert: 3.72, text: "Schreib 4,3 als 4,30. Die 3 sind Zehntel, nicht Hundertstel." }, { wert: 2.45, text: "Fast. Rechne die Probe: 2,45 + 1,75 = 4,20. Es fehlt noch ein Zehntel." }],
    sonst: "Schreib 4,3 als 4,30 und zieh 1,75 davon ab, Komma unter Komma.", hilfen: ["Schreib 4,3 als 4,30 und 1,75 darunter, Komma unter Komma.", "In zwei Schritten geht es leichter: 4,30 − 1 = 3,30. Jetzt fehlen noch 0,75.", "3,30 − 0,75 = 2,55."], dann: () => bewegung(s, TAFELZEIT, B, 93) }); }

{ const s = $("b-zehn"), Z = (a, n) => ({ vor: () => rueckTafel(s, a, n, -1), nach: () => bewegung(s, 2600, t => rueckTafel(s, a, n, t), 93) });
  reihe($("a-zehn"), [
    { ...Z(2.5, 1), frage: "Ein Buch ist 2,5 cm dick. Wie hoch ist ein Stapel aus 10 solchen Büchern?", einheit: "cm", wert: 25, ok: "Aus 2 Einern werden 2 Zehner, aus 5 Zehnteln werden 5 Einer: 25.",
      fehler: [{ wert: 2.5, text: "2,50 ist dasselbe wie 2,5. Eine Null anhängen macht eine Kommazahl nicht größer. Rück die Ziffern eine Stelle nach links." }, { wert: 20.5, text: "Du hast nur die 2 mal 10 genommen. Die 5 Zehntel werden auch zehnmal so viel." }, { wert: 250, text: "Das ist mal 100. Bei mal 10 rücken die Ziffern nur eine Stelle." }, { wert: .25, text: "Das ist geteilt durch 10. Der Stapel ist aber höher als ein Buch." }, { wert: 12.5, text: "Du hast 10 dazugezählt. Es sind aber 10 Bücher mit je 2,5 cm." }, { wert: 20.05, text: "Beide Ziffern rücken eine Stelle nach links: aus 5 Zehnteln werden 5 Einer." }], sonst: "Jede Ziffer rückt eine Stelle nach links.", hilfen: ["Aus 2 Einern werden bei mal 10 zwei Zehner.", "Aus 5 Zehnteln werden 5 Einer.", "2 Zehner und 5 Einer sind 25."] },
    { ...Z(.47, 2), frage: "Eine Schraube kostet 0,47 €. Wie viel Euro kosten 100 Schrauben?", einheit: "€", wert: 47, ok: "Bei mal 100 rücken die Ziffern zwei Stellen nach links: 0,47 → 4,7 → 47.",
      fehler: [{ wert: 4.7, text: "Das ist mal 10. Bei mal 100 rücken die Ziffern zwei Stellen." }, { wert: .47, text: "0,4700 ist dasselbe wie 0,47. Nullen anhängen hilft hier nicht. Rück die Ziffern zwei Stellen nach links." }, { wert: 470, text: "Eine Stelle zu weit. Bei mal 100 rücken die Ziffern zwei Stellen." }, { wert: 4700, text: "Eine Schraube kostet weniger als 1 €. Dann kosten 100 Schrauben weniger als 100 €." }, { wert: .0047, text: "Das ist geteilt durch 100. 100 Schrauben kosten aber mehr als eine." }], sonst: "Bei mal 100 rückt jede Ziffer zwei Stellen nach links.", hilfen: ["Mal 100 ist mal 10 und noch einmal mal 10.", "0,47 · 10 = 4,7.", "4,7 · 10 = 47."] },
    { ...Z(3.6, -1), frage: "3,6 m Schnur werden in 10 gleich lange Stücke geschnitten. Wie viele Meter ist ein Stück lang?", einheit: "m", wert: .36, ok: "Bei „geteilt durch 10“ rücken die Ziffern eine Stelle nach rechts. Bei den Einern steht dann nichts mehr, dort schreibst du eine 0. Im Heft sieht das alles so aus, als würde das Komma wandern: 3,6 → 0,36.",
      fehler: [{ wert: 36, text: "Das ist mal 10. Ein Stück ist aber kürzer als die ganze Schnur." }, { wert: 3.6, text: "3,60 ist dasselbe wie 3,6. Ein Stück muss kürzer sein als die ganze Schnur." }, { wert: .036, text: "Das ist geteilt durch 100. Bei 10 rücken die Ziffern nur eine Stelle." }, { wert: 3.06, text: "Alle Ziffern rücken nach rechts, auch die 3." }, { wert: .3, text: "Die 6 rückt auch mit: Aus 6 Zehnteln werden 6 Hundertstel." }], sonst: "Jede Ziffer rückt eine Stelle nach rechts.", hilfen: ["Aus 3 Einern werden bei „geteilt durch 10“ drei Zehntel.", "Aus 6 Zehnteln werden 6 Hundertstel.", "0 Einer, 3 Zehntel, 6 Hundertstel: 0,36."] }]); }

/* Rechteck a mal b (beide unter 1) in einem Quadrat mit Seitenlänge 1. einheit: "m" oder "" */
function flaeche(svg, a, b, t, e = "m", raster = false) {
  const s = 300, x = 130, y = 24, add = leer(svg, 384, `Quadrat mit Seitenlänge 1${e && " Meter"}. Darin ein farbiges Rechteck, ${k(a)}${e && " Meter"} breit und ${k(b)}${e && " Meter"} hoch.${t < 0 ? " Gesucht ist seine Fläche." : ` Das Quadrat hat jetzt 100 Felder, das Rechteck bedeckt ${Math.round(a * b * 100)} davon.`}`), E = e && " " + e, n = Math.round(a * b * 100);
  if (t < 0) add(el("rect", { x, y: y + s - b * s, width: a * s, height: b * s, fill: "var(--klein)", "fill-opacity": .45, stroke: "var(--klein)", "stroke-width": 3 }));
  quadrat(svg, x, y, s, { raster: raster ? 1 : t < 0 ? 0 : weich(t, 200, 900), felder: (i, j) => t >= 0 && i < Math.round(a * 10) && 9 - j < Math.round(b * 10) ? "var(--klein)" : "" });
  add(txt(x + Math.max(a * s / 2, 30), y + s + 32, k(a) + E, 32, FARBE.z)); add(txt(x - 10, y + s - b * s / 2, k(b) + E, 32, FARBE.z, "end"));
  if (a < .7) add(txt(x + s, y + s + 32, "1" + E, 30, "", "end")); if (b < .75) add(txt(x - 10, y + 18, "1" + E, 30, "", "end"));
  if (t < 0) { add(txt(580, y + 140, e ? "? m²" : "?", 48, LILA)); return; }
  { const u = weich(t, 1000, 400), r = add(el("rect", { x, y: y + s - b * s, width: a * s, height: b * s, fill: "none", stroke: "var(--klein)", "stroke-width": 6 })); deck(r, u); }
  deck(add(txt(580, y + 100, `${n} von 100`, 34, FARBE.h)), weich(t, 1200, 400)); deck(add(txt(580, y + 140, "Feldern", 34, FARBE.h)), weich(t, 1200, 400)); deck(add(txt(580, y + 204, k(n / 100) + (e && " m²"), 46, LILA)), weich(t, 1700, 400));
}
{ const s = $("b-mal"); flaeche(s, .3, .2, -1, "m", true);
  rechne($("a-mal"), { frage: "Wie viele Quadratmeter ist das farbige Rechteck groß?", einheit: "m²", wert: .06, ok: "Das Rechteck bedeckt 3 · 2 = 6 von 100 Feldern, das sind 6 Hundertstel. Als Rechnung: 0,3 · 0,2 = 0,06. Zehntel mal Zehntel ergibt Hundertstel. 0,06 ist kleiner als 0,3. Mal 0,2 heißt: Du nimmst nur einen Teil davon.",
    fehler: [{ wert: .6, text: "3 · 2 = 6 stimmt. Bei 0,6 wäre aber mehr als die Hälfte vom Quadrat farbig. Zähl die farbigen Felder. Jedes ist ein Hundertstel." }, { wert: 6, text: "3 · 2 = 6 stimmt. Das ganze Quadrat ist aber nur 1 m² groß, das Rechteck muss kleiner sein." }, { wert: .5, text: "Du hast zusammengezählt. Eine Fläche ist Breite mal Höhe." }, { wert: .006, text: "Eine Stelle zu weit. Das Quadrat hat 100 Felder. Ein Feld ist ein Hundertstel, nicht ein Tausendstel." }, { wert: .1, text: "0,1 m² wäre ein ganzer Streifen von oben bis unten, 0,1 m breit. Zähl in Feldern: 3 breit, 2 hoch." }, { wert: .05, text: "3 + 2 = 5. Hier wird aber malgenommen: Breite mal Höhe." }],
    sonst: "Zähl die farbigen Felder. Das Quadrat hat 100 Felder und ist 1 m² groß, jedes Feld ist also ein Hundertstel davon.", hilfen: ["Eine Fläche ist Breite mal Höhe. Gesucht ist also 0,3 · 0,2.", "Das Quadrat hat 100 Felder, jedes ist ein Hundertstel. Farbig sind 3 · 2 = 6 Felder.", "6 Hundertstel schreibt man 0,06. Also ist 0,3 · 0,2 = 0,06."], dann: () => bewegung(s, 2300, t => flaeche(s, .3, .2, t, "m", true), 93) }); }

{ const s = $("b-heft-mal"), add = leer(s, 170, "Rechteck, 2,4 Meter breit und 0,3 Meter hoch. Die Fläche ist 0,72 Quadratmeter."); add(el("rect", { x: 130, y: 24, width: 560, height: 70, fill: "var(--klein)", "fill-opacity": .35, stroke: "var(--klein)", "stroke-width": 3 })); add(txt(410, 60, "0,72 m²", 36, LILA)); add(txt(410, 128, "2,4 m", 34)); add(txt(118, 60, "0,3 m", 34, "", "end"));
  $("heft-2").innerHTML = heftSchritte([
    ["Schätz zuerst: 2,4 ist ungefähr 2. Und 2 · 3 Zehntel sind 6 Zehntel.", "2 · 0,3 = 0,6"],
    ["Rechne ohne Kommas.", "24 · 3 = 72"],
    ["2,4 sind 24 Zehntel, 0,3 sind 3 Zehntel. Zehntel mal Zehntel ergibt Hundertstel, wie bei den Feldern im Quadrat. Also sind es 72 Hundertstel.", "2,4 · 0,3 = 0,72"],
    ["Darum darfst du kurz die Stellen nach dem Komma zählen: 2,4 hat eine, 0,3 hat eine. Das Ergebnis bekommt zwei.", "1 + 1 = 2 Stellen"],
    ["Vergleich mit der Schätzung: 0,72 liegt nahe bei 0,6. Das Komma sitzt richtig.", "Die Fläche ist 0,72 m² groß."]]); }

{ const s = $("b-komma"), X = i => 240 + i * 120, B = (t, da = null) => { const add = leer(s, 190, `4,1 mal 1,9 gleich, dann die Ziffern 7 7 9 ohne Komma.${da ? " Das Komma steht jetzt hinter der ersten 7: 7,79." : ""}`); add(txt(360, 42, "4,1 · 1,9 =", 42)); [..."779"].forEach((c, i) => add(txt(X(i), 130, c, 84)));
    if (da === null) for (let i = 0; i < 3; i++) add(el("rect", { x: X(i) - 60 - 20, y: 92, width: 40, height: 76, rx: 8, fill: "none", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "6 6" })); else { const u = weich(t, 300, 500); deck(add(txt(X(0) + 60, 142 - 90 * (1 - u), ",", 96, LILA)), u * 2); } };
  reihe($("a-komma"), [{ frage: "Tipp im Bild das Feld an, in das das Komma gehört. Schätz vorher: 4 · 2.", tipp: "4 · 2 = 8. Das Ergebnis liegt nahe bei 8.", vor: () => B(0),
    tippe: (ja, nein) => ["vor der ersten 7", "zwischen den beiden 7", "vor der 9"].forEach((n, i) => tippfeld(s, X(i) - 98, 80, 76, 104, "Komma " + n, () => i === 1 ? ja("4,1 · 1,9 = 7,79. Die Schätzung war 4 · 2 = 8, das liegt nahe. Auch das Zählen passt: 4,1 und 1,9 haben zusammen zwei Stellen nach dem Komma, das Ergebnis auch.") : nein(i ? "Dann wäre es 77,9. Schätz: 4 · 2 = 8. So viel kann es nicht sein." : "Dann wäre es 0,779. Das ist weniger als 1. Schätz: 4 · 2 = 8."))),
    nach: () => { tippEnde(s); bewegung(s, 1000, t => B(t, 1), 93); } }]); }

/* Wie oft passt b in a? Unten legt sich ein Stück nach dem anderen an */
function passt(svg, a, b, t, e = "l", namen = ["", ""]) {
  const f = 640 / a, n = Math.round(a / b), E = e && " " + e, add = leer(svg, 262, `Ein Balken mit ${k(a)}${E}. Darunter ein Stück mit ${k(b)}${E}.${t < 0 ? " Gesucht ist, wie oft es hineinpasst." : ` Es passt ${n}-mal hinein.`}`); svg.dataset.unten = 1; // Wiederholknopf unten rechts
  add(el("rect", { x: 40, y: 30, width: 640, height: 66, fill: "var(--gross)", "fill-opacity": .25, stroke: "var(--gross)", "stroke-width": 3 })); add(txt(360, 64, namen[0] + k(a) + E, 38, FARBE.h));
  const st = (i, wo) => add(el("rect", { x: 40 + wo * b * f, y: 112, width: b * f, height: 60, fill: "var(--klein)", "fill-opacity": .3, stroke: "var(--klein)", "stroke-width": 3 }));
  const da = t < 0 ? (st(0, 0), 0) : anlegen(t, n, 300, 1800 / n, st); const w = namen[1] + k(b) + E, breit = w.length * 17; add(txt(Math.max(40 + b * f / 2, 40 + breit / 2), 200, w, 32, FARBE.z));
  add(da ? txt(520, 212, `${da}-mal`, 40, LILA) : txt(400, 144, "?-mal", 40, LILA));
}
{ const s = $("b-geteilt"); passt(s, 1.5, .3, -1, "l", ["Flasche: ", "Glas: "]);
  rechne($("a-geteilt"), { frage: "Wie viele Gläser mit 0,3 Litern werden voll?", einheit: "Gläser", wert: 5, ok: "1,5 sind 15 Zehntel, 0,3 sind 3 Zehntel. 3 passt 5-mal in 15. Du darfst also beide Zahlen mal 10 nehmen: 1,5 : 0,3 = 15 : 3 = 5. Mit zehnmal so viel Saft und zehnmal so großen Gläsern bleibt die Zahl der Gläser gleich. 5 ist mehr als 1,5. Teilst du durch eine Zahl zwischen 0 und 1, wird das Ergebnis größer.",
    fehler: [{ wert: .5, text: "Dann wäre nicht einmal ein Glas voll. In der Flasche ist aber mehr als in einem Glas. Nimm beide Zahlen mal 10." }, { wert: .45, text: "Das ist 1,5 mal 0,3. Gefragt ist, wie oft 0,3 in 1,5 passt." }, { wert: 1.2, text: "So viel bleibt nach einem Glas in der Flasche. Gefragt ist die Zahl der Gläser." }, { wert: 50, text: "50 Gläser wären 15 Liter. Nimm beide Zahlen mal 10, nicht nur eine davon." }, { wert: .05, text: "Nimm beide Zahlen mal 10: 15 : 3." }, { wert: 3, text: "Die 3 steckt in 0,3 Liter. Wie oft passt 0,3 in 1,5?" }],
    sonst: "Wie oft passt 0,3 in 1,5? Zähl in Zehnteln.", hilfen: ["Gesucht ist, wie oft 0,3 in 1,5 passt. Rechne 1,5 : 0,3.", "1,5 Liter sind 15 Zehntel Liter. Ein Glas sind 3 Zehntel Liter. Wie oft passt 3 in 15?", "15 : 3 = 5."], dann: () => bewegung(s, 2600, t => passt(s, 1.5, .3, t, "l", ["Flasche: ", "Glas: "]), 93) }); }
passt($("b-heft-geteilt"), 4.8, .6, 9999, "l", ["Kanister: ", "Glas: "]);
$("heft-3").innerHTML = heftSchritte([
  ["Nimm zehnmal so viel Saft und zehnmal so große Gläser. Dann werden genauso viele Gläser voll. Darum darfst du beide Zahlen mal 10 nehmen, und das Komma in 0,6 ist weg.", "4,8 : 0,6 = 48 : 6"],
  ["Jetzt kannst du wie gewohnt teilen.", "48 : 6 = 8"],
  ["Mach die Probe mit den Zahlen vom Anfang: 8 Gläser mit je 0,6 Litern.", "8 · 0,6 = 4,8"]]);

/* ---------- Im Alltag ---------- */
{ const s = $("b-einkauf"), B = (summe, rest) => { const add = leer(s, 292, `Kassenzettel: Breze 0,95 Euro, Kakao 2,30 Euro, zusammen ${summe === "?" ? "gesucht" : summe}, gegeben 5,00 Euro, zurück ${rest === "?" ? "gesucht" : rest || "leer"}.`); add(el("path", { d: "M150 10H570V282L549 268L528 282L507 268L486 282L465 268L444 282L423 268L402 282L381 268L360 282L339 268L318 282L297 268L276 282L255 268L234 282L213 268L192 282L171 268L150 282Z", fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3 }));
    [["Breze", "0,95 €"], ["Kakao", "2,30 €"], ["zusammen", summe], ["gegeben", "5,00 €"], ["zurück", rest]].forEach(([a, b], i) => { const y = 42 + i * 47; add(txt(176, y, a, 32, "", "start")); if (b) add(txt(544, y, b, b.startsWith("?") ? 38 : 32, b.startsWith("?") ? LILA : "", "end")); }); add(linie([172, 113], [548, 113], { stroke: "var(--text)", "stroke-width": 3 })); };
  reihe($("a-einkauf"), [
    { frage: "Schritt 1 von 2: Wie viel kosten beide Sachen zusammen?", einheit: "€", wert: 3.25, auch: 1.75, weiter: "Schritt 2", vor: () => B("?", ""), nach: () => B("3,25 €", ""), ok: "0,95 + 2,30 = 3,25. Geschickt: 1,00 + 2,30 = 3,30, dann 5 Cent weniger.",
      fehler: [{ wert: 2.25, text: "95 Cent und 30 Cent sind zusammen mehr als 1 Euro. Dieser Euro fehlt noch." }, { wert: 1.18, text: "Schreib Komma unter Komma. 2,3 ist 2,30." }, { wert: 2.98, text: "2,3 ist 2,30. Bei den Hundertsteln steht eine 0, keine 3." }, { wert: 3.35, text: "Fast. 95 Cent und 30 Cent sind 1 Euro 25." }, { wert: 1.35, text: "Das ist der Unterschied. Gefragt ist beides zusammen." }], sonst: "Schreib 0,95 und 2,30 untereinander, Komma unter Komma.", hilfen: ["Schreib 0,95 und 2,30 untereinander, Komma unter Komma.", "5 Hundertstel + 0 = 5. 9 Zehntel + 3 Zehntel = 12 Zehntel, das ist 1 Euro und 2 Zehntel.", "0,95 + 2,30 = 3,25."] },
    { frage: "Schritt 2 von 2: Du gibst 5 €. Wie viel bekommst du zurück?", einheit: "€", wert: 1.75, vor: () => B("3,25 €", "?"), nach: () => B("3,25 €", "1,75 €"), ok: "5,00 − 3,25 = 1,75. An der Kasse kannst du auch hochzählen: von 3,25 bis 4 sind es 0,75, bis 5 noch 1, zusammen 1,75.",
      fehler: [{ wert: 2.75, text: "Von 3,25 bis 4 sind es 0,75. Von 4 bis 5 kommt nur noch 1 dazu." }, { wert: 2.25, text: "5 − 3 = 2, das stimmt. Die 0,25 musst du dann auch noch abziehen, nicht dazuzählen." }, { wert: 1.85, text: "Fast. Rechne die Probe: 1,85 + 3,25 = 5,10. Das ist zu viel." }, { wert: 8.25, text: "Du hast zusammengezählt. Du bekommst aber weniger zurück, als du gegeben hast." }, { wert: 3.25, text: "So viel kostet es. Gefragt ist, was von den 5 € übrig bleibt." }], sonst: "Zieh 3,25 von 5,00 ab.", hilfen: ["Schreib 5 als 5,00.", "5,00 − 3 = 2,00. Jetzt fehlen noch 0,25.", "2,00 − 0,25 = 1,75."] }], false); }

{ const s = $("b-lauf"), B = (offen, diff) => { if (offen) { const add = leer(s, 150, "Zwei gestoppte Zeiten: Lea 12,4 Sekunden, Ben 12,35 Sekunden."); for (const [x, n, z] of [[190, "Lea", "12,4 s"], [530, "Ben", "12,35 s"]]) { add(el("rect", { x: x - 130, y: 56, width: 260, height: 76, rx: 16, fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 4 })); add(txt(x, 30, n, 34)); add(txt(x, 95, z, 48)); } return; }
    const S = strahl(s, { von: 12.3, bis: 12.5, beschriftet: [12.3, 12.4, 12.5], zehntel: false, H: 250, punkte: [{ w: 12.35, t: "Ben 12,35", farbe: FARBE.h }, { w: 12.4, t: "Lea 12,4", farbe: FARBE.z, hoch: 1 }], sag: "Zahlenstrahl von 12,3 bis 12,5. Ben mit 12,35 liegt links von Lea mit 12,4." }); if (diff) { S.add(linie([S.X(12.35), S.y], [S.X(12.4), S.y], { stroke: LILA, "stroke-width": 10 })); S.add(txt(S.X(12.375), S.y + 40, diff, diff === "?" ? 44 : 32, LILA)); } };
  reihe($("a-lauf"), [
    { frage: "Wer war schneller?", weiter: "Um wie viel?", vor: () => B(true), nach: () => B(false), antworten: [["Lea mit 12,4 s", false, "12,4 sieht kürzer aus. Vergleich Stelle für Stelle: 12,4 hat 4 Zehntel, 12,35 hat nur 3."], ["Ben mit 12,35 s", true, "3 Zehntel sind weniger als 4 Zehntel, also ist 12,35 kleiner als 12,4. Beim Laufen gewinnt die kleinere Zeit."], ["Beide waren gleich schnell.", false, "12,4 ist 12,40. Das ist nicht dasselbe wie 12,35."]] },
    { frage: "Wie viele Sekunden war Ben schneller als Lea?", einheit: "s", wert: .05, vor: () => B(false, "?"), nach: () => B(false, "0,05"), ok: "12,40 − 12,35 = 0,05. Das sind 5 Hundertstel Sekunden.",
      fehler: [{ wert: .5, text: "0,5 wäre eine halbe Sekunde. Der Unterschied steht bei den Hundertsteln: 12,40 − 12,35." }, { wert: 5, text: "5 ganze Sekunden wären viel. Es sind 5 Hundertstel. Wie schreibt man das?" }, { wert: .31, text: "Vielleicht hast du 35 − 4 gerechnet. Die 4 sind aber Zehntel, also 40 Hundertstel." }, { wert: .15, text: "Rechne die Probe: 12,35 + 0,15 = 12,50. Lea lief aber 12,40." }, { wert: .1, text: "0,1 ist ein ganzes Zehntel. Im Bild ist der Abstand nur halb so groß." }], sonst: "Schreib 12,4 als 12,40 und zieh 12,35 davon ab.", hilfen: ["Schreib 12,4 als 12,40.", "40 Hundertstel minus 35 Hundertstel sind 5 Hundertstel.", "5 Hundertstel schreibt man 0,05."] }]); }

/* ---------- Üben ---------- */
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
/* Jede Art gibt zurück: text, frage, einheit, l (Lösung), vor/nach (Bild), ok, fehler, sonst, hilfen. erst: geführter Schritt davor */
const ARTEN = {
  groesser(gefuehrt) {
    const e = zf(0, 5), z1 = zf(3, 9), falle = gefuehrt || Math.random() < .6, z2 = falle ? zf(1, z1 - 1) : z1, h = zf(1, 9), kurz = r6(e + z1 / 10), lang = r6(e + z2 / 10 + h / 100), l = Math.max(kurz, lang), kl = Math.min(kurz, lang), [a, b] = Math.random() < .5 ? [kurz, lang] : [lang, kurz], s = $("b-ueben");
    const T = m => tafel(s, { sp: "Ezh", zeilen: [a, b].map(x => ({ s: k(x) })), sag: `Stellentafel mit ${k(a)} und ${k(b)}.`, ...m });
    const warum = falle ? `${z1} Zehntel sind mehr als ${z2} Zehntel. Darum ist ${k(l)} größer als ${k(kl)}.` : `Beide haben ${z1} Zehntel. ${k(kurz)} ist ${st2(kurz)}, und ${h} Hundertstel sind mehr als 0. Darum ist ${k(l)} größer.`;
    return { text: `Vergleich ${k(a)} und ${k(b)}.`, frage: "Welche Zahl ist größer? Tipp sie ein.", l, vor: () => gefuehrt ? T() : rechnung(s, `${k(a)} oder ${k(b)}`), nach: () => strahl(s, { ...(l - kl < .15 ? { von: r6(Math.floor(r6(kl * 10)) / 10), bis: r6(Math.floor(r6(kl * 10)) / 10 + .2) } : { von: e, bis: e + 1 }), zehntel: true, H: 250, punkte: [{ w: kl, t: k(kl), farbe: "var(--leise)", hoch: Math.abs(l - kl) < .2 ? 1 : 0 }, { w: l, t: k(l), farbe: "var(--gut)" }], sag: `Zahlenstrahl: ${k(l)} liegt rechts von ${k(kl)}.` }), ok: warum + " Auf dem Zahlenstrahl liegt sie weiter rechts.",
      fehler: [{ wert: kl, text: falle ? `${k(kl)} hat mehr Ziffern, ist aber nicht größer. Vergleich die Zehntel.` : `Die Zehntel sind gleich. Vergleich die Hundertstel. ${k(kurz)} ist dasselbe wie ${st2(kurz)}.` }], sonst: `Tipp eine der beiden Zahlen ein: ${k(a)} oder ${k(b)}.`, hilfen: [`Die Einer sind gleich. Vergleich die Zehntel: ${k(kurz)} hat ${z1}, ${k(lang)} hat ${z2}.`, warum],
      erst: gefuehrt && { frage: `Schritt 1 von 2: Wie viele Zehntel stehen bei ${k(lang)}? Tipp nur die eine Ziffer ein.`, wert: z2, auch: l, sonst: "Die Zehntel sind die erste Ziffer nach dem Komma.", fehler: [{ wert: z2 * 10 + h, text: "Tipp nur eine Ziffer ein. Die Zehntel stehen direkt hinter dem Komma." }, { wert: h, text: `Die ${h} steht bei den Hundertsteln. Die Zehntel stehen direkt hinter dem Komma.` }, { wert: e, text: `Die ${e} steht vor dem Komma. Das sind die Einer.` }, { wert: z1, text: `Das sind die Zehntel von ${k(kurz)}. Gefragt ist ${k(lang)}.` }], hilfen: [`In der Tafel steht z für Zehntel. Such die Zeile mit ${k(lang)}.`, `Dort steht eine ${z2}.`], danach: `Richtig, bei ${k(lang)} sind es ${z2} Zehntel.` } };
  },
  mal(gefuehrt) {
    let A, B; do { A = zf(2, 9); B = zf(2, 9); } while (A * B % 10 === 0 || (A === 3 && B === 2) || (A === 2 && B === 3)); const a = A / 10, b = B / 10, l = r6(a * b), P = A * B, s = $("b-ueben");
    return { text: `Rechne ${k(a)} · ${k(b)}.`, frage: `Wie viel ist ${k(a)} · ${k(b)}?`, l, vor: () => flaeche(s, a, b, -1, ""), nach: () => bewegung(s, 2300, t => flaeche(s, a, b, t, ""), 93), ok: `${A} · ${B} = ${P}. Zehntel mal Zehntel sind Hundertstel, also ${k(l)}. Im Bild sind ${P} von 100 Feldern farbig.`,
      fehler: [{ wert: P, text: `${A} · ${B} = ${P} stimmt. Das Rechteck ist aber kleiner als das ganze Quadrat, also muss das Ergebnis kleiner als 1 sein.` }, { wert: r6(P / 10), text: P > 10 ? `Beide Zahlen sind kleiner als 1. Dann ist das Ergebnis auch kleiner als 1. Zähl die Stellen nach dem Komma.` : `Eine Stelle zu wenig. Zehntel mal Zehntel sind Hundertstel: zwei Stellen nach dem Komma.` }, { wert: r6(a + b), text: "Du hast zusammengezählt. Hier wird malgenommen." }, { wert: r6(P / 1000), text: "Eine Stelle zu viel. Beide Zahlen haben zusammen zwei Stellen nach dem Komma." }],
      sonst: `Rechne ohne Kommas: ${A} · ${B}. Dann setz das Komma so, dass zwei Stellen dahinter stehen.`, hilfen: [`Ohne Kommas: ${A} · ${B} = ${P}.`, "Beide Zahlen haben eine Stelle nach dem Komma, zusammen zwei.", `${P} Hundertstel sind ${k(l)}.`].slice(gefuehrt ? 1 : 0),
      erst: gefuehrt && { frage: `Schritt 1 von 2: Rechne erst ohne Kommas. Wie viel ist ${A} · ${B}?`, wert: P, auch: l, sonst: `Rechne nur ${A} · ${B}. Das Komma kommt im nächsten Schritt.`, fehler: [{ wert: A + B, text: "Du hast zusammengezählt. Hier wird malgenommen." }, { wert: r6(P / 10), text: "Lass das Komma in diesem Schritt noch weg." }], hilfen: [`${A} · ${B} heißt: ${B}-mal die ${A}.`, `${A} · ${B} = ${P}.`], danach: `Richtig, ${A} · ${B} = ${P}. Jetzt fehlt noch das Komma.` } };
  },
  rueck() {
    const f = wuerfel([10, 10, 100]), n = f === 10 ? 1 : 2, e = f === 10 ? r6(zf(11, 98) / 10) : zf(11, 98), l = r6(e / f), s = $("b-ueben"); if (Number.isInteger(e) && e % 10 === 0) return ARTEN.rueck(); if (f === 10 && Number.isInteger(e)) return ARTEN.rueck();
    return { text: "Hier rechnest du rückwärts.", frage: `Welche Zahl mal ${f} ergibt ${k(e)}?`, l, vor: () => rechnung(s, `? · ${f} = ${k(e)}`), nach: () => bewegung(s, 2600, t => rueckTafel(s, l, n, t, { obenOffen: true }), 93), ok: `Rückwärts heißt: geteilt durch ${f}. ${k(e)} : ${f} = ${k(l)}. Die Probe: ${k(l)} · ${f} = ${k(e)}.`,
      fehler: [{ wert: r6(e * f), text: `Du hast ${k(e)} mal ${f} genommen. Gesucht ist die Zahl davor. Sie ist kleiner als ${k(e)}.` }, { wert: e, text: `${k(e)} ist das Ergebnis. Gesucht ist die Zahl davor. Teile durch ${f}.` }, { wert: r6(e / 10), text: "Das ist geteilt durch 10. Bei 100 rücken die Ziffern zwei Stellen." }, { wert: r6(e / 100), text: "Eine Stelle zu weit. Bei 10 rücken die Ziffern nur eine Stelle." }, { wert: r6(e / 1000), text: "Eine Stelle zu weit. Bei 100 rücken die Ziffern zwei Stellen." }],
      sonst: `Mach die Probe: Nimm deine Zahl mal ${f}. Kommt ${k(e)} heraus?`, hilfen: [`Das Gegenteil von mal ${f} ist geteilt durch ${f}.`, `Bei „geteilt durch ${f}“ rücken die Ziffern ${n === 1 ? "eine Stelle" : "zwei Stellen"} nach rechts.`, `${k(e)} : ${f} = ${k(l)}.`] };
  },
  plus() {
    const i1 = zf(1, 7), z1 = zf(2, 9), i2 = zf(1, 5), z2 = zf(1, 9), h = zf(1, 9), a = r6(i1 + z1 / 10), b = r6(i2 + z2 / 10 + h / 100), dreh = Math.random() < .5, [x, y] = dreh ? [b, a] : [a, b], l = r6(a + b), s = $("b-ueben"); if (a === 3.5 || a === 2.7) return ARTEN.plus();
    return { text: `Eine Schnur ist ${k(x)} m lang, eine zweite ${k(y)} m.`, frage: "Wie viele Meter sind es zusammen?", einheit: "m", l, vor: () => rechnung(s, `${k(x)} + ${k(y)} = ?`), nach: () => bewegung(s, TAFELZEIT, t => { leer(s, 340, `${k(x)} plus ${k(y)} ist ${k(l)}.`); rechenTafel(s, 18, x, y, "+", t); }, 93), ok: `${st2(x)} + ${st2(y)} = ${st2(l)}. Die Kommas stehen untereinander.`,
      fehler: [{ wert: r6(i1 + i2 + (z1 + z2 * 10 + h) / 100), text: `Die ${z1} in ${k(a)} sind Zehntel, keine Hundertstel. Schreib ${st2(a)}.` }, { wert: r6(l * 100), text: "Die Ziffern stimmen, das Komma fehlt." }, { wert: r6(l - 1), text: "Du hast beim Merken ein Ganzes vergessen." }, { wert: r6(a / 10 + b), text: "Untereinander gehören die Kommas, nicht die letzten Ziffern." }, { wert: r6(Math.abs(a - b)), text: "Das ist der Unterschied. Gefragt ist die Länge zusammen." }],
      sonst: `Schreib ${k(a)} als ${st2(a)} und zähl Stelle für Stelle zusammen.`, hilfen: [`Schreib ${k(a)} als ${st2(a)}.`, "Schreib beide Zahlen untereinander, Komma unter Komma.", `${st2(x)} + ${st2(y)} = ${st2(l)}.`] };
  },
  minus() {
    const a = r6(zf(42, 98) / 10), b = r6(zf(111, 338) / 100), h = Math.round(b * 100) % 10, l = r6(a - b), s = $("b-ueben"); if (!h || Number.isInteger(a) || a === 4.3) return ARTEN.minus();
    return { text: `In einem Kanister sind ${k(a)} Liter Wasser. ${k(b)} Liter werden ausgegossen.`, frage: "Wie viele Liter bleiben im Kanister?", einheit: "l", l, vor: () => rechnung(s, `${k(a)} − ${k(b)} = ?`), nach: () => bewegung(s, TAFELZEIT, t => { leer(s, 340, `${k(a)} minus ${k(b)} ist ${k(l)}.`); rechenTafel(s, 18, a, b, "−", t); }, 93), ok: `${st2(a)} − ${st2(b)} = ${st2(l)}. Die Probe: ${st2(l)} + ${st2(b)} = ${st2(a)}.`,
      fehler: [{ wert: r6(a - (b - h / 100) + h / 100), text: `Bei den Hundertsteln steht oben eine 0. Von 0 kannst du ${h} nicht abziehen. Wechsle ein Zehntel in 10 Hundertstel.` }, { wert: r6(l + .1), text: "Du hast ein Zehntel gewechselt, aber bei den Zehnteln nicht abgezogen." }, { wert: r6(l + 1), text: "Du hast ein Ganzes gewechselt, aber bei den Einern nicht abgezogen." }, { wert: r6(a + b), text: "Du hast zusammengezählt. Es wird aber ausgegossen." }, { wert: r6(l * 100), text: "Die Ziffern stimmen, das Komma fehlt." }],
      sonst: `Schreib ${k(a)} als ${st2(a)} und zieh Stelle für Stelle ab.`, hilfen: [`Schreib ${k(a)} als ${st2(a)}, Komma unter Komma.`, `Zieh erst die Ganzen ab: ${st2(a)} − ${Math.floor(b)} = ${st2(r6(a - Math.floor(b)))}.`, `Dann den Rest: ${st2(r6(a - Math.floor(b)))} − ${st2(r6(b - Math.floor(b)))} = ${st2(l)}.`] };
  },
  zehn() {
    const [f, mal] = wuerfel([[10, true], [100, true], [10, false], [100, false]]), n = f === 10 ? 1 : 2, a = mal ? (Math.random() < .5 ? r6(zf(11, 89) / 10) : r6(zf(11, 89) / 100)) : r6(zf(11, 89) / 10), l = r6(mal ? a * f : a / f), s = $("b-ueben"), op = mal ? "·" : ":", z = Math.round(a * 1000) / 10; if (Number.isInteger(a) || Number.isInteger(r6(a * 10)) && !Number.isInteger(a * 10) || a === 2.5 || a === 3.6 || a === .47) return ARTEN.zehn();
    const w = mal ? "links" : "rechts";
    return { text: `Rechne ${k(a)} ${op} ${f}.`, frage: `Wie viel ist ${k(a)} ${op} ${f}?`, l, vor: () => rechnung(s, `${k(a)} ${op} ${f} = ?`), nach: () => bewegung(s, 2600, t => rueckTafel(s, a, mal ? n : -n, t), 93), ok: `Die Ziffern rücken ${n === 1 ? "eine Stelle" : "zwei Stellen"} nach ${w}: ${k(l)}.${l >= 10 && l % 10 === 0 ? " Bei den Einern steht dann nichts mehr, dort schreibst du eine 0." : ""}${l >= 100 ? " In der Tafel steht H für Hunderter." : ""}`,
      fehler: [{ wert: a, text: `Das ist wieder ${k(a)}. Eine Null ganz hinten nach dem Komma ändert den Wert nicht.` }, { wert: r6(mal ? a / f : a * f), text: mal ? "Falsche Richtung. Bei mal wird die Zahl hier größer." : "Falsche Richtung. Bei geteilt wird die Zahl hier kleiner." }, { wert: r6(mal ? l / 10 : l * 10), text: "Die Ziffern müssen noch eine Stelle weiter rücken." }, { wert: r6(mal ? l * 10 : l / 10), text: "Die Ziffern sind eine Stelle zu weit gerückt." }],
      sonst: `Bei ${f} rücken die Ziffern ${n === 1 ? "eine Stelle" : "zwei Stellen"}.`, hilfen: [`${mal ? "Mal" : "Geteilt durch"} ${f}: Die Ziffern rücken nach ${w}.`, `${f} hat ${n === 1 ? "eine Null, also eine Stelle" : "zwei Nullen, also zwei Stellen"}.`, `${k(a)} ${op} ${f} = ${k(l)}.`] };
  },
  geteilt() {
    let B, n; do { B = zf(2, 9); n = zf(3, 9); } while (B * n % 10 === 0 || B * n < 10 || (B === 3 && n === 5) || (B === 6 && n === 8) || B === n); const b = B / 10, a = r6(B * n / 10), A = B * n, s = $("b-ueben");
    return { text: `Ein Band ist ${k(a)} m lang. Es wird in Stücke von ${k(b)} m geschnitten.`, frage: "Wie viele Stücke werden es?", einheit: "Stücke", l: n, vor: () => passt(s, a, b, -1, "m"), nach: () => bewegung(s, 2600, t => passt(s, a, b, t, "m"), 93), ok: `Beide Zahlen mal 10: ${k(a)} : ${k(b)} = ${A} : ${B} = ${n}. Die Probe: ${n} · ${k(b)} = ${k(a)}.`,
      fehler: [{ wert: n / 10, text: `Das wäre weniger als ein Stück. Nimm beide Zahlen mal 10: ${A} : ${B}.` }, { wert: n * 10, text: "Zehnmal zu viel. Nimm beide Zahlen mal 10, nicht nur eine davon." }, { wert: n / 100, text: `Nimm beide Zahlen mal 10: ${A} : ${B}.` }, { wert: r6(a * b), text: `Du hast malgenommen. Gefragt ist, wie oft ${k(b)} in ${k(a)} passt.` }, { wert: r6(a - b), text: "So viele Meter bleiben nach dem ersten Schnitt. Gefragt ist die Zahl der Stücke." }],
      sonst: `Wie oft passt ${k(b)} in ${k(a)}? Nimm beide Zahlen mal 10.`, hilfen: [`Gesucht ist, wie oft ${k(b)} in ${k(a)} passt: ${k(a)} : ${k(b)}.`, `Nimm beide Zahlen mal 10: ${A} : ${B}.`, `${A} : ${B} = ${n}.`] };
  },
  runden() {
    const auf = wuerfel([10, 100]), lang = auf === 100 || Math.random() < .5, n = lang ? zf(1111, 8888) / 1000 : zf(111, 888) / 100, x = r6(n), dig = String(Math.round(x * 1000)), dahinter = +dig[auf === 10 ? 2 : 3], stelle = +dig[auf === 10 ? 1 : 2], s = $("b-ueben"), wort = auf === 10 ? "Zehntel" : "Hundertstel", l = r6(Math.round(r6(x * auf)) / auf);
    if (stelle === 9 || stelle === 0 || dahinter === 0 || dahinter === 5 || dig[3] === "5" || (lang && dig[3] === "0") || x === 2.37 || x === 5.648) return ARTEN.runden();
    const ab = r6(Math.floor(r6(x * auf)) / auf), hoch = r6(ab + 1 / auf), anders = l === ab ? hoch : ab, doppelt = auf === 10 && lang ? r6(Math.round(r6(Math.round(r6(x * 100)) / 100 * 10)) / 10) : NaN;
    return { text: `Runde ${k(x)} auf ${wort}.`, frage: `Welche Zahl mit ${auf === 10 ? "einer Stelle" : "zwei Stellen"} nach dem Komma liegt am nächsten?`, l, vor: () => tafel(s, { sp: lang ? "Ezht" : "Ezh", mark: auf === 10 ? "z" : "h", zeilen: [{ s: k(x) }], sag: `Stellentafel mit ${k(x)}. Hervorgehoben ist die Spalte ${wort}.` }), nach: () => bewegung(s, 1500, t => rundBild(s, x, auf, t), 93),
      ok: `Direkt hinter den ${wort}n steht eine ${dahinter}. Also ${dahinter < 5 ? `bleibt die ${stelle}` : `wird aus der ${stelle} eine ${stelle + 1}`}: ${k(l)}.`,
      fehler: [{ wert: anders, text: doppelt === anders ? "Runde nicht zweimal nacheinander. Es zählt nur die Ziffer direkt hinter den Zehnteln." : dahinter < 5 ? `Hinter den ${wort}n steht eine ${dahinter}. Bei 0 bis 4 bleibt die Stelle, wie sie ist.` : `Hinter den ${wort}n steht eine ${dahinter}. Ab 5 wird die Stelle um 1 größer.` }, { wert: x, text: "Das ist die Zahl selbst. Sie soll kürzer werden." }, { wert: Math.round(x), text: `Das ist auf Ganze gerundet. Gefragt sind ${wort}.` }, { wert: r6(Math.round(r6(x * 100)) / 100), text: "Das ist auf Hundertstel gerundet. Gefragt sind Zehntel." }, { wert: r6(Math.round(r6(x * 10)) / 10), text: "Das ist auf Zehntel gerundet. Gefragt sind Hundertstel." }],
      sonst: `Zur Wahl stehen ${k(ab)} und ${k(hoch)}.`, hilfen: [`${k(x)} liegt zwischen ${k(ab)} und ${k(hoch)}.`, `Schau auf die Ziffer direkt hinter den ${wort}n: ${dahinter}.`, `${dahinter < 5 ? "Bei 0 bis 4 bleibt die Stelle" : "Ab 5 wird die Stelle um 1 größer"}: ${k(l)}.`] };
  },
  umwandeln() {
    const m = zf(1, 8), einstellig = Math.random() < .65, c = einstellig ? zf(1, 9) : zf(2, 9) * 10, geld = Math.random() < .5, [G, K, g] = geld ? ["Euro", "Cent", "€"] : ["Meter", "Zentimeter", "m"], l = r6(m + c / 100), s = $("b-ueben"); if (m === 3 && c === 5 || m === 1 && c === 50) return ARTEN.umwandeln();
    return { text: `${m} ${G} und ${c} ${K}.`, frage: `Schreib das als Kommazahl in ${geld ? "Euro" : "Metern"}.`, einheit: g, l, vor: () => rechnung(s, geld ? `${m} € ${c} ct = ? €` : `${m} m ${c} cm = ? m`), nach: () => tafel(s, { sp: "Ezh", zeilen: [{ s: st2(l) }], sag: `Stellentafel: ${st2(l)}.` }), ok: `${c} ${K} sind ${c} Hundertstel ${G}: ${st2(l)} ${g}.${einstellig ? " Bei den Zehnteln steht eine 0." : ""}`,
      fehler: [{ wert: r6(m + c / 10), text: einstellig ? `Das wären ${m} ${G} und ${c}0 ${K}. ${c} ${K} sind ${c} Hundertstel.` : `100 ${K} sind 1 ${G}. ${c} ${K} sind also weniger als 1 ${G}.` }, { wert: m * 100 + c, text: `Das sind die ${K}. Gefragt ${geld ? "sind Euro" : "sind Meter"}.` }, { wert: m + c, text: `${G} und ${K} darfst du nicht einfach zusammenzählen.` }, { wert: r6(m + c / 1000), text: `Eine Stelle zu weit. Ein ${K} ist ein Hundertstel, also die zweite Stelle nach dem Komma.` }],
      sonst: `Vor dem Komma stehen die ganzen ${G}, dahinter zwei Stellen für die ${K}.`, hilfen: [`Vor dem Komma steht ${m}.`, `100 ${K} sind 1 ${G}. ${c} ${K} sind ${c} Hundertstel.`, `${c} Hundertstel sind ${st2(c / 100)}. Zusammen ${st2(l)}.`] };
  }
};
const PLAN = ["groesser", "mal", "rueck"]; let richtig = 0, nr = 0, fig = null, beutel = [];
function ueben() {
  const gefuehrt = nr < 2; let art = PLAN[nr]; nr++;
  if (!art) { if (!beutel.length) { beutel = Object.keys(ARTEN).filter(a => a !== fig?.art); for (let i = beutel.length - 1; i > 0; i--) { const j = zf(0, i); [beutel[i], beutel[j]] = [beutel[j], beutel[i]]; } } art = beutel.pop(); }
  const letztes = fig?.text; let A; do A = ARTEN[art](gefuehrt); while (A.text === letztes && A.l === fig.l);
  const z = $("a-ueben"); fig = { art, l: A.l, text: A.text, soll: A.l }; $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = A.text; $("b-ueben").setAttribute("role", "img");
  const r = $("b-ueben").closest(".rahmen"); r.querySelector(".ecke")?.remove(); r.classList.remove("klebt"); laeufe.set($("b-ueben"), (laeufe.get($("b-ueben")) || 0) + 1); // eine laufende Bewegung anhalten
  A.vor();
  const haupt = (vorab = false) => { fig.soll = A.l;
    rechne(z, { frage: (A.erst ? "Schritt 2 von 2: " : "") + A.frage, einheit: A.einheit || "", wert: A.l, offen: true, ok: A.ok, fehler: A.fehler, sonst: A.sonst, hilfen: A.hilfen, dann: (versuche, stufe) => {
      A.nach();
      if (stufe >= A.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Es gibt aber noch mehr Arten von Aufgaben, wenn du weitermachen magst.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
    if (vorab) { z.querySelector("input").value = k(A.l); z.querySelector("form").requestSubmit(); } };
  if (!A.erst) return haupt();
  fig.soll = A.erst.wert;
  rechne(z, { ...A.erst, offen: true, ok: "", dann: () => { const schon = nahe(lies(z.querySelector("input").value), A.l, 0) && A.l !== A.erst.wert; $("ueb-gegeben").innerHTML = `${A.text} <span class="gut">${A.erst.danach}</span>`; haupt(schon); if (!schon) z.querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.soll; // für tools/pruefen.mjs

/* ---------- Erwisch ihn ---------- */
regal($("b-erwisch-1"), { katalog: false, neben: { u: 1, liste: ZWEI }, masse: { schirmText: "2,25 m", brettText: "2,5 m" }, sag: "Professor Daumen steht am Boden und hält den Regenschirm hoch. Der Griff ist 2,25 Meter hoch, das Brett hängt in 2,5 Meter Höhe. Rechts stehen Tritt A mit 0,12 Meter und Tritt B mit 0,3 Meter." });
erwisch([["Mit Tritt A: 2,25 m + 0,12 m = 2,37 m", "Diese Zeile stimmt. 5 Hundertstel und 2 Hundertstel sind 7 Hundertstel, 2 Zehntel und 1 Zehntel sind 3 Zehntel."], ["Mit Tritt B: 2,25 m + 0,3 m = 2,28 m", null], ["2,37 m ist mehr als 2,28 m.", "Dieser Vergleich stimmt: 3 Zehntel sind mehr als 2 Zehntel. Schau, woher die Zahlen kommen."], ["Also nehme ich Tritt A.", "Das ist die falsche Wahl, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 2: "Mit Tritt B: 2,25 m + 0,30 m. Die 3 Zehntel kommen zu den 2 Zehnteln.", 3: 0, 4: "" }, tipp: "Schreib die Zahlen Komma unter Komma. An welche Stelle gehört die 3 von 0,3?", ok: "Die 3 in 0,3 sind Zehntel. Er hat sie zu den Hundertsteln gezählt: 5 + 3 = 8. Darum sah Tritt B bei ihm wie der schlechtere aus. Wie hoch er mit Tritt B wirklich kommt, rechnest du gleich aus." });
$("b-erwisch-2").dataset.unten = 1;
{ const s = $("b-erwisch-2"), A = .3 * M, B = t => { // Vorher steht er am Boden neben Tritt B, sonst sieht man schon, ob es reicht. Nach der Antwort steigt er hinauf.
    const u = t < 0 ? 0 : weich(t, 500, 1100), da = u === 1, add = e => (s.append(e), e);
    regal(s, { katalog: false, auf: da ? A : 0, hub: da ? 0 : A * Math.min(1, u * 2), neben: da ? null : { u: 1, liste: [[490 - 160 * u, .3]] }, masse: { brettText: "2,5 m", schirmText: u > 0 && !da ? "" : "2,25 m", zusammen: t > 2000 ? "2,55 m" : "" }, sag: t < 0 ? "Professor Daumen steht am Boden, mit dem Schirm kommt er 2,25 Meter hoch. Neben ihm steht Tritt B, 0,3 Meter hoch. Das Brett hängt in 2,5 Meter Höhe. Gesucht ist, wie hoch er auf Tritt B kommt." : "Professor Daumen steht auf Tritt B. Der Griff vom Schirm ist 2,55 Meter über dem Boden, etwas höher als das Brett." });
    if (u === 0 || da) { const x = da ? 400 : 560; mass(add, [x, BODEN], [x, BODEN - A], ""); s.lastChild.remove(); s.lastChild.remove(); add(txt(x + 16, BODEN - 22, "0,3 m", 32, "", "start")); }
    add(txt(566, -20, "Professor mit", 31)); add(txt(566, 16, "Schirm: 2,25 m", 31)); add(txt(566, 66, "Tritt B: 0,3 m", 31)); add(linie([440, 94], [692, 94], { stroke: "var(--text)", "stroke-width": 3 })); add(txt(566, 126, t > 2000 ? "zusammen: 2,55 m" : "zusammen: ? m", 31, LILA)); };
  B(-1);
  rechne($("a-erwisch-2"), { frage: "Wie viele Meter hoch kommt er mit dem Schirm, wenn er auf Tritt B steht? Gemessen wird ab dem Boden.", einheit: "m", wert: 2.55, ok: "2,25 + 0,30 = 2,55. Das ist mehr als 2,5, denn 2,5 ist 2,50. Er kommt an das Buch.",
    fehler: [{ wert: 2.28, text: "Das hat der Professor ausgerechnet. Die 3 in 0,3 sind aber Zehntel, keine Hundertstel. Schreib 0,30." }, { wert: 5.25, text: "Der Tritt ist 0,3 m hoch, nicht 3 m." }, { wert: 2.37, text: "Das ist die Höhe mit Tritt A. Gefragt ist Tritt B mit 0,3 m." }, { wert: 2.5, text: "In 2,5 m Höhe hängt das Brett. Gefragt ist, wie hoch er mit dem Schirm kommt." }, { wert: 1.95, text: "Du hast abgezogen. Er steht aber auf dem Tritt, also kommt er höher." }, { wert: 2.253, text: "Die 3 gehört zu den Zehnteln, nicht ganz ans Ende." }, { wert: 2.8, text: "Das wäre 2,5 + 0,3. Der Schirm reicht vom Tritt aus aber 2,25 m weit." }],
    sonst: "Zähl zusammen: 0,3 m Tritt und 2,25 m bis zum Griff vom Schirm.", hilfen: ["Schreib 0,3 als 0,30.", "Schreib 2,25 und 0,30 untereinander, Komma unter Komma.", "2,25 + 0,30 = 2,55."], dann: () => bewegung(s, 2400, B, 93) }); }
{ const s = $("szene-ende").appendChild(el("svg")); regal(s, { katalog: false, auf: .3 * M, leserBuch: true, schirm: false, gesicht: "verlegen", sag: "Professor Daumen steht auf dem höheren Tritt B und hält das rote Buch in der Hand. Darauf steht: Kommazahlen leicht gemacht. Das Brett hängt gerade, die anderen Bücher stehen alle noch." });
  $("blase-ende").textContent = "„Das hätte ich vorher gebraucht.“"; $("blase-ende").hidden = false; }

/* Rechnungen und „0,3 m“ brechen nicht mitten in der Zeile um */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d) ([+−·:=<]) (?=[\d?])/g, "$1\u00a0$2\u00a0").replace(/(\d) (?=(€|m²|cm|m|s|ct|Meter|Euro|Cent|Zehntel|Hundertstel|Tausendstel)(?![a-zäöü]))/g, "$1\u00a0").replace(/(\d)-(?=mal\b)/g, "$1\u2011").replace(/(Tritt) (?=[AB]\b)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
starten();

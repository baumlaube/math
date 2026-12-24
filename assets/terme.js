"use strict";
/* Lektion Terme. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: x und Kisten lila, Zahlen und Blöcke blau, x² orange, y grün. In einer Kiste liegen x Blöcke, wie auf der Waage in der Lektion Gleichungen.
   Jedes Bild ist eine Funktion von t: t < 0 heißt „Aufgabe noch offen“, danach läuft die Bewegung bis zum Endbild. */
const LILA = "var(--z)", BLAU = "var(--gross)", OR = "var(--klein)", GRUEN = "var(--gut)", TXT = "var(--text)", LEISE = "var(--leise)";
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, a = {}) => el("rect", { x, y, width: b, height: h, ...a });
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
const text = (add, x, y, t, g = 36, f = TXT, anker = "middle") => { const e = schrift([x, y], t, "", anker); e.style.fontSize = g + "px"; e.style.fill = f; return add(e); };
const nw = t => `<span class="nowrap">${t}</span>`;
const K = n => n < 0 ? `(${zahl(n)})` : zahl(n);

/* ---------- Terme lesen und vergleichen ----------
   Ein Term wird zu { "x": 5, "": 2 }: Vorzahl je Sorte. So gilt jede gleichwertige Schreibweise: 5x + 2, 2 + 5x, 5·x+2. */
const POT = { "²": "^2", "³": "^3" };
function putz(s) { return s.toLowerCase().replace(/[−–—‐‑]/g, "-").replace(/[·*×•⋅]/g, "*").replace(/÷/g, ":").replace(/[²³]/g, z => POT[z]).replace(/\s+/g, "").replace(/(\d),(\d)/g, "$1.$2").replace(/^.*=/, ""); }
function liesTerm(roh) { // null: kein Term
  const s = putz(roh); let i = 0; if (!s || /[^\dxy+\-*:\/^().]/.test(s)) return null;
  const mal = (a, b) => { const c = {}; for (const p in a) for (const q in b) { const k = [...p + q].sort().join(""); c[k] = (c[k] || 0) + a[p] * b[q]; } return c; };
  const plus = (a, b, v) => { const c = { ...a }; for (const q in b) c[q] = (c[q] || 0) + v * b[q]; return c; };
  const faktor = () => {
    let v; if (s[i] === "-" || s[i] === "+") { const m = s[i++] === "-" ? -1 : 1, f = faktor(); return f && mal({ "": m }, f); }
    if (s[i] === "(") { i++; v = summe(); if (!v || s[i++] !== ")") return null; }
    else if (/[xy]/.test(s[i] || "")) v = { [s[i++]]: 1 };
    else { const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) return null; i += m[0].length; v = { "": +m[0] }; }
    if (s[i] === "^") { const n = +s[++i]; if (!(n >= 1 && n <= 3)) return null; i++; let p = v; for (let k = 1; k < n; k++) p = mal(p, v); v = p; }
    return v;
  };
  const produkt = () => {
    let a = faktor(); while (a && i < s.length && !/[+\-)]/.test(s[i])) {
      if (s[i] === ":" || s[i] === "/") { i++; const b = faktor(); if (!b || Object.keys(b).some(k => k) || !b[""]) return null; a = mal(a, { "": 1 / b[""] }); }
      else { if (s[i] === "*") i++; const b = faktor(); a = b && mal(a, b); }
    } return a;
  };
  const summe = () => { let a = produkt(); while (a && (s[i] === "+" || s[i] === "-")) { const v = s[i++] === "-" ? -1 : 1, b = produkt(); if (!b) return null; a = plus(a, b, v); } return a; };
  const e = summe(); if (!e || i < s.length) return null;
  for (const k in e) { e[k] = Math.round(e[k] * 1e9) / 1e9; if (!e[k]) delete e[k]; } return e;
}
const gleichT = (a, b) => { const k = new Set([...Object.keys(a), ...Object.keys(b)]); return [...k].every(q => Math.abs((a[q] || 0) - (b[q] || 0)) < 1e-9); };
/* Zusammengefasst: jede Sorte steht nur einmal da, und in jedem Summanden ist höchstens eine Zahl und jeder Buchstabe einmal */
function aufgeraeumt(roh) {
  const t = putz(roh); if (/[()]/.test(t)) return false; const teile = t.replace(/^[+-]/, "").split(/[+-]/);
  return teile.length === Math.max(1, Object.keys(liesTerm(roh)).length) && teile.every(p => (p.match(/\d+(\.\d+)?/g) || []).length - (p.match(/\^/g) || []).length <= 1 && (p.match(/x/g) || []).length < 2 && (p.match(/y/g) || []).length < 2);
}
const wertVon = (e, o) => Object.entries(e).reduce((s, [k, v]) => s + v * [...k].reduce((p, c) => p * o[c], 1), 0);
const SORTE = { xx: "x²", x: "x", y: "y", "": "" }, REIHE = ["xx", "x", "y", ""];
function schoen(e) { // Vorzahlen als lesbarer Term
  const ks = [...REIHE.filter(k => e[k]), ...Object.keys(e).filter(k => !REIHE.includes(k))]; if (!ks.length) return "0";
  return ks.map((k, i) => { const v = e[k], b = Math.abs(v), n = SORTE[k] ?? k; return (i ? (v < 0 ? " − " : " + ") : v < 0 ? "−" : "") + (k && b === 1 ? "" : zahl(b)) + n; }).join("");
}

/* ---------- Aufgaben ---------- */
const F = (wert, t) => ({ wert, text: t });
const zeig = (aus, html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); };
function zahlAufgabe(ziel, o) {
  aufgabe(ziel, { einheit: "", tol: .001, ...o });
  if (o.minus) ziel.querySelector("input").setAttribute("inputmode", "text"); // Das Minus fehlt auf der Zahlentastatur vom Handy
}
/* Term eintippen. soll: Term als Text. fehler: [[falscher Term, Rückmeldung]]. von: Term aus der Aufgabe, damit wird bei falscher Eingabe die Probe gemacht. frei: muss nicht zusammengefasst sein. tasten: Zusatztaste */
const FINGER = matchMedia("(pointer:coarse)").matches;
function termAufgabe(ziel, { frage, soll, fehler = [], von = "", sonst, hilfen, ok, dann, offen = false, frei = false, taste = "·" }) {
  ziel.hidden = false; const T = ["7", "8", "9", "x", "4", "5", "6", "x²", "1", "2", "3", "+", "0", taste, "⌫", "−"], wie = { "⌫": "Zeichen löschen", "−": "Minus", "+": "Plus", "x²": "x Quadrat", "·": "Mal", ":": "Geteilt durch" };
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe"><input type="text" class="term" inputmode="${FINGER ? "none" : "text"}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dein Term">
    <span class="tasten">${T.map(t => `<button type="button"${/[xy]/.test(t) ? ' class="buchstabe"' : ""}${wie[t] ? ` aria-label="${wie[t]}"` : ""}>${t}</button>`).join("")}</span>
    <button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, feld = box.querySelector("input"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), S = liesTerm(soll);
  let versuche = 0, stufe = 0, zu = false;
  const hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""), mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  h.onclick = () => { mehr(); zeig(aus, hilfeText(), "hinweis"); };
  box.querySelectorAll(".tasten button").forEach(b => { b.onpointerdown = e => e.preventDefault(); // das Feld behält den Cursor
    b.onclick = () => { if (zu) return; feld.focus({ preventScroll: true }); let a = feld.selectionStart, z = feld.selectionEnd; const weg = b.textContent === "⌫"; if (weg && a === z && a) a--; feld.setRangeText(weg ? "" : b.textContent, a, z, "end"); }; });
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return; const roh = feld.value;
    if (/[xy]\d/i.test(roh.replace(/\s/g, ""))) return zeig(aus, "<p>Hinter dem Buchstaben steht eine Zahl. Meinst du x²? Dann nimm die Taste x². Eine Zahl, die mit x malgenommen wird, steht vor dem x.</p>", "hinweis");
    const n = liesTerm(roh); if (!n) return zeig(aus, "<p>Das kann ich nicht lesen. Ein Term sieht zum Beispiel so aus: 12x + 30.</p>", "hinweis");
    const gut = gleichT(n, S);
    if (gut && (frei || aufgeraeumt(roh))) {
      zu = true; feld.readOnly = true; box.classList.add("geloest"); box.querySelector(".haupt").hidden = h.hidden = box.querySelector(".tasten").hidden = true;
      zeig(aus, `<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
    }
    if (gut) return zeig(aus, /\(/.test(roh) ? "<p>Gut überlegt, der Term stimmt. Schreib ihn jetzt noch ohne Klammer und fass gleiche Sorten zusammen.</p>" : "<p>Gut überlegt, der Term stimmt. Du kannst ihn noch kürzer schreiben: Fass gleiche Sorten zusammen.</p>", "hinweis");
    versuche++; const f = fehler.find(([t]) => { const p = liesTerm(t); return !gleichT(p, S) && gleichT(n, p); });
    let t = `<p>${f ? f[1] : sonst}</p>`;
    if (von) { const V = liesTerm(von), o = [{ x: 10, y: 3 }, { x: 2, y: 5 }].find(w => Math.abs(wertVon(V, w) - wertVon(n, w)) > 1e-9); if (o) t += `<p>Probe mit x = ${o.x}${/y/.test(von) ? ` und y = ${o.y}` : ""}: Die Aufgabe ergibt ${zahl(wertVon(V, o))}, dein Term ergibt ${zahl(wertVon(n, o))}.</p>`; }
    if (versuche >= 2) { mehr(); t += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); }
    zeig(aus, t, "hinweis"); feld.select();
  };
}
function wahl(ziel, { frage, antworten, dann, offen }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"); let v = 0;
  antworten.forEach(([t, stimmt, r]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; zeig(aus, `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${r}</p>`, stimmt ? "ok" : "hinweis"); if (!stimmt) { v++; return; }
      box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (!offen) geloest(ziel, aus); dann && dann(v, 0); }; });
}
/* Mehrere Teile hintereinander im selben Kasten. Die Rückmeldung vom Teil davor bleibt darüber stehen. art: zahl, term oder wahl */
function folge(ziel, teile, { ende, offen = false, wort = "Teil" } = {}) {
  let nr = 0;
  (function zeigTeil(vorher) {
    const o = teile[nr], letzter = nr === teile.length - 1; ziel.akt = o;
    const dann = (v, s) => { o.dann?.(v, s); if (letzter) { ende && ende(v, s >= (o.hilfen?.length || 99)); return; } const alt = ziel.querySelector(".antwort").innerHTML; nr++; zeigTeil(alt); const r = ziel.closest(".seite").querySelector(".rahmen"); if (!r.classList.contains("klebt")) return inSicht(ziel); ziel.style.scrollMarginTop = r.offsetHeight + 12 + "px"; requestAnimationFrame(() => ziel.scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" })); };
    ({ zahl: zahlAufgabe, term: termAufgabe, wahl })[o.art](ziel, { ...o, frage: (teile.length > 1 ? `<small class="teil-nr">${wort} ${nr + 1} von ${teile.length}</small>` : "") + o.frage, offen: offen || !letzter, dann });
    if (vorher) { const d = document.createElement("div"); d.className = "vorab"; d.innerHTML = vorher; ziel.prepend(d); }
  })();
}
const offen = (id, sag, bild) => { $(id).setAttribute("aria-label", sag); bild(-1); };
const laeuft = (id, ms, bild, sag, links = null) => () => { if (sag) $(id).setAttribute("aria-label", sag); bewegung($(id), ms, bild, links); };

/* ---------- Bausteine der Bilder ---------- */
/* Term in Farbe */
function bunt(add, x, y, t, g = 60, anker = "middle") {
  const e = schrift([x, y], "", "", anker); e.style.fontSize = g + "px"; e.setAttribute("xml:space", "preserve");
  for (const [s] of t.matchAll(/\d*x²|\d*x|\d*y|\d+|\?|[^\dxy?]+/g)) { const a = el("tspan", {}, s.replace(/ /g, "\u00a0")); a.style.fill = /²/.test(s) ? OR : /x/.test(s) ? LILA : /y/.test(s) ? GRUEN : /\d/.test(s) ? BLAU : /\?/.test(s) ? LILA : TXT; e.append(a); }
  return add(e);
}
const KI = 66, BL = 25;
/* Kiste: x, y = links unten. innen: Text darauf, blocke: so viele Blöcke liegen sichtbar darin */
function kiste(add, x, y, { b = KI, h = KI - 8, innen = "x", px = 36, blocke = 0 } = {}) {
  const g = el("g"); g.append(rechteck(x, y - h, b, h, { rx: 4, fill: "#c99a5b", stroke: "#6b4720", "stroke-width": 3 }), rechteck(x + 6, y - h + 6, b - 12, h - 12, { rx: 3, fill: "#fff" }));
  if (blocke) { const s = Math.ceil(Math.sqrt(blocke)), k = Math.min((b - 16) / s, (h - 16) / Math.ceil(blocke / s)) - 2; for (let i = 0; i < blocke; i++) g.append(rechteck(x + (b - s * (k + 2)) / 2 + 1 + (i % s) * (k + 2), y - 9 - k - Math.floor(i / s) * (k + 2), k, k, { rx: 2, fill: "#3b7fc4", stroke: "#123f70", "stroke-width": 1.5 })); }
  else { const t = schrift([x + b / 2, y - h / 2 + 1], innen); t.style.cssText = `font-size:${px}px;fill:#8a1660;stroke:none`; g.append(t); }
  return add(g);
}
const block = (add, x, y, s = BL) => add(rechteck(x, y - s, s, s, { rx: 3, fill: "#3b7fc4", stroke: "#123f70", "stroke-width": 2 }));
/* n Kisten und k Blöcke nebeneinander, links bei x. Gibt das rechte Ende zurück. */
function reihe(add, x, y, n, k, o = {}) { for (let i = 0; i < n; i++) kiste(add, x + i * (KI + 5), y, o); x += n * (KI + 5) + (n && k ? 14 : 0); for (let i = 0; i < k; i++) block(add, x + i * (BL + 5), y); return x + k * (BL + 5); }
const breite = (n, k) => n * (KI + 5) + (n && k ? 14 : 0) + k * (BL + 5) - 5;

/* Karten mit Vorzeichen. zeilen: Reihenfolge nach dem Sortieren als [Nummer der Karte, neuer Text] */
const kfarbe = t => /²/.test(t) ? OR : /x/.test(t) ? LILA : /y/.test(t) ? GRUEN : BLAU;
const kbreit = (t, g) => t.replace(/ /g, "").length * g * .62 + 34;
function karteMit(add, x, y, t, g = 40) { const b = kbreit(t, g), r = el("g"); r.append(rechteck(x, y - 34, b, 68, { rx: 10, fill: "var(--papier)", stroke: kfarbe(t), "stroke-width": 4 })); add(r); bunt(e => (r.append(e), e), x + b / 2, y + 2, t, g); return r; }
function lage(texte, g = 40, luecke = 12) { const b = texte.map(t => kbreit(t, g)), ges = b.reduce((s, v) => s + v, 0) + luecke * (b.length - 1); let x = 360 - ges / 2; return b.map(v => { const a = x; x += v + luecke; return a; }); }
function kartenBild(svg, karten, sortiert, ergebnis) {
  const X = lage(karten), Y = lage(sortiert.map(s => s[1]));
  const f = t => {
    const add = leeren(svg, 270); karten.forEach((k, i) => karteMit(add, X[i], 48, k));
    sortiert.forEach(([nr, neu], i) => { const u = weich(t, 300 + i * 450, 700); if (t >= 0 && u > 0) { const c = karteMit(add, Y[i], 138, u > .5 ? neu : karten[nr]); c.setAttribute("transform", `translate(${(X[nr] - Y[i]) * (1 - u)} ${-90 * (1 - u)})`); } });
    const da = weich(t, 700 + sortiert.length * 450, 500); if (da) zeigt(bunt(add, 360, 228, "= " + ergebnis, 60), da); else bunt(add, 360, 228, f.frage || "= ?", (f.frage || "").length > 12 ? 40 : 60);
  }; return f;
}
/* Zettel mit Preisen */
function zettel(add, zeilen, summe, h) {
  add(rechteck(90, 12, 540, h - 24, { rx: 8, fill: "var(--papier)", stroke: LEISE, "stroke-width": 3 }));
  zeilen.forEach(([a, b], i) => { const y = 54 + i * 58; text(add, 122, y, a, 36, TXT, "start"); bunt(add, 598, y, b, 38, "end"); });
  if (summe) { const y = 54 + zeilen.length * 58; add(linie([122, y - 26], [598, y - 26], { stroke: TXT, "stroke-width": 3 })); text(add, 122, y + 16, "zusammen", 36, TXT, "start"); return bunt(add, 598, y + 16, summe, 42, "end"); }
}
/* Maß mit Pfeilen: waagrecht (a[1] = b[1]) oder senkrecht */
function mass(add, a, b, t, f = TXT, g = 36, seite = 1) {
  const senk = a[0] === b[0], k = 9; add(linie(a, b, { stroke: f, "stroke-width": 4 }));
  for (const p of [a, b]) add(linie(senk ? [p[0] - k, p[1]] : [p[0], p[1] - k], senk ? [p[0] + k, p[1]] : [p[0], p[1] + k], { stroke: f, "stroke-width": 4 }));
  return senk ? text(add, a[0] + 16 * seite, (a[1] + b[1]) / 2, t, g, f, seite > 0 ? "start" : "end") : text(add, (a[0] + b[0]) / 2, a[1] + 28 * seite, t, g, f);
}

/* ---------- Der Turm: 1 cm sind 1,1 Punkte, Boden bei y = 420 ---------- */
const CM = 1.1, BODEN = 420, TX = 404, TB = 126, OBEN = BODEN - 200 * CM, BR = 8, TURM = BODEN - 3 * 40 * CM - 2 * BR, PG = 1.17; // Bretter sind 8 statt 1,1 Punkte dick, sonst sieht man sie nicht
const brett = (add, y, dx = 0) => add(rechteck(TX - 6 + dx, y - BR + 1, TB + 12, BR - 1.5, { rx: 1, fill: "#d9a45f", stroke: "#3b2410", "stroke-width": 2 }));
/* o: kisten, bretter, kopf: das Maß am Baumhaus zeigen, innen: Schrift auf den Kisten, leiter */
function wald(add, { kisten = 3, bretter = 2, masse = false, innen = "40 cm", leiter = true } = {}) {
  add(rechteck(0, 0, 720, 460, { fill: "#cdeafc" })); add(rechteck(0, BODEN, 720, 40, { fill: "#8cc36c" }));
  add(el("path", { d: "M88 420Q104 300 98 60H146Q140 300 160 420Z", fill: "#7a4b2a" }));
  for (const [x, y, r] of [[60, 44, 58], [122, 20, 70], [190, 46, 54]]) add(el("circle", { cx: x, cy: y, r, fill: "#2f7d46" }));
  add(el("path", { d: `M140 ${OBEN + 70}L196 ${OBEN + 8}M106 ${OBEN + 92}L40 ${OBEN + 8}`, stroke: "#6b4720", "stroke-width": 9 }));
  add(rechteck(14, OBEN, 380, 13, { fill: "#b98547", stroke: "#6b4720", "stroke-width": 3 }));
  for (const x of [22, 70, 180, 228]) add(linie([x, OBEN - 2], [x, OBEN - 44], { stroke: "#6b4720", "stroke-width": 6 })); add(linie([18, OBEN - 44], [86, OBEN - 44], { stroke: "#6b4720", "stroke-width": 6 })); add(linie([160, OBEN - 44], [232, OBEN - 44], { stroke: "#6b4720", "stroke-width": 6 }));
  const oben = BODEN - kisten * 40 * CM - bretter * BR;
  if (leiter) { const p = [TX + TB + 8, oben + 30], q = [TX + TB + 70, BODEN]; for (const d of [0, 20]) add(linie([p[0] + d, p[1]], [q[0] + d, q[1]], { stroke: "#a8743c", "stroke-width": 6 })); for (let i = 1; i < 7; i++) { const u = i / 7, x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u; add(linie([x, y], [x + 20, y], { stroke: "#a8743c", "stroke-width": 5 })); } }
  for (let i = 0; i < kisten; i++) kiste(add, TX, BODEN - i * 40 * CM, { b: TB, h: 40 * CM - 1, innen, px: 31 });
  for (let i = 0; i < bretter; i++) brett(add, BODEN - kisten * 40 * CM - i * BR, i ? 4 : -4);
  if (masse) { mass(add, [214, OBEN], [214, BODEN], "200 cm", TXT, 36); }
  return oben;
}
/* Torte: Ursprung unten in der Mitte vom Teller */
function torte(add, x, y, w = 0, k = 1) {
  const g = el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${k})` }), r = (a, b, c, h, f) => g.append(rechteck(a, b, c, h, { rx: 4, fill: f, stroke: "#6b2c3d", "stroke-width": 2.5 }));
  g.append(el("ellipse", { cx: 0, cy: -2, rx: 36, ry: 5, fill: "#fff", stroke: "#625d55", "stroke-width": 2.5 })); r(-28, -30, 56, 26, "#f7c6d3"); r(-22, -54, 44, 24, "#fff4dc"); r(-15, -76, 30, 22, "#f7c6d3"); g.append(el("circle", { cx: 0, cy: -81, r: 6, fill: "#c22a22", stroke: "#6b1d1d", "stroke-width": 2 })); return add(g);
}
function prof(add, x, y, h = "steht", { w = 0, k = PG, blick = 1 } = {}) { const g = el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${k * blick} ${k})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(h); return add(g); }
const TRAEGT = { arm: [52, 118, 1], arm2: [66, 112, 1], vorn: true }, mitTorte = (add, x, y, s) => { prof(add, x, y, ["steht", { ...TRAEGT, ...(s === undefined ? {} : { schritt: s }) }]); torte(add, x - 58, y - 88 * PG, 0, 1); };
/* Endbild: Er steht vor der Kante, die Torte sitzt auf dem Kopf */
function gestossen(add, w = 0) { prof(add, 407, TURM, ["steht", { arm: [40, 70], arm2: [-20, -4], gesicht: "verlegen" }], { w }); torte(add, 409 + 2 * w, TURM - 137 * PG, -7 + 3 * w, .92); add(el("path", { d: `M${383 + w} ${TURM - 134 * PG}q8 22 14 2q6 34 13 4q7 20 13 -2`, fill: "#fff4dc", stroke: "#6b2c3d", "stroke-width": 2 })); }
const bretterText = add => { const x = TX + TB + 32; text(add, x, TURM - 32, "2 Bretter,", 30, "#24221f", "start"); text(add, x, TURM + 2, "je 1 cm", 30, "#24221f", "start"); add(el("path", { d: `M${x - 5} ${TURM + 5}H${TX + TB + 13}m9 -7l-9 7l9 7`, fill: "none", stroke: "#24221f", "stroke-width": 3 })); };
const turmEnde = add => { wald(add, { masse: true }); gestossen(add); bretterText(add); };
/* Denkblase: 3 Kisten und 2 Bretter. Wie hoch wird der Turm? */
const TURM_BLASE = { x: 424, y: -166, b: 290, h: 254, kopf: [458, 146] };
const wieHoch = g => {
  for (const i of [0, 1, 2]) { g.append(rechteck(474, 6 - i * 46, 116, 44, { rx: 3, fill: "#f3d9a8", stroke: "#3b2410", "stroke-width": 5 })); denkText(g, 532, 29 - i * 46, "40", 34); }
  for (const i of [0, 1]) g.append(rechteck(466, -98 - i * 12, 132, 10, { fill: "#d9a45f", stroke: "#3b2410", "stroke-width": 3 }));
  g.append(el("path", { d: "M618 -110V50M608 -110H628M608 50H628", stroke: "#24221f", "stroke-width": 5 })); denkText(g, 658, -30, "?", 92, DENKFRAGE); };
const allesKisten = g => { denkText(g, 569, -76, "3 + 2 = 5", 48); denkText(g, 569, 0, "5 · 40", 58, "#b84a00"); }; // sein Denkfehler: zählt Bretter wie Kisten
async function szeneTurm(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; }; blase.hidden = true;
  ziel.innerHTML = '<svg class="hell" role="img" aria-label="Neben einem Baumhaus in 200 cm Höhe stehen 3 Kisten übereinander, jede 40 cm hoch. Professor Daumen denkt an einen Turm aus 3 Kisten und 2 Brettern mit einem Fragezeichen: Wie hoch wird er? Dann denkt er: 3 plus 2 gleich 5, und 5 mal 40. Er legt 2 dünne Bretter auf die Kisten. Er steigt mit einer hohen Torte auf den Turm und geht los. Der Turm ist viel niedriger als das Baumhaus. Er stößt gegen die Kante, und die Torte landet auf seinem Kopf. In der Denkblase steht wieder die Frage."></svg>';
  const svg = ziel.firstChild, bild = f => { f(leeren(svg, 460)); denkRaum(svg, 176, "#cdeafc"); }, zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); if (alt()) return g(); bild(add => f(add, u)); u < 1 ? requestAnimationFrame(s) : g(); })(t0); });
  const schluss = "„Der Baum ist gewachsen!“";
  if (ruhig) { bild(turmEnde); denkBlase(svg, TURM_BLASE, wieHoch); sag(schluss); return fertig(); }
  const zeigArm = u => ["steht", { arm: [14 + 90 * Math.sin(u * Math.PI), 2 + 120 * Math.sin(u * Math.PI)] }];
  bild(add => { wald(add, { bretter: 0, masse: true, leiter: false }); prof(add, 655, BODEN, ["steht", { arm: [40, 150] }]); for (const i of [0, 1]) brett(add, BODEN - i * BR, 128); }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { ...TURM_BLASE, kopf: [646, 224] }, wieHoch, allesKisten); if (alt()) return;
  sag("„5 mal 40 cm sind 200 cm. Das passt.“");
  for (const n of [0, 1]) { await zeit(700, (add, u) => { wald(add, { bretter: n, masse: true, leiter: false }); if (!n) brett(add, BODEN, 128); prof(add, 655, BODEN, zeigArm(u)); const e = brett(add, 0), v = u * u * (3 - 2 * u); e.setAttribute("transform", `translate(${128 * (1 - v)} ${BODEN - (1 - n) * BR * (1 - v) - (3 * 40 * CM + n * BR) * v - 60 * Math.sin(v * Math.PI)})`); }); if (alt()) return; }
  bild(add => { wald(add, { masse: true, leiter: false }); prof(add, 655, BODEN, "stolz"); }); await warte(500); if (alt()) return; blase.hidden = true;
  const auf = [[655, BODEN], [610, BODEN], [540, TURM + 6], [512, TURM]];
  await zeit(1300, (add, u) => { wald(add, { masse: true }); const i = u < .25 ? 0 : u < .85 ? 1 : 2, v = i === 0 ? u / .25 : i === 1 ? (u - .25) / .6 : (u - .85) / .15; const [x, y] = misch(auf[i], auf[i + 1], v); mitTorte(add, x, y, u * 22); }); if (alt()) return;
  await zeit(800, (add, u) => { wald(add, { masse: true }); mitTorte(add, 512 - 105 * u, TURM, u * 12); }); if (alt()) return;
  await zeit(650, (add, u) => { wald(add, { masse: true }); prof(add, 407, TURM, ["steht", { arm: [60 + 30 * u, 118], arm2: [-60, -100], gesicht: "erschrocken" }], { w: -9 * Math.sin(u * Math.PI) }); const v = u; torte(add, 349 + 60 * v, TURM - 88 * PG - 49 * PG * v - 26 * Math.sin(v * Math.PI), 353 * v, 1 - .08 * v); }); if (alt()) return;
  await zeit(350, (add, u) => { wald(add, { masse: true }); gestossen(add, 5 * Math.sin(u * 9) * (1 - u)); }); if (alt()) return;
  bild(turmEnde); sag(schluss); await denkBlende(denkBlase(svg, TURM_BLASE, wieHoch), 0, 1); await warte(1300); if (!alt()) fertig();
}
function szeneEndeTurm() {
  const svg = $("szene-ende").appendChild(el("svg", { class: "hell", role: "img", "aria-label": "Jetzt stehen 5 Kisten übereinander, der Turm ist so hoch wie das Baumhaus. Professor Daumen steht stolz im Baumhaus. Unten auf der Wiese steht noch die neue Torte, eine Ente frisst davon." })), add = leeren(svg, 460);
  wald(add, { kisten: 5, bretter: 0, masse: true }); prof(add, 318, OBEN, "stolz"); torte(add, 650, BODEN + 8, 0, .9);
  const e = el("g", { transform: "translate(690 424) scale(1.3)" }); e.innerHTML = '<ellipse cx="0" cy="-8" rx="15" ry="9" fill="#f7c600"/><circle cx="-11" cy="-19" r="8" fill="#f7c600"/><path d="M-18-20l-9 2l9 4z" fill="#e8730c"/><circle cx="-13" cy="-21" r="1.6"/><path d="M-3 0v5M4 0v5" stroke="#e8730c" stroke-width="2.5"/>'; add(e);
  $("blase-ende").textContent = "Professor Daumen: „5 Kisten, 200 cm. Jetzt passt es. Nur der Kuchen steht noch unten.“"; $("blase-ende").hidden = false;
}

/* ---------- 1 Der Turm ---------- */
offen("b-turm-1", "Links ein Baumhaus in 200 cm Höhe. Daneben ein Turm aus 3 Kisten, jede 40 cm hoch, und 2 Brettern, jedes 1 cm dick. Der Professor steht darauf und stößt mit dem Bauch gegen die Kante. Die Torte sitzt auf seinem Kopf.", () => turmEnde(leeren($("b-turm-1"), 460)));
folge($("a-turm-1"), [{ art: "wahl", frage: "Warum ist der Turm zu niedrig?", antworten: [
  ["5 · 40 ist nicht 200.", false, "Doch, 5 · 40 = 200 stimmt. Schau, was er mit 40 cm malgenommen hat."],
  ["Er hat die Bretter so gerechnet, als wären sie Kisten.", true, "Mit 5 · 40 cm rechnet er jedes Brett so hoch wie eine Kiste. Ein Brett ist aber nur 1 cm dick. Richtig ist 3 · 40 cm + 2 · 1 cm. Wie hoch das ist, rechnest du am Ende aus."],
  ["Die Kisten sind verschieden hoch.", false, "Alle 3 Kisten sind 40 cm hoch. Das steht auch im Bild."]] }]);
beimZeigen["turm-1"] = einmal(filmBuehne($("turm-1"), szeneTurm));

/* ---------- 2 Wozu x? ---------- */
const preisBild = (p, s) => { const add = leeren($("b-preis"), 230); zettel(add, [["3 Pizzen", `je ${p} €`], ["Lieferung", "2 €"]], s, 230); };
offen("b-preis", "Zettel vom Pizzadienst: 3 Pizzen, je 8 Euro. Lieferung 2 Euro. Zusammen: Fragezeichen.", () => preisBild("8", "?"));
folge($("a-preis"), [
  { art: "zahl", frage: "Heute kostet eine Pizza 8 €. Wie viel bezahlst du zusammen?", einheit: "€", wert: 26, ok: "3 · 8 = 24, dazu 2 € Lieferung: 26 €.", dann: () => preisBild("x", "?"),
    fehler: [F(40, "Du hast 5 · 8 gerechnet. Es sind aber nur 3 Pizzen. Die 2 sind 2 € für die Lieferung."), F(30, "Du hast die Lieferung für jede Pizza bezahlt. Sie kostet nur einmal 2 €."), F(24, "24 € kosten die Pizzen. Die Lieferung fehlt noch."), F(10, "Du hast nur eine Pizza gerechnet. Es sind 3."), F(13, "Du hast alles zusammengezählt. 3 ist aber die Anzahl der Pizzen, also mal.")],
    sonst: "Rechne zuerst, was die 3 Pizzen kosten.", hilfen: ["3 Pizzen zu je 8 €: 3 · 8 = 24.", "Dazu kommt einmal die Lieferung.", "24 + 2 = 26."] },
  { art: "wahl", frage: "Nächste Woche kostet eine Pizza vielleicht 9 € oder 10 €. Den Preis, der sich ändert, nennen wir x. Welche Rechnung passt zu jedem Preis?", antworten: [
    ["3 · 8 + 2", false, "Das passt nur, wenn eine Pizza 8 € kostet. Der Preis soll sich aber ändern dürfen."],
    ["5 · x", false, "Hier würdest du 5 Pizzen bezahlen. Es sind 3 Pizzen und 2 € für die Lieferung."],
    ["3 · x + 2", true, "3-mal der Preis, dazu 2 €. Das x hält den Platz frei. Wenn du den Preis kennst, setzt du ihn für x ein. Kürzer schreibt man 3x + 2."],
    ["3 + x + 2", false, "Hier bezahlst du nur eine Pizza und dazu noch 3 €. Es sind 3 Pizzen, also 3-mal der Preis."]],
    dann: () => { $("b-preis").setAttribute("aria-label", "Der Preis wechselt: 3 mal 8 plus 2, 3 mal 9 plus 2, 3 mal 10 plus 2. Für jeden Preis x gilt 3 mal x plus 2, kurz 3x + 2.");
      mitTipp($("b-preis"), [["8", "Preis: 9 €"], ["9", "Preis: 10 €"], ["10", "Für jeden Preis: x"]].map(([p, w]) => [100, () => preisBild(p, `3 · ${p} + 2`), w]).concat([[2800, t => preisBild("x", t < 2800 ? "3 · x + 2" : "3x + 2")]]), 6); } }]);

const SX = 360 - breite(3, 2) / 2;
const setz1 = t => { const add = leeren($("b-setz-1"), 262), auf = t >= 700; bunt(add, 360, 46, "3x + 2", 60); reihe(add, SX, 162, 3, 2, { blocke: auf ? 4 : 0 });
  if (auf) { for (let i = 0; i < 3; i++) zeigt(text(add, SX + i * (KI + 5) + KI / 2, 184, "4", 34, LILA), weich(t, 900 + i * 300, 300)); } const u = weich(t, 1900, 400); if (u) zeigt(bunt(add, 360, 232, "3 · 4 + 2 = 14", 42), u); else text(add, 360, 222, "x = 4", 42, LILA); };
offen("b-setz-1", "Drei Kisten mit der Aufschrift x und zwei einzelne Blöcke. x ist 4.", setz1);
folge($("a-setz-1"), [{ art: "zahl", frage: "In jeder Kiste liegen 4 Blöcke. Wie viele Blöcke sind es zusammen?", wert: 14, ok: "Setz 4 für x ein: 3 · 4 + 2 = 12 + 2 = 14.", dann: laeuft("b-setz-1", 2400, setz1, "Die Kisten sind offen. In jeder liegen 4 Blöcke. 3 mal 4 plus 2 ist 14."),
  fehler: [F(36, "Du hast 34 + 2 gerechnet. 3x heißt aber 3 · x, also 3 · 4. Die 4 kommt nicht hinter die 3."), F(34, "3x heißt nicht 34. Es heißt 3 · x, also 3 · 4."), F(20, "Du hast 5 · 4 gerechnet. Die 2 Blöcke liegen aber einzeln da, in ihnen steckt nichts."), F(18, "Punkt vor Strich: erst 3 · 4, dann + 2. Die 2 einzelnen Blöcke gibt es nur einmal."), F(9, "Du hast 3 + 4 + 2 gerechnet. 3x heißt aber 3 mal x: drei volle Kisten."), F(12, "12 Blöcke liegen in den Kisten. Die 2 einzelnen fehlen noch.")],
  sonst: "In jeder der 3 Kisten liegen 4 Blöcke. Dazu kommen 2 einzelne.", hilfen: ["3x heißt 3 · x. Setz für x die 4 ein: 3 · 4.", "3 · 4 = 12. Jetzt noch die 2 einzelnen Blöcke.", "12 + 2 = 14."] }]);

/* Einsetzen: Die Zahl wandert in die Lücke */
function einBild(svg, stuecke, wert, kopf, fertig) { // stuecke: Texte, "□" = Lücke
  const g = 60, w = s => s === "□" ? 122 : s.length * 30, ges = stuecke.reduce((a, s) => a + w(s), 0);
  return t => { const add = leeren(svg, 250); bunt(add, 360, 44, kopf, 50); let x = 360 - ges / 2, i = 0;
    for (const s of stuecke) { const m = x + w(s) / 2; if (s === "□") { add(rechteck(x + 5, 98, 112, 72, { rx: 8, fill: "none", stroke: LILA, "stroke-width": 4, "stroke-dasharray": "9 7" })); const u = weich(t, 200 + i * 400, 700); if (wert < 0) for (const [z, d] of [["(", -43], [")", 43]]) text(add, m + d, 134, z, 48, LILA); if (t >= 0 && u) text(add, 360 + (m - 360) * u, 222 - 86 * u, zahl(wert), 34 + 14 * u, LILA); i++; } else if (s === "2 · ") text(add, m, 136, s, g, LILA); else bunt(add, m, 136, s, g); x += w(s); }
    const u = weich(t, 1300 + i * 400, 400); if (u) zeigt(bunt(add, 360, 222, fertig, 46), u); else if (t < 0) text(add, 360, 222, `x = ${zahl(wert)}`, 46, LILA); };
}
const setz2 = einBild($("b-setz-2"), ["2 · ", "□", " + 7"], -3, "2x + 7", "= −6 + 7 = 1");
offen("b-setz-2", "Der Term 2x + 7. Darunter 2 mal eine Lücke plus 7. Für x wird −3 eingesetzt.", setz2);
folge($("a-setz-2"), [{ art: "zahl", minus: true, frage: "Setz −3 für x ein. Was kommt heraus?", wert: 1, ok: "2 · (−3) = −6, und −6 + 7 = 1.", dann: laeuft("b-setz-2", 2200, setz2, "2 mal minus 3 plus 7 ist gleich minus 6 plus 7, das ist 1."),
  fehler: [F(13, "Du hast mit 3 statt mit −3 gerechnet: 2 · 3 + 7. Das Minus gehört mit in die Klammer."), F(-13, "2 · (−3) = −6 stimmt. Dann kommen aber 7 dazu: Von −6 geht es 7 nach rechts."), F(-1, "Fast. 2 · (−3) = −6. Von −6 gehst du 7 nach rechts und kommst über die 0."), F(6, "Du hast 2 − 3 + 7 gerechnet. 2x heißt aber 2 mal x: 2 · (−3)."), F(8, "Du hast erst −3 + 7 gerechnet. Punkt vor Strich: erst 2 · (−3)."), F(-6, "−6 ist 2 · (−3). Jetzt noch + 7."), F(-16, "Du hast die Zahlen nebeneinander geschrieben. 2x heißt 2 mal x: 2 · (−3).")],
  sonst: "Rechne zuerst 2 · (−3), dann + 7.", hilfen: ["2x heißt 2 · x. Mit −3 steht da: 2 · (−3) + 7.", "Punkt vor Strich: 2 · (−3) = −6.", "Von −6 gehst du 7 nach rechts: −6 + 7 = 1."] }]);

const setz3a = einBild($("b-setz-3"), ["□", " · ", "□"], 4, "x² = x · x", "= 16"), setz3b = einBild($("b-setz-3"), ["□", " · ", "□"], -3, "x² = x · x", "= 9");
offen("b-setz-3", "x² ist x mal x. Zwei Lücken mit einem Malzeichen dazwischen. x ist 4.", setz3a);
folge($("a-setz-3"), [
  { art: "zahl", frage: "Wie viel ist x² für x = 4?", wert: 16, ok: "4 · 4 = 16.", dann: () => { $("b-setz-3").setAttribute("aria-label", "x² ist x mal x. Zwei Lücken mit einem Malzeichen dazwischen. x ist −3."); setz3b(-1); }, fehler: [F(8, "Du hast 4 · 2 gerechnet. Die kleine 2 heißt aber: mal sich selbst, also 4 · 4."), F(6, "Du hast 4 + 2 gerechnet. Die kleine 2 heißt: mal sich selbst, also 4 · 4."), F(42, "Die kleine 2 wird nicht angehängt. Sie heißt: mal sich selbst, also 4 · 4.")], sonst: "x² heißt x · x. In beide Lücken kommt die 4.", hilfen: ["In beide Lücken kommt die 4.", "4 · 4 = 16."] },
  { art: "zahl", minus: true, frage: "Wie viel ist x² für x = −3?", wert: 9, ok: "(−3) · (−3) = 9. Minus mal minus ergibt plus.", dann: laeuft("b-setz-3", 2600, setz3b, "Minus 3 mal minus 3 ist 9."), fehler: [F(-9, "In beide Lücken kommt −3, mit Minus. Was ergibt minus mal minus?"), F(-6, "Du hast 2 · (−3) gerechnet. x² heißt aber x · x."), F(6, "Du hast mit 2 malgenommen. x² heißt aber x · x.")], sonst: "In beide Lücken kommt die −3, jedes Mal mit Klammer.", hilfen: ["In beide Lücken kommt −3: (−3) · (−3).", "Minus mal minus ergibt plus.", "(−3) · (−3) = 9."] }]);

/* ---------- 3 Text und Term ---------- */
const WORTE = [["3 mehr als x", "x + 3"], ["das Dreifache von x", "3x"], ["5 weniger als x", "x − 5"], ["halb so viel wie x", "x : 2"]];
let wortNr = 0;
function wortBild(t = -1) { const add = leeren($("b-wort-1"), 290); WORTE.forEach(([w, r], i) => { const y = 42 + i * 68, dran = i === wortNr, da = i < wortNr; if (dran) add(rechteck(8, y - 31, 704, 62, { rx: 10, fill: "var(--tipp)", stroke: LILA, "stroke-width": 3 })); text(add, 30, y, w, 37, TXT, "start"); add(rechteck(500, y - 25, 190, 50, { rx: 8, fill: "var(--papier)", stroke: da ? GRUEN : LEISE, "stroke-width": 3 })); bunt(add, 595, y + 1, da ? r : dran ? "?" : "", 38); }); $("b-wort-1").setAttribute("aria-label", WORTE.map(([w, r], i) => `${w}: ${i < wortNr ? r : "noch offen"}`).join(". ")); }
wortBild();
{ const HEISST = { "x + 3": "Zu x kommen 3 dazu", "3x": "3 mal x", "x − 5": "Von x gehen 5 weg", "5 − x": "Von der 5 geht x weg", "x : 2": "x wird durch 2 geteilt", "2x": "2 mal x" }, WARUM = ["Zu x kommen 3 dazu.", "Das Dreifache heißt: mal 3. 3x ist kurz für 3 · x.", "Du fängst bei x an und nimmst 5 weg.", "Die Hälfte heißt: durch 2 teilen."];
  const z = $("a-wort-1"); z.innerHTML = '<div class="aufgabe"><p></p><div class="karten"></div><div class="antwort" role="status"></div></div>'; const box = z.firstChild, aus = box.querySelector(".antwort"), frage = () => { box.firstChild.textContent = `Tipp den Term an: „${WORTE[wortNr][0]}“`; }; frage();
  for (const t of ["3x", "x − 5", "x : 2", "x + 3", "5 − x", "2x"]) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".karten").append(b);
    b.onclick = () => { if (wortNr >= 4) return; const [w, r] = WORTE[wortNr];
      if (t !== r) return zeig(aus, `<p>${t} heißt: ${HEISST[t]}. Gesucht ist „${w}“.</p>`, "hinweis");
      b.classList.add("war"); const warum = WARUM[wortNr]; wortNr++; wortBild(); if (wortNr < 4) { frage(); return zeig(aus, `<p><strong>Richtig.</strong> ${warum}</p>`, "ok"); }
      box.classList.add("geloest"); zeig(aus, `<p><strong>Richtig.</strong> ${warum} Übrig bleiben 5 − x und 2x. 5 − x ist etwas anderes als x − 5: Bei Minus kommt es auf die Reihenfolge an.</p>`, "ok"); geloest(z, aus); }; } }

function person(add, x, h, haar, kleid, stock = false) { // Boden bei 236, h in Punkten
  const y = 236 - h, r = h * .13; add(el("path", { d: `M${x - r * 1.1} ${y + 2.2 * r}h${2.2 * r}l${r * .7} ${h * .42}h${-3.6 * r}z`, fill: kleid, stroke: "#3b2c21", "stroke-width": 2.5 }));
  for (const d of [-.6, .6]) add(linie([x + d * r, y + 2.2 * r + h * .42], [x + d * r, 234], { stroke: "#37312e", "stroke-width": 7 })); add(el("circle", { cx: x, cy: y + r, r, fill: "#f2c6a0", stroke: "#3b2c21", "stroke-width": 2.5 }));
  add(el("path", { d: `M${x - r} ${y + r}A${r} ${r} 0 0 1 ${x + r} ${y + r}Q${x} ${y + r * .3} ${x - r} ${y + r}Z`, fill: haar, stroke: "#3b2c21", "stroke-width": 2 })); if (stock) add(el("path", { d: `M${x + r * 2.4} 234V${y + h * .5}q0 -12 -12 -12`, fill: "none", stroke: "#7a4b2a", "stroke-width": 5, "stroke-linecap": "round" })); for (const d of [-.35, .35]) add(el("circle", { cx: x + d * r, cy: y + r * 1.1, r: 2.4, fill: "#24221f" }));
}
let alter = ["?", ""];
const alterBild = () => { const add = leeren($("b-wort-2"), 340); add(linie([20, 236], [700, 236], { stroke: LEISE, "stroke-width": 3 })); person(add, 130, 150, "#7a4b2a", "#b5648f"); person(add, 350, 122, "#7a4b2a", "#3b7fc4"); person(add, 580, 164, "#e4e0d8", "#5f8f45", true);
  for (const [x, n, a] of [[130, "Lena", "x"], [350, "Bruder", alter[0]], [580, "Oma", alter[1]]]) { text(add, x, 262, n, 34); if (a) bunt(add, x, 308, a, 44); } };
offen("b-wort-2", "Lena ist x Jahre alt. Neben ihr stehen ihr kleiner Bruder und ihre Oma. Gesucht ist ein Term für ihr Alter.", alterBild);
folge($("a-wort-2"), [
  { art: "term", frage: "Ihr Bruder ist 4 Jahre jünger als Lena. Schreib sein Alter mit x.", soll: "x-4", frei: true, ok: "4 Jahre jünger heißt: 4 weniger als x. Ist Lena 12, dann ist er 12 − 4 = 8.", dann: () => { alter = ["x − 4", "?"]; alterBild(); },
    fehler: [["4-x", "Damit ziehst du Lenas Alter von 4 ab. Ist Lena 12, wäre das 4 − 12. Fang bei Lenas Alter an."], ["x+4", "Dann wäre er 4 Jahre älter als Lena. Er ist aber jünger."], ["4x", "4x heißt 4-mal so alt wie Lena."], ["-4x", "Das heißt −4 mal x. Du willst aber von x 4 abziehen."], ["x", "x ist Lenas Alter. Er ist 4 Jahre jünger."], ["8", "Lenas Alter kennst du nicht. Schreib einen Term mit x."]],
    sonst: "Fang bei Lenas Alter x an. Was musst du tun, damit es 4 Jahre weniger sind?", hilfen: ["Stell dir vor, Lena ist 12. Dann rechnest du 12 − 4.", "Jetzt steht x an der Stelle von der 12.", "x − 4."] },
  { art: "term", frage: "Lenas Oma: Nimm Lenas Alter mal 5, dann zähl 2 dazu. Schreib das Alter der Oma mit x.", soll: "5x+2", frei: true, ok: "Mal 5 ist 5x, dazu 2: 5x + 2. Ist Lena 12, dann ist die Oma 5 · 12 + 2 = 62.", dann: () => { alter = ["x − 4", "5x + 2"]; alterBild(); },
    fehler: [["7x", "7x wäre Lenas Alter mal 7. Die 2 Jahre kommen aber nur einmal dazu, sie werden nicht mit x malgenommen."], ["2x+5", "Hier sind 2 und 5 vertauscht. Lenas Alter wird mal 5 genommen."], ["x+7", "Du hast 5 und 2 dazugezählt. Lenas Alter wird aber mal 5 genommen."], ["5x", "Mal 5 stimmt. Jetzt kommen noch 2 Jahre dazu."], ["10x", "Du hast auch mit 2 malgenommen. Die 2 wird dazugezählt."], ["5x+10", "Du hast erst 2 dazugezählt und dann mal 5 genommen. Die Reihenfolge ist: erst mal 5, dann + 2."], ["62", "Lenas Alter kennst du nicht. Schreib einen Term mit x."]],
    sonst: "Schreib zuerst Lenas Alter mal 5.", hilfen: ["x mal 5 schreibt man 5x. Die Zahl steht vor dem Buchstaben.", "Dann kommt + 2 dahinter.", "5x + 2."] }]);

const wort3 = t => { const add = leeren($("b-wort-3"), 230); bunt(add, 360, 52, "2x − 5", 68); if (t < 0) { text(add, 360, 150, "Erst was? Dann was?", 40, TXT); return; }
  const X = [110, 360, 610], u = [weich(t, 200, 400), weich(t, 900, 400), weich(t, 1700, 400)]; text(add, 110, 124, "Beispiel", 31, LEISE).setAttribute("opacity", u[0]); ["10", "20", "15"].forEach((n, i) => { zeigt(add(rechteck(X[i] - 50, 146, 100, 66, { rx: 10, fill: "none", stroke: i ? BLAU : LILA, "stroke-width": 4 })), u[i]); zeigt(text(add, X[i], 181, n, 44, i ? BLAU : LILA), u[i]); if (i) { const a = X[i - 1] + 62, b = X[i] - 62; zeigt(add(el("path", { d: `M${a} 180H${b}m-14 -10l14 10l-14 10`, fill: "none", stroke: TXT, "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })), u[i]); zeigt(text(add, (a + b) / 2, 150, i === 1 ? "· 2" : "− 5", 38), u[i]); } }); };
offen("b-wort-3", "Der Term 2x − 5.", wort3);
folge($("a-wort-3"), [{ art: "wahl", frage: "Welche Anleitung passt zu 2x − 5?", antworten: [
  ["Zieh das Doppelte von x von 5 ab.", false, "Das wäre 5 − 2x. In unserem Term steht aber 2x vorn, und davon geht 5 weg."],
  ["Zieh von x zuerst 5 ab. Verdopple dann.", false, "Für x = 10 wäre das 10 − 5 = 5, dann verdoppelt 10. Der Term sagt aber 2 · 10 − 5 = 15. Punkt vor Strich."],
  ["Verdopple x. Zieh dann 5 ab.", true, "Punkt vor Strich: erst 2 · x, dann − 5. Kürzer gesagt: 5 weniger als das Doppelte von x."]], dann: laeuft("b-wort-3", 2200, wort3, "Beispiel: 10 mal 2 ist 20, minus 5 ist 15.", 94) }]);

/* ---------- 4 Gleiche Sorten ---------- */
const s1 = t => { const add = leeren($("b-sorte-1"), 210), u = weich(t, 300, 900), a = 360 - (3 * 71 + 60 + 2 * 71 - 5) / 2, b = 360 - breite(5, 0) / 2, w = 3 * 71 + 60; reihe(add, a + (b - a) * u, 116, 3, 0); reihe(add, a + w + (b + 3 * 71 - a - w) * u, 116, 2, 0); if (u < .3) text(add, a + 3 * 71 + 27, 88, "+", 50); const v = weich(t, 1200, 400); if (v) zeigt(bunt(add, 360, 166, "3x + 2x = 5x", 52), v); else bunt(add, 360, 166, "3x + 2x = ?", 52); };
offen("b-sorte-1", "Drei Kisten plus zwei Kisten, alle mit der Aufschrift x.", s1);
folge($("a-sorte-1"), [{ art: "term", frage: "Fass zusammen: 3x + 2x", soll: "5x", von: "3x+2x", ok: "3 Kisten und 2 Kisten sind 5 Kisten, egal wie viel in jeder liegt. Beides ist die gleiche Sorte: x. Du zählst nur die Zahlen davor zusammen.", dann: laeuft("b-sorte-1", 1700, s1, "Die 3 Kisten und die 2 Kisten rücken zusammen. 3x plus 2x ist 5x."),
  fehler: [["5x²", "5 stimmt. Aber es sind immer noch einfache Kisten x. x² gibt es nur, wenn x mit x malgenommen wird."], ["6x", "Du hast 3 · 2 gerechnet. Hier steht aber plus: 3 Kisten und noch 2 Kisten."], ["6x²", "Du hast malgenommen. Hier steht aber plus: 3 Kisten und noch 2 Kisten."], ["5", "Gut gezählt, es sind 5 Kisten. In jeder liegen x Blöcke. Damit man das sieht, schreibst du das x dazu."], ["10x", "Zähl die Kisten im Bild: erst 3, dann 2."]], sonst: "Zähl die Kisten im Bild.", hilfen: ["3x sind 3 Kisten, 2x sind 2 Kisten.", "Zusammen sind es 3 + 2 = 5 Kisten.", "5 Kisten schreibt man 5x."] }]);

const s2 = t => { const add = leeren($("b-sorte-2"), 210), a = 360 - (5 * 71 + 60 + KI) / 2, u = weich(t, 300, 900), weg = k => { k.setAttribute("transform", `translate(0 ${-90 * u})`); k.setAttribute("opacity", 1 - u); }; reihe(add, a, 118, 4, 0); if (u < 1) { weg(kiste(add, a + 4 * 71, 118)); weg(text(add, a + 5 * 71 + 27, 88, "−", 50)); weg(kiste(add, a + 5 * 71 + 60, 118)); } const v = weich(t, 1200, 400); if (v) zeigt(bunt(add, 360, 168, "5x − x = 4x", 52), v); else bunt(add, 360, 168, "5x − x = ?", 52); };
offen("b-sorte-2", "Fünf Kisten mit der Aufschrift x, dahinter ein Minus und eine Kiste. Gefragt ist: 5x minus x.", s2);
folge($("a-sorte-2"), [{ art: "term", frage: "Fass zusammen: 5x − x", soll: "4x", von: "5x-x", ok: "x allein heißt 1x, das sind die Blöcke aus einer Kiste. Also 5x − 1x = 4x. Die 1 schreibt man nicht hin.", dann: laeuft("b-sorte-2", 1700, s2, "Eine Kiste wird weggenommen, vier bleiben. 5x minus x ist 4x."),
  fehler: [["5", "Du hast das x weggestrichen. − x heißt aber: Eine ganze Kiste kommt weg, nicht nur der Buchstabe."], ["4", "4 was? Es bleiben 4 Kisten, in jeder liegen x Blöcke. Schreib das x dazu."], ["6x", "Du hast eine Kiste dazugestellt. Da steht aber minus."], ["5x", "Eine Kiste muss weg. Wie viele stehen dann noch da?"], ["0", "Dann wären alle Kisten weg. Es kommt aber nur eine weg."], ["-5x", "5 Kisten mit je x Blöcken, eine davon weg."]], sonst: "Wie viele Kisten kommen weg? Schau: − x ist genau eine Kiste.", hilfen: ["x sind die Blöcke aus einer Kiste. Man könnte auch 1x schreiben.", "Von 5 Kisten kommt eine weg: 5 − 1 = 4.", "4 Kisten schreibt man 4x."] }]);

let s3w = ["?", "?"];
const s3 = () => { const add = leeren($("b-sorte-3"), 250), z = (y, n, k, t, w) => { reihe(add, 20, y, n, k); bunt(add, 545, y - 24, `${t} = ${w}`, 42); }; text(add, 545, 30, "x = 10", 36, LILA); z(118, 3, 2, "3x + 2", s3w[0]); add(linie([20, 146], [700, 146], { stroke: "var(--linie)", "stroke-width": 3 })); z(234, 5, 0, "5x", s3w[1]); };
offen("b-sorte-3", "Oben drei Kisten und zwei einzelne Blöcke: 3x + 2. Unten fünf Kisten: 5x. x ist 10.", s3);
folge($("a-sorte-3"), [
  { art: "zahl", frage: "Wie viel ist 3x + 2 für x = 10?", wert: 32, ok: "3 · 10 + 2 = 32.", dann: () => { s3w[0] = "32"; s3(); }, fehler: [F(50, "Das wären 5 volle Kisten. Oben stehen aber nur 3 Kisten und 2 einzelne Blöcke."), F(312, "3x heißt 3 · x, also 3 · 10."), F(36, "Punkt vor Strich: erst 3 · 10, dann + 2."), F(15, "Du hast alles zusammengezählt. 3x heißt aber 3 · x."), F(30, "Die 2 einzelnen Blöcke fehlen noch.")], sonst: "In jeder Kiste liegen 10 Blöcke. Oben stehen 3 Kisten und 2 einzelne Blöcke.", hilfen: ["3x heißt 3 · x: 3 · 10 = 30.", "30 + 2 = 32."] },
  { art: "zahl", frage: "Wie viel ist 5x für x = 10?", wert: 50, ok: "5 · 10 = 50. Oben kam 32 heraus.", dann: () => { s3w[1] = "50"; s3(); }, fehler: [F(510, "5x heißt 5 · x, also 5 · 10."), F(15, "5x heißt 5 mal x, nicht 5 plus x."), F(32, "32 ist der obere Term. Unten stehen 5 volle Kisten.")], sonst: "Unten stehen 5 Kisten mit je 10 Blöcken.", hilfen: ["5x heißt 5 · x.", "5 · 10 = 50."] },
  { art: "wahl", frage: "Darfst du 3x + 2 zu 5x zusammenfassen?", antworten: [
    ["Ja, denn 3 + 2 = 5.", false, "3 + 2 = 5 stimmt, aber hier sind es 3 Kisten und 2 einzelne Blöcke. Für x = 10 kam 32 und 50 heraus."],
    ["Nein, denn Kisten und einzelne Blöcke sind verschiedene Sorten.", true, "3x + 2 bleibt so stehen, das ist schon die kürzeste Form. (Nur für x = 1 kommt zufällig beides Mal 5 heraus. Dasselbe sind zwei Terme nur, wenn es für jede Zahl passt.)"]] }]);

const KARTEN4 = [["2x", 1], ["x²", "x² ist eine andere Sorte: x · x. Für x = 10 ist x² = 100, x aber nur 10."], ["7", "7 ist eine Zahl ohne x. Das sind einzelne Blöcke, keine Kisten."], ["x", 1], ["3y", "y steht für eine andere unbekannte Zahl. x und y kannst du nicht zusammenzählen."], ["−5x", 1]];
const liegt = []; const s4 = t => { const add = leeren($("b-sorte-4"), 190), teile = ["4x", ...liegt.map(k => k[0] === "−" ? "− " + k.slice(1) : "+ " + k)], fest4 = ["4x", "+ 2x", "+ x", "− 5x"].map(k => kbreit(k, 40)), voll = liegt.length === 3; let x = 40; teile.forEach(k => { karteMit(add, x, 52, k); x += kbreit(k, 40) + 12; }); for (let i = liegt.length; i < 3; i++) { add(rechteck(x, 18, 110, 68, { rx: 10, fill: "none", stroke: LEISE, "stroke-width": 3, "stroke-dasharray": "9 8" })); x += 122; } if (voll) bunt(add, 360, 144, "= 2x", 56); else text(add, 360, 144, "Drei Karten fehlen.".replace("Drei Karten fehlen", ["Drei Karten fehlen", "Zwei Karten fehlen", "Eine Karte fehlt"][liegt.length]), 36, LEISE); };
offen("b-sorte-4", "Eine Karte mit 4x und drei freie Plätze daneben.", s4);
{ const z = $("a-sorte-4"); z.innerHTML = '<div class="aufgabe"><p>Tipp die drei Karten an, die du mit 4x zusammenfassen darfst.</p><div class="karten"></div><div class="antwort" role="status"></div></div>'; const box = z.firstChild, aus = box.querySelector(".antwort");
  for (const [t, r] of KARTEN4) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".karten").append(b);
    b.onclick = () => { if (liegt.length === 3 || liegt.includes(t)) return; if (r !== 1) return zeig(aus, `<p>${r}</p>`, "hinweis"); liegt.push(t); b.classList.add("war"); s4();
      if (liegt.length < 3) return zeig(aus, `<p><strong>Richtig.</strong> ${t} ist die gleiche Sorte wie 4x.${t === "x" ? " x heißt 1x." : ""}</p>`, "ok");
      $("b-sorte-4").setAttribute("aria-label", "4x, 2x, x und −5x ergeben zusammen 2x."); box.classList.add("geloest"); zeig(aus, "<p><strong>Richtig.</strong> Das sind alle drei. 4 + 2 + 1 − 5 = 2, also bleibt 2x. x², 7 und 3y bleiben draußen: Das sind andere Sorten.</p>", "ok"); geloest(z, aus); }; } }

/* ---------- 5 Aufräumen ---------- */
const heftBild = kartenBild($("b-heft-1"), ["6x", "+ 5", "− 2x", "+ 3"], [[0, "6x"], [2, "− 2x"], [1, "+ 5"], [3, "+ 3"]], "4x + 8");
$("b-heft-1").setAttribute("aria-label", "Karten 6x, + 5, − 2x, + 3. Darunter sortiert: 6x, − 2x, + 5, + 3. Ergebnis 4x + 8."); heftBild(-1);
beimZeigen["heft-1"] = einmal(() => { bewegung($("b-heft-1"), 3300, heftBild, 94); $("b-heft-1").closest(".rahmen").classList.remove("klebt"); });
const farbig = t => t.replace(/([+−] )?\d*x²?|([+−] )?\d+/g, m => `<span class="${/²/.test(m) ? "q" : /x/.test(m) ? "x" : "k"}">${m}</span>`);
$("heft").innerHTML = heftSchritte([
  ["Such die gleichen Sorten. Hier sind sie farbig. Im Heft kannst du sie unterstreichen, <strong>immer mit dem Zeichen davor</strong>.", farbig("6x + 5 − 2x + 3")],
  ["Stell gleiche Sorten nebeneinander. Das Minus gehört zu 2x, also zieht es mit um.", farbig("= 6x − 2x + 5 + 3")],
  ["Rechne jede Sorte für sich: 6x − 2x = 4x und 5 + 3 = 8. Dann bist du fertig, denn 4x und 8 sind verschiedene Sorten.", farbig("= 4x + 8")],
  ["Probe: Setz in der ersten Zeile eine Zahl für x ein, zum Beispiel 10.", "60 + 5 − 20 + 3 = 48"],
  ["Setz dieselbe Zahl in dein Ergebnis ein. Es kommt auch 48 heraus. Kommt etwas anderes heraus, steckt irgendwo ein Fehler.", "4 · 10 + 8 = 48"]]);

const o1 = kartenBild($("b-ordne-1"), ["5x", "+ 4", "+ 2x", "− 1"], [[0, "5x"], [2, "+ 2x"], [1, "+ 4"], [3, "− 1"]], "7x + 3");
offen("b-ordne-1", "Karten: 5x, + 4, + 2x, − 1. Gesucht ist der zusammengefasste Term.", o1);
folge($("a-ordne-1"), [{ art: "term", frage: "Wie heißt der Term, wenn du alles zusammengefasst hast?", soll: "7x+3", von: "5x+4+2x-1", ok: "5x + 2x = 7x und 4 − 1 = 3. Zusammen: 7x + 3.", dann: laeuft("b-ordne-1", 3300, o1, "Sortiert: 5x + 2x + 4 − 1. Das ist 7x + 3."),
  fehler: [["7x+5", "Bei der 1 ist das Minus verloren gegangen. Auf der Karte steht − 1."], ["10x", "7x + 3 darfst du nicht weiter zusammenfassen. 7 Kisten und 3 einzelne Blöcke sind verschiedene Sorten."], ["12x", "Du hast alles in einen Topf geworfen. Rechne die x und die Zahlen getrennt."], ["7x-3", "4 − 1 ist + 3, nicht − 3."], ["7x²+3", "Plus macht aus x kein x². 5 Kisten und 2 Kisten sind 7 Kisten."], ["3x+3", "Vor den 2x steht ein Plus: 5x + 2x."], ["7x", "Die x stimmen. Jetzt noch die Zahlen: + 4 und − 1."], ["7x+4", "Die Karte − 1 fehlt noch."], ["7x-5", "Vor der 4 steht ein Plus: 4 − 1."], ["10", "Das x ist verloren gegangen."]],
  sonst: "Rechne die Karten mit x für sich und die Zahlen für sich.", hilfen: ["Karten mit x: 5x und + 2x. Zusammen 7x.", "Zahlen: + 4 und − 1. Zusammen + 3.", "7x + 3."] }]);

const o2 = kartenBild($("b-ordne-2"), ["9", "− 4x", "− 2", "+ 6x"], [[3, "6x"], [1, "− 4x"], [0, "+ 9"], [2, "− 2"]], "2x + 7");
o2.frage = "Zuerst sortieren"; offen("b-ordne-2", "Karten: 9, − 4x, − 2, + 6x. Gesucht ist der zusammengefasste Term.", o2);
folge($("a-ordne-2"), [
  { art: "wahl", frage: "Zuerst sortieren: Welche Zeile ist richtig sortiert und noch dasselbe wert wie 9 − 4x − 2 + 6x?", antworten: [
    ["4x + 6x − 9 − 2", false, "Hier haben 4x und 9 die Zeichen getauscht. Das Minus gehört zu 4x, und die 9 ist + 9."],
    ["6x − 4x + 9 − 2", true, "Jede Karte hat ihr Zeichen mitgenommen."],
    ["6x + 4x + 9 − 2", false, "Bei 4x ist das Minus verloren gegangen."],
    ["6x − 4x − 9 + 2", false, "Bei den Zahlen sind die Zeichen vertauscht. Vor der 9 denkst du dir ein Plus, vor der 2 steht ein Minus."]], dann: () => { o2.frage = ""; o2(-1); } },
  { art: "term", frage: "Jetzt fass 6x − 4x + 9 − 2 zusammen.", soll: "2x+7", von: "9-4x-2+6x", ok: "6x − 4x = 2x und 9 − 2 = 7. Zusammen: 2x + 7.", dann: laeuft("b-ordne-2", 3300, o2, "Sortiert: 6x − 4x + 9 − 2. Das ist 2x + 7."),
    fehler: [["10x+7", "Vor 4x steht ein Minus: 6x − 4x."], ["2x+11", "Vor der 2 steht ein Minus: 9 − 2."], ["9x", "2x + 7 darfst du nicht weiter zusammenfassen. Das sind verschiedene Sorten."], ["2x-7", "9 − 2 ist + 7."], ["-2x+7", "6x − 4x ist + 2x."], ["10x+11", "Beide Minuszeichen sind verloren gegangen."], ["2+7", "Das x fehlt: 6x − 4x sind 2 Kisten, also 2x."], ["2x", "Die x stimmen. Jetzt noch die Zahlen: 9 − 2."]], sonst: "Rechne die x für sich und die Zahlen für sich.", hilfen: ["6 Kisten weniger 4 Kisten: 6x − 4x = 2x.", "Zahlen: 9 − 2 = 7.", "2x + 7."] }]);

/* ---------- 6 Mal und Muster ---------- */
let m1w = ["?", ""];
const m1 = () => { const add = leeren($("b-mal-1"), 400), stab = (x, f) => add(rechteck(x, 46, 180, 24, { rx: 4, fill: f, stroke: "#6b4720", "stroke-width": 3 })); stab(40, "#c99a5b"); stab(220, "#e3bd84"); mass(add, [40, 92], [220, 92], "x cm", LILA, 36); mass(add, [220, 92], [400, 92], "x cm", LILA, 36); bunt(add, 565, 60, `x + x = ${m1w[0].replace("?x", "?")}`, 42); text(add, 565, 108, "Länge", 33, LEISE);
  add(linie([20, 152], [700, 152], { stroke: "var(--linie)", "stroke-width": 3 })); add(rechteck(130, 170, 180, 180, { fill: OR, "fill-opacity": .25, stroke: OR, "stroke-width": 5 })); mass(add, [106, 170], [106, 350], "x cm", LILA, 36, -1); mass(add, [130, 368], [310, 368], "", LILA); text(add, 326, 372, "x cm", 36, LILA, "start"); bunt(add, 545, 240, `x · x = ${m1w[1] || "?"}`, 42); text(add, 545, 288, "Fläche", 33, LEISE); if (!/x/.test(m1w[0])) text(add, 545, 356, "x = 6", 36, LILA); };
offen("b-mal-1", "Oben zwei gleich lange Stäbe hintereinander, jeder x lang: x plus x. Unten ein Quadrat mit der Seite x: x mal x.", m1);
folge($("a-mal-1"), [
  { art: "zahl", frage: "Nimm x = 6. Wie lang sind beide Stäbe zusammen?", einheit: "cm", wert: 12, ok: "6 + 6 = 12, also 12 cm. Das ist 2 · 6.", dann: () => { m1w = ["12", ""]; m1(); }, fehler: [F(36, "Du hast 6 · 6 gerechnet. Die Stäbe liegen aber hintereinander: plus."), F(6, "6 cm ist ein Stab. Es sind zwei.")], sonst: "Zwei Stäbe, jeder 6 cm lang.", hilfen: ["Die Stäbe liegen hintereinander: x + x.", "6 + 6 = 12."] },
  { art: "zahl", frage: "Nimm wieder x = 6. Wie groß ist die Fläche vom Quadrat?", einheit: "cm²", wert: 36, ok: "6 · 6 = 36, also 36 cm². Bei den Stäben waren es nur 12 cm.", dann: () => { m1w = ["?x", "x²"]; m1(); }, fehler: [F(12, "Du hast 6 + 6 gerechnet. Fläche heißt aber Länge mal Breite."), F(24, "24 cm ist der Weg außen herum. Gefragt ist die Fläche.")], sonst: "Fläche ist Länge mal Breite.", hilfen: ["Die Fläche ist x · x.", "6 · 6 = 36."] },
  { art: "term", frage: "Schreib x + x kürzer.", soll: "2x", von: "x+x", ok: "x + x = 2x, denn es sind zwei gleiche Längen. x · x = x² ist etwas anderes, nämlich eine Fläche.", dann: () => { m1w = ["2x", "x²"]; m1(); }, fehler: [["x²", "x² ist x · x, das ist das Quadrat. Hier steht plus: x + x."], ["2x²", "Plus macht aus x kein x². Wie viele x sind es?"], ["2", "2 was? Es sind zwei x."], ["x+2", "x + 2 heißt: x und noch 2 cm. Hier kommt aber noch ein ganzes x dazu."]], sonst: "Wie viele x sind es?", hilfen: ["x + x: ein x und noch ein x.", "Das sind zwei x: 2x."] }]);

const m2 = t => { const add = leeren($("b-mal-2"), 330), a = 116, X = 170, Y = 20; add(rechteck(X, Y, 3 * a, 2 * a, { fill: OR, "fill-opacity": .15, stroke: OR, "stroke-width": 6 })); for (let i = 1; i < 3; i++) add(linie([X + i * a, Y], [X + i * a, Y + 2 * a], { stroke: OR, "stroke-width": 3 })); add(linie([X, Y + a], [X + 3 * a, Y + a], { stroke: OR, "stroke-width": 3 }));
  if (t < 200) { text(add, X + a / 2, Y + 24, "x", 36, LILA); text(add, X + 20, Y + a / 2 + 6, "x", 36, LILA); }
  for (let i = 0; i < 6; i++) { const u = weich(t, 200 + i * 300, 300); if (u) zeigt(bunt(add, X + (i % 3 + .5) * a, Y + (Math.floor(i / 3) + .5) * a, "x²", 46), u); } mass(add, [X - 22, Y], [X - 22, Y + 2 * a], "2x", LILA, 42, -1); mass(add, [X, Y + 2 * a + 22], [X + 3 * a, Y + 2 * a + 22], "3x", LILA, 42, 1.2); const v = weich(t, 2100, 400); if (v) zeigt(bunt(add, 614, 136, "6x²", 56), v); else text(add, 614, 136, "?", 56, LILA); };
offen("b-mal-2", "Ein Rechteck aus gleichen Quadraten, 3 nebeneinander und 2 übereinander. Es ist 3x lang und 2x breit. Gesucht ist die Fläche.", m2);
folge($("a-mal-2"), [{ art: "term", frage: "Wie groß ist die Fläche vom ganzen Rechteck, also 2x · 3x? Fass so weit wie möglich zusammen.", soll: "6x²", von: "2x*3x", ok: "Es sind 6 Quadrate, jedes hat die Fläche x · x = x². Ohne Bild: Zahlen mal Zahlen, 2 · 3 = 6, und Buchstaben mal Buchstaben, x · x = x².", dann: laeuft("b-mal-2", 2600, m2, "In jedem der 6 Quadrate steht x². Zusammen 6x².", 6),
  fehler: [["6x", "6 stimmt. Aber jedes Quadrat hat die Fläche x · x, und das ist x²."], ["5x", "Du hast plus gerechnet. Hier steht aber mal: Länge mal Breite."], ["5x²", "x² stimmt. Aber die Zahlen werden auch malgenommen: 2 · 3."], ["6", "6 Quadrate, ja. Aber wie groß ist jedes? Seine Seite ist x."], ["36x²", "Zähl die Quadrate: Es sind 3 nebeneinander und 2 übereinander."], ["10x", "10x ist der Weg außen herum. Gefragt ist die Fläche."]], sonst: "Wie viele Quadrate sind es? Und wie groß ist ein Quadrat mit der Seite x?", hilfen: ["Ein Quadrat hat die Seite x. Seine Fläche ist x · x = x².", "Es sind 2 · 3 = 6 Quadrate.", "Zusammen 6x²."] }]);

let rw = 0;
const rb = t => { const add = leeren($("b-rand"), 280), X = 210, Y = 60, B = 300, H = 140; if (rw === 2) add(rechteck(X, Y, B, H, { fill: OR, "fill-opacity": .35 })); add(rechteck(X, Y, B, H, { fill: "none", stroke: TXT, "stroke-width": 5 }));
  text(add, 360, 28, "5 cm", 38, BLAU); text(add, 360, 232, "5 cm", 38, BLAU); text(add, X - 16, 130, "x cm", 38, LILA, "end"); text(add, X + B + 16, 130, "x cm", 38, LILA, "start");
  if (rw === 1 && t >= 0) { const s = Math.min(Math.max(t - 200, 0) / 2000, 1) * 2 * (B + H); add(el("path", { d: `M${X} ${Y}h${B}v${H}h${-B}z`, fill: "none", stroke: OR, "stroke-width": 11, "stroke-dasharray": `${s} 2000`, "stroke-linejoin": "round" })); if (s >= 2 * (B + H)) bunt(add, 360, 130, "2x + 10", 44); } if (rw === 0) text(add, 360, 262, "", 30); if (rw === 2) bunt(add, 360, 130, "5x", 48); };
offen("b-rand", "Ein Rechteck. Oben und unten 5 cm, links und rechts x cm.", rb);
folge($("a-rand"), [
  { art: "term", frage: "Wie lang ist der Umfang in cm? Zähl alle Seiten zusammen und fass so weit wie möglich zusammen. Schreib den Term ohne Klammer.", soll: "2x+10", von: "5+x+5+x", ok: "5 + x + 5 + x = 2x + 10. Weiter geht es nicht: 2x und 10 sind verschiedene Sorten.", dann: () => { rw = 1; laeuft("b-rand", 2400, rb, "Ein Weg läuft einmal um das Rechteck: 2x + 10.", 6)(); },
    fehler: [["5x", "5 · x ist die Fläche. Der Umfang ist der Weg außen herum: Seiten zusammenzählen."], ["12x", "Bis 2x + 10 war es richtig. 2x und 10 sind verschiedene Sorten, das bleibt stehen."], ["x+5", "Das sind nur zwei Seiten. Geh einmal ganz herum."], ["2x+5", "Die Seite mit 5 cm gibt es zweimal."], ["x+10", "Die Seite mit x cm gibt es zweimal."], ["x²+10", "x + x ist 2x, nicht x²."], ["x²+25", "Seiten werden zusammengezählt, nicht malgenommen."], ["10x", "Geh einmal außen herum und zähl alle vier Seiten zusammen: 5 + x + 5 + x."]], sonst: "Geh einmal außen herum und zähl alle vier Seiten zusammen.", hilfen: ["Vier Seiten: 5 + x + 5 + x.", "x + x = 2x und 5 + 5 = 10.", "2x + 10."] },
  { art: "term", frage: "Wie groß ist die Fläche in cm²?", soll: "5x", von: "5*x", ok: "Länge mal Breite: 5 · x = 5x. Beim Umfang zählst du zusammen, bei der Fläche nimmst du mal.", dann: () => { rw = 2; rb(1); $("b-rand").setAttribute("aria-label", "Das Rechteck ist ausgemalt. Die Fläche ist 5x."); },
    fehler: [["2x+10", "2x + 10 ist der Umfang. Die Fläche ist Länge mal Breite."], ["x+5", "Die Fläche ist Länge mal Breite, nicht plus."], ["5x²", "Die eine Seite ist x, die andere ist 5. Es gibt nur ein x."], ["10x", "Jede Seite kommt nur einmal vor: Länge mal Breite."], ["x²", "Nur eine Seite ist x, die andere ist 5 cm lang."]], sonst: "Die Fläche ist Länge mal Breite.", hilfen: ["Die Fläche ist Länge mal Breite.", "5 mal x schreibt man 5x."] }]);

/* Streichhölzer: n Quadrate in einer Reihe, das erste Holz links, dann je Quadrat drei */
let hw = 0;
function hoelzer(add, x, y, s, n, teil = 3, letzteFarbe = null) {
  const holz = (a, b, f) => { add(linie(a, b, { stroke: f || "#c98f4a", "stroke-width": 8 })); add(el("circle", { cx: b[0], cy: b[1], r: 6.5, fill: "#b3261e" })); };
  holz([x, y - 7], [x, y - s + 9], letzteFarbe); for (let i = 0; i < n; i++) { const k = i === n - 1 ? teil : 3, a = x + i * s; if (k > 0) holz([a + 8, y - s], [a + s - 9, y - s]); if (k > 1) holz([a + s, y - s + 8], [a + s, y - 9]); if (k > 2) holz([a + s - 8, y], [a + 9, y]); }
}
const hb = t => { const add = leeren($("b-holz"), 430), s = 72; [1, 2, 3].forEach((n, i) => { const y = 92 + i * 98; hoelzer(add, 40, y, s, n); bunt(add, 480, y - 36, n === 1 ? "1 Quadrat:" : n + " Quadrate:", 34, "end"); text(add, 498, y - 35, String(3 * n + 1), 40, BLAU, "start"); if (hw >= 2) { bunt(add, 566, y - 36, `3 · ${n} + 1`, 34, "start"); } });
  bunt(add, 360, 342, hw > 2 ? "20 Quadrate: 61" : hw > 1 ? "20 Quadrate: ?" : hw ? "4 Quadrate: 13" : "4 Quadrate: ?", 42); if (hw) bunt(add, 360, 396, hw > 1 ? "x Quadrate: 3x + 1" : "x Quadrate: ?", 42); };
const hb4 = t => { if (t >= 3400) { hw = 1; return hb(); } const add = leeren($("b-holz"), 430), k = t < 400 ? 0 : t < 900 ? 1 : t < 1400 ? 2 : 3; hoelzer(add, 216, 150, 72, 3); hoelzer(add, 216, 150, 72, 4, k); text(add, 360, 230, k < 3 ? "3 Quadrate: 10 Hölzer" : "4 Quadrate: 13 Hölzer", 38); if (k) text(add, 360, 290, `+ ${k}`, 50, OR); };
offen("b-holz", "Reihen aus Streichholz-Quadraten. 1 Quadrat: 4 Hölzer. 2 Quadrate: 7 Hölzer. 3 Quadrate: 10 Hölzer. 4 Quadrate: Fragezeichen.", hb);
folge($("a-holz"), [
  { art: "zahl", frage: "Wie viele Streichhölzer brauchst du für 4 Quadrate in einer Reihe?", wert: 13, ok: "Für jedes neue Quadrat kommen nur 3 Hölzer dazu: 10 + 3 = 13.", dann: laeuft("b-holz", 3400, hb4, "Ein viertes Quadrat wird angelegt. Es kommen 3 Hölzer dazu. Zusammen 13.", 6), fehler: [F(16, "Du hast 4 · 4 gerechnet. Nebeneinander liegende Quadrate teilen sich aber ein Holz."), F(12, "Du hast 4 · 3 gerechnet. Zähl das allererste Holz ganz links mit."), F(14, "Beim Anlegen kommen nur 3 Hölzer dazu. Eines ist schon da.")], sonst: "Vergleich 4, 7 und 10: Wie viele kommen jedes Mal dazu?", hilfen: ["Von 4 zu 7 zu 10 kommen jedes Mal 3 Hölzer dazu.", "10 + 3 = 13."] },
  { art: "term", frage: "x ist die Anzahl der Quadrate in der Reihe. Wie viele Streichhölzer sind es? Schreib einen Term.", soll: "3x+1", frei: true, ok: "Für jedes Quadrat 3 Hölzer, dazu das eine ganz links: 3x + 1. Probe: 3 · 4 + 1 = 13.", dann: () => { hw = 2; laeufe.set($("b-holz"), -1); $("b-holz").closest(".rahmen").querySelector(".ecke")?.remove(); $("b-holz").setAttribute("aria-label", "1 Quadrat: 3 mal 1 plus 1. 2 Quadrate: 3 mal 2 plus 1. 3 Quadrate: 3 mal 3 plus 1. x Quadrate: 3x + 1."); hb(); },
    fehler: [["4x", "Das passt für 1 Quadrat. Für 2 Quadrate wären es 8, es sind aber 7. Zwei Nachbarn teilen sich ein Holz."], ["3x", "Für 1 Quadrat wären das nur 3 Hölzer. Es sind 4. Das Holz ganz links fehlt noch."], ["x+3", "Für 2 Quadrate wären das 5. Es sind 7. Für jedes Quadrat kommen 3 Hölzer dazu, also 3 mal x."], ["4x+1", "Für 1 Quadrat wären das 5 Hölzer. Es sind 4."], ["3x+4", "Für 1 Quadrat wären das 7 Hölzer. Es sind 4. Die 3 vom ersten Quadrat stecken schon in 3x."], ["x+1", "Für 2 Quadrate wären das 3. Es sind 7. Für jedes Quadrat kommen 3 Hölzer dazu."], ["4x-1", "Das passt für 2 Quadrate, aber für 1 Quadrat wären es 3 und nicht 4."], ["13", "13 gilt nur für 4 Quadrate. Schreib einen Term mit x, der immer passt."]], sonst: "Setz in deinen Term 1 und dann 2 ein. Es muss 4 und 7 herauskommen.", hilfen: ["Leg zuerst nur das Holz ganz links hin. Das ist 1.", "Jetzt kommen für jedes Quadrat 3 Hölzer dazu. Bei x Quadraten sind das 3 · x.", "Zusammen: 3x + 1."] },
  { art: "zahl", frage: "Wie viele Streichhölzer sind es bei 20 Quadraten?", wert: 61, ok: "3 · 20 + 1 = 61. Dafür musst du nichts mehr legen und zählen.", dann: () => { hw = 3; hb(); }, fehler: [F(60, "Das eine Holz ganz links fehlt noch."), F(80, "4 · 20 zählt gemeinsame Hölzer doppelt. Nimm 3x + 1."), F(321, "3x heißt 3 · x, also 3 · 20."), F(24, "3x heißt 3 mal x, nicht 3 plus x."), F(63, "Punkt vor Strich: erst 3 · 20, dann + 1.")], sonst: "Setz 20 für x in 3x + 1 ein.", hilfen: ["Setz 20 für x ein: 3 · 20 + 1.", "60 + 1 = 61."] }]);

/* ---------- 7 Üben ---------- */
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), S7 = $("s7");
const vz = (n, s = "") => `${n < 0 ? "−" : "+"} ${Math.abs(n) === 1 && s ? "" : Math.abs(n)}${s}`, erst = (n, s = "") => `${n < 0 ? "−" : ""}${Math.abs(n) === 1 && s ? "" : Math.abs(n)}${s}`;
const T = (a, b) => schoen({ x: a, "": b });
/* Fehler an Termen: die zwei häufigsten Irrwege stimmen für alle Arten */
const topf = (a, b) => [[`${a + b}x`, `Du hast ${T(a, b)} noch weiter zusammengefasst. x und Zahlen sind aber verschiedene Sorten.`], [`${a}x²+${b}`, "Plus und minus machen aus x kein x². x² entsteht nur bei x · x."]];
const bildKarten = (karten, sortiert, erg) => { const f = kartenBild(S7, karten, sortiert, erg); return { ms: 700 + sortiert.length * 450 + 700, f, sag: `Karten: ${karten.join(", ")}.` }; };
const bildReihe = (n, k, kopf, sag, inhalt = 0, danach = "") => ({ ms: 1200, sag, f: t => { const add = leeren(S7, 210), w = breite(n, k), auf = t >= 300; bunt(add, 360, 44, kopf, 54); reihe(add, 360 - w / 2, 138, n, k, { blocke: auf ? inhalt : 0 }); if (danach) { const u = weich(t, 700, 400); if (u) zeigt(bunt(add, 360, 180, danach, 42), u); else if (t < 0 && inhalt) text(add, 360, 178, `x = ${inhalt}`, 42, LILA); } } });
const bildGross = (oben, unten, danach, sag) => ({ ms: 700, sag, f: t => { const add = leeren(S7, 190); bunt(add, 360, 60, oben, oben.length > 18 ? 46 : 58); const u = weich(t, 200, 400); if (u) zeigt(bunt(add, 360, 144, danach, danach.length > 24 ? 38 : 46), u); else bunt(add, 360, 144, unten, 46); } });
/* Jede Art: kopf (Term groß), text, teile (Aufgaben), bild */
const ARTEN = {
  zusammen(gefuehrt) { let a, b, c, d; do { a = zf(2, 6); c = zf(1, 5); b = zf(2, 9); d = -zf(1, b - 1); } while (a === c || a + c === b + d); const x = a + c, n = b + d, k = `${a}x ${vz(b)} ${vz(c, "x")} ${vz(d)}`;
    const B = bildKarten([`${a}x`, vz(b), vz(c, "x"), vz(d)], [[0, `${a}x`], [2, vz(c, "x")], [1, vz(b)], [3, vz(d)]], T(x, n)); if (gefuehrt) B.f.frage = "= ?x + …";
    return { kopf: "", bild: B, key: k, teile: [
      { art: "zahl", frage: `Du fasst ${nw(k)} zusammen. Welche Zahl steht dann vor dem x?`, wert: x, ok: `${a}x + ${c === 1 ? "x" : c + "x"} = ${x}x.`, dann: () => { B.f.frage = `= ${x}x + ?`; B.f(-1); }, fehler: [F(a - c, "Vor beiden Karten mit x denkst du dir ein Plus."), F(a + c + b + d, "Das ist alles zusammen. Zähl nur die Karten mit x."), F(a * c, "Du hast malgenommen. Da steht plus.")].filter(f => f.wert !== x), sonst: `Schau nur auf die Karten mit x${c === 1 ? ". x ist 1x" : ""}.`, hilfen: [`Karten mit x: ${a}x und ${vz(c, "x")}.${c === 1 ? " x heißt 1x." : ""}`, `${a} + ${c} = ${x}.`] },
      { art: "term", frage: "Wie heißt der ganze Term, wenn du auch die Zahlen zusammenfasst?", soll: T(x, n), von: k, ok: `${b} − ${-d} = ${n}. Zusammen: ${T(x, n)}.`, fehler: [...topf(x, n), [T(x, b - d), `Vor der ${-d} steht ein Minus.`], [T(x, -n), `${b} − ${-d} ist + ${n}.`], [String(n), `Das ist nur die Zahl. Vorn stehen noch ${x}x.`]], sonst: `Vorn steht ${x}x. Dahinter kommt, was ${b} − ${-d} ergibt.`, hilfen: [`Zahlen: ${b} − ${-d} = ${n}.`, `Zusammen: ${T(x, n)}.`] }] }; },
  einsetzen(gefuehrt) { let a, b, x; do { a = zf(2, 5); b = zf(1, 5); x = zf(2, 6); } while (a === x || b === x || a === b || (a === 3 && b === 2)); const w = a * x + b;
    return { kopf: "", key: `${a}x+${b}:${x}`, bild: bildReihe(a, b, `${a}x + ${b}`, `${a} Kisten mit der Aufschrift x und ${b} einzelne Blöcke. x ist ${x}.`, x, `${a} · ${x} + ${b} = ${w}`), teile: [
      ...(gefuehrt ? [{ art: "zahl", frage: `x = ${x}. Wie viel ist ${a}x?`, wert: a * x, ok: `${a} · ${x} = ${a * x}.`, fehler: [F(a * 10 + x, `${a}x heißt ${a} · x. Die ${x} kommt nicht hinter die ${a}.`), F(a + x, `${a}x heißt ${a} mal x, nicht plus.`), F(w, `Das ist schon ${a}x + ${b}. Gefragt ist zuerst nur ${a}x.`)], sonst: `${a}x heißt ${a} · x.`, hilfen: [`${a}x heißt ${a} · x. Setz ${x} ein.`, `${a} · ${x} = ${a * x}.`] }] : []),
      { art: "zahl", frage: `x = ${x}. Wie viel ist ${a}x + ${b}?`, wert: w, ok: `${a} · ${x} + ${b} = ${w}.`, fehler: [F(a * 10 + x + b, `${a}x heißt ${a} · x. Die ${x} kommt nicht hinter die ${a}.`), F((a + b) * x, `Du hast ${a} und ${b} zusammengezählt. Die ${b} Blöcke liegen aber einzeln da.`), F(a * (x + b), "Punkt vor Strich: erst mal, dann plus."), F(a + x + b, `${a}x heißt ${a} mal x, nicht plus.`), F(a * x, `Es fehlt noch + ${b}.`)], sonst: `Rechne zuerst ${a} · ${x}.`, hilfen: [`${a}x heißt ${a} · x: ${a} · ${x} = ${a * x}.`, `${a * x} + ${b} = ${w}.`] }] }; },
  luecke() { let g, a; do { g = zf(5, 9); a = zf(2, 6); } while (a >= g - 1 || 2 * a === g); const r = g - a;
    return { kopf: "", key: `l${g}${a}`, bild: bildGross(`${a}x + ▢ = ${g}x`, "▢ = ?", `${a}x + ${r}x = ${g}x`, `${a}x plus Lücke gleich ${g}x.`), teile: [{ art: "term", frage: `${a}x + ▢ = ${g}x. Welcher Term gehört in die Lücke?`, soll: `${r}x`, ok: `${a}x + ${r}x = ${g}x. Es fehlen ${g} − ${a} = ${r} Kisten.`, fehler: [[String(r), `Mit ${r} wären es ${a} Kisten und ${r} einzelne Blöcke. Rechts stehen aber nur Kisten.`], [`${g + a}x`, "Du hast zusammengezählt. Die Lücke ist nur das, was noch fehlt."], [`${g}x`, `${g}x ist das Ergebnis. Links stehen schon ${a}x.`], [`${r}x²`, "Es fehlen einfache Kisten, also x."]], sonst: `Links stehen ${a} Kisten, rechts ${g}. Was fehlt links?`, hilfen: [`${a} Kisten sind da, ${g} sollen es sein.`, `Es fehlen ${g} − ${a} = ${r} Kisten.`, `${r} Kisten schreibt man ${r}x.`] }] }; },
  minus() { let a, b, x; do { a = zf(2, 6); x = -zf(2, 6); b = zf(3, 15); } while (a === -x || a * x + b === 0); const w = a * x + b;
    return { kopf: "", key: `m${a}${b}${x}`, bild: bildGross(`${a}x + ${b}`, `x = ${zahl(x)}`, `${a} · (${zahl(x)}) + ${b} = ${zahl(w)}`, `Der Term ${a}x + ${b}. x ist ${zahl(x)}.`), teile: [{ art: "zahl", minus: true, frage: `x = ${zahl(x)}. Wie viel ist ${a}x + ${b}?`, wert: w, ok: `${a} · (${zahl(x)}) = ${zahl(a * x)}, und ${zahl(a * x)} + ${b} = ${zahl(w)}.`, fehler: [F(-a * x + b, `Du hast mit ${-x} statt mit ${zahl(x)} gerechnet.`), F(a * x - b, `${zahl(a * x)} stimmt. Dann kommen aber ${b} dazu, es geht nach rechts.`), F(a + x + b, `${a}x heißt ${a} mal x: ${a} · (${zahl(x)}).`), F(-w, "Prüf das Vorzeichen: Liegt das Ergebnis über oder unter 0?"), F(a * (x + b), "Punkt vor Strich: erst mal, dann plus."), F(a * x, `Es fehlt noch + ${b}.`)], sonst: `Rechne zuerst ${a} · (${zahl(x)}).`, hilfen: [`Setz ein: ${a} · (${zahl(x)}) + ${b}.`, `${a} · (${zahl(x)}) = ${zahl(a * x)}.`, `${zahl(a * x)} + ${b} = ${zahl(w)}.`] }] }; },
  worte() { const n = zf(2, 9); let m; do m = zf(2, 6); while (m === n || (m === 5 && n === 2)); const v = zf(0, 3), W = [
      [`${n} weniger als x`, `x-${n}`, [[`${n}-x`, `Das heißt: x weniger als ${n}. Fang bei x an.`], [`x+${n}`, "Weniger heißt minus."], [`-${n}x`, `Das heißt −${n} mal x. Du willst aber ${n} abziehen.`]], ["Fang bei x an.", `Weniger heißt abziehen: x − ${n}.`]],
      [`${n} mehr als das ${m}‑fache von x`, `${m}x+${n}`, [[`${m + n}x`, `${n} kommt nur einmal dazu und wird nicht mit x malgenommen.`], [`${n}x+${m}`, `Die Zahlen sind vertauscht. x wird mit ${m} malgenommen.`], [`${m}x-${n}`, "Mehr heißt plus."]], [`Das ${m}‑fache von x ist ${m}x.`, `${n} mehr: ${m}x + ${n}.`]],
      ["die Hälfte von x", "x:2", [["2x", "2x ist das Doppelte."], ["x-2", "Die Hälfte heißt: durch 2 teilen, nicht 2 abziehen."]], ["Die Hälfte heißt: durch 2 teilen.", "x : 2."]],
      [`das Doppelte von x, davon ${n} weg`, `2x-${n}`, [[`${n}-2x`, "Fang beim Doppelten von x an."], [`2x+${n}`, "Davon weg heißt minus."], [`x-${n}`, "Das Doppelte fehlt: 2x."], [`x²-${n}`, "Das Doppelte ist 2 · x, nicht x²."], [`2x-${2 * n}`, "Erst verdoppeln, dann abziehen."]], ["Das Doppelte von x ist 2x.", `Davon ${n} weg: 2x − ${n}.`]]][v], [w, s, f, h] = W, sch = v === 2 ? "x : 2" : schoen(liesTerm(s));
    return { kopf: "", key: w, bild: { ms: 700, sag: `Gesucht ist ein Term für: ${w}.`, f: t => { const add = leeren(S7, 190); text(add, 360, 60, w, w.length > 26 ? 38 : 44); const u = weich(t, 200, 400); if (u) zeigt(bunt(add, 360, 138, sch, 56), u); else bunt(add, 360, 138, "?", 56); } }, teile: [{ art: "term", frei: true, taste: ":", frage: `Schreib als Term: ${w}`, soll: s, ok: `${h[h.length - 1].replace(/^[^:]*: (?=\S+ [+−])/, "").replace(/\.$/, "")} ist der Term. Für x = 10 kommt ${zahl(wertVon(liesTerm(s), { x: 10 }))} heraus.`, fehler: f, sonst: "Stell dir für x die Zahl 10 vor. Was würdest du rechnen?", hilfen: h }] }; },
  eins() { let a, b, d; do { a = zf(3, 9); b = zf(3, 9); d = zf(1, 9); } while (b === d || a - 1 === Math.abs(b - d) || a === 5); const x = a - 1, n = b - d, k = `${a}x + ${b} − x − ${d}`;
    return { kopf: "", key: k, bild: bildKarten([`${a}x`, `+ ${b}`, "− x", `− ${d}`], [[0, `${a}x`], [2, "− x"], [1, `+ ${b}`], [3, `− ${d}`]], T(x, n)), teile: [{ art: "term", frage: `Fass zusammen: ${nw(k)}`, soll: T(x, n), von: k, ok: `${a}x − x = ${a}x − 1x = ${x}x und ${b} − ${d} = ${zahl(n)}. Zusammen: ${T(x, n)}.`, fehler: [...topf(x, n), [T(a + 1, n), "Vor dem x steht ein Minus. Eine Kiste kommt weg."], [T(x, b + d), `Vor der ${d} steht ein Minus.`], [T(a, n), "− x heißt: eine Kiste weg. Es ist nicht mehr dieselbe Anzahl."], [String(a + n), "Du hast die x weggestrichen. − x heißt aber: eine Kiste weg."], [T(x, -n), `Prüf das Zeichen: ${b} − ${d}.`]], sonst: "x allein ist 1x. Rechne die x und die Zahlen getrennt.", hilfen: [`x heißt 1x. Also ${a}x − 1x = ${x}x.`, `Zahlen: ${b} − ${d} = ${zahl(n)}.`, `Zusammen: ${T(x, n)}.`] }] }; },
  mal() { let a, b; do { a = zf(2, 4); b = zf(2, 6); } while (a === b || (a === 2 && b === 3) || (a === 3 && b === 2)); const s = Math.min(420 / b, 200 / a), X = 370 - b * s / 2;
    return { kopf: "", key: `x${a}${b}`, bild: { ms: 700, sag: `Ein Rechteck, ${b}x lang und ${a}x breit, geteilt in Quadrate mit der Seite x.`, f: t => { const add = leeren(S7, a * s + 80), Y = 14; add(rechteck(X, Y, b * s, a * s, { fill: OR, "fill-opacity": .15, stroke: OR, "stroke-width": 5 })); for (let i = 1; i < b; i++) add(linie([X + i * s, Y], [X + i * s, Y + a * s], { stroke: OR, "stroke-width": 2.5 })); for (let i = 1; i < a; i++) add(linie([X, Y + i * s], [X + b * s, Y + i * s], { stroke: OR, "stroke-width": 2.5 })); mass(add, [X - 18, Y], [X - 18, Y + a * s], `${a}x`, LILA, 40, -1); mass(add, [X, Y + a * s + 18], [X + b * s, Y + a * s + 18], `${b}x`, LILA, 40, 1.1); const u = weich(t, 200, 400); if (u) { zeigt(add(rechteck(300, Y + a * s / 2 - 36, 140, 72, { rx: 10, fill: "var(--papier)" })), u); zeigt(bunt(add, 370, Y + a * s / 2 + 2, `${a * b}x²`, 52), u); } } }, text: "Jedes Kästchen ist x lang und x breit.", teile: [{ art: "term", frage: `Wie groß ist die Fläche: ${a}x · ${b}x?`, soll: `${a * b}x²`, von: `${a}x*${b}x`, ok: `${a} · ${b} = ${a * b} und x · x = x². Zusammen: ${a * b}x².`, fehler: [[`${a * b}x`, "Die Zahl stimmt. Aber x · x ist x²."], [`${a + b}x`, "Du hast plus gerechnet. Da steht aber mal."], [`${a + b}x²`, "x² stimmt. Die Zahlen nimmst du aber auch mal."], [String(a * b), "Die Zahl stimmt. Es fehlt x · x."], [`${2 * (a + b)}x`, "Das ist der Weg außen herum. Gefragt ist die Fläche."]], sonst: "Zahlen mal Zahlen, Buchstaben mal Buchstaben.", hilfen: [`Zahlen: ${a} · ${b} = ${a * b}.`, "Buchstaben: x · x = x².", `Zusammen: ${a * b}x².`] }] }; },
  umfang() { const b = zf(3, 9), dr = zf(0, 1); return { kopf: "", key: `u${b}${dr}`, bild: { ms: 900, sag: dr ? `Ein Dreieck. Zwei Seiten sind x cm lang, eine ist ${b} cm lang.` : `Ein Rechteck, ${b} cm und x cm.`, f: t => { const add = leeren(S7, 270), d = dr ? "M200 200H520L360 40Z" : "M200 60H520V200H200Z", u = weich(t, 100, 700); add(el("path", { d, fill: "none", stroke: TXT, "stroke-width": 5, "stroke-linejoin": "round" })); if (u) add(el("path", { d, fill: "none", stroke: OR, "stroke-width": 10, "stroke-linejoin": "round", "stroke-dasharray": `${1000 * u} 2000` }));
        text(add, 360, 234, `${b} cm`, 38, BLAU); if (dr) { text(add, 264, 106, "x cm", 38, LILA, "end"); text(add, 456, 106, "x cm", 38, LILA, "start"); } else { text(add, 360, 30, `${b} cm`, 38, BLAU); text(add, 184, 130, "x cm", 38, LILA, "end"); text(add, 536, 130, "x cm", 38, LILA, "start"); } if (u === 1) bunt(add, 360, dr ? 156 : 130, T(2, dr ? b : 2 * b), 44); } },
      teile: [{ art: "term", frage: `Wie lang ist der Umfang ${dr ? "vom Dreieck" : "vom Rechteck"} in cm? Fass so weit wie möglich zusammen.`, soll: T(2, dr ? b : 2 * b), von: dr ? `x+x+${b}` : `x+${b}+x+${b}`, ok: dr ? `x + x + ${b} = 2x + ${b}.` : `x + ${b} + x + ${b} = 2x + ${2 * b}.`, fehler: [...(dr ? [[`x²+${b}`, "x + x ist 2x, nicht x²."], [`x+${b}`, "Die Seite mit x gibt es zweimal."], [`${2 + b}x`, "2x und die Zahl sind verschiedene Sorten. Lass beides stehen."], [`2x+${2 * b}`, `Die Seite mit ${b} cm gibt es nur einmal.`]] : [[`${b}x`, "Das ist die Fläche. Für den Umfang zählst du die Seiten zusammen."], [`x+${b}`, "Das sind nur zwei Seiten. Geh einmal ganz herum."], [`2x+${b}`, `Die Seite mit ${b} cm gibt es zweimal.`], [`x²+${2 * b}`, "x + x ist 2x, nicht x²."], [`${2 + 2 * b}x`, "2x und die Zahl sind verschiedene Sorten. Lass beides stehen."]])], sonst: "Geh einmal außen herum und zähl alle Seiten zusammen.", hilfen: [dr ? `Drei Seiten: x + x + ${b}.` : `Vier Seiten: x + ${b} + x + ${b}.`, "x + x = 2x.", `Zusammen: ${T(2, dr ? b : 2 * b)}.`] }] }; },
  quadrat() { let a, b, c; do { a = zf(2, 6); b = zf(2, 7); c = zf(2, 5); } while (a + c === b); const k = `${a}x² + ${b}x + ${c}x²`; return { kopf: "", key: k, bild: bildKarten([`${a}x²`, `+ ${b}x`, `+ ${c}x²`], [[0, `${a}x²`], [2, `+ ${c}x²`], [1, `+ ${b}x`]], `${a + c}x² + ${b}x`), teile: [{ art: "term", frage: `Fass zusammen: ${nw(k)}`, soll: `${a + c}x²+${b}x`, von: k, ok: `${a}x² + ${c}x² = ${a + c}x². ${b}x ist eine andere Sorte und bleibt stehen.`, fehler: [[`${a + b + c}x²`, `${b}x ist kein x². Das ist eine andere Sorte und bleibt stehen.`], [`${a + b + c}x`, "x² und x sind verschiedene Sorten. Rechne sie getrennt."], [`${a * c}x²+${b}x`, "Zwischen den Karten steht plus, nicht mal."], [`${a + c}x+${b}x`, "Die kleine 2 darf nicht verloren gehen. Es bleibt x²."], [`${a}x²+${b + c}x`, `${c}x² gehört zu ${a}x², nicht zu ${b}x.`]], sonst: "Welche zwei Karten sind die gleiche Sorte?", hilfen: [`Gleiche Sorte: ${a}x² und ${c}x².`, `Zusammen ${a + c}x². Die ${b}x bleiben stehen.`, `${a + c}x² + ${b}x.`] }] }; },
  zeichen() { let a, b, c, d; do { a = zf(3, 12); b = zf(2, 5); d = zf(b + 1, 9); c = zf(1, 9); } while (a === c || d - b === Math.abs(a - c) || (a === 9 && b === 4)); const x = d - b, n = a - c, k = `${a} − ${b}x − ${c} + ${d}x`;
    return { kopf: "", key: k, bild: bildKarten([String(a), `− ${b}x`, `− ${c}`, `+ ${d}x`], [[3, `${d}x`], [1, `− ${b}x`], [0, `+ ${a}`], [2, `− ${c}`]], T(x, n)), teile: [{ art: "term", frage: `Fass zusammen: ${nw(k)}`, soll: T(x, n), von: k, ok: `${d}x − ${b}x = ${T(x, 0)} und ${a} − ${c} = ${zahl(n)}. Zusammen: ${T(x, n)}.`, fehler: [...topf(x, n), [T(d + b, n), `Vor ${b}x steht ein Minus. Es zieht beim Sortieren mit um.`], [T(x, a + c), `Vor der ${c} steht ein Minus.`], [T(-x, n), `${d}x sind mehr als ${b}x. Es bleibt plus.`], [T(x, -n), `Prüf das Zeichen: ${a} − ${c}.`], [T(d + b, a + c), "Beide Minuszeichen sind verloren gegangen."]], sonst: "Jede Karte nimmt ihr Zeichen mit. Rechne die x und die Zahlen getrennt.", hilfen: [`Sortiert: ${d}x − ${b}x + ${a} − ${c}.`, `${d}x − ${b}x = ${T(x, 0)} und ${a} − ${c} = ${zahl(n)}.`, `Zusammen: ${T(x, n)}.`] }] }; }
};
/* Erst gemeinsam, wenn es PLAN gibt. Danach kommt jede Sorte einmal allein (sortenZiel in wiederholen.js). */
const PLAN = ["zusammen", "einsetzen"], UEBEN = sortenZiel({ zeichen: "Minus beachten", zusammen: "Zusammenfassen", mal: "Malnehmen", einsetzen: "Zahl einsetzen" }), MOEGLICH = ["zusammen", "einsetzen", "luecke", "zeichen", "mal", "worte", "eins", "umfang", "minus", "quadrat"], VERBRAUCHT = ["5x + 4 + 2x − 1", "9 − 4x − 2 + 6x", "u50"];
let ubNr = 0, fig = null;
function ueben() {
  const vorher = fig?.key, art = PLAN[ubNr] || UEBEN.naechste() || wuerfel(MOEGLICH), gefuehrt = ubNr < 2; ubNr++;
  do fig = ARTEN[art](gefuehrt); while (fig.key === vorher || VERBRAUCHT.includes(fig.key));
  const a = fig, z = $("a-ueben"); laeufe.set(S7, -1); S7.closest(".rahmen").classList.remove("klebt"); S7.closest(".rahmen").querySelector(".ecke")?.remove(); offen("s7", a.bild.sag, a.bild.f); if (!gefuehrt && a.teile.length > 1) a.teile = a.teile.slice(-1);
  $("ueb-neu").classList.remove("haupt"); $("ueb-gleichung").textContent = a.kopf; $("ueb-gegeben").textContent = a.text || (art === "einsetzen" ? "In jeder Kiste liegen x Blöcke." : "");
  if (a.teile.length === 1 && art === "zusammen") { a.teile[0].frage = `Fass zusammen: ${nw(a.key)}`; a.teile[0].sonst = "Rechne die x für sich und die Zahlen für sich."; a.teile[0].hilfen = [`Rechne zuerst alle Karten mit x zusammen: ${schoen({ x: liesTerm(a.teile[0].soll).x })}.`, ...a.teile[0].hilfen]; }
  folge(z, a.teile, { offen: true, ende: (v, geholfen) => {
    bewegung(S7, a.bild.ms, a.bild.f, 94);
    UEBEN.erledigt(art, { gefuehrt }); } });
}
$("ueb-neu").onclick = () => { ueben(); S7.scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
/* Für tools/pruefen.mjs: Das Werkzeug kann nur Zahlen eintippen. Steht ein Term an, schreibt die Seite ihn vorher ins Feld und lässt ihn dort stehen. */
const termHinein = (ziel, t) => { const f = ziel.querySelector("input"); f.value = t; Object.defineProperty(f, "value", { configurable: true, get: () => t, set() {} }); return 0; };
window.pruefLoesung = () => { const z = $("a-ueben"), o = z.akt; return o.art === "term" ? termHinein(z, o.soll) : o.wert; };
window.pruefTerm = id => termHinein($(id), $(id).akt.soll);

/* ---------- 8 Erwisch ihn ---------- */
{ const add = leeren($("b-erwisch-1"), 240); add(rechteck(0, 0, 720, 240, { fill: "#f6e7c9" })); add(rechteck(0, 214, 720, 26, { fill: "#d9b98c" })); add(rechteck(24, 24, 500, 150, { rx: 6, fill: "#2f5d46", stroke: "#7a4b2a", "stroke-width": 9 })); const e = text(add, 274, 80, "8x + 5 − 3x − 2", 50, "#fff"), f = text(add, 274, 138, "= ?", 50, "#ffe08a"); e.style.stroke = f.style.stroke = "#2f5d46"; prof(add, 620, 214, "stolz", { k: 1.15 }); $("b-erwisch-1").setAttribute("aria-label", "Professor Daumen steht stolz neben einer Tafel. Darauf steht: 8x + 5 − 3x − 2 = Fragezeichen."); }
erwisch([["Zuerst die x: 8x − 3x = 5x", "Diese Zeile stimmt. 8 Kisten weniger 3 Kisten sind 5 Kisten."], ["Dann die Zahlen: 5 + 2 = 7", null], ["Zusammen: 5x + 7", "5x + 7 ist falsch, ja. Aber schon vorher passt eine Zeile nicht zum Term."]],
  { richtig: { 2: "Dann die Zahlen: 5 − 2 = 3", 3: "" }, tipp: "Vergleich bei jeder Karte das Zeichen davor mit dem Term oben.", ok: "5 + 2 = 7 ist richtig gerechnet, passt aber nicht zum Term: Dort steht vor der 2 ein Minus. Der Professor hat es beim Sortieren verloren." });
const e2 = kartenBild($("b-erwisch-2"), ["8x", "+ 5", "− 3x", "− 2"], [[0, "8x"], [2, "− 3x"], [1, "+ 5"], [3, "− 2"]], "5x + 3");
offen("b-erwisch-2", "Karten: 8x, + 5, − 3x, − 2. Gesucht ist der zusammengefasste Term.", e2);
folge($("a-erwisch-2"), [{ art: "term", frage: "Fass 8x + 5 − 3x − 2 richtig zusammen.", soll: "5x+3", von: "8x+5-3x-2", ok: "8x − 3x = 5x und 5 − 2 = 3. Zusammen: 5x + 3.", dann: laeuft("b-erwisch-2", 3300, e2, "Sortiert: 8x − 3x + 5 − 2. Das ist 5x + 3."),
  fehler: [["5x+7", "Das ist sein Ergebnis. Er hat 5 + 2 gerechnet. Vor der 2 steht aber ein Minus."], ["8x", "5x + 3 darfst du nicht weiter zusammenfassen. x und Zahlen sind verschiedene Sorten."], ["11x+3", "Vor 3x steht ein Minus: 8x − 3x."], ["11x+7", "Beide Minuszeichen sind verloren gegangen."], ["5x-3", "5 − 2 ist + 3."], ["12x", "x und Zahlen sind verschiedene Sorten. Rechne sie getrennt."], ["5x²+3", "Minus macht aus x kein x²."]], sonst: "Rechne die x für sich und die Zahlen für sich.", hilfen: ["Karten mit x: 8x − 3x = 5x.", "Zahlen: 5 − 2 = 3.", "5x + 3."] }]);

/* Der Turm vom Anfang. Stand 0: Term gesucht, 1: Höhe gesucht, 2: Lücke gesucht, 3: fertig */
let turm = 0;
const turmBild = () => { const add = leeren($("b-turm-2"), 460), n = turm; wald(add, { masse: true, innen: n ? "40 cm" : "x", leiter: false }); const o = TURM; mass(add, [TX + TB + 34, o], [TX + TB + 34, BODEN], n === 0 ? "?" : n === 1 ? "? cm" : "122 cm", "#8a1660", 38); if (n < 2) text(add, TX + TB / 2 + 24, o - 24, "2 Bretter, je 1 cm", 32, "#24221f"); if (n >= 2) { add(linie([TX - 12, OBEN], [TX + TB + 20, OBEN], { stroke: "#24221f", "stroke-width": 3, "stroke-dasharray": "8 7" })); mass(add, [TX + TB / 2, OBEN], [TX + TB / 2, o - 4], n === 2 ? "?" : "78 cm", "#b84a00", 38); } };
offen("b-turm-2", "Der Turm aus 3 Kisten und 2 Brettern neben dem Baumhaus. Das Baumhaus ist 200 cm hoch.", turmBild);
folge($("a-turm-2"), [
  { art: "term", frage: "Tu so, als wäre die Kistenhöhe unbekannt: x cm. Wie hoch ist dann der ganze Turm in cm? Schreib einen Term.", soll: "3x+2", ok: "3 Kisten sind 3x, dazu 2 cm für die Bretter: 3x + 2. 3x + 2 ist nicht 5x: Kisten und Bretter darf man nicht zusammenzählen, so wie der Professor.", dann: () => { turm = 1; turmBild(); }, fehler: [["5x", "Das ist der Fehler vom Professor. 5x wären 5 Kisten. Ein Brett ist aber keine Kiste, sondern 1 cm dick."], ["3x", "Die 2 Bretter liegen noch obenauf."], ["3x+1", "Es sind 2 Bretter, jedes 1 cm dick."], ["x+2", "Es stehen 3 Kisten übereinander."], ["2x+3", "Es sind 3 Kisten und 2 Bretter, nicht umgekehrt."], ["x+5", "3 Kisten übereinander sind 3 mal x."], ["122", "122 cm stimmt, wenn eine Kiste 40 cm hoch ist. Hier suchst du zuerst den Term mit x."]], sonst: "Wie hoch sind 3 Kisten mit je x cm? Wie viel cm kommen für die Bretter dazu?", hilfen: ["3 Kisten mit je x cm: 3x.", "2 Bretter mit je 1 cm: 2 cm.", "3x + 2."] },
  { art: "zahl", frage: "Jetzt mit der echten Höhe: Jede Kiste ist 40 cm hoch. Wie hoch ist der Turm wirklich?", einheit: "cm", wert: 122, ok: "3 · 40 + 2 = 122. Der Professor dachte, es sind 200 cm.", dann: () => { turm = 2; turmBild(); }, fehler: [F(200, "200 cm hat der Professor ausgerechnet: 5 · 40. Es sind aber nur 3 Kisten."), F(120, "120 cm sind die Kisten. Die 2 Bretter fehlen noch."), F(342, "3x heißt 3 · x, also 3 · 40."), F(45, "3x heißt 3 mal x, nicht 3 plus x."), F(126, "Punkt vor Strich: erst 3 · 40, dann + 2."), F(121, "Es sind 2 Bretter, jedes 1 cm dick."), F(78, "78 cm fehlen bis zum Baumhaus. Gefragt ist zuerst die Höhe vom Turm.")], sonst: "Setz 40 für x in 3x + 2 ein.", hilfen: ["Setz 40 für x ein: 3 · 40 + 2.", "3 · 40 = 120.", "120 + 2 = 122."] },
  { art: "zahl", frage: "Das Baumhaus ist 200 cm hoch. Wie viel cm war der Turm zu niedrig?", einheit: "cm", wert: 78, ok: "200 − 122 = 78. So viel zu tief stand der Professor. Darum ist er gegen die Kante gelaufen.", dann: () => { turm = 3; turmBild(); }, fehler: [F(80, "Fast. Die 2 cm von den Brettern zählen auch zum Turm: 200 − 122."), F(82, "Prüf den Zehner: 200 − 122."), F(88, "Prüf den Zehner: 200 − 122."), F(322, "Zu niedrig heißt: Es fehlt etwas. Zieh ab."), F(122, "122 cm ist der Turm hoch. Wie viel fehlt bis 200 cm?")], sonst: "Wie viel fehlt von 122 cm bis 200 cm?", hilfen: ["Gesucht ist der Abstand von 122 bis 200.", "200 − 122 = 78."] }]);
szeneEndeTurm();

/* Terme brechen nicht mitten in der Zeile um, nur vor dem Gleichheitszeichen */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/x = (?=[\d−])/g, "x\u00a0=\u00a0").replace(/ x(?=“)/g, "\u00a0x").replace(/([\d)xy²▢]) ([+−·:]) (?=[\d(xy▢−])/g, "$1\u00a0$2\u00a0").replace(/ ([+−]) (?=[\dxy])/g, " $1\u00a0").replace(/ = (?=\S)/g, " =\u00a0").replace(/(\d) (?=cm|€)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-sorte-3", { gesicht: "verlegen", satz: "„Zwei Bretter sind also keine zwei Kisten.“" });
nachHilfe("a-ordne-1", { seite: "links" });
nachAntwort("a-erwisch-2", { gesicht: "verlegen", satz: "„Das Minus lag unter der Tafel.“" });
starten();

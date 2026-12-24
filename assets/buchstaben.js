"use strict";
/* Lektion Buchstaben statt Zahlen: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben: Buchstaben (und die Zahl, die man dafür einsetzt) blau, die feste Zahl daneben lila, Gesuchtes orange. Alle Bilder bleiben hell (Klasse hell). */
const BLAU = "#1259a8", LILA = "#8a1660", ORANGE = "#b84a00", GRAU = "#625d55", DUNKEL = "#24221f";
const neuBild = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const kreis = (x, y, r, attr = {}) => el("circle", { cx: x, cy: y, r, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92); // Wiederholknopf rechts oben
const ruheBild = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
const gruppe = (add, attr = {}) => { const g = add(el("g", attr)); return e => (g.append(e), e); };
const da = (e, u) => { e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)); return e; };

/* Rechnungen nicht am Zeilenende zerreißen */
const FEST = "\u00a0", festMachen = t => t.replace(/([+−·:=≈]) (?=\d|[(?]|[a-z](?![a-zäöüß]))/g, "$1" + FEST).replace(/([\d)]|(?<![a-zA-ZäöüÄÖÜß])[a-z]) (?=[+−·:=≈][ \u00a0])/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));

/* ---------- Terme lesen ----------
   Ein Term wird durch Einsetzen verglichen. So gilt jede richtige Schreibweise: 2x + 4, 4 + x · 2, x + x + 4. Zusammenfassen kommt erst in der nächsten Lektion.
   Gibt { f: Buchstabenwert → Zahl, namen: Menge der Buchstaben } zurück oder null. */
function leseTerm(text) {
  const s = String(text).toLowerCase().split("=").pop().replace(/\bmal\b/g, "*").replace(/(\d)\s+(?=\d)/g, "$1#").replace(/\s/g, "").replace(/[−–—]/g, "-").replace(/[·×∙•]/g, "*").replace(/[:÷]/g, "/").replace(/,/g, ".");
  if (!s || !/^[-+*/().\da-z]+$/.test(s) || /[a-z]{3}/.test(s)) return null;
  let i = 0, kaputt = false; const namen = new Set(s.match(/[a-z]/g) || []);
  const faktor = () => {
    if (s[i] === "-") { i++; const f = faktor(); return v => -f(v); }
    if (s[i] === "(") { i++; const f = summe(); if (s[i] !== ")") kaputt = true; i++; return f; }
    if (/[a-z]/.test(s[i] || "")) { i++; return v => v; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) { kaputt = true; i++; return () => NaN; } i += m[0].length; return () => +m[0];
  };
  const produkt = () => { let f = faktor(); while (i < s.length && !kaputt && !/[-+)]/.test(s[i])) { const a = f, geteilt = s[i] === "/"; if (/[*/]/.test(s[i])) i++; const b = faktor(); f = geteilt ? v => a(v) / b(v) : v => a(v) * b(v); } return f; };
  const summe = () => { if (s[i] === "+") i++; let f = produkt(); while (i < s.length && !kaputt && /[-+]/.test(s[i])) { const a = f, m = s[i++] === "-" ? -1 : 1, b = produkt(); f = v => a(v) + m * b(v); } return f; };
  const f = summe(); return kaputt || i < s.length ? null : { f, namen };
}
const gleich = (a, b) => { const p = leseTerm(a), q = leseTerm(b); return !!p && !!q && [2, 3, 7, 11.5].every(v => Math.abs(p.f(v) - q.f(v)) < 1e-9); };

/* ---------- Aufgaben ---------- */
let probeTerm = null; // nur für tools/pruefen.mjs: Das Werkzeug kann nur Zahlen eintippen, die Kennzahl steht dann für den gesuchten Term
const KENNZAHL = 918273;
/* Rahmen für Term-Aufgaben: Hilfe, Fehlversuche, Rückmeldung. abgeben(text) prüft, was der Schüler gebaut oder getippt hat */
function termAufgabe(ziel, s, innen, { frage, letzt, fertig }) {
  const v = s.name || "x"; ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe term">${innen}<button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), hilfen = s.hilfen; let versuche = 0, stufe = 0, zu = false;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  const abgeben = (text, leer) => {
    if (zu) return; const t = leseTerm(text);
    if (!text.trim()) return zeig(`<p>${leer}</p>`, "hinweis");
    if (/[a-z]\s*\d/i.test(text)) return zeig(`<p>Schreib die Zahl vor den Buchstaben, zum Beispiel 7${v}. Oder setz ein Rechenzeichen dazwischen.</p>`, "hinweis");
    if (!t) return zeig(`<p>Das kann ich noch nicht lesen. Ein Term sieht zum Beispiel so aus: 7 · ${v} + 9.</p>`, "hinweis");
    if ([...t.namen].some(n => n !== v)) return zeig(`<p>In dieser Aufgabe heißt die Variable ${v}. Nimm diesen Buchstaben.</p>`, "hinweis");
    if (gleich(text, s.soll)) {
      zu = true; box.classList.add("geloest"); box.querySelectorAll("form button, .tasten, .ziffern, .karten").forEach(b => { b.hidden = true; }); const f = box.querySelector("input"); if (f) f.readOnly = true;
      if (letzt) zeig(`<p><strong>Richtig.</strong> ${s.ok}</p>`, "ok"); return fertig(aus, stufe);
    }
    versuche++; const f = (s.fehler || []).find(x => gleich(x[0], text));
    let r = `<p>${f ? f[1] : !t.namen.size ? `Da fehlt noch die Variable ${v}. Der Term soll für jede Zahl passen.` : s.sonst}</p>`;
    if (versuche >= 2) { mehr(); r += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); } zeig(r, "hinweis");
  };
  return { box, abgeben };
}
function termFeld(ziel, s, o) {
  const { box, abgeben } = termAufgabe(ziel, s, `<div class="tasten" role="group" aria-label="Zeichen einfügen"></div><small class="ziffern">Zahlen tippst du selbst ein.</small><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Dein Term">`, o), feld = box.querySelector("input");
  for (const [z, n] of [[s.name || "x", s.name || "x"], ["+", "plus"], ["−", "minus"], ["·", "mal"], [":", "geteilt durch"]]) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = z; b.setAttribute("aria-label", n);
    b.onpointerdown = e => { if (document.activeElement === feld) e.preventDefault(); }; // Die Handytastatur bleibt offen
    b.onclick = () => { const a = feld.selectionStart ?? feld.value.length, e = feld.selectionEnd ?? a; feld.setRangeText(z, a, e, "end"); feld.focus({ preventScroll: true }); };
    box.querySelector(".tasten").append(b);
  }
  box.querySelector("form").onsubmit = e => { e.preventDefault(); if (probeTerm !== null && feld.value === String(KENNZAHL)) { feld.value = probeTerm; probeTerm = null; } abgeben(feld.value, "Tipp zuerst deinen Term ein. Für Buchstaben und Rechenzeichen gibt es Tasten über dem Feld."); };
}
/* Term aus Karten legen: Jede Karte gibt es einmal */
function kartenBau(ziel, s, o) {
  const { box, abgeben } = termAufgabe(ziel, s, `<div style="flex-basis:100%"><div class="bauplatz" role="status" aria-label="Dein Term"></div><div class="karten" role="group" aria-label="Karten"></div></div>`, o), platz = box.querySelector(".bauplatz"), karten = box.querySelector(".karten"), liegt = [], weg = document.createElement("button");
  const male = () => { platz.innerHTML = liegt.length ? liegt.map(b => `<span>${b.textContent}</span>`).join("") : "<small>Hier entsteht dein Term.</small>"; weg.disabled = !liegt.length; };
  const NAME = { "+": "plus", "−": "minus", "·": "mal", ":": "geteilt durch" };
  s.karten.forEach(k => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; b.setAttribute("aria-label", "Karte " + (NAME[k] || k)); b.onclick = () => { b.disabled = true; liegt.push(b); male(); }; karten.append(b); });
  weg.type = "button"; weg.className = "loeschen"; weg.textContent = "Letzte Karte zurück"; weg.onclick = () => { liegt.pop().disabled = false; male(); }; karten.append(weg); male();
  box.querySelector("form").onsubmit = e => { e.preventDefault(); abgeben(liegt.map(b => b.textContent).join(" "), "Tipp zuerst die Karten an, eine nach der anderen."); };
}
function wahl(ziel, { antworten }, { frage, fertig }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); }
    };
  });
}
/* Fragen nacheinander auf einer Seite: Zahl (wert), Term (soll), Karten (karten) oder Auswahl (antworten). zeig(i): Bild vor Teil i, zeig(n): nach dem letzten. dann(verraten) */
function folge(ziel, schritte, { zeig = () => {}, offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Teil ${i + 1} von ${n}</span>` : "") + s.frage;
    const fertig = (aus, stufe = 0) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      los(i + 1, s.ok ?? s.antworten.find(a => a[1])[2]); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i); const o = { frage, letzt, fertig };
    if (s.antworten) return wahl(ziel, s, o); if (s.karten) return kartenBau(ziel, s, o); if (s.soll) return termFeld(ziel, s, o);
    aufgabe(ziel, { einheit: "", tol: .004, ...s, frage, offen: true, dann: (v, h) => fertig(ziel.querySelector(".antwort"), h) }); if (!s.einheit) ziel.querySelector("input")?.setAttribute("aria-label", "Deine Antwort");
  };
  los(0);
}

/* ---------- Dinge zum Zeichnen ---------- */
const stift = document.createElement("canvas").getContext("2d"), breit = (t, px) => { stift.font = `600 ${px}px system-ui, sans-serif`; return stift.measureText(t).width; };
/* Term mit blauem Buchstaben. farben: { "5": "t-z" } färbt einzelne Zahlen */
function termText(p, t, px = 44, { anker = "middle", farben = {} } = {}) {
  const e = gr(schrift(p, "", "", anker), px); e.setAttribute("xml:space", "preserve");
  t.split(/(\d+|\?|(?<![a-zA-Zäöüß])[a-z](?![a-zäöüß]))/).forEach(s => { if (s) e.append(el("tspan", { class: s === "?" ? "t-klein" : farben[s] || (/^[a-z]$/.test(s) ? "t-gross" : "") }, s)); }); return e;
}
const text = (p, t, px = 34, f = DUNKEL, anker = "middle") => { const e = gr(schrift(p, t, "", anker), px); e.style.fill = f; return e; };
/* Stücke nebeneinander, gibt ihre Mitten zurück */
function reihe(teile, px, mitteX, luft = px * .26) { const b = teile.map(t => breit(t, px)), g = b.reduce((s, v) => s + v, 0) + luft * (teile.length - 1); let x = mitteX - g / 2; return b.map(v => { const m = x + v / 2; x += v + luft; return m; }); }
const keks = (add, x, y, r = 15, rand = "#8a5a2b") => { add(kreis(x, y, r, { fill: "#dca866", stroke: rand, "stroke-width": r / 6 + .5 })); for (const [a, b] of [[-.35, -.3], [.35, -.05], [-.15, .42]]) add(kreis(x + a * r, y + b * r, r * .16, { fill: "#5b3518" })); };
const teller = (add, x, y, b = 58) => { add(el("ellipse", { cx: x, cy: y, rx: b, ry: b * .3, fill: "#fff", stroke: "#8b95a3", "stroke-width": 3 })); add(el("ellipse", { cx: x, cy: y - 1, rx: b * .66, ry: b * .17, fill: "#eef1f5" })); };
const KLEID = ["#2f7f63", "#c2602a", "#5b6fb0", "#a8487a", "#7a8a2e", "#3b8aa8"], HAUT = ["#f2c6a0", "#c98d5e", "#8a5a3c", "#e8b48a"], HAAR = ["#3b2c21", "#8a4b1e", "#1d1a19", "#c99a3a"];
/* Ein Gast, 100 hoch bei s = 1, Ursprung am Boden */
function gast(add, x, y, s = 1, i = 0, attr = {}) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})`, ...attr })), l = { stroke: "#3b2c21", "stroke-width": 2 };
  g.append(kasten(-12, -14, 9, 14, { fill: "#37312e" }), kasten(3, -14, 9, 14, { fill: "#37312e" }), el("path", { d: "M-22-10L-16-52Q0-66 16-52L22-10Z", fill: KLEID[i % 6], ...l }), kreis(0, -76, 18, { fill: HAUT[i % 4], ...l }),
    el("path", { d: i % 2 ? "M-20-72Q-24-98 0-98Q24-98 20-72Q12-86-4-86Q-14-84-20-72Z" : "M-18-78Q-16-97 2-97Q20-95 18-78Q4-88-18-78Z", fill: HAAR[i % 4] }), kreis(-6, -76, 2.2, { fill: "#1d1a19" }), kreis(6, -76, 2.2, { fill: "#1d1a19" }), el("path", { d: "M-5-68Q0-64 5-68", fill: "none", stroke: "#3b2c21", "stroke-width": 2 })); return g;
}
const profi = (add, x, y, wie = "steht", s = 1, blick = 1) => { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) scale(${s * blick} ${s})` })); g.innerHTML = profBild(wie); return g; };
const murmel = (add, x, y, r = 13, f = "#3b8aa8") => { add(kreis(x, y, r, { fill: f, stroke: "#1f4d60", "stroke-width": 2 })); add(kreis(x - r * .3, y - r * .35, r * .25, { fill: "#fff", opacity: .8 })); };
/* Papiertüte, unten Mitte bei x|y, 84 breit und 100 hoch bei s = 1. auf: 0 bis 1 wird sie durchsichtig */
function tuete(add, x, y, s = 1, t = "x", auf = 0) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})` })), p = el("path", { d: "M-42 0L-38-88L-30-96L-20-88L-10-96L0-88L10-96L20-88L30-96L38-88L42 0Z", fill: "#dcb67c", stroke: "#8a6a3e", "stroke-width": 3, "stroke-linejoin": "round" });
  if (auf) da(p, 1 - .75 * auf); g.append(p);
  if (auf < 1) { const l = el("g"), e = text([0, -42], t, 40, BLAU); e.style.stroke = "none"; l.append(kasten(-24, -66, 48, 44, { rx: 6, fill: "#fff" }), e); da(l, 1 - auf); g.append(l); } return g;
}
/* Zettel: Mitte bei x|y. Gibt eine Funktion zurück, die etwas relativ zur Mitte daraufschreibt */
function zettel(add, x, y, b, h, w = 0, f = "#fffef6") { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w})` })); g.append(kasten(-b / 2, -h / 2, b, h, { rx: 3, fill: f, stroke: "#a99f8b", "stroke-width": 2 })); return e => (g.append(e), e); }
/* Maßlinie, waagrecht mit Text darunter oder darüber */
function mass(add, x0, x1, y, t, { px = 36, ueber = false, f = GRAU } = {}) { const s = { stroke: f, "stroke-width": 3 }; add(linie([x0, y], [x1, y], s)); for (const x of [x0, x1]) add(linie([x, y - 8], [x, y + 8], s)); return t ? add(termText([(x0 + x1) / 2, y + (ueber ? -26 : 30)], t, px)) : null; }
const flug = (von, nach, u, hoch = 60) => { const r = misch(von, nach, u); r[1] -= hoch * Math.sin(u * Math.PI); return r; };

/* ---------- Das Fest ----------
   Ein Raum mit Tür. px: wo der Professor steht. wand: Zettel an der Wand (Anzahl der Gäste). berg: 0 bis 1, so viele Zettel liegen. gross: der Zettel, den er gerade schreibt.
   lesbar: 0 bis 1, so viele lesbare Zettel liegen vorn. denk: Deckkraft der Denkblase. tuer: 0 bis 1 offen. gaeste: [[x, y, s, i], …] */
let saat = 7; const zufall = () => (saat = saat * 16807 % 2147483647) / 2147483647;
const BLATT = Array.from({ length: 150 }, (_, i) => { const u = (zufall() + zufall() + zufall()) / 1.5 - 1, x = u * 190, oben = 112 * Math.exp(-((x / 105) ** 2)); return { x, y: 372 - oben * zufall() ** .7, w: zufall() * 90 - 45, start: zufall(), hin: i % 3 === 0 }; }).sort((a, b) => b.y - a.y).map((b, i, a) => ({ ...b, nr: i / a.length }));
const LESBAR = [[-100, 334, -6, 38], [102, 332, 7, 62], [0, 282, -3, 97], [-80, 388, 3, 19], [82, 388, -4, 54]];
const rechnung = (n, px) => termText([0, 3], `4 · ${n} + 5`, px, { farben: { 5: "t-z", [n]: "t-gross" } });
function fest(svg, { px = 330, wie = "steht", blick = -1, wand = [], berg = 0, wurf = 0, gross = 0, lesbar = 0, denk = 0, denkBei = [14, 10], tuer = 0, gaeste = [], weg = 0 }) {
  const add = neuBild(svg, 420);
  add(kasten(0, 0, 720, 340, { fill: "#f3e6cd" })); add(kasten(0, 340, 720, 80, { fill: "#c79a66" })); add(kasten(0, 332, 720, 9, { fill: "#a87a48" }));
  add(kasten(578, 128, 124, 212, { fill: "#8a5a34" })); add(kasten(588, 138, 104, 202, { fill: "#a9d3ea" })); add(el("path", { d: "M588 340V286Q640 268 692 286V340Z", fill: "#8cc36c" }));
  if (tuer) gaeste.filter(g => g[4]).forEach(g => gast(add, g[0], g[1], g[2], g[3], { opacity: weich(tuer, .3, .5) }));
  const bt = 104 * (1 - tuer * .88); add(kasten(588, 138, bt, 202, { fill: "#b97b46", stroke: "#6b4326", "stroke-width": 3 })); if (tuer < .5) add(kreis(588 + bt - 14, 244, 6, { fill: "#f2cf63", stroke: "#6b4326", "stroke-width": 2 }));
  wand.forEach(([n, u = 1], i) => { const [x, y] = flug([px + 50, 250], [92 + i * 172, 62], u, 40), z = zettel(add, x, y, 164, 96, (1 - u) * 60 + [-2, 1.5, -1][i]); z(text([0, -24], n === 1 ? "1 Gast" : n + " Gäste", 30)); z(rechnung(n, 36)).setAttribute("y", 22); });
  const blatt = b => { // fliegt aus der Hand in den Haufen
    if (!berg && !wurf || b.nr > berg && !(wurf && b.nr < wurf)) return; let x = px + b.x, y = b.y, w = b.w, o = 1;
    if (wurf) { const u = Math.min(Math.max((wurf - b.nr) / .1, 0), 1); if (u < 1) { [x, y] = flug([px + 40, 230], [x, y], u, 190); w += (1 - u) * 300; } }
    if (weg) { const u = weich(weg, b.start * .5, .5); x += (b.x > 0 ? 1 : -1) * u * 260; y -= 420 * u; w += u * 260; o = 1 - weich(u, .7, .3); if (u === 1) return; }
    const g = add(el("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${w.toFixed(0)})`, opacity: o })); g.append(kasten(-34, -20, 68, 40, { fill: "#fffef6", stroke: "#a99f8b", "stroke-width": 1.8 }), el("path", { d: "M-24-8H10M-24 5H22", stroke: "#8f98a8", "stroke-width": 4 }));
  };
  BLATT.filter(b => b.hin).forEach(blatt); profi(add, px, 392, wie, 1.25, blick); BLATT.filter(b => !b.hin).forEach(blatt);
  LESBAR.forEach(([x, y, w, n], i) => { const u = weich(lesbar, i * .15, .4); if (!u || weg > .1) return; const p = flug([px + 40, 220], [px + x, y], u, 100), z = zettel(add, ...p, 150, 56, w + (1 - u) * 90); z(rechnung(n, 34)); });
  if (gross) { const z = zettel(add, px + 142, 196, 196, 78, 3); z(rechnung(gross, 42)); }
  gaeste.filter(g => !g[4]).forEach(g => gast(add, ...g));
  if (denk) denkblase(add, denkBei, [px - 20, 178], denk);
  return add;
}
/* Denkblase ohne Worte: Wie viele Gäste? Und darum: Wie viele Kekse? */
function denkblase(alle, [x, y], kopf, op) {
  const add = gruppe(alle, { opacity: op }), W = [[60, 62, 52], [128, 46, 46], [204, 50, 50], [268, 66, 48], [70, 100, 44], [150, 108, 44], [230, 104, 48]], ende = [x + 190, y + 150];
  for (const [u, r] of [[.3, 11], [.72, 7]]) add(kreis(...misch(ende, kopf, u), r, { fill: "#fff", stroke: DUNKEL, "stroke-width": 3 }));
  W.forEach(([a, b, r]) => add(kreis(x + a, y + b, r, { fill: "#fff", stroke: DUNKEL, "stroke-width": 5 }))); W.forEach(([a, b, r]) => add(kreis(x + a, y + b, r - 2, { fill: "#fff" })));
  for (const [a, s] of [[44, .54], [106, .54], [75, .64]]) { const p = add(el("g", { transform: `translate(${x + a} ${y + 126}) scale(${s})`, fill: "#9aa3b0", stroke: "#fff", "stroke-width": 3 })); p.append(el("path", { d: "M-24 0L-17-52Q0-66 17-52L24 0Z" }), kreis(0, -76, 19)); }
  add(text([x + 76, y + 40], "?", 42, ORANGE));
  add(el("path", { d: `M${x + 134} ${y + 88}H${x + 172}m-13-12l14 12l-14 12`, fill: "none", stroke: DUNKEL, "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  for (const [a, b] of [[204, 112], [238, 112], [221, 86]]) keks(add, x + a, y + b, 17); add(text([x + 274, y + 72], "?", 58, ORANGE));
}
const VOR = [[622, 344, 1, 1, 1], [664, 350, 1.05, 0, 1]];

/* Der Film zeigt: immer dieselbe Rechnung 4 · __ + 5, nur eine Zahl wechselt, und jedes Mal ein neuer Zettel */
async function szeneFest(ziel, blase, fertigF = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = '<svg class="hell" role="img" aria-label="Professor Daumen überlegt: Wie viele Gäste kommen, und wie viele Kekse braucht er? Er schreibt für jede Anzahl von Gästen einen eigenen Zettel: 4 mal 1 plus 5, 4 mal 2 plus 5, 4 mal 3 plus 5 und immer so weiter. Am Ende steckt er bis zum Hals in Zetteln, und die Gäste stehen in der Tür."></svg>';
  const svg = ziel.firstChild, zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  const P = 300, GRUEBEL = ["steht", { arm: [40, 150], hals: "rotate(-5 -1 -92)" }], SCHREIBT = ["steht", { arm: [60, 110] }], STECKT = ["steht", { arm: [150, 172, 1.3], gesicht: "verlegen" }];
  const ENDE = { px: P, wie: STECKT, berg: 1, lesbar: 1, tuer: 1, gaeste: VOR, denk: 1 }, letzt = "„Herein! Ich suche nur noch den richtigen Zettel.“";
  if (ruhig) { fest(svg, ENDE); sag(letzt); return fertigF(); }
  fest(svg, { px: P }); await warte(500); if (alt()) return;
  await zeit(300, u => fest(svg, { px: P, wie: GRUEBEL, denk: u })); await warte(3000); if (alt()) return;
  await zeit(250, u => fest(svg, { px: P, wie: GRUEBEL, denk: 1 - u })); if (alt()) return;
  sag("„Ich schreibe für jede Anzahl von Gästen einen Zettel.“");
  for (const n of [1, 2, 3]) { await zeit(450, u => fest(svg, { px: P, wie: SCHREIBT, wand: [1, 2, 3].slice(0, n).map(k => [k, k === n ? weich(u, 0, 1) : 1]) })); await warte(700); if (alt()) return; }
  // Ab jetzt immer schneller: Der große Zettel bleibt gleich, nur die blaue Zahl springt weiter
  const W3 = [[1], [2], [3]]; let war = 0;
  await zeit(3900, u => { const n = Math.min(100, 4 + Math.floor(96 * u ** 2.2)); if (n - war > 9 || n === 100 || !war) { war = n; sag(`„${n} Gäste …“`); } fest(svg, { px: P, wie: ["steht", { arm: [70 + 40 * Math.sin(u * 36), 120 + 30 * Math.sin(u * 36)], gesicht: u > .6 ? "erschrocken" : "freundlich" }], wand: W3, gross: n, wurf: .001 + 1.1 * u ** 1.5, lesbar: Math.max(0, u * 2 - 1) }); }); if (alt()) return;
  fest(svg, { px: P, wie: STECKT, wand: W3, berg: 1, lesbar: 1 }); await warte(300); if (alt()) return;
  sag(letzt); await zeit(600, u => fest(svg, { px: P, wie: STECKT, wand: W3, berg: 1, lesbar: 1, tuer: weich(u, 0, 1), gaeste: VOR })); await warte(700); if (alt()) return;
  await zeit(300, u => fest(svg, { ...ENDE, denk: u })); await warte(1900); if (!alt()) fertigF();
}

/* ---------- 1 Die Zettel ---------- */
const KEKSE4 = [[-22, 0], [8, 6], [-6, -20], [24, -16]], KEKSE5 = [[-30, 2], [0, 7], [30, 2], [-15, -19], [15, -19]];
{ const svg = $("b-fest-1"), X = [92, 246, 400], male = t => {
  const add = neuBild(svg, t < 0 ? 380 : 440); svg.setAttribute("viewBox", `0 -86 720 ${t < 0 ? 460 : 520}`); add(text([246, -30], "3 Gäste", 38, BLAU)); X.forEach((x, i) => gast(add, x, 200, 1.7, i)); profi(add, 600, 204, "steht", 1.2);
  add(kasten(0, 200, 720, 20, { fill: "#a87a48" })); add(kasten(0, 220, 720, 84, { fill: "#c79a66" }));
  [...X, 600].forEach((x, i) => { teller(add, x, 262, i === 3 ? 66 : 58); (i === 3 ? KEKSE5 : KEKSE4).forEach(([a, b], k) => { const u = t < 0 ? 0 : weich(t, 300 + i * 650 + k * 100, 350); if (u) keks(gruppe(add, { opacity: Math.min(u * 3, 1) }), x + a, 256 + b - (1 - u) * 90, 15); }); add(text([x, 340], i === 3 ? "5 Kekse" : "4 Kekse", 34, i === 3 ? LILA : DUNKEL)); });
  if (t >= 0) da(add(termText([360, 404], "4 · 3 + 5 = 17", 46, { farben: { 3: "t-gross", 5: "t-z" } })), weich(t, 3000, 500)); };
male(-1); aufgabe($("a-fest-1"), { frage: "Wie viele Kekse braucht er für 3 Gäste und sich selbst?", einheit: "Kekse", wert: 17, tol: 0, dann: () => spiel(svg, 3600, male), ok: "3 Gäste mit je 4 Keksen sind 4 · 3 = 12. Dazu 5 für den Professor: 12 + 5 = 17.",
  fehler: [{ wert: 12, text: "12 Kekse sind für die Gäste. Der Professor will auch noch 5." }, { wert: 9, text: "So viele reichen für 1 Gast und den Professor. Es sind aber 3 Gäste." }, { wert: 27, text: "Nur die Gäste bekommen 4 Kekse. Rechne erst 4 · 3, dann die 5 dazu." }, { wert: 32, text: "Rechne zuerst mal: 4 · 3. Erst danach kommen die 5 dazu." }],
  sonst: "Jeder der 3 Gäste bekommt 4 Kekse. Dazu kommen 5 für den Professor.", hilfen: ["Die Gäste bekommen zusammen 4 · 3 = 12 Kekse.", "Dazu 5 Kekse für den Professor: 12 + 5 = 17."] }); }
beimZeigen["fest-1"] = einmal(filmBuehne($("fest-1"), szeneFilm("zettelberg-1", "Ein Kind kommt zum Fest von Professor Daumen und möchte Kekse. Er denkt an 4 Kekse für das Kind und 5 für sich und schreibt 4 mal 1 plus 5 auf einen Zettel. Immer mehr Kinder kommen, für jede Anzahl schreibt er einen neuen Zettel: 4 mal 2 plus 5, 4 mal 3 plus 5, 4 mal 7 plus 5. Wütend wirft er den Berg Zettel in die Luft. Dann hat er eine Idee und hält vor vielen Kindern einen einzigen Zettel hoch: 4 mal x plus 5.", szeneFest)));

/* Knopf im Bild: Fläche und Inhalt, mit Tastatur bedienbar */
function knopf(add, [x, y, b, h], name, tun, attr = {}) {
  const g = add(el("g", { role: "button", tabindex: 0, "aria-label": name })); g.append(kasten(x, y, b, h, { class: "feld", rx: 10, fill: "#fff", stroke: "#1259a8", "stroke-width": 3, ...attr }));
  g.onclick = tun; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tun(); } }; return e => (g.append(e), e);
}
/* Rückmeldung zu Bildern, in denen man tippt */
const melde = (ziel, html, art) => { ziel.setAttribute("role", "status"); ziel.className = "antwort " + art; ziel.innerHTML = `<p>${html}</p>`; inSicht(ziel); };
{ const svg = $("b-fest-2"), aus = $("a-fest-2"), Y = [58, 158, 258], TEIL = n => ["4", "·", n + "", "+", "5"], X = reihe(TEIL(3), 52, 500, 20); let zu = false;
  const GRUND = { 4: "Die 4 steht auf jedem Zettel. Jeder Gast bekommt ja immer 4 Kekse. Welche Zahl ist auf jedem Zettel anders?", 5: "Die 5 steht auf jedem Zettel. So viele Kekse will der Professor immer. Welche Zahl ist auf jedem Zettel anders?" };
  const tipp = z => { if (zu) return; if (z !== "3") return melde(aus, GRUND[z], "hinweis"); zu = true; melde(aus, "<strong>Richtig.</strong> Aus 1 wird 2, dann 3. Das ist die Anzahl der Gäste. Die 4 und die 5 bleiben immer gleich.", "ok"); geloest(aus, aus); spiel(svg, 3600, male); };
  function male(t) { const add = neuBild(svg, t < 0 ? 320 : 420);
    Y.forEach((y, i) => zettel(add, 360, y, 660, 84)(text([-190, 2], i ? i + 1 + " Gäste" : "1 Gast", 40)));
    Y.forEach((y, i) => TEIL(i + 1).forEach((w, k) => { const neu = k === 2 && t >= 0, e = gr(schrift([X[k], y + 2], w, neu ? "t-gross" : ""), 52);
      if (i === 2 && k % 2 === 0 && t < 0) knopf(add, [X[k] - 32, y - 36, 64, 72], "Zahl " + w, () => tipp(w))(e); else { if (neu) da(add(kasten(X[k] - 27, y - 33, 54, 66, { rx: 8, fill: "none", stroke: BLAU, "stroke-width": 4 })), weich(t, 300 + i * 600, 300)); add(e); } }));
    if (t >= 0) { const u = weich(t, 2300, 700), y = 358, g = gruppe(add, { opacity: u, transform: `translate(0 ${(1 - u) * 40})` }); zettel(g, 360, y, 660, 84, 0, "#eaf2fb")(text([-190, 2], "? Gäste", 40)); TEIL("").forEach((w, k) => g(k === 2 ? kasten(X[2] - 27, y - 33, 54, 66, { rx: 8, fill: "#fff", stroke: BLAU, "stroke-width": 4, "stroke-dasharray": "8 6" }) : gr(schrift([X[k], y + 2], w), 52))); } }
  male(-1); }
{ const svg = $("b-fest-3"), ziel = $("a-fest-3"); let n = 3, zu = false;
  const male = t => { const add = neuBild(svg, 350), z = zettel(add, 330, 58, 560, 92), T = ["4", "·", "20", "+", "5"], X = reihe(T, 54, t < 0 ? -80 : 0, 18), u = t < 0 ? 0 : weich(t, 600, 800), p = X[2];
    T.forEach((w, k) => { if (k !== 2) z(gr(schrift([X[k], 2], w, k === 4 ? "t-z" : ""), 54)); }); z(kasten(p - 38, -36, 76, 72, { rx: 8, fill: "#eaf2fb", stroke: BLAU, "stroke-width": 3 }));
    z(gr(schrift([0, 0], u < .5 ? n : "x", "t-gross"), 54)).setAttribute("transform", `translate(${p} 2) scale(${Math.max(Math.abs(Math.cos(u * Math.PI)), .05)} 1)`);
    if (t < 0) { z(gr(schrift([140, 2], "="), 54)); z(gr(schrift([210, 2], 4 * n + 5), 54)); }
    const boden = 296; for (let k = 0; k < 5; k++) keks(add, 44, 176 + k * 25, 11.5, LILA); profi(add, 44, boden + 42, "steht", .24);
    for (let i = 0; i < n; i++) { const x = 100 + i * 31, g = gruppe(add, { opacity: 1 - .6 * u }); for (let k = 0; k < 4; k++) keks(g, x, 201 + k * 25, 11.5); gast(g, x, boden + 40, .34, i); } };
  ziel.innerHTML = `<div class="aufgabe"><p>Für wie viele Gäste braucht er genau 45 Kekse? Stell den Regler ein und tipp dann auf „Hier passt es“.</p><label class="regler">Anzahl der Gäste: <output>3</output><input type="range" min="1" max="20" value="3"></label><div class="knoepfe"><button type="button" class="haupt" data-symbol="check">Hier passt es</button></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, r = box.querySelector("input"), aus = box.querySelector(".antwort"), zeig = (h, a) => { aus.className = "antwort " + a; aus.innerHTML = `<p>${h}</p>`; inSicht(aus); };
  r.oninput = () => { if (zu) return; n = +r.value; box.querySelector("output").textContent = n; male(-1); };
  box.querySelector(".haupt").onclick = () => { if (zu) return; const k = 4 * n + 5;
    if (n !== 10) return zeig(`Bei ${n === 1 ? "1 Gast" : n + " Gästen"} sind es ${k} Kekse, das sind zu ${k > 45 ? "viele. Schieb nach links." : "wenige. Schieb nach rechts."}`, "hinweis");
    zu = true; r.disabled = true; box.classList.add("geloest"); box.querySelector(".knoepfe").hidden = true; zeig("<strong>Richtig.</strong> 4 · 10 + 5 = 45. Die Rechnung ist jedes Mal dieselbe, nur die Anzahl der Gäste ändert sich. An ihre Stelle schreibt man einen Buchstaben, meistens x. Dann reicht ein Zettel für jede Anzahl.", "ok"); geloest(ziel, aus); spiel(svg, 1800, male); };
  male(-1); }

/* ---------- 2 x ist eine Zahl ---------- */
{ const svg = $("b-platz"), male = t => { const add = neuBild(svg, t < 0 ? 150 : 300), z = zettel(add, 360, 74, 460, 110), T = ["4", "·", "x", "+", "5"], X = reihe(T, 64, 0, 22); T.forEach((w, k) => z(gr(schrift([X[k], 3], w, k === 2 ? "t-gross" : ""), 64)));
    if (t >= 0) { const x = 360 + X[2], u = weich(t, 300, 400), v = weich(t, 1700, 400), a = 360 + X[0] - 24, b = 360 + X[4] + 24; da(add(linie([x, 116], [x, 158], { stroke: BLAU, "stroke-width": 5 })), u); nameFliegt(add(text([x, 182], "Variable", 40, BLAU)), t, 300, [x, 80]);
      da(add(el("path", { d: `M${a} 208V224H${b}V208`, fill: "none", stroke: ORANGE, "stroke-width": 5 })), v); nameFliegt(add(text([360, 258], "Term", 40, ORANGE)), t, 1700, [360, 80]); for (const q of [a, b]) da(add(linie([q, 134], [q, 200], { stroke: ORANGE, "stroke-width": 2, "stroke-dasharray": "3 8" })), v); } };
  folge($("a-platz"), [{ frage: "Wofür steht x?", antworten: [
    ["für einen Gast", false, "4 · x ist eine Malaufgabe. Mit einem Menschen kann man nicht malnehmen, nur mit einer Zahl."],
    ["für die Anzahl der Gäste", true, "x steht für eine Zahl: so viele Gäste, wie kommen. So ein Buchstabe heißt <strong>Variable</strong>. Die ganze Rechnung 4 · x + 5 heißt <strong>Term</strong>. Auch 3 + 5 ist ein Term."],
    ["für die Anzahl der Kekse", false, "Wie viele Kekse er braucht, rechnet der ganze Zettel aus. Das x steht dort, wo vorher 1, 2 und 3 stand. Was war das?"]] }], { zeig: i => { if (i) { $("regel-platz").hidden = false; spiel(svg, 3000, male); } else male(-1); } }); }

{ const svg = $("b-maschine"), male = (n, t) => { const add = neuBild(svg, 440), rein = t < 0 ? 0 : weich(t, 200, 700), tausch = t < 0 ? 0 : weich(t, 1000, 600), raus = t < 0 ? 0 : weich(t, 2200, 700), st = { stroke: "#3f4b5a", "stroke-width": 4, "stroke-linejoin": "round" };
    const kugel = (x, y, w, f, kl) => { const g = add(el("g")); g.append(kreis(x, y, 38, { fill: "#fff", stroke: f, "stroke-width": 5 }), gr(schrift([x, y + 2], w, kl), 44)); return g; };
    if (raus) da(kugel(360, 330 + 66 * raus, 4 * n + 5, ORANGE, "t-klein"), raus * 4);
    if (rein < 1) { kugel(360, 46 + 90 * rein, n, BLAU, "t-gross"); if (!rein) add(text([414, 48], "für x", 36, BLAU, "start")); }
    add(el("path", { d: "M270 96H450L396 160H324Z", fill: "#c3ccd8", ...st })); add(kasten(120, 158, 480, 176, { rx: 18, fill: "#dfe5ec", ...st })); add(kasten(160, 192, 400, 100, { rx: 8, fill: "#fff", ...st })); add(kasten(310, 332, 100, 24, { fill: "#8d99a8", ...st })); for (const x of [140, 580]) add(kreis(x, 178, 5, { fill: "#3f4b5a" }));
    const T = ["4", "·", tausch < .5 ? "x" : n + "", "+", "5"], X = reihe(["4", "·", "0", "+", "5"], 58, 360, 18); T.forEach((w, k) => add(gr(schrift([0, 0], w, k === 2 ? "t-gross" : ""), 58)).setAttribute("transform", `translate(${X[k]} 244) scale(${k === 2 ? Math.max(Math.abs(Math.cos(tausch * Math.PI)), .05) : 1} 1)`));
    if (t < 0) { add(kreis(360, 398, 36, { fill: "none", stroke: ORANGE, "stroke-width": 4, "stroke-dasharray": "8 7" })); add(gr(schrift([360, 400], "?", "t-klein"), 48)); } };
  folge($("a-maschine"), [
    { frage: "Setz x = 6 ein. Welche Zahl kommt unten heraus?", wert: 29, ok: "4 · 6 + 5 = 24 + 5 = 29. Das sind die Kekse für 6 Gäste und den Professor.", fehler: [{ wert: 51, text: "Du hast aus der 4 und der 6 die Zahl 46 gemacht. Dazwischen steht aber ein Malpunkt: 4 · 6." }, { wert: 15, text: "Du hast alles zusammengezählt. Zwischen 4 und x steht ein Malpunkt." }, { wert: 44, text: "Punkt vor Strich: Rechne zuerst 4 · 6, danach + 5." }, { wert: 24, text: "4 · 6 stimmt. Es fehlt noch + 5." }], sonst: "Schreib die Rechnung ab, aber mit 6 statt x.", hilfen: ["Die 6 kommt an die Stelle von x: 4 · 6 + 5.", "Zuerst mal: 4 · 6 = 24.", "24 + 5 = 29."] },
    { frage: "Jetzt kommt eine andere Zahl hinein: x = 0. Welche Zahl kommt unten heraus?", wert: 5, ok: "4 · 0 + 5 = 0 + 5 = 5. Kommt kein Gast, braucht nur der Professor Kekse.", fehler: [{ wert: 9, text: "4 · 0 ist nicht 4. Bekommen 0 Gäste je 4 Kekse, braucht man für sie gar keine." }, { wert: 45, text: "Aus der 4 und der 0 wird nicht 40. Dazwischen steht ein Malpunkt: 4 · 0." }, { wert: 0, text: "4 · 0 = 0 stimmt. Es fehlt noch + 5." }], sonst: "Schreib die Rechnung ab, aber mit 0 statt x.", hilfen: ["4 · 0 + 5.", "4 · 0 = 0.", "0 + 5 = 5."] }],
    { zeig: i => i < 2 ? male([6, 0][i], -1) : spiel(svg, 3000, t => male(0, t)) }); }

{ const svg = $("b-mal"), male = t => { const add = neuBild(svg, 330), X = [130, 330, 530], u = t < 0 ? 0 : weich(t, 300, 700), M = [[-20, -22], [20, -22], [-20, -58], [20, -58]];
    add(text([330, 34], "x = 4", 40, BLAU)); X.forEach((x, i) => { tuete(add, x, 210, 1.35, "x", u); if (u) M.forEach(([a, b]) => murmel(gruppe(add, { opacity: u }), x + a * 1.2, 210 + b * 1.2, 17)); if (t >= 0) { da(add(text([x, 244], "4", 36, BLAU)), u); if (i) da(add(text([x - 100, 244], "+", 36)), u); } });
    if (t < 0) { add(el("path", { d: "M72 224V238H588V224", fill: "none", stroke: GRAU, "stroke-width": 3 })); add(termText([330, 280], "zusammen 3x = ?", 42)); } else da(add(termText([330, 298], "3x = 3 · 4 = 12", 44, { farben: { 4: "t-gross" } })), weich(t, 1300, 500)); };
  folge($("a-mal"), [{ frage: "In jeder Tüte sind 4 Murmeln. Wie viele Murmeln sind es zusammen?", einheit: "Murmeln", wert: 12, ok: "3x heißt 3 · x. Für x = 4 ist das 3 · 4 = 12. Die 3 sagt, wie viele Tüten es sind.", fehler: [{ wert: 34, text: "Die 4 rückt nicht einfach neben die 3. Zwischen 3 und x steckt ein Malpunkt, den man nicht hinschreibt. Schau aufs Bild: 34 Murmeln passen nicht in drei Tüten mit je 4." }, { wert: 7, text: "Du hast 3 + 4 gerechnet. Es sind aber drei Tüten, in jeder 4 Murmeln." }, { wert: 4, text: "4 sind es in einer Tüte. Es sind drei Tüten." }], sonst: "Drei Tüten, in jeder 4 Murmeln. Welche Malaufgabe ist das?", hilfen: ["3x heißt 3 · x.", "Setz 4 für x ein: 3 · 4.", "3 · 4 = 12."] }], { zeig: i => i ? spiel(svg, 2000, male) : male(-1) }); }

/* ---------- Paare verbinden ----------
   links, rechts: [{ id, name, male(add, x, y, zu, breite) }]. x|y ist die linke obere Ecke vom Feld. Erst links oder rechts tippen, dann die andere Seite. */
function verbinde(svg, aus, { links, rechts, hoch = 118, lb = 430, falsch, gut, ende, dann }) {
  let an = null; const paar = new Set(), RX = lb + 90, RB = 710 - RX, y = i => 8 + i * (hoch + 12), mitte = i => y(i) + hoch / 2;
  const tipp = (seite, i) => {
    const id = (seite ? rechts : links)[i].id; if (paar.has(id)) return;
    if (!an || an[0] === seite) { an = [seite, i]; male(seite, i); return melde(aus, seite ? "Tipp jetzt links an, was dazu passt." : "Tipp jetzt rechts den Term an, der dazu passt.", "hinweis"); }
    const l = links[seite ? an[1] : i], r = rechts[seite ? i : an[1]]; an = null;
    if (l.id !== r.id) { male(seite, i); return melde(aus, falsch(l.id, r.id), "hinweis"); }
    paar.add(id); const alles = paar.size === links.length; male(seite, i); melde(aus, "<strong>Richtig.</strong> " + gut[id] + (alles ? " " + ende : ""), "ok"); if (alles) dann();
  };
  function male(seite, i) {
    const add = neuBild(svg, y(links.length)); links.forEach((l, a) => { if (paar.has(l.id)) add(linie([lb + 10, mitte(a)], [RX, mitte(rechts.findIndex(r => r.id === l.id))], { stroke: "#1d6b34", "stroke-width": 7 })); });
    [links, rechts].forEach((liste, s) => liste.forEach((e, k) => { const f = [s ? RX : 10, y(k), s ? RB : lb, hoch], zu = paar.has(e.id), aktiv = an && an[0] === s && an[1] === k, g = knopf(add, f, e.name + (zu ? ", verbunden" : aktiv ? ", ausgewählt" : ""), () => tipp(s, k), { stroke: zu ? "#1d6b34" : aktiv ? ORANGE : "#8b95a3", "stroke-width": aktiv ? 6 : 3, fill: zu ? "#e7f4ea" : aktiv ? "#fff1d6" : "#fff" }); e.male(g, f[0], f[1], zu, f[2]); if (s === seite && k === i) svg.lastChild.focus({ preventScroll: true }); }));
  }
  male();
}
const rTerm = (id, t = id) => ({ id, name: "Term " + t.replace("·", "mal").replace("−", "minus").replace(":", "geteilt durch"), male: (add, x, y, zu, b) => add(termText([x + b / 2, y + 61], t, 46)) });
{ const T = (n, m) => (add, x, y) => { for (let i = 0; i < n; i++) tuete(add, x + 45 + i * 66, y + 100, .76); for (let i = 0; i < m; i++) murmel(add, x + 45 + n * 66 + i * 38 - 8, y + 84, 15); };
  const L4 = [["5x", 5, 0, "5 Tüten"], ["x + 5", 1, 5, "1 Tüte und 5 einzelne Murmeln"], ["1 · x", 1, 0, "1 Tüte"], ["2x + 3", 2, 3, "2 Tüten und 3 einzelne Murmeln"]].map(([id, n, m, name]) => ({ id, name: "Bild: " + name, male: T(n, m) }));
  const WAS = { "5x": "5x sind 5 Tüten", "x + 5": "x + 5 ist 1 Tüte und dazu 5 einzelne Murmeln", "1 · x": "1 · x ist 1 Tüte", "2x + 3": "2x + 3 sind 2 Tüten und dazu 3 einzelne Murmeln" }, aus = $("a-tueten");
  verbinde($("b-tueten"), aus, { links: L4, rechts: ["1 · x", "2x + 3", "5x", "x + 5"].map(t => rTerm(t)), falsch: (l, r) => `${WAS[r]}. Such das passende Bild.`,
    gut: { "5x": "5 Tüten mit je x Murmeln: 5 · x, kurz 5x.", "x + 5": "1 Tüte und 5 einzelne Murmeln: x + 5.", "1 · x": "Eine Tüte ist 1 · x. Man schreibt dafür einfach x.", "2x + 3": "2 Tüten und 3 einzelne Murmeln: 2x + 3." }, ende: "<br>Merk dir: Steht x allein da, heißt es 1 · x, also einmal x.", dann: () => geloest(aus, aus) }); }

{ const svg = $("b-strich"), K = Array.from({ length: 20 }, (_, i) => [66 + i % 5 * 62, 60 + Math.floor(i / 5) * 62]), G = [100, 260, 420], male = t => { const add = neuBild(svg, 500); add(kasten(24, 22, 332, 270, { rx: 12, fill: "#8d99a8", stroke: "#4c5663", "stroke-width": 4 }));
    add(text([520, 64], "x = 4", 40, BLAU)); add(termText([520, 128], "20 − 3x", 46)); if (t < 0) add(termText([520, 190], "= ?", 46)); else { da(add(termText([520, 190], "= 20 − 12", 42)), weich(t, 2600, 400)); da(add(text([520, 250], "= 8", 46, ORANGE)), weich(t, 3300, 400)); }
    G.forEach((x, i) => { gast(add, x, 440, 1.15, i); teller(add, x, 446, 52); add(text([x, 482], "x", 34, BLAU)); }); add(text([500, 462], "x Kekse", 34, BLAU, "start")); add(text([500, 424], "jeder nimmt", 34, DUNKEL, "start"));
    K.forEach(([x, y], i) => { const k = 19 - i; if (k >= 12 || t < 0) return keks(add, x, y, 23); const g = Math.floor(k / 4), m = k % 4, u = weich(t, 300 + g * 700 + m * 90, 600); keks(add, ...flug([x, y], [G[g] + [-20, 6, 26, 2][m], 440 + [0, 4, -8, -14][m]], u, 50), 23 - 9 * u); }); };
  folge($("a-strich"), [{ frage: "Jeder Gast nimmt sich 4 Kekse, also ist x = 4. Wie viele Kekse bleiben auf dem Blech?", einheit: "Kekse", wert: 8, ok: 'Die 3 Gäste nehmen zusammen 3 · 4 = 12 Kekse. Dann bleiben 20 − 12 = 8. Mal kommt vor minus: <a href="../punkt-vor-strich/">Punkt vor Strich</a> gilt auch beim Einsetzen.', fehler: [{ wert: 68, text: "Du hast zuerst 20 − 3 gerechnet. Zwischen 3 und x steckt aber ein Malpunkt, und Punkt kommt vor Strich. 68 Kekse können gar nicht übrig bleiben." }, { wert: 12, text: "12 Kekse nehmen die Gäste mit. Wie viele bleiben?" }, { wert: 13, text: "Du hast 3 + 4 gerechnet. Es sind 3 Gäste, jeder nimmt 4: also mal." }, { wert: 16, text: "Du hast nur einem Gast Kekse gegeben. Es sind 3." }, { wert: -14, text: "3x ist nicht 34. Es heißt 3 · 4." }], sonst: "Wie viele Kekse nehmen die 3 Gäste zusammen? So viele fehlen dann auf dem Blech.", hilfen: ["Schreib den Malpunkt dazu und setz ein: 20 − 3 · 4.", "Punkt vor Strich: 3 · 4 = 12.", "20 − 12 = 8."] }], { zeig: i => i ? spiel(svg, 3800, male) : male(-1) }); }

{ const svg = $("b-gleich"), GL = (add, x, y, f) => { add(el("path", { d: `M${x - 13} ${y - 40}L${x - 10} ${y}H${x + 10}L${x + 13} ${y - 40}Z`, fill: "#f7fbfd", stroke: "#5b6b78", "stroke-width": 2.5 })); add(el("path", { d: `M${x - 11.6} ${y - 27}L${x - 9.6} ${y - 1.5}H${x + 9.6}L${x + 11.6} ${y - 27}Z`, fill: f })); };
  const male = (y, t) => { const add = neuBild(svg, 330), D = [[125, "x", 3, "#f2a03a", "Saft"], [360, "y", y, "#f2a03a", "Saft"], [595, "x", 3, "#9fd0ea", "Wasser"]], st = { rx: 6, fill: "#8d99a8", stroke: "#4c5663", "stroke-width": 3 };
    svg.setAttribute("viewBox", "0 44 720 290"); D.forEach(([x, b, n, f, was], i) => { add(kasten(x - 102, 180, 204, 14, st)); for (let k = 0; k < n; k++) GL(add, x - (n - 1) * 18 + k * 36, 178, f);
      add(text([x, 92], b, 58, BLAU)); if (i) add(text([x - 117, 94], "+", 44)); add(text([x, 220], was, 32)); add(text([x, 254], i === 1 ? "Erwachsene" : "Kinder", 32));
      if (t >= 0) { da(add(text([x, 304], n, 46, BLAU)), weich(t, 300 + i * 400, 300)); if (i) da(add(text([x - 117, 304], "+", 40)), weich(t, 300 + i * 400, 300)); } }); if (t < 0) add(text([360, 304], `x = 3 und y = ${y}`, 40, BLAU)); };
  folge($("a-gleich"), [{ frage: "Es kommen x = 3 Kinder und y = 5 Erwachsene. Wie viele Gläser sind x + y + x?", einheit: "Gläser", wert: 11, ok: "3 + 5 + 3 = 11. Beide x stehen für die 3.", fehler: [{ wert: 8, text: "Du hast x nur einmal eingesetzt. x steht zweimal im Term: ein Glas Saft und ein Glas Wasser für jedes Kind." }, { wert: 13, text: "y steht nur einmal da, x zweimal." }], sonst: "Schreib den Term ab. Für jedes x schreibst du 3, für y schreibst du 5.", hilfen: ["Für beide x die 3, für y die 5: 3 + 5 + 3.", "3 + 5 + 3 = 11."] },
    { frage: "Beim nächsten Fest kommen wieder x Kinder und y Erwachsene. Darf dann x = 3 und auch y = 3 sein?", antworten: [["Nein, verschiedene Buchstaben müssen verschiedene Zahlen sein.", false, "Stell es dir vor: Können 3 Kinder und 3 Erwachsene kommen?"], ["Ja, das geht.", true, "3 Kinder und 3 Erwachsene können kommen. Verschiedene Buchstaben dürfen für dieselbe Zahl stehen, sie müssen es aber nicht."]] }],
    { zeig: i => { ruheBild(svg); i === 0 ? male(5, -1) : i === 1 ? spiel(svg, 2200, t => male(5, t)) : spiel(svg, 2200, t => male(3, t)); } }); }

/* ---------- 3 Sätze und Terme ---------- */
{ const svg = $("b-weniger"), S = 24, male = t => { const add = neuBild(svg, 240), x0 = 90, X = 17 * S, T = X - 5 * S, st = { "stroke-width": 3 };
    add(text([10, 76], "Lea", 36, DUNKEL, "start")); add(text([10, 176], "Tom", 36, DUNKEL, "start"));
    add(kasten(x0, 46, X, 56, { fill: "#cfe2f7", stroke: BLAU, ...st })); add(text([x0 + X / 2, 76], "x Murmeln", 38, BLAU));
    add(kasten(x0, 146, T, 56, { fill: "#fde3cf", stroke: ORANGE, ...st })); add(kasten(x0 + T, 146, 5 * S, 56, { fill: "none", stroke: LILA, "stroke-dasharray": "8 7", ...st })); add(text([x0 + X + 14, 176], "5 weniger", 36, LILA, "start"));
    for (const x of [x0 + T, x0 + X]) add(linie([x, 106], [x, 142], { stroke: LILA, "stroke-width": 2, "stroke-dasharray": "3 7" }));
    if (t < 0) add(gr(schrift([x0 + T / 2, 176], "?", "t-klein"), 48)); else nameFliegt(add(termText([x0 + T / 2, 176], "x − 5", 42, { farben: { 5: "t-z" } })), t, 200, [x0 + X / 2, 76]); };
  folge($("a-weniger"), [{ frage: "Wie viele Murmeln hat Tom? Leg den Term aus den Karten. Du brauchst nicht alle.", karten: ["5", "x", "+", "−", "·"], soll: "x-5", ok: "Du fängst mit Leas x Murmeln an und nimmst 5 weg: x − 5. Probe mit x = 12: Tom hat 12 − 5 = 7, das sind 5 weniger als 12.",
    fehler: [["5-x", "Im Satz steht die 5 zuerst, im Term aber nicht. Probier es mit einer Zahl: Lea hat 12 Murmeln. Dann hat Tom 12 − 5 = 7. In deinem Term stünde 5 − 12."], ["x+5", "Dann hätte Tom mehr als Lea. Er hat aber weniger."], ["5x", "Das wären fünfmal so viele Murmeln, wie Lea hat."], ["x", "So viele hat Lea. Tom hat 5 weniger."]], sonst: "Womit fängst du an, und was nimmst du weg?", hilfen: ["Nimm zuerst eine Zahl: Hat Lea 12 Murmeln, dann hat Tom 12 − 5.", "Jetzt schreibst du x statt 12.", "Der Term heißt x − 5."] }], { zeig: i => i ? spiel(svg, 1300, male) : male(-1) }); }

{ const ST = { doppelt: [["x", 150], ["x", 150]], mehr: [["x", 150], ["4", 56, 1]], halb: [["x : 2", 75], ["", 75, 2]], weniger: [["x − 4", 94], ["4", 56, 2]] };
  const satz = (id, t) => ({ id, name: "Satz: " + t, male: (add, x, y, zu) => { add(termText([x + 16, y + (zu ? 32 : 62)], t, 36, { anker: "start" })); if (zu) { let a = x + 18; for (const [w, b, art = 0] of ST[id]) { add(kasten(a, y + 60, b, 46, { fill: ["#cfe2f7", "#f3d3e4", "none"][art], stroke: [BLAU, LILA, GRAU][art], "stroke-width": 3, ...(art === 2 ? { "stroke-dasharray": "7 6" } : {}) })); if (w) add(termText([a + b / 2, y + 84], w, w.length > 2 ? 28 : 34)); a += b; } } } });
  const R = [["mehr", "x + 4"], ["halb", "x : 2"], ["weniger", "x − 4"], ["doppelt", "2x"]].map(([id, t]) => rTerm(id, t)), WAS = { mehr: "x + 4 macht die Zahl um 4 größer", halb: "x : 2 teilt die Zahl in zwei gleiche Teile", weniger: "x − 4 nimmt von der Zahl 4 weg", doppelt: "2x heißt 2 · x" }, weiter = document.createElement("div");
  weiter.hidden = true; $("a-saetze").after(weiter);
  verbinde($("b-saetze"), $("a-saetze"), { links: [satz("doppelt", "das Doppelte von x"), satz("weniger", "4 weniger als x"), satz("mehr", "4 mehr als x"), satz("halb", "die Hälfte von x")], rechts: R, falsch: (l, r) => `${WAS[r]}. Such den Satz, der das sagt.`,
    gut: { doppelt: "Das Doppelte ist zweimal die Zahl: 2 · x, kurz 2x.", weniger: "Du fängst mit x an und nimmst 4 weg: x − 4.", mehr: "Zu x kommen 4 dazu: x + 4.", halb: "Die Hälfte heißt: durch 2 teilen, x : 2." }, ende: "", dann: () => { folge(weiter, [{ frage: "Jetzt andersherum: Welcher Satz passt zum Term 2x + 3?", antworten: [
      ["das Dreifache von x und dazu 2", false, "Das wäre 3x + 2. Schau, welche Zahl vor dem x steht."], ["das Doppelte von x und dazu 3", true, "2x ist das Doppelte von x, + 3 heißt: 3 dazu."], ["das Fünffache von x", false, "Das wäre 5x. Probier x = 10: 2 · 10 + 3 = 23, aber 5 · 10 = 50."]] }]); inSicht(weiter); } }); }

{ const svg = $("b-raetsel"), Z = ["Denk dir eine Zahl", "mal 2", "plus 6", "geteilt durch 2", "minus deine Zahl"], W = n => [n, 2 * n, 2 * n + 6, n + 3, 3], TB = [[1, 0], [2, 0], [2, 6], [1, 3], [0, 3]];
  /* n = 0: mit Tüten statt Zahlen */
  const male = (n, t = -1) => { const add = neuBild(svg, 450); Z.forEach((z, i) => { const y = 8 + i * 88; add(kasten(10, y, 700, 78, { rx: 10, fill: i === 4 ? "#fff1d6" : "#f6f3ec", stroke: "#c9c0ae", "stroke-width": 2 })); add(text([28, y + 41], z, 36, DUNKEL, "start"));
      if (t < 0) { if (i === 0) add(text([530, y + 41], n, 44, BLAU)); else if (i === 4) add(gr(schrift([530, y + 41], "?", "t-klein"), 48)); return; }
      const g = gruppe(add, { opacity: weich(t, 200 + i * 800, 500) }); if (n) return g(text([530, y + 41], W(n)[i], 44, i === 4 ? ORANGE : BLAU));
      const [a, m] = TB[i], x = 420; for (let k = 0; k < a; k++) tuete(g, x + k * 60, y + 72, .66); for (let k = 0; k < m; k++) murmel(g, x + a * 60 - 6 + k % 3 * 32, y + (m > 3 ? 24 + Math.floor(k / 3) * 31 : 42), 13); }); };
  const h = n => [`Mal 2: 2 · ${n} = ${2 * n}.`, `Plus 6: ${2 * n + 6}. Geteilt durch 2: ${n + 3}.`, `Minus deine Zahl: ${n + 3} − ${n} = 3.`], f = n => [{ wert: n + 3, text: `Fast. Zum Schluss ziehst du noch deine Zahl vom Anfang ab, also ${n}.` }, { wert: 2 * n + 6, text: "Es fehlen noch zwei Schritte: durch 2 teilen und deine Zahl abziehen." }];
  folge($("a-raetsel"), [
    { frage: "Probier es zuerst mit der Zahl 4. Was kommt am Ende heraus?", wert: 3, ok: "4, 8, 14, 7 und am Ende 3.", fehler: f(4), sonst: "Rechne Zeile für Zeile. Jede Zeile rechnet mit dem Ergebnis der Zeile darüber.", hilfen: h(4) },
    { frage: "Nimm jetzt die Zahl 10. Was kommt am Ende heraus?", wert: 3, ok: "10, 20, 26, 13 und wieder 3.", fehler: f(10), sonst: "Rechne Zeile für Zeile. Zum Schluss ziehst du 10 ab.", hilfen: h(10) },
    { frage: "Was kommt heraus, wenn du dir irgendeine andere Zahl x denkst?", antworten: [["Das kann man nicht wissen.", false, "Probier noch eine Zahl, zum Beispiel 1 oder 100. Was kommt heraus?"], ["Immer 3.", true, "Im Bild ist x eine Tüte Murmeln. Niemand weiß, wie viele darin sind. Zum Schluss ist die Tüte weg, und 3 Murmeln bleiben. Mit x zeigst du es für alle Zahlen auf einmal."]] }],
    { zeig: i => { ruheBild(svg); i < 2 ? male([4, 10][i]) : spiel(svg, 4000, t => male(i === 2 ? 10 : 0, t)); } }); }

/* ---------- 4 Figuren und Muster ---------- */
{ const svg = $("b-umfang"), S = 34, H = Math.sqrt(49 - 4) * S, A = [360 - 2 * S, 30 + H], B = [360 + 2 * S, 30 + H], C = [360, 30], male = (t, a = "a") => { const add = neuBild(svg, t < 0 ? 324 : 420), w = a + " cm"; add(el("polygon", { points: punkte([A, B, C]), fill: "#eef4fb" }));
    add(linie(A, C, { stroke: BLAU, "stroke-width": 8 })); add(linie(B, C, { stroke: BLAU, "stroke-width": 8 })); add(linie(A, B, { stroke: LILA, "stroke-width": 8 })); add(text([306, 134], w, 42, BLAU, "end")); add(text([414, 134], w, 42, BLAU, "start")); add(text([360, 296], "4 cm", 40, LILA));
    if (t >= 0) { let x = 360 - 9 * S; [[A, C, 7, BLAU, a], [C, B, 7, BLAU, a], [B, A, 4, LILA, "4"]].forEach(([p, q, l, f, z], i) => { const u = weich(t, 300 + i * 900, 800), y = 352; if (u) add(linie(misch(p, [x, y], u), misch(q, [x + l * S, y], u), { stroke: f, "stroke-width": 8, "stroke-linecap": "butt" })); if (u === 1) { for (const e of [x, x + l * S]) add(linie([e, y - 12], [e, y + 12], { stroke: DUNKEL, "stroke-width": 3 })); add(text([x + l * S / 2, y + 36], z, 38, f)); } x += l * S; }); } };
  folge($("a-umfang"), [{ frage: "Schreib einen Term für den Umfang in cm.", name: "a", soll: "2a+4", ok: "Zweimal a und einmal 4, also 2 · a + 4. Auch a + a + 4 ist richtig.", fehler: [["a+4", "a kommt zweimal vor, links und rechts."], ["4a", "Nur zwei Seiten sind a cm lang. Die untere ist 4 cm lang."], ["6a", "Die 4 hat kein a. Sie kommt einfach dazu."], ["8a", "Der Umfang ist der Weg außen herum. Die Seiten werden zusammengezählt."], ["2a", "Es fehlt noch die Seite unten."], ["3a", "Nur zwei Seiten sind a cm lang. Die untere ist 4 cm lang."]], sonst: "Lauf einmal außen herum und schreib jede Seite auf, mit Plus dazwischen.", hilfen: ["Einmal herum: a, dann noch einmal a, dann 4.", "a + a + 4. Kürzer: 2a + 4."] },
    { frage: "Wie lang ist der Umfang, wenn a = 7 ist?", einheit: "cm", wert: 18, ok: "2 · 7 + 4 = 14 + 4 = 18. Ein Term gilt für alle Dreiecke dieser Art.", fehler: [{ wert: 31, text: "2a heißt 2 · 7, nicht 27." }, { wert: 11, text: "a kommt zweimal vor. Setz beide Male 7 ein." }, { wert: 22, text: "Punkt vor Strich: zuerst 2 · 7, dann + 4." }, { wert: 13, text: "2a heißt 2 mal 7, nicht 2 plus 7." }], sonst: "Setz in 2a + 4 für a die 7 ein.", hilfen: ["2 · 7 + 4.", "14 + 4 = 18."] }],
    { zeig: i => { ruheBild(svg); i ? spiel(svg, 3000, t => male(t, i === 1 ? "a" : "7")) : male(-1); } }); }

/* Tische von oben. farbe: 0 bis 1 färbt die Stühle (4 je Tisch blau, die zwei am Ende lila) */
function tische(add, n, y, farbe = 0) {
  const w = 108, x0 = 360 - n * w / 2, stuhl = (x, yy, f) => { const r = { rx: 8, "stroke-width": 3 }; add(kasten(x - 15, yy - 15, 30, 30, { fill: "#d9d2c5", stroke: GRAU, ...r })); if (farbe) add(kasten(x - 15, yy - 15, 30, 30, { fill: f, stroke: DUNKEL, opacity: farbe, ...r })); };
  for (let i = 0; i < n; i++) { const x = x0 + i * w; for (const a of [.27, .73]) { stuhl(x + a * w, y - 62, "#5b9be0"); stuhl(x + a * w, y + 62, "#5b9be0"); } add(kasten(x + 1.5, y - 42, w - 3, 84, { rx: 5, fill: "#c98f4e", stroke: "#6b4720", "stroke-width": 3 })); } stuhl(x0 - 22, y, "#d06aa0"); stuhl(x0 + n * w + 22, y, "#d06aa0");
}
/* Tabelle: oben x, unten der Wert. spalten: [[x, Wert], …] */
function wertetabelle(add, y, oben, unten, spalten, { b = 96, x = 12, kopf = 696 - spalten.length * b, px = 34 } = {}) {
  const st = { fill: "none", stroke: "#b9b0a0", "stroke-width": 2 }; [oben, unten].forEach((t, j) => { add(kasten(x, y + j * 56, kopf, 56, { ...st, fill: "#f6f3ec" })); add(text([x + 14, y + j * 56 + 30], t, px, DUNKEL, "start")); });
  spalten.forEach((s, i) => s.forEach((w, j) => { add(kasten(x + kopf + i * b, y + j * 56, b, 56, st)); if (w !== "") add(gr(schrift([x + kopf + (i + .5) * b, y + j * 56 + 30], w, w === "?" ? "t-klein" : /^[a-z]$/.test(w) ? "t-gross" : ""), 38)); }));
}
{ const svg = $("b-tische-1"); let n = 2, max = 3; const war = new Set([2]);
  const male = () => { const add = neuBild(svg, 330); tische(add, n, 98); wertetabelle(add, 208, "Tische", "Stühle", [1, 2, 3, 4].map(k => [k, k === 4 ? (max > 3 ? "18" : "?") : war.has(k) ? 4 * k + 2 + "" : ""])); };
  const r = document.createElement("label"); r.className = "regler"; r.innerHTML = 'Anzahl der Tische: <output>2</output><input type="range" min="1" max="3" value="2">'; $("a-tische-1").before(r); const f = r.querySelector("input"); f.oninput = () => { n = +f.value; war.add(n); r.querySelector("output").textContent = n; male(); }; male();
  aufgabe($("a-tische-1"), { frage: "Wie viele Stühle passen an 4 Tische in einer Reihe?", einheit: "Stühle", wert: 18, tol: 0, ok: "Mit jedem Tisch kommen 4 Stühle dazu: 6, 10, 14, 18. Die zwei Stühle an den Enden bleiben immer. Zähl im Bild nach.", dann: () => { max = 5; f.max = 5; [1, 2, 3].forEach(k => war.add(k)); f.value = n = 4; r.querySelector("output").textContent = 4; svg.closest(".rahmen").classList.add("klebt"); male(); },
    fehler: [{ wert: 24, text: "Du hast 4 · 6 gerechnet. Wo zwei Tische zusammenstoßen, passt aber kein Stuhl hin." }, { wert: 16, text: "An den langen Seiten sind es 16. Schau auch auf die beiden Enden der Reihe." }, { wert: 14, text: "14 sind es bei 3 Tischen. Wie viele kommen mit dem vierten dazu?" }, { wert: 20, text: "Vergleiche 1, 2 und 3 Tische: Wie viele Stühle kommen jedes Mal dazu?" }], sonst: "Stell den Regler nacheinander auf 1, 2 und 3 und schau in die Tabelle. Wie viele Stühle kommen jedes Mal dazu?", hilfen: ["Bei 1, 2 und 3 Tischen sind es 6, 10 und 14 Stühle.", "Es kommen immer 4 dazu.", "14 + 4 = 18."] }); }
{ const svg = $("b-tische-2"), male = () => { const add = neuBild(svg, 330); tische(add, 3, 98, 1); wertetabelle(add, 208, "Tische", "Stühle", [["1", "6"], ["2", "10"], ["3", "14"], ["4", "18"], ["x", "?"]]); };
  const nach = (t, zehn) => { const add = neuBild(svg, 330); tische(add, 3, 98, 1); da(add(termText([360, 240], "4 · x + 2", 50, { farben: { 4: "t-gross", 2: "t-z" } })), zehn ? 1 : weich(t, 900, 400)); if (zehn) da(add(termText([360, 300], "4 · 10 + 2 = 42", 42, { farben: { 10: "t-gross", 2: "t-z" } })), weich(t, 900, 400)); else { da(add(text([344, 298], "4 an jedem Tisch", 34, BLAU, "end")), weich(t, 1500, 400)); da(add(text([392, 298], "2 an den Enden", 34, LILA, "start")), weich(t, 2100, 400)); } };
  folge($("a-tische-2"), [{ frage: "Wie viele Stühle sind es bei x Tischen? Leg den Term aus den Karten. Du brauchst nicht alle.", karten: ["x", "2", "6", "+", "4", "·"], soll: "4x+2", ok: "An jedem Tisch stehen 4 Stühle an den langen Seiten, das sind 4 · x. Dazu kommen 2 an den Enden.",
    fehler: [["2x+4", "Bei 1 Tisch stimmt das. Bei 2 Tischen kommen aber 2 · 2 + 4 = 8 heraus, und es sind 10. Was kommt mit jedem Tisch dazu?"], ["6x", "Bei 1 Tisch stimmt das. Bei 2 Tischen wären es 12, es sind aber 10."], ["4x", "Bei 1 Tisch wären das 4 Stühle. Es sind 6. Welche fehlen?"], ["x+4", "Mit jedem Tisch kommen 4 Stühle dazu. Bei x Tischen sind das 4 · x."], ["6x+4", "Bei 1 Tisch wären das 10 Stühle. Es sind 6."], ["4x+6", "Bei 1 Tisch wären das 10 Stühle. Es sind 6. Wie viele bleiben für die Enden?"], ["6x+2", "Bei 1 Tisch wären das 8 Stühle. Es sind 6."]], sonst: "Prüf deinen Term mit der Tabelle: Setz x = 1 und x = 2 ein. Es müssen 6 und 10 herauskommen.", hilfen: ["Mit jedem Tisch kommen 4 blaue Stühle dazu. Bei 3 Tischen sind das 4 · 3, bei x Tischen 4 · x.", "Bei 1 Tisch ist 4 · 1 = 4, es sind aber 6 Stühle. Es fehlen immer die 2 an den Enden.", "Der Term heißt 4 · x + 2."] },
    { frage: "Wie viele Stühle sind es bei 10 Tischen?", einheit: "Stühle", wert: 42, ok: "4 · 10 + 2 = 42. Dafür musst du keine 10 Tische zeichnen.", fehler: [{ wert: 48, text: "Punkt vor Strich: zuerst 4 · 10, dann + 2." }, { wert: 40, text: "Die 2 Stühle an den Enden fehlen noch." }, { wert: 60, text: "6 Stühle hat nur ein Tisch allein. In der Reihe fallen Stühle weg." }], sonst: "Setz in 4 · x + 2 für x die 10 ein.", hilfen: ["4 · 10 + 2.", "40 + 2 = 42."] }],
    { zeig: i => { ruheBild(svg); i ? spiel(svg, 2600, t => nach(t, i === 2)) : male(); } }); }

{ const svg = $("b-heft"), F = 28, male = t => { const add = neuBild(svg, 270); [[100, 1], [320, 2], [590, 3]].forEach(([x, n]) => { const y = 112; for (let r = -n; r <= n; r++) for (const [a, b] of r ? [[r, 0], [0, r]] : [[0, 0]]) { const p = [x + a * F - F / 2, y + b * F - F / 2, F, F], u = weich(t, r ? 900 : 200, 600); add(kasten(...p, { fill: "#e6e0d4", stroke: GRAU, "stroke-width": 2 })); if (u) add(kasten(...p, { fill: r ? "#7fb2ea" : "#d06aa0", stroke: DUNKEL, "stroke-width": 2, opacity: u })); } add(text([x, 240], "x = " + n, 36, BLAU)); }); };
  male(1e6); beimZeigen.heft = einmal(() => spiel(svg, 1700, male)); }
$("heft-1").innerHTML = heftSchritte([
  ["Zähl die Fliesen in den ersten Figuren und schreib eine Tabelle.", '<table><tr><th>x</th><td>1</td><td>2</td><td>3</td></tr><tr><th>Fliesen</th><td>5</td><td>9</td><td>13</td></tr></table>'],
  ["Such, was gleich bleibt: In der Mitte liegt immer 1 Fliese.", '<span class="t2">1</span>'],
  ["Such, was wächst: Es gibt 4 Arme. Jeder Arm hat x Fliesen.", '<span class="t3">4 · x</span>'],
  ["Zähl beides zusammen. Das ist der Term.", '<span class="t3">4x</span> + <span class="t2">1</span>'],
  ["Prüf den Term an einer Figur, die du schon gezählt hast. Für x = 3 müssen es 13 sein.", "4 · 3 + 1 = 13 ✓"],
  ["Jetzt kannst du auch große Figuren ausrechnen, zum Beispiel Figur 20.", "4 · 20 + 1 = 81"]]);

/* Dreiecke aus Streichhölzern. wie: 0 alle gleich, 1 Lea (1 am Anfang, dann je 2), 2 Tom (3 zuerst, dann je 2) */
function hoelzer(svg, n, wie, t = 1e6, unten = "") {
  const add = neuBild(svg, unten ? 270 : 210), s = Math.min(150, 1340 / (n + 1)), h = s * .866, x0 = 360 - (n + 1) * s / 4, y0 = 106 + h / 2, P = i => [x0 + i * s / 2, i % 2 ? y0 - h : y0], F = ["#d6a35c", "#5b9be0", "#d06aa0"];
  let nr = 0; const holz = (a, b) => { const [p, q] = [P(a), P(b)], v = u => misch(p, q, u), vorn = nr < (wie === 2 ? 3 : 1), u = wie ? weich(t, vorn ? 200 : 700 + Math.floor((nr - 1) / 2) * 450, 300) : 0; add(linie(v(.1), v(.9), { stroke: "#8a6a3e", "stroke-width": 11 })); add(linie(v(.1), v(.9), { stroke: F[0], "stroke-width": 7 })); if (u) da(add(linie(v(.1), v(.9), { stroke: F[vorn ? 2 : 1], "stroke-width": 12 })), u); add(kreis(...v(.9), 7, { fill: "#b5322a" })); nr++; };
  holz(0, 1); for (let k = 2; k <= n + 1; k++) { holz(k - 1, k); holz(k - 2, k); } if (unten) da(add(termText([360, 234], unten, 42)), weich(t, 700 + n * 450, 400));
}
{ const svg = $("b-hoelzer"); folge($("a-hoelzer"), [
  { frage: "Prüf Leas Term 1 + 2 · x am Bild. Wie viel ergibt er für x = 4?", wert: 9, ok: "1 + 2 · 4 = 1 + 8 = 9. Im Bild sind es wirklich 9 Hölzer.", fehler: [{ wert: 12, text: "Punkt vor Strich: zuerst 2 · 4, dann + 1. Oder hast du die Dreiecke einzeln gezählt? Nachbarn teilen sich ein Holz." }, { wert: 25, text: "2 · 4 ist 8, nicht 24." }, { wert: 8, text: "2 · 4 = 8 stimmt. Das eine Holz vom Anfang fehlt noch." }], sonst: "Setz für x die 4 ein und rechne zuerst mal.", hilfen: ["1 + 2 · 4.", "1 + 8 = 9."] },
  { frage: "Jetzt Toms Term 3 + 2 · (x − 1). Wie viel ergibt er für x = 4?", wert: 9, ok: "3 + 2 · (4 − 1) = 3 + 2 · 3 = 3 + 6 = 9.", fehler: [{ wert: 15, text: "Zuerst die Klammer: 4 − 1 = 3. Dann 2 · 3. Erst zum Schluss kommen die 3 vom Anfang dazu." }, { wert: 10, text: "In der Klammer steht 4 − 1. Rechne sie zuerst aus." }, { wert: 6, text: "2 · 3 = 6 stimmt. Die 3 Hölzer vom ersten Dreieck fehlen noch." }], sonst: "Zuerst die Klammer, dann mal, dann plus.", hilfen: ["Die Klammer: 4 − 1 = 3.", "2 · 3 = 6.", "3 + 6 = 9."] },
  { frage: "Welcher Term passt zum Muster?", antworten: [["nur der von Lea", false, "Tom kommt auf dieselbe Zahl. Schau noch einmal, wie er zählt."], ["nur der von Tom", false, "Lea kommt auf dieselbe Zahl. Schau noch einmal, wie sie zählt."], ["beide", true, "Beide zählen dieselben Hölzer, nur anders eingeteilt. Darum kommt für jedes x dasselbe heraus. Für x = 10: 1 + 2 · 10 = 21 und 3 + 2 · 9 = 21."]] }],
  { zeig: i => { ruheBild(svg); i === 0 ? hoelzer(svg, 4, 0) : i === 1 ? spiel(svg, 3000, t => hoelzer(svg, 4, 1, t, "Lea: 1 + 2 + 2 + 2 + 2")) : i === 2 ? spiel(svg, 3000, t => hoelzer(svg, 4, 2, t, "Tom: 3 + 2 + 2 + 2")) : spiel(svg, 5800, t => hoelzer(svg, 10, 1, t, "x = 10: 21 Hölzer")); } }); }

/* ---------- 5 Was bedeutet x? ---------- */
const apfel = (add, x, y, r = 50) => { add(el("path", { d: `M${x} ${y - r * .75}C${x - r * 1.5} ${y - r * 1.4} ${x - r * 1.3} ${y + r} ${x - r * .3} ${y + r}Q${x} ${y + r * .85} ${x + r * .3} ${y + r}C${x + r * 1.3} ${y + r} ${x + r * 1.5} ${y - r * 1.4} ${x} ${y - r * .75}Z`, fill: "#cf3b30", stroke: "#7d1f18", "stroke-width": 3 })); add(el("path", { d: `M${x} ${y - r * .75}Q${x + 2} ${y - r * 1.2} ${x + 10} ${y - r * 1.35}`, fill: "none", stroke: "#6b4720", "stroke-width": 6, "stroke-linecap": "round" })); add(el("path", { d: `M${x + 6} ${y - r}Q${x + 26} ${y - r * 1.45} ${x + 44} ${y - r * 1.1}Q${x + 26} ${y - r * .8} ${x + 6} ${y - r}Z`, fill: "#4f9a44" })); };
{ const svg = $("b-apfel"), male = (w, t = 1e6) => { const add = neuBild(svg, 330); [120, 340, 560].forEach((x, i) => { apfel(add, x, 94); const u = w === "a" ? 0 : weich(t, 200 + i * 350, 500), z = zettel(add, x, 206, 168, 62); add(linie([x, 144], [x, 176], { stroke: GRAU, "stroke-width": 3 })); gruppe(z, { transform: `scale(1 ${Math.max(Math.abs(Math.cos(u * Math.PI)), .05)})` })(termText([0, 3], u < .5 ? "a Cent" : w + " Cent", 36, { farben: { [w]: "t-gross" } })); });
    if (w === "a") add(termText([340, 290], "3a", 50)); else da(add(termText([340, 290], `3a = 3 · ${w} = ${3 * w} Cent`, 44, { farben: { [w]: "t-gross" } })), weich(t, 1500, 400)); };
  folge($("a-apfel"), [{ frage: "Was gibt der Term 3a an?", antworten: [["3 Äpfel", false, "a ist nicht die Abkürzung für Apfel. a ist eine Zahl: der Preis von einem Apfel in Cent. Was bekommst du, wenn du den Preis mal 3 nimmst?"], ["den Preis von 3 Äpfeln in Cent", true, "3a heißt nicht „3 Äpfel“. a ist der Preis von einem Apfel, und 3 · a ist der Preis von 3 Äpfeln. Eine Variable steht immer für eine Zahl, nie für ein Ding."], ["den Preis von einem Apfel in Cent", false, "Das wäre nur a. Vor dem a steht noch die 3, also 3 · a."]] },
    { frage: "Diese Woche ist a = 40. Wie viel Cent kosten die 3 Äpfel?", einheit: "Cent", wert: 120, ok: "3 · 40 = 120. Die Äpfel kosten 120 Cent, also 1,20 €.", fehler: [{ wert: 340, text: "3a heißt 3 · a. Die 40 rückt nicht einfach neben die 3." }, { wert: 43, text: "Drei Äpfel kosten dreimal so viel wie einer. Rechne mal." }, { wert: 1.2, text: "1,20 € stimmt. Gefragt ist der Preis in Cent." }], sonst: "Setz in 3 · a für a die 40 ein.", hilfen: ["3a heißt 3 · a.", "3 · 40 = 120."] }],
    { zeig: i => i < 2 ? male("a") : spiel(svg, 2200, t => male("40", t)) }); }
{ const svg = $("b-gewitter"), PX = 138, X0 = 92, male = (s, km, t = -1, von = km) => { const add = neuBild(svg, 390), x = X0 + PX * (von + (km - von) * (t < 0 ? 1 : weich(t, 0, 900))), erg = t < 0 ? 0 : weich(t, 900, 400);
    add(kasten(0, 0, 720, 292, { fill: "#b9c6d4" })); add(kasten(0, 292, 720, 98, { fill: "#fff" })); add(kasten(0, 276, 720, 18, { fill: "#6f9a58" }));
    add(kasten(X0 - 46, 204, 92, 74, { fill: "#f1e2c4", stroke: "#6b4720", "stroke-width": 3 })); add(el("path", { d: `M${X0 - 60} 206L${X0} 156L${X0 + 60} 206Z`, fill: "#b5482a", stroke: "#6b2a18", "stroke-width": 3 })); add(kasten(X0 - 12, 234, 24, 44, { fill: "#7a4b2a" }));
    add(el("path", { d: `M${x + 8} 116l-24 62h20l-10 98l44-118h-22l16-42z`, fill: "#ffd23f", stroke: "#8a6a00", "stroke-width": 3 })); for (const [a, b, r] of [[-54, 84, 32], [-14, 66, 42], [34, 76, 38], [-16, 98, 32], [22, 102, 28]]) add(kreis(x + a, b, r, { fill: "#4b5666" }));
    add(kasten(202, 14, 16, 16, { fill: DUNKEL })); add(kreis(210, 88, 62, { fill: "#fff", stroke: DUNKEL, "stroke-width": 6 })); add(gr(schrift([210, 78], s, "t-gross"), 50)); add(text([210, 118], "Sek.", 32));
    const p = { stroke: GRAU, "stroke-width": 3 }; add(linie([X0, 316], [x, 316], p)); for (const q of [X0, x]) add(linie([q, 306], [q, 326], p)); add(text([(X0 + x) / 2, 354], erg ? "≈ " + km + " km" : "? km", 40, ORANGE)); };
  const F = s => [{ wert: s * 3, text: "Du hast mal 3 gerechnet. In der Formel steht geteilt durch 3." }, { wert: s, text: `${s} sind die Sekunden. Setz sie für s ein und teile durch 3.` }, { wert: s - 3, text: "In der Formel steht geteilt durch 3, nicht minus 3." }];
  folge($("a-gewitter"), [{ frage: "Zwischen Blitz und Donner zählst du 12 Sekunden. Wie weit ist das Gewitter ungefähr weg?", einheit: "km", wert: 4, ok: "s = 12 eingesetzt: 12 : 3 = 4. Das Gewitter ist ungefähr 4 km weg.", fehler: F(12), sonst: "Setz die Sekunden für s ein.", hilfen: ["s ist 12. Also 12 : 3.", "12 : 3 = 4."] },
    { frage: "Beim nächsten Blitz zählst du nur noch 6 Sekunden. Wie weit ist das Gewitter jetzt ungefähr weg?", einheit: "km", wert: 2, ok: "6 : 3 = 2. Das Gewitter kommt näher. Die Formel ist dieselbe, nur die Zahl für s ist neu.", fehler: F(6), sonst: "Setz jetzt 6 für s ein.", hilfen: ["s ist 6. Also 6 : 3.", "6 : 3 = 2."] }],
    { zeig: i => i === 0 ? male(12, 4) : i === 1 ? male(6, 2) : spiel(svg, 1800, t => male(6, 2, t, 4)) }); }

/* ---------- 6 Üben ---------- */
const SU = $("b-ueben"), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const ARTEN = {
  einsetz() { // geführt: erst die Tüten, dann die einzelnen Murmeln dazu
    let a, x, b; do { a = zw(2, 5); x = zw(2, 8); b = zw(1, 6); } while (a === x || b === x || a === b || (a === 3 && x === 4) || (a === 2 && b === 3)); const T = `${a}x + ${b}`, B = t => { const add = neuBild(SU, 270), u = t < 0 ? 0 : weich(t, 200, 700), w = 100, x0 = 58; add(text([300, 34], `x = ${x}`, 40, BLAU)); for (let i = 0; i < a; i++) { tuete(add, x0 + i * w, 176, 1.05, "x", u); if (u) { const g = gruppe(add, { opacity: u }); for (let k = 0; k < x; k++) murmel(g, x0 + i * w - 24 + k % 3 * 24, 162 - Math.floor(k / 3) * 26, 11); } } for (let k = 0; k < b; k++) murmel(add, x0 + a * w - 16 + k % 3 * 34, 158 - Math.floor(k / 3) * 34, 15, "#d06aa0");
        if (t < 0) add(termText([360, 232], `zusammen ${T}`, 40)); else da(add(termText([360, 232], `${a} · ${x} + ${b} = ${a * x + b}`, 44, { farben: { [x]: "t-gross" } })), weich(t, 900, 400)); };
    return { was: `In jeder der ${a} Tüten sind x Murmeln. ${b === 1 ? "1 Murmel liegt" : b + " Murmeln liegen"} einzeln daneben. Zusammen sind es ${T} Murmeln.`, zeig: i => i < 2 ? B(-1) : spiel(SU, 1500, B), schritte: [
      { frage: `Es ist x = ${x}. Wie viele Murmeln sind in den ${a} Tüten zusammen, also ${a}x?`, einheit: "Murmeln", wert: a * x, ok: `${a} · ${x} = ${a * x}.`, fehler: [{ wert: +`${a}${x}`, text: `${a}x heißt ${a} · x. Die ${x} rückt nicht neben die ${a}.` }, { wert: a + x, text: `${a} Tüten mit je ${x} Murmeln: Rechne mal.` }, { wert: a * x + b, text: "So viele sind es mit den einzelnen Murmeln. Hier sind nur die in den Tüten gefragt." }], sonst: `${a} Tüten, in jeder ${x} Murmeln.`, hilfen: [`${a}x heißt ${a} · x, also ${a} · ${x}.`, `${a} · ${x} = ${a * x}.`] },
      { frage: `Wie viele Murmeln sind es mit den einzelnen, also ${T}?`, einheit: "Murmeln", wert: a * x + b, ok: `${a} · ${x} + ${b} = ${a * x} + ${b} = ${a * x + b}.`, fehler: [{ wert: a * (x + b), text: `Zähl zu ${a * x} einfach ${b} dazu.` }], sonst: `In den Tüten sind ${a * x}. Was kommt noch dazu?`, hilfen: [`${a * x} aus den Tüten und ${b} daneben.`, `${a * x} + ${b} = ${a * x + b}.`] }] };
  },
  satz() {
    const n = zw(3, 9), k = zw(3, 9), A = wuerfel([
      { t: `${k} weniger als x`, s: `x-${k}`, z: `x − ${k}`, f: [[`${k}-x`, `Du fängst mit x an und nimmst ${k} weg. Probier x = 20: ${k} weniger als 20 ist ${20 - k}.`], [`x+${k}`, "Das wäre mehr als x."]], h: [`Nimm zuerst eine Zahl: ${k} weniger als 20 ist 20 − ${k}.`, `Mit x statt 20: x − ${k}.`], r: [["", 200], [k + "", 70, 2]], e: 270 },
      { t: `das ${{ 3: "Dreifache", 4: "Vierfache", 5: "Fünffache", 6: "Sechsfache", 7: "Siebenfache", 8: "Achtfache", 9: "Neunfache" }[n]} von x`, s: `${n}x`, z: `${n}x`, f: [[`x+${n}`, `Das wäre nur ${n} mehr als x.`]], h: [`Gemeint ist ${n}-mal die Zahl.`, `${n} · x, kurz ${n}x.`], r: Array(n).fill(["x", 60]), e: 60 },
      { t: `${k} mehr als das Doppelte von x`, s: `2x+${k}`, z: `2x + ${k}`, f: [["2x", `Das ist das Doppelte. Es soll noch ${k} mehr sein.`], [`x+${k}`, "Du brauchst das Doppelte von x."], [`${k}x+2`, `Das Doppelte heißt 2 · x. Die ${k} kommt dazu.`], [`2(x+${k})`, `Verdopple nur x. Die ${k} kommt danach einmal dazu.`]], h: ["Das Doppelte von x ist 2x.", `${k} mehr: 2x + ${k}.`], r: [["x", 200], ["x", 200], [k + "", 70, 1]], e: 200 },
      { t: "die Hälfte von x", s: "x/2", z: "x : 2", f: [["2x", "Das wäre das Doppelte."], ["x-2", "Das wäre 2 weniger als x."], ["2/x", "Geteilt wird x, nicht die 2."]], h: ["Die Hälfte bekommst du, wenn du durch 2 teilst.", "x : 2."], r: [["", 135], ["", 135, 2]], e: 270 }]);
    const B = t => { const add = neuBild(SU, t < 0 ? 190 : 240); add(text([14, 49], "Zahl", 34, DUNKEL, "start")); add(kasten(130, 22, A.e, 52, { fill: "#cfe2f7", stroke: BLAU, "stroke-width": 3 })); add(text([130 + A.e / 2, 49], "x", 38, BLAU)); add(text([14, 145], "neu", 34, DUNKEL, "start"));
      if (t < 0) { add(gr(schrift([160, 146], "?", "t-klein"), 52)); return; } let x = 130; const g = gruppe(add, { opacity: weich(t, 200, 700) }); A.r.forEach(([w, b, art = 0]) => { g(kasten(x, 118, b, 52, { fill: ["#cfe2f7", "#f3d3e4", "none"][art], stroke: [BLAU, LILA, GRAU][art], "stroke-width": 3, ...(art === 2 ? { "stroke-dasharray": "7 6" } : {}) })); if (w) g(text([x + b / 2, 145], w, 36, art ? LILA : BLAU)); x += b; }); da(add(termText([360, 212], A.z, 44)), weich(t, 900, 400)); };
    return { was: "Aus der Zahl x entsteht eine neue Zahl. Die neue Zahl ist im Bild gesucht.", zeig: i => i ? spiel(SU, 1500, B) : B(-1), schritte: [{ frage: `Schreib als Term: ${A.t}.`, soll: A.s, ok: `${A.t[0].toUpperCase() + A.t.slice(1)} ist ${A.z}.`, fehler: A.f, sonst: "Probier es mit einer Zahl, zum Beispiel 20. Wie rechnest du? Dann schreib x statt 20.", hilfen: A.h }] };
  },
  tabelle() { // rückwärts: von den Zahlen zum Term
    let a, b; do { a = zw(2, 5); b = zw(1, 5); } while (a === b || (a === 4 && b < 3)); const W = v => a * v + b;
    // Fliesen: unten eine feste Reihe mit b, darüber für jedes x eine Reihe mit a
    const B = t => { const add = neuBild(SU, 370), u = t < 0 ? 0 : weich(t, 200, 700), zeile = (x, n, y, f) => { for (let k = 0; k < n; k++) { const p = [x - n * 14 + k * 28 + 1, y, 26, 26]; add(kasten(...p, { fill: "#e6e0d4", stroke: GRAU, "stroke-width": 2 })); if (u) add(kasten(...p, { fill: f, stroke: DUNKEL, "stroke-width": 2, opacity: u })); } };
      [1, 2, 3].forEach((v, i) => { const x = 302 + i * 160; for (let r = 0; r < v; r++) zeile(x, a, 156 - r * 28, "#7fb2ea"); zeile(x, b, 184, "#d06aa0"); }); if (t >= 0) da(add(termText([222, 40], `${a} · x + ${b}`, 46, { farben: { [a]: "t-gross", [b]: "t-z" } })), weich(t, 900, 400)); wertetabelle(add, 236, "Figur x", "Fliesen", [1, 2, 3].map(v => [v + "", W(v) + ""]), { b: 160 }); };
    return { was: "Rückwärts: Die Zahlen sind da, der Term fehlt. x ist die Nummer der Figur.", zeig: i => i ? spiel(SU, 1500, B) : B(-1), schritte: [{ frage: `Figur 1 hat ${W(1)} Fliesen, Figur 2 hat ${W(2)}, Figur 3 hat ${W(3)}. So geht es immer weiter. Welcher Term gibt die Anzahl der Fliesen an?`, soll: `${a}x+${b}`, ok: `Jedes Mal kommen ${a} Fliesen dazu: ${a}x. ${b === 1 ? "1 Fliese bleibt" : b + " Fliesen bleiben"} immer gleich. Probe: ${a} · 3 + ${b} = ${W(3)}.`, fehler: [[`${b}x+${a}`, `Bei x = 1 stimmt das. Bei x = 2 kommt aber ${2 * b + a} heraus, es sind ${W(2)}.`], [`${W(1)}x`, `Bei x = 1 stimmt das. Bei x = 2 kommt aber ${2 * W(1)} heraus, es sind ${W(2)}.`], [`${a}x`, `Bei x = 1 kommt ${a} heraus, es sind aber ${W(1)} Fliesen.`], [`x+${a}`, `Es kommen jedes Mal ${a} dazu. Das gibt ${a} · x.`]], sonst: `Prüf mit der Tabelle: Für x = 1 muss ${W(1)} herauskommen, für x = 2 muss ${W(2)} herauskommen.`, hilfen: [`Von ${W(1)} zu ${W(2)} zu ${W(3)} kommen immer ${a} dazu. Das gibt ${a}x.`, `Für x = 1 ist ${a} · 1 = ${a}. Es sind aber ${W(1)}, also fehlen immer ${b}.`, `Der Term heißt ${a}x + ${b}.`] }] };
  },
  abzug() {
    let a, x, c; do { a = zw(2, 5); x = zw(2, 6); c = wuerfel([18, 24, 25, 28, 30, 32, 36]); } while (a * x >= c - 1 || a === x || c === 2 * a * x); const r = c - a * x, B = t => { const add = neuBild(SU, 410), z = Math.ceil(c / 9), G = i => 84 + i * 138; add(kasten(12, 14, 470, z * 48 + 16, { rx: 12, fill: "#8d99a8", stroke: "#4c5663", "stroke-width": 4 })); add(text([586, 44], `x = ${x}`, 38, BLAU)); add(termText([586, 100], `${c} − ${a}x`, 42)); if (t < 0) add(termText([586, 156], "= ?", 42)); else da(add(text([586, 156], "= " + r, 42, ORANGE)), weich(t, 1900, 400));
        for (let i = 0; i < a; i++) { gast(add, G(i), 372, 1, i); teller(add, G(i), 384, 58); } for (let i = 0; i < c; i++) { const p = [44 + i % 9 * 50, 46 + Math.floor(i / 9) * 48], k = c - 1 - i; if (t < 0 || k >= a * x) { keks(add, ...p, 18); continue; } const g = Math.floor(k / x), m = k % x, u = weich(t, 200 + g * 280 + m * 50, 500); keks(add, ...flug(p, [G(g) - 30 + m % 4 * 20, 380 - Math.floor(m / 4) * 15], u, 40), 18 - 6 * u); } };
    return { was: `Auf dem Blech liegen ${c} Kekse. ${a} Gäste nehmen sich jeder x Kekse. Übrig bleiben ${c} − ${a}x.`, zeig: i => i ? spiel(SU, 2400, B) : B(-1), schritte: [{ frage: `Es ist x = ${x}. Wie viele Kekse bleiben übrig?`, einheit: "Kekse", wert: r, ok: `${c} − ${a} · ${x} = ${c} − ${a * x} = ${r}.`, fehler: [{ wert: (c - a) * x, text: `Du hast zuerst ${c} − ${a} gerechnet. Punkt vor Strich: zuerst ${a} · ${x}.` }, { wert: a * x, text: "So viele nehmen die Gäste. Gefragt ist, was übrig bleibt." }, { wert: c - x, text: `Es sind ${a} Gäste, nicht nur einer.` }, { wert: c - a - x, text: `${a}x heißt ${a} mal x, nicht ${a} plus x.` }, { wert: c - +`${a}${x}`, text: `${a}x heißt ${a} · ${x}, nicht ${a}${x}.` }], sonst: `Rechne zuerst aus, wie viele Kekse die ${a} Gäste zusammen nehmen.`, hilfen: [`Die Gäste nehmen ${a} · ${x} = ${a * x} Kekse.`, `${c} − ${a * x} = ${r}.`] }] };
  },
  umfang() {
    const v = Math.random() < .5, n = v ? 3 : 2, m = wuerfel([3, 5, 6, 7, 8, 9]), T = `${n}a + ${m}`, s = 190, Q = v ? [[360 - s * .9, 240], [360 - s / 2, 240 - s * Math.sqrt(.84)], [360 + s / 2, 240 - s * Math.sqrt(.84)], [360 + s * .9, 240]] : [[270, 240], [360, 40], [450, 240]], last = Q.length - 1;
    const B = t => { const add = neuBild(SU, t < 0 ? 310 : 370), g = (add(el("polygon", { points: punkte(Q), fill: "#eef4fb" })), add(linie(Q[last], Q[0], { stroke: LILA, "stroke-width": 8 }))); add(text([360, 278], m + " cm", 38, LILA));
        for (let i = 0; i < last; i++) { const e = add(linie(Q[i], Q[i + 1], { stroke: BLAU, "stroke-width": 8 })), p = misch(Q[i], Q[i + 1], .5); add(text(v && i === 1 ? [p[0], p[1] + 34] : [p[0] + (p[0] < 360 ? -68 : 68), p[1]], "a cm", 40, BLAU)); if (t >= 0) blinkt(e, t, 200 + i * 500); } if (t >= 0) { blinkt(g, t, 200 + last * 500); da(add(termText([360, 334], T, 44, { farben: { [m]: "t-z" } })), weich(t, 500 * last + 900, 400)); } };
    return { was: `${v ? "Drei" : "Zwei"} Seiten sind gleich lang, jede a cm. a steht für irgendeine Länge.`, zeig: i => i ? spiel(SU, 2900, B) : B(-1), schritte: [{ frage: "Schreib einen Term für den Umfang in cm. Der Umfang ist der Weg einmal außen herum.", name: "a", soll: `${n}a+${m}`, ok: `Einmal herum: ${Array(n).fill("a").join(" + ")} + ${m}. Kurz: ${T}.`, fehler: [[`a+${m}`, `a kommt ${n}-mal vor.`], [`${n}a`, `Es fehlt noch die Seite mit ${m} cm.`], [`${n + 1}a`, `Die Seite unten ist nicht a cm lang, sondern ${m} cm.`], [`${n * m}a`, "Die Seiten werden zusammengezählt."], [`${n + m}a`, `Die ${m} hat kein a. Sie kommt einfach dazu.`]], sonst: "Lauf einmal außen herum und schreib jede Seite auf, mit Plus dazwischen.", hilfen: [`Zähl, wie oft a vorkommt: ${n}-mal. Das sind ${n}a.`, `Dazu die Seite mit ${m} cm: ${T}.`] }] };
  },
  bedeut() {
    const k = zw(4, 9), A = wuerfel([
      { w: "Ein Brötchen kostet b Cent.", r: `den Preis von ${k} Brötchen in Cent`, f: [`${k} Brötchen`, "den Preis von einem Brötchen in Cent"], b: "b", d: "der Preis von einem Brötchen in Cent", n: "1 Brötchen", e: "b Cent" },
      { w: "Ein Hund frisst jeden Tag h Gramm Futter.", r: `wie viel Gramm Futter der Hund in ${k} Tagen frisst`, f: [`${k} Hunde`, "wie viel Gramm Futter der Hund an einem Tag frisst"], b: "h", d: "wie viel Gramm Futter der Hund am Tag frisst", n: "1 Tag", e: "h Gramm" },
      { w: "In jeder Kiste sind f Flaschen.", r: `wie viele Flaschen in ${k} Kisten sind`, f: [`${k} Flaschen`, "wie viele Flaschen in einer Kiste sind"], b: "f", d: "wie viele Flaschen in einer Kiste sind", n: "1 Kiste", e: "f Flaschen" }]);
    const B = t => { const add = neuBild(SU, 240), z = zettel(add, 350, 74, 590, 100); z(text([-20, 2], A.n + ":", 40, DUNKEL, "end")); z(termText([10, 2], A.e, 40, { anker: "start" })); if (t < 0) add(termText([350, 188], `${k}${A.b}`, 50)); else da(add(termText([350, 188], `${k}${A.b} = ${k} · ${A.b}`, 50)), weich(t, 200, 500)); };
    const ant = [[A.r, true, `${A.b} ist eine Zahl: ${A.d}. ${k}${A.b} ist ${k}‑mal so viel.`], [A.f[0], false, `${A.b} ist kein Ding und keine Abkürzung. ${A.b} ist eine Zahl: ${A.d}. Davon hast du ${k}-mal so viel.`], [A.f[1], false, `Das wäre nur ${A.b}. Davor steht noch die ${k}, also ${k} · ${A.b}.`]].map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    return { was: A.w, zeig: i => i ? spiel(SU, 900, B) : B(-1), schritte: [{ frage: `Was gibt der Term ${k}${A.b} an?`, antworten: ant }] };
  }
};
let richtig = 0, nr = 0, akt = null, soll = null;
const PLAN = ["einsetz", "satz", "tabelle", "abzug", "umfang", "bedeut"];
function ueben() {
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && a.schritte[0].frage + a.was === akt.schritte[0].frage + akt.was); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; ruheBild(SU); soll = null;
  const wahr = (f, s) => s.soll ? gleich(f[0], s.soll) : f.wert === s.wert, schritte = a.schritte.map(s => s.fehler ? { ...s, fehler: s.fehler.filter(f => !wahr(f, s)) } : s);
  folge($("a-ueben"), schritte, { offen: true, zeig: i => { if (i < schritte.length) soll = schritte[i].soll ?? schritte[i].wert; a.zeig(i); SU.setAttribute("aria-label", "Zeichnung zur Aufgabe: " + a.was); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { if (typeof soll === "number") return soll; probeTerm = String(soll); return KENNZAHL; }; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
const becher = (add, x, y, s = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})` })); g.append(el("path", { d: "M-15-34L-11 0H11L15-34Z", fill: "#e8963c", stroke: "#8a4b12", "stroke-width": 2.5 }), el("ellipse", { cx: 0, cy: -34, rx: 15, ry: 4, fill: "#fbe3c6", stroke: "#8a4b12", "stroke-width": 2 })); };
function schrank(svg, t, mitTerm) {
  const add = neuBild(svg, 440); add(kasten(20, 14, 680, 196, { fill: "#e9d3ae", stroke: "#7a4b2a", "stroke-width": 6 })); for (const y of [76, 138]) add(kasten(20, y, 680, 6, { fill: "#7a4b2a" }));
  for (let i = 0; i < 8; i++) gast(add, 52 + i * 88, 372, 1.05, i); if (mitTerm) add(termText([360, 412], "x = 8 Gäste, übrig: 30 − 2x", 40, { farben: { 8: "t-gross" } })); else if (t < 0) add(termText([360, 412], "übrig: 30 − 2x = ?", 42)); else da(add(termText([360, 412], "30 − 2 · 8 = 30 − 16 = 14", 42, { farben: { 8: "t-gross" } })), weich(t, 2300, 400));
  for (let i = 0; i < 30; i++) { const p = [62 + i % 10 * 66, 74 + Math.floor(i / 10) * 62], k = 29 - i; if (t < 0 || k >= 16) { becher(add, ...p); continue; } const g = Math.floor(k / 2), u = weich(t, 200 + k * 100, 500); becher(add, ...flug(p, [52 + g * 88 + (k % 2 ? 24 : -24), 356], u, 30), 1 - .25 * u); }
}
schrank($("b-erwisch-1"), -1, true);
erwisch([["2x heißt 2 mal x.", "Diese Zeile stimmt. Den Malpunkt schreibt man oft nicht hin."], ["Für x setze ich 8 ein: 30 − 2 · 8.", "Diese Zeile stimmt. Die 8 steht genau an der Stelle von x."], ["30 − 2 · 8 = 28 · 8.", null], ["28 · 8 = 224. Es bleiben 224 Becher.", "224 Becher sind falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { tipp: "Was muss man zuerst rechnen, mal oder minus?", ok: "Er hat zuerst 30 − 2 gerechnet. Mal kommt aber vor minus. Im Schrank waren nur 30 Becher, 224 können gar nicht übrig bleiben." });
{ const svg = $("b-erwisch-2"); folge($("a-erwisch-2"), [{ frage: "Wie viel ist 30 − 2x für x = 8?", einheit: "Becher", wert: 14, ok: "2 · 8 = 16 Becher sind weg. 30 − 16 = 14.", fehler: [{ wert: 224, text: "Das ist sein Ergebnis. Rechne zuerst 2 · 8." }, { wert: 16, text: "16 Becher nehmen die Gäste. Gefragt ist, was übrig bleibt." }, { wert: 2, text: "2x heißt 2 mal 8, nicht 28." }, { wert: 20, text: "2x heißt 2 mal 8, nicht 2 plus 8." }, { wert: 22, text: "Jeder Gast nimmt 2 Becher, nicht nur einen." }], sonst: "Wie viele Becher nehmen die 8 Gäste zusammen?", hilfen: ["Setz ein: 30 − 2 · 8.", "Punkt vor Strich: 2 · 8 = 16.", "30 − 16 = 14."] }], { zeig: i => i ? spiel(svg, 2800, t => schrank(svg, t)) : schrank(svg, -1) }); }

const ZWOELF = Array.from({ length: 12 }, (_, i) => [408 + i % 6 * 54 + (i > 5 ? 14 : 0), i > 5 ? 408 : 338, .8, i + (i > 5 ? 1 : 0)]);
{ const svg = $("b-fest-4"), STECKT = ["steht", { arm: [150, 172, 1.3], gesicht: "verlegen" }], bild = (u, t, wer = "12 Gäste") => { const add = fest(svg, { px: 180, tuer: 1, gaeste: ZWOELF, wie: u > .8 ? "stolz" : STECKT, berg: 1, weg: u }); add(text([470, 220], wer, 40, BLAU)); if (t) zettel(add, 290, 56, 440, 84, 0, "#eaf2fb")(termText([0, 3], t, 46, { farben: { 12: "t-gross", 5: "t-z" } })); };
  folge($("a-fest-4"), [{ frage: "Schreib den Term für x Gäste: Wie viele Kekse braucht er?", soll: "4x+5", ok: "4x für die Gäste und 5 für den Professor: 4x + 5.", fehler: [["5x+4", "Jeder Gast bekommt 4 Kekse. Die 5 sind nur einmal dabei, für den Professor."], ["9x", "Nur die 4 Kekse gibt es für jeden Gast. Die 5 kommen einmal dazu."], ["4x", "Der Professor will auch noch 5 Kekse."], ["x+9", "4 Kekse für jeden Gast: Das ist 4 · x."], ["4(x+5)", "Rechne für die Gäste 4 · x. Die 5 kommen nur einmal dazu."]], sonst: "Denk an die ersten Zettel: 4 · 1 + 5, 4 · 2 + 5, 4 · 3 + 5.", hilfen: ["Auf dem Zettel für 3 Gäste stand 4 · 3 + 5.", "Schreib x statt 3: 4 · x + 5."] },
    { frage: "Jetzt zählt er die Gäste. Es sind 12. Wie viele Kekse muss er backen?", einheit: "Kekse", wert: 53, ok: "4 · 12 + 5 = 48 + 5 = 53. Die 100 Zettel braucht er nicht mehr.", fehler: [{ wert: 417, text: "4x heißt 4 · 12, nicht 412." }, { wert: 48, text: "48 sind für die Gäste. Der Professor will auch 5." }, { wert: 68, text: "Punkt vor Strich: zuerst 4 · 12, dann + 5." }, { wert: 21, text: "4x heißt 4 mal 12." }], sonst: "Setz in 4x + 5 für x die 12 ein.", hilfen: ["4 · 12 + 5.", "4 · 12 = 48.", "48 + 5 = 53."] }],
    { zeig: i => i === 0 ? bild(0, "", "x Gäste") : i === 1 ? bild(0, "4x + 5") : spiel(svg, 2600, t => bild(Math.max(weich(t, 300, 1400), .001), t > 1200 ? "4 · 12 + 5 = 53" : "4x + 5")) }); }

/* Schluss: Ein Zettel reicht. Dann kommt noch ein Gast, und der Professor gibt 4 von seinen 5 Keksen her */
let endeLauf = 0;
async function szeneEine() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight; ziel.innerHTML = '<svg class="hell" role="img" aria-label="Professor Daumen steht neben einem Tisch. An der Wand hängt ein einziger Zettel: 4x plus 5. Ein neuer Gast bekommt 4 Kekse. Auf dem Teller vom Professor liegt noch 1 Keks."></svg>';
  const svg = ziel.firstChild, zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); }), sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  const bild = (gx, u, wie) => { const add = fest(svg, { px: 110, wie, tuer: gx === null ? 0 : 1, gaeste: gx === null ? [] : [[gx, 392, 1.6, 4]] }); zettel(add, 330, 70, 270, 100, -1)(termText([0, 3], "4x + 5", 56, { farben: { 5: "t-z" } }));
    add(kasten(190, 300, 270, 16, { fill: "#8a5a34" })); for (const x of [204, 432]) add(kasten(x, 316, 14, 82, { fill: "#8a5a34" })); teller(add, 254, 292, 50); teller(add, 392, 292, 50);
    [KEKSE5[1], KEKSE5[0], ...KEKSE5.slice(2)].forEach(([a, b], i) => { const p = [254 + a * .9, 286 + b]; keks(add, ...(i ? flug(p, [392 + KEKSE4[i - 1][0], 286 + KEKSE4[i - 1][1]], weich(u, (i - 1) * .2, .4), 80) : p), 14); }); };
  blase.hidden = true;
  if (!ruhig) {
    bild(null, 0, "stolz"); sag("„Ein Zettel. Mehr brauche ich nicht.“"); await warte(2600); if (alt()) return;
    await zeit(1400, u => bild(650 - 120 * u, 0, u > .4 ? "erschrickt" : "stolz")); if (alt()) return; sag("„Noch ein Gast. Jetzt ist x = 13.“"); await warte(2600); if (alt()) return;
    await zeit(1900, u => bild(530, u, "steht")); if (alt()) return;
  }
  bild(530, 1, "verlegen"); sag("„Dann kam noch ein Gast. Er bekommt 4 von meinen 5 Keksen. Für mich bleibt 1.“");
}
beimZeigen.ende = szeneEine;
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-maschine", { gesicht: "verlegen", satz: "„Für 0 Gäste habe ich auch einen Zettel geschrieben.“" });
nachAntwort("a-apfel", { satz: "„Ich habe für a einen Apfel eingesetzt. Jetzt klebt der Taschenrechner.“" });
nachHilfe("a-strich", { seite: "links" });
starten();

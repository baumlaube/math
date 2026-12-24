"use strict";
/* Lektion Punkt vor Strich, geschickt rechnen, schätzen. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben: Gruppen und Punktrechnung orange, Einzelnes und Strichrechnung blau, Klammern und Gesuchtes lila. */
const KL = "var(--klein)", GR = "var(--gross)", ZZ = "var(--z)", LEISE = "var(--leise)";
const reihe = n => Array.from({ length: n }, (_, i) => i), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const neuBild = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const text = (add, x, y, t, px = 36, kl = "", anker = "middle") => add(gr(schrift([x, y], t, kl, anker), px));
const sicht = (e, u) => { e.setAttribute("opacity", u); return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93);
const still = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
/* Klammer unter (oder über) einer Strecke, mit Text */
function spanne(add, x0, x1, y, t, { farbe = LEISE, kl = "", ueber = false, px = 36, u = 1 } = {}) {
  const h = ueber ? 14 : -14, g = add(el("g", { opacity: u })); g.append(el("path", { d: `M${x0} ${y + h}V${y}H${x1}V${y + h}`, fill: "none", stroke: farbe, "stroke-width": 4 }));
  if (t) g.append(gr(schrift([(x0 + x1) / 2, y + (ueber ? -1 : 1) * (px * .5 + 10)], t, kl), px)); return g;
}

/* Rechnungen nicht umbrechen: feste Leerzeichen um jedes Rechenzeichen, wie in der Lektion Klammern */
const FEST = "\u00a0", festMachen = t => t.replace(/\([^()]{1,14}\)/g, k => k.replace(/ /g, FEST)).replace(/(?<= )([+−·:=≈×]) (?=[\d(?])/g, "$1" + FEST).replace(/([\d²)]) (?=[+−·:×])/g, "$1" + FEST).replace(/(\d) (?=(€|m|m²|cm)\b|€)/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));

/* ---------- Rechnen nach den Regeln ----------
   Eine Rechnung ist eine Liste: Zahlen, "+", "−", "·", ":", "(", ")". Eine Zahl mit Hochzahl steht als "3²". */
const teile = s => s.match(/\d+(?:,\d+)?²?|[+−·:()]/g), alsText = l => l.join(" ").replace(/\( /g, "(").replace(/ \)/g, ")"), wertZahl = t => { const n = +t.replace("²", "").replace(",", "."); return /²/.test(t) ? n * n : n; };
const RECHNE = { "+": (a, b) => a + b, "−": (a, b) => a - b, "·": (a, b) => a * b, ":": (a, b) => a / b };
/* Welcher Schritt ist als Nächstes dran? op: Stelle in der Liste, von/bis: was dabei verschwindet, art: klammer, hoch, punkt, strich */
function naechster(l) {
  let a = 0, b = l.length, zu = l.indexOf(")"), k = zu >= 0; if (k) { b = zu; a = l.lastIndexOf("(", zu) + 1; }
  const finde = f => { for (let i = a; i < b; i++) if (f(l[i])) return i; return -1; };
  let op = finde(t => /²/.test(t)), art = "hoch"; if (op < 0) { op = finde(t => t === "·" || t === ":"); art = "punkt"; } if (op < 0) { op = finde(t => t === "+" || t === "−"); art = "strich"; }
  if (op < 0) return null;
  const v = art === "hoch" ? op : op - 1, n = art === "hoch" ? op : op + 1, wert = rund(art === "hoch" ? wertZahl(l[op]) : RECHNE[l[op]](wertZahl(l[v]), wertZahl(l[n])), 4), ganz = k && v === a && n === b - 1;
  return { op, von: ganz ? v - 1 : v, bis: ganz ? n + 1 : n, wert, art: k ? "klammer" : art, was: l.slice(v, n + 1).join(" ") };
}
/* Alle Zeilen bis zum Ergebnis. Der Teil in [ ] ist als Nächstes dran. */
function weg(s) { let l = teile(s); const z = []; for (let n; (n = naechster(l));) { z.push({ l, n, t: alsText(l), m: [alsText(l.slice(0, n.von)), alsText(l.slice(n.von, n.bis + 1)), alsText(l.slice(n.bis + 1))] }); l = [...l.slice(0, n.von), zahl(n.wert, 4), ...l.slice(n.bis + 1)]; } z.push({ l, n: null, t: alsText(l) }); return z; }
const ergebnis = s => { const z = weg(s); return wertZahl(z[z.length - 1].l[0]); };

/* Breite einer Schrift, geschätzt: Im verborgenen Bild lässt sie sich nicht messen */
const ZB = { " ": .27, "·": .3, ":": .3, "(": .36, ")": .36, ",": .28, "?": .55, "²": .38 }, breit = (t, px) => [...t].reduce((s, c) => s + (ZB[c] ?? .6), 0) * px;
const TON = { klammer: ["t-z", ZZ], hoch: ["t-z", ZZ], punkt: ["t-klein", KL], strich: ["t-gross", GR] };
/* Rechnung in Zeilen, Gleichheitszeichen untereinander wie im Heft. bis: so viele Zeilen sind da, frage: letzte Zeile „= ?“. Unterstrichen ist, was als Nächstes gerechnet wird. */
function zeilenBild(svg, z, t = 1e6, { frage = false, erste = 1, h = z.length, px: P = 48 } = {}) {
  const px = Math.min(P, 600 / breit(z[0].t, 1)), n = frage ? 2 : h, add = neuBild(svg, n * 76 + 26), x0 = Math.max(70, 360 - breit(z[0].t, px) / 2);
  const da = i => i < erste ? 1 : weich(t, 300 + (i - erste) * 1100, 500);
  z.forEach((r, i) => {
    if (frage && i) return; const y = 50 + i * 76, g = sicht(add(el("g")), da(i)); if (i) g.append(gr(schrift([x0 - px * .75, y], "="), px));
    const e = gr(schrift([x0, y], "", "", "start"), px); e.setAttribute("xml:space", "preserve"); g.append(e);
    if (r.n && !frage) { const [a, m, b] = r.m, [kl, f] = TON[r.n.art], s = m[0] === "(" || !a || a.endsWith("(") ? "" : " ", von = a + (a && !a.endsWith("(") ? " " : ""); e.append(el("tspan", {}, von), el("tspan", { class: kl }, m), el("tspan", {}, (b && !b.startsWith(")") ? " " : "") + b));
      const u = i + 1 < erste ? 1 : weich(t, 800 + (i + 1 - erste) * 1100 - 1100 + 300, 300), ts = e.childNodes, mb = ts[1].getComputedTextLength(), x = x0 + (mb ? ts[0].getComputedTextLength() : breit(von, px)); g.append(sicht(linie([x, y + px * .62], [x + (mb || breit(m, px)), y + px * .62], { stroke: f, "stroke-width": 4 }), u)); }
    else e.append(el("tspan", { class: r.n || r.offen ? "" : "t-z" }, r.t));
  });
  if (frage) { text(add, x0 - px * .75, 126, "=", px); text(add, x0, 126, "?", px, "t-klein", "start"); }
  svg.setAttribute("aria-label", "Rechnung: " + (frage ? z[0].t + " = ?" : z.map(r => r.t).join(" = ")));
}

/* ---------- Fragen nacheinander ----------
   Arten: wert (Zahl), antworten (Auswahl), tipp (nächsten Rechenschritt antippen), setzen (Klammern), regler (schätzen).
   zeig(i): Bild vor Schritt i, zeig(n): nach dem letzten. ende: Wer gleich das Endergebnis eintippt, ist fertig. */
function folge(ziel, schritte, { zeig = () => {}, ende = null, offen = false, dann = () => {}, name = "Schritt" } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">${name} ${i + 1} von ${n}</span>` : "") + s.frage + (s.zeile ? `<span class="stehtda">${s.zeile}</span>` : "");
    const ok = () => s.antworten ? s.antworten.find(a => a[1])[2] : typeof s.ok === "function" ? s.ok(s.v) : s.ok;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      if (s.danach) { s.danach(); const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter; b.onclick = () => { los(i + 1); inSicht(ziel); }; aus.append(b); return inSicht(aus); }
      los(i + 1, ok()); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, fertig });
    if (s.tipp) return tippen(ziel, { ...s, frage, fertig, letzt });
    if (s.setzen) return setzen(ziel, { ...s, frage, fertig, letzt });
    if (s.regler) return regler(ziel, { ...s, frage, fertig, merken: v => { s.v = v; } });
    const fertigWert = !letzt && ende !== null && ende !== s.wert ? ende : null;
    aufgabe(ziel, { einheit: "", tol: .0004, ...s, ok: ok(), auch: fertigWert ?? s.wert, fehler: (s.fehler || []).filter(([w]) => !nahe(w, s.wert, s.tol ?? 1e-6) && (fertigWert === null || !nahe(w, fertigWert, 1e-6))).map(([wert, text]) => ({ wert, text })), frage, offen: true, dann: (v, h) => {
      const aus = ziel.querySelector(".antwort"), frueh = fertigWert !== null && nahe(lies(ziel.querySelector("input").value), fertigWert, .006); if (frueh) aus.innerHTML = `<p><strong>Richtig, das ist schon das Endergebnis.</strong> ${schritte[n - 1].ok}</p>`; fertig(aus, h, frueh); } });
  };
  // 1.700 und 1 700 sind dasselbe wie 1700
  ziel.addEventListener("submit", () => { const f = ziel.querySelector("input[type=text]"), v = f?.value.trim(); if (v && /^\d{1,3}([.\s]\d{3})+(?!\d)/.test(v)) f.value = v.replace(/(\d)[.\s](?=\d{3})/g, "$1"); }, true);
  los(0);
}
function huelle(ziel, frage, innen) { ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"); return { box, aus, sag: (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " : ""}${t}</p>`; inSicht(aus); } }; }
function wahl(ziel, { frage, antworten, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, '<div class="auswahl"></div>');
  antworten.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; sag(stimmt, rueck); if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); } }; });
}
/* Den nächsten Rechenschritt antippen. tipp: Rechnung als Text. nicht: { Zeichen: Rückmeldung }, sonst eine passende von hier. */
const ZNAME = { "+": "plus", "−": "minus", "·": "mal", ":": "geteilt" };
function tippen(ziel, { frage, tipp, nicht = {}, ok, fertig, letzt }) {
  const l = teile(tipp), n = naechster(l), { box, aus, sag } = huelle(ziel, frage, '<div class="tippzeile" role="group" aria-label="Rechnung zum Antippen"></div>'), z = box.querySelector(".tippzeile"); let daneben = 0;
  l.forEach((t, i) => {
    if (!/[+−·:²]/.test(t)) { z.insertAdjacentHTML("beforeend", `<span class="${/[()]/.test(t) ? "kl" : ""}">${t}</span>`); return; }
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-label", ZNAME[t] ? `${ZNAME[t]}, zwischen ${l[i - 1]} und ${l[i + 1]}` : t.replace("²", " hoch 2")); z.append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return;
      if (i === n.op) { b.classList.add("an"); box.classList.add("geloest"); sag(true, ok); return fertig(aus); }
      daneben++; const std = n.art === "klammer" ? "Da steht eine Klammer. Was darin steht, kommt zuerst." : n.art === "hoch" ? "Die Hochzahl kommt vor mal und vor plus." : n.art === "punkt" && /[+−]/.test(t) ? `Das ist Strichrechnung. Hier steht auch ein ${ZNAME[l[n.op]]=== "mal" ? "Mal" : "Geteilt"}, das kommt vorher.` : "Beide Zeichen haben den gleichen Rang. Dann geht es von links nach rechts.";
      sag(false, (nicht[t] || std) + (daneben > 1 ? ` Tipp auf ${n.art === "hoch" || /²/.test(l[n.op]) ? "die " + l[n.op] : `das „${l[n.op]}“ zwischen ${l[n.op - 1]} und ${l[n.op + 1]}`}.` : "")); };
  });
}
/* Klammern setzen: erst die Zahl antippen, bei der die Klammer aufgeht, dann die, hinter der sie zugeht. */
function setzen(ziel, { frage, setzen: s, ziel: soll, hilfen, ok, fertig, beiWert }) {
  const l = teile(s), { box, aus, sag } = huelle(ziel, frage, `<div class="tippzeile" role="group" aria-label="Rechnung, in die du eine Klammer setzt"></div><div class="fuss-knoepfe"><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></div>`), z = box.querySelector(".tippzeile"), h = box.querySelector(".hilfe"); let a = null, b = null, stufe = 0;
  const hilf = () => { stufe = Math.min(stufe + 1, hilfen.length); aus.className = "antwort hinweis"; aus.innerHTML = hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); }; h.onclick = hilf;
  const mal = () => { z.replaceChildren(); l.forEach((t, i) => {
    if (!/\d/.test(t)) return z.insertAdjacentHTML("beforeend", `<span>${t}</span>`);
    if (i === a) z.insertAdjacentHTML("beforeend", '<span class="kl">(</span>');
    const k = document.createElement("button"); k.type = "button"; k.textContent = t; k.classList.toggle("an", i === a || i === b); k.setAttribute("aria-label", a === null || b !== null ? `Klammer auf vor ${t}` : `Klammer zu hinter ${t}`); z.append(k); if (i === b) z.insertAdjacentHTML("beforeend", '<span class="kl">)</span>');
    k.onclick = () => { if (box.classList.contains("geloest")) return;
      if (a === null || b !== null) { a = i; b = null; aus.className = "antwort hinweis"; aus.innerHTML = `<p>Die Klammer geht vor der ${t} auf. Tipp jetzt die letzte Zahl an, die in die Klammer soll.</p>`; mal(); return inSicht(aus); }
      if (i === a) return sag(false, "Eine Klammer um eine einzige Zahl ändert nichts. Tipp noch eine andere Zahl an.");
      b = Math.max(a, i); a = Math.min(a, i); const neu = [...l]; neu.splice(b + 1, 0, ")"); neu.splice(a, 0, "("); const w = ergebnis(alsText(neu)); mal(); beiWert(w);
      if (nahe(w, soll, 1e-6)) { box.classList.add("geloest"); h.hidden = true; sag(true, ok); return fertig(aus, stufe); }
      sag(false, `${alsText(neu)} = ${zahl(w)}. ${a === 0 && b === l.length - 1 ? "Die Klammer steht um die ganze Rechnung, das ändert nichts." : "Gesucht ist " + soll + "."} Tipp eine Zahl an und probier es noch einmal.`); };
  }); };
  mal();
}
/* Schätzen mit dem Regler. regler: [von, bis, Schritt, Anfang], passt(v), sonst(v), beiZug(v) */
function regler(ziel, { frage, regler: [von, bis, je, start], einheit, passt, sonst, beiZug = () => {}, ok, fertig, merken, knopf = "So schätze ich" }) {
  const { box, aus, sag } = huelle(ziel, frage, `<label class="regler"><output></output><input type="range" min="${von}" max="${bis}" step="${je}" value="${start}" aria-label="Deine Schätzung in ${einheit}"></label><button type="button" class="haupt">${symbol("check")} ${knopf}</button>`), r = box.querySelector("input"), o = box.querySelector("output");
  const zug = () => { o.textContent = `${zahl(+r.value)} ${einheit}`; r.setAttribute("aria-valuetext", o.textContent); beiZug(+r.value); }; r.oninput = zug; zug(); let bewegt = false; r.addEventListener("input", () => { bewegt = true; });
  box.querySelector(".haupt").onclick = () => { if (box.classList.contains("geloest")) return; const v = +r.value; if (!bewegt) return sag(false, "Schieb zuerst den Regler."); if (!passt(v)) return sag(false, sonst(v)); r.disabled = true; merken(v); box.classList.add("geloest"); box.querySelector(".haupt").hidden = true; sag(true, typeof ok === "function" ? ok(v) : ok); fertig(aus); };
}

/* ---------- Stühle ----------
   Ein Stuhl von der Seite, er schaut nach links. (x, y): links unten, s: Größe. 28 breit, 58 hoch, im Stapel je 11 höher. */
const BLAU = "#3b78b5", ORANGE = "#d9772b", RAND = "#3b2c21";
function stuhl(add, x, y, s = 1, f = BLAU, geist = false) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})`, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" })), d = "M4-24L1 0M23-24L27 0M2-24H24L28-57";
  if (geist) g.append(el("path", { d, stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "6 5" })); else g.append(el("path", { d, stroke: RAND, "stroke-width": 6.4 }), el("path", { d, stroke: f, "stroke-width": 3.8 })); return g;
}
const stapel = (add, x, y, n, s, f) => reihe(n).forEach(i => stuhl(add, x, y - i * 11 * s, s, f));
/* 2 einzelne Stühle und 3 Stapel mit je n. t: aus den Stapeln wird eine Reihe. Gibt für jeden Stuhl [x, y, s] zurück. */
const START = (n, s, X) => [[X[0], 0], [X[1], 0], ...X.slice(2).flatMap(x => reihe(n).map(i => [x, -i * 11 * s]))].map(([x, y]) => [x, y, s]);
const X1 = [40, 130, 290, 440, 590], PL = i => 12 + i * 46 + (i < 2 ? 0 : 1 + Math.floor((i - 2) / 4)) * 18;
function stuehleBild(t) {
  const svg = $("b-stuhl-1"), add = neuBild(svg, 350), b = 268, von = START(4, 1.8, X1);
  von.forEach((p, i) => { const q = [PL(i), 0, 1.4], u = t < 0 ? 0 : weich(t, 500 + i * 130, 900), [x, y, s] = misch(p, q, u); stuhl(add, x, b + y - 60 * Math.sin(u * Math.PI), s, i < 2 ? BLAU : ORANGE); });
  if (t < 500) { spanne(add, 34, 186, 288, "2 einzelne", { px: 34 }); spanne(add, 280, 650, 288, "3 Stapel mit je 4", { px: 34 }); }
  else { const u = weich(t, 3300, 400); spanne(add, PL(0), PL(1) + 40, 288, "2", { farbe: GR, kl: "t-gross", px: 40, u }); for (const g of [0, 1, 2]) spanne(add, PL(2 + g * 4), PL(5 + g * 4) + 40, 288, "4", { farbe: KL, kl: "t-klein", px: 40, u }); sicht(text(add, 270, 70, "2 + 3 · 4", 46), weich(t, 3900, 400)); sicht(text(add, 270, 134, "= 14 Stühle", 50, "t-z"), weich(t, 3900, 400)); }
  svg.setAttribute("aria-label", t < 0 ? "2 einzelne Stühle und 3 Stapel mit je 4 Stühlen" : "Alle Stühle in einer Reihe: 2 einzelne, dann 3 Gruppen mit je 4, zusammen 14 Stühle");
}
stuehleBild(-1);
folge($("a-stuhl-1"), [{ frage: "Wie viele Stühle sind es wirklich?", einheit: "Stühle", wert: 14, ok: "3 Stapel mit je 4 sind 12 Stühle. Dazu die 2 einzelnen: 2 + 12 = 14.",
  fehler: [[20, "So hat der Professor gerechnet. Zähl die Stühle in den Stapeln und dann die einzelnen dazu."], [12, "Das sind die Stühle in den Stapeln. Die 2 einzelnen fehlen noch."], [9, "4 ist die Zahl der Stühle in einem Stapel. Es sind aber 3 Stapel."], [6, "So viele stehen in keinem Stapel und in einem Stapel. Es gibt aber 3 Stapel."], [24, "Du hast alles malgenommen. Die 2 einzelnen Stühle kommen nur dazu."]],
  sonst: "Rechne zuerst nur die Stapel. Zähl dann die einzelnen Stühle dazu.", hilfen: ["3 Stapel mit je 4 Stühlen: 3 · 4 = 12.", "Dazu die 2 einzelnen: 2 + 12 = 14."] }], { zeig: i => i ? spiel($("b-stuhl-1"), 4400, stuehleBild) : 0 });

/* Der Saal im Film: Wand, Tafel, Boden */
const BODEN = 316;
function saal(svg, { stuehle = [], tafel = [], wandtafel = true, prof = null, stern = 0, n = 0, gu = 1 }) {
  svg.setAttribute("viewBox", "0 0 720 430"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(kasten(0, 0, 720, 430, { fill: "#f4e8d2" })); add(kasten(0, 290, 720, 140, { fill: "#cda878" })); add(linie([0, 290], [720, 290], { stroke: "#a98455", "stroke-width": 4 }));
  if (wandtafel) add(kasten(196, 34, 300, 122, { rx: 6, fill: "#2f5747", stroke: "#8a6a3e", "stroke-width": 9 }));
  tafel.forEach((t, i) => { const e = text(add, 346, 68 + i * 54, t, 42); e.style.fill = "#fff"; e.style.stroke = "none"; });
  stuehle.forEach(([x, y, s, f]) => stuhl(add, x, BODEN + y, s, f));
  if (n && gu) { spanne(add, platz(0, n)[0], platz(1, n)[0] + 29, 336, "2", { farbe: GR, kl: "t-gross", px: 38, u: gu }); for (const k of [0, 1, 2]) spanne(add, platz(2 + k * n, n)[0], platz(1 + (k + 1) * n, n)[0] + 29, 336, n + "", { farbe: KL, kl: "t-klein", px: 38, u: gu }); }
  if (prof) svg.closest(".seite")?.querySelector(".blase")?.style.setProperty("--sp", prof.x / 7.2 + "%");
  if (prof) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof.x} ${prof.y ?? BODEN + 4}) rotate(${prof.dreh || 0}) scale(${(prof.blick || 1) * .95} .95)` })); g.innerHTML = profBild(prof.wie || "steht"); }
  if (stern) for (const i of reihe(5)) { const w = (i - 2) * .6 - Math.PI / 2, r = 34 + 40 * stern; add(sicht(linie([prof.x + Math.cos(w) * r, 330 + Math.sin(w) * r * .5], [prof.x + Math.cos(w) * (r + 16), 330 + Math.sin(w) * (r + 16) * .5], { stroke: "#7a5a30", "stroke-width": 5 }), 1 - stern)); }
  return add;
}
const FS = 1.2, FX = [16, 62, 130, 200, 270], platz = (i, n) => [6 + i * 32 + (i < 2 ? 0 : 1 + Math.floor((i - 2) / n)) * 12, 0, 1.05], bunt = i => i < 2 ? BLAU : ORANGE, SITZT = { bein1: [86, 2, 0, 1.12], bein2: [80, 6, 0, 1.12], arm: [22, 40], arm2: [6, 30], koerper: "translate(0 0)" };
const zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const wandern = (n, t) => START(n, FS, FX).map((p, i) => { const u = weich(t, i * 90, 700), q = misch(p, platz(i, n), u); return [q[0], q[1] - 40 * Math.sin(u * Math.PI), q[2], bunt(i)]; });
/* Denkblase: 2 Stühle und 3 Stapel mit je 4. Wie viele Stühle sind das? */
const STUHL_BLASE = { x: 170, y: -114, b: 544, h: 254, kopf: [572, 162] };
const wieVieleStuehle = g => { const add = e => (g.append(e), e); for (const x of [222, 272]) stuhl(add, x, 78, 1.45, BLAU); denkText(g, 344, 34, "+", 62); for (const x of [376, 438, 500]) stapel(add, x, 78, 4, 1.45, ORANGE); denkText(g, 581, 34, "=", 62); denkText(g, 640, 36, "?", 100, DENKFRAGE); };
const erstPlus = g => { denkText(g, 442, -16, "2 + 3 = 5", 66); denkText(g, 442, 66, "5 · 4 = 20", 66, "#b84a00"); }; // sein Denkfehler: rechnet erst plus
async function szeneStuhl(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; }, zeit = zeitlauf(alt), P20 = 662;
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen braucht 20 Stühle. Er hat 2 einzelne Stühle und 3 Stapel mit je 4. In seiner Denkblase stehen die 2 Stühle plus die 3 Stapel, dahinter ein Fragezeichen: Wie viele sind das? Dann denkt er: 2 plus 3 gleich 5, 5 mal 4 gleich 20. Er stellt alle Stühle in eine Reihe und setzt sich auf Platz 20. Dort steht kein Stuhl. Er landet auf dem Boden. In der Denkblase steht wieder die Frage."></svg>';
  const svg = ziel.firstChild, S0 = wandern(4, 0), S1 = wandern(4, 1e6), boden = ["sitzt", { gesicht: "verlegen" }], aus = "„Stuhl 20 ist sehr niedrig.“";
  const bild = o => { saal(svg, { wandtafel: false, ...o }); denkRaum(svg, 124, "#f4e8d2"); }, frageAmEnde = () => denkBlase(svg, { ...STUHL_BLASE, kopf: [664, 212] }, wieVieleStuehle), ende = { stuehle: S1, n: 4, prof: { x: P20, wie: boden } };
  if (ruhig) { bild(ende); frageAmEnde(); sag(aus); return fertig(); }
  bild({ stuehle: S0, prof: { x: 560, wie: ["steht", { arm: [40, 150] }] } }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, STUHL_BLASE, wieVieleStuehle, erstPlus); if (alt()) return;
  bild({ stuehle: S0, prof: { x: 560, wie: "stolz" } }); sag("„20 Stühle. Das passt genau.“"); await warte(500); if (alt()) return;
  await zeit(1500, u => bild({ stuehle: wandern(4, u * 2100), prof: { x: 560 } })); if (alt()) return;
  sag("„Ich nehme Stuhl 20, ganz am Ende.“"); await warte(400); if (alt()) return;
  await zeit(1000, u => bild({ stuehle: S1, prof: { x: 560 + (P20 - 560) * u, blick: -1, wie: ["steht", { schritt: u * 3 * Math.PI }] } })); if (alt()) return;
  bild({ stuehle: S1, prof: { x: P20, wie: "steht" } }); await warte(300); if (alt()) return;
  await zeit(400, u => bild({ stuehle: S1, prof: { x: P20, y: BODEN + 4 + 8 * u, wie: ["steht", SITZT] } })); if (alt()) return; blase.hidden = true;
  bild({ stuehle: S1, prof: { x: P20, y: BODEN + 12, wie: ["erschrickt", { bein1: SITZT.bein1, bein2: SITZT.bein2 }] } }); await warte(400); if (alt()) return;
  await zeit(220, u => bild({ stuehle: S1, prof: { x: P20, y: BODEN - 24 + 28 * u * u, wie: ["sitzt", { gesicht: "erschrocken" }] } })); if (alt()) return;
  await zeit(450, u => bild({ stuehle: S1, stern: Math.max(u, .01), prof: { x: P20, wie: ["sitzt", { gesicht: "erschrocken" }] } })); if (alt()) return;
  bild(ende); sag(aus); await denkBlende(frageAmEnde(), 0, 1); await warte(1300); if (!alt()) fertig();
}
beimZeigen["stuhl-1"] = einmal(filmBuehne($("stuhl-1"), szeneStuhl));

/* Wann wären es 20? Auf die einzelnen Stühle fallen die erfundenen */
function erfunden(t) {
  const svg = $("b-zwanzig"), add = neuBild(svg, 290), b = 214, s = 1.8;
  START(4, s, X1).forEach(([x, y], i) => stuhl(add, x, b + y, s, i < 2 ? BLAU : ORANGE));
  if (t < 0) { spanne(add, 34, 186, 234, "2 einzelne", { px: 34 }); spanne(add, 280, 650, 234, "3 Stapel mit je 4", { px: 34 }); }
  else { for (const j of [0, 1]) for (const i of [1, 2, 3]) { const u = weich(t, 400 + (j * 3 + i) * 320, 450); if (u) sicht(stuhl(add, X1[j], b - i * 11 * s - 70 * (1 - u), s, "", true), u); } sicht(spanne(add, 34, 650, 234, "5 Stapel mit je 4 wären 20", { px: 34, farbe: ZZ, kl: "t-z" }), weich(t, 2900, 400)); }
  svg.setAttribute("aria-label", t < 0 ? "2 einzelne Stühle und 3 Stapel mit je 4 Stühlen" : "Auf den 2 einzelnen Stühlen liegen je 3 gestrichelte, erfundene Stühle. So wären es 5 Stapel mit je 4.");
}
folge($("a-zwanzig"), [
  { frage: "Was müsste im Raum stehen, damit 5 · 4 zu den Stühlen passt?", antworten: [["5 einzelne Stühle und 4 Stapel", false, "5 · 4 heißt: 5-mal gleich viele, nämlich 4. Was steht dann 5-mal da?"], ["2 einzelne Stühle und 3 Stapel mit je 4", false, "Das steht wirklich da, und das sind 14."], ["5 Stapel mit je 4 Stühlen", true, "5 · 4 zählt 5 volle Stapel. Die 2 einzelnen Stühle hat er also mitgezählt, als wären sie auch Stapel."]] },
  { frage: "Wie viele Stühle hat er damit dazuerfunden?", einheit: "Stühle", wert: 6, ok: "20 − 14 = 6. Auf jedem einzelnen Stuhl fehlen 3 bis zum vollen Stapel. Mal gehört zur Gruppe: 2 + 3 · 4 heißt 2 + 4 + 4 + 4. Darum rechnest du hier zuerst 3 · 4.", fehler: [[14, "14 sind wirklich da. Gefragt ist, wie viele es zu 20 nicht gibt."], [3, "3 fehlen auf einem einzelnen Stuhl bis zum vollen Stapel. Es sind aber 2 einzelne."], [20, "20 ist sein Ergebnis. Wie viele davon gibt es nicht?"]], sonst: "Er kommt auf 20, wirklich da sind 14.", hilfen: ["Sein Ergebnis ist 20, richtig ist 14.", "20 − 14 = 6."] }],
  { zeig: i => { if (i < 2) erfunden(-1); else { spiel($("b-zwanzig"), 3400, erfunden); } } });

/* ---------- 2 Was kommt zuerst? ---------- */
/* 20 Münzen, 3 Stück Pizza. t: je 5 Münzen wandern zu einem Stück */
const muenze = (add, x, y, r = 15) => { add(el("circle", { cx: x, cy: y, r, fill: "#f0c23b", stroke: "#8a6200", "stroke-width": 2.5 })); };
function pizza(add, x, y) { add(el("path", { d: `M${x} ${y + 62}L${x - 42} ${y - 12}Q${x} ${y - 34} ${x + 42} ${y - 12}Z`, fill: "#f4c65b", stroke: "#8a5a1e", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: `M${x - 42} ${y - 12}Q${x} ${y - 34} ${x + 42} ${y - 12}`, fill: "none", stroke: "#b9742c", "stroke-width": 10, "stroke-linecap": "round" })); for (const [a, b] of [[-14, 4], [13, 6], [0, 28]]) add(el("circle", { cx: x + a, cy: y + b, r: 7, fill: "#c2402b" })); }
function pizzaBild(t) {
  const svg = $("b-punkt"), add = neuBild(svg, 330), X = [140, 360, 580], u0 = t < 0 ? 0 : 1;
  X.forEach(x => { pizza(add, x, 186); text(add, x + 78, 206, "5 €", 34, "t-klein"); });
  reihe(20).forEach(i => { const g = Math.floor((i - 5) / 5), u = t < 0 || i < 5 ? 0 : weich(t, 500 + g * 900 + (i % 5) * 80, 700), p = [31 + i * 34.6, 100], q = i < 5 ? p : [X[g] - 62 + (i % 5) * 31, 278]; muenze(add, ...misch(p, q, u)); });
  if (t < 0) text(add, 360, 46, "20 €", 42, "t-gross"); else { sicht(text(add, 100, 46, "5 €", 42, "t-z"), weich(t, 3400, 400)); sicht(text(add, 440, 100, "3 · 5 = 15 € sind weg", 36, "t-klein"), weich(t, 3400, 400)); }
  svg.setAttribute("aria-label", t < 0 ? "20 Münzen mit je 1 Euro. Darunter 3 Stück Pizza, jedes kostet 5 Euro." : "Unter jedem Stück Pizza liegen 5 Münzen. 5 Münzen sind übrig.");
}
const U = s => { const z = weg(s)[0]; return `${z.m[0]} <u>${z.m[1]}</u> ${z.m[2]}`.replace(/\( /g, "(").replace(/ \)/g, ")"); };
folge($("a-punkt"), [
  { frage: "Tipp das Zeichen an, mit dem du anfängst.", tipp: "20 − 3 · 5", ok: "Erst mal: Du musst wissen, was alle 3 Stücke zusammen kosten.", nicht: { "−": "20 − 3 wären 20 € minus 3 Stück Pizza. Das ergibt keinen Sinn. Was kosten die 3 Stücke zusammen?" } },
  { frage: "Wie viel ist 3 · 5?", zeile: U("20 − 3 · 5"), wert: 15, ok: "3 Stücke kosten 15 €.", fehler: [[8, "Du hast 3 + 5 gerechnet. Es sind 3 Stücke für je 5 €."], [85, "Rechne nicht von links. Zuerst kommt 3 · 5."]], sonst: "3 Stücke, jedes kostet 5 €.", hilfen: ["5 + 5 + 5", "3 · 5 = 15."] },
  { frage: "Wie viel Geld bleibt übrig?", zeile: "20 − 15", einheit: "€", wert: 5, ok: "20 − 15 = 5. Wer von links rechnet, bekommt 17 · 5 = 85. So viel Geld hattest du nie.", fehler: [[85, "Mehr als 20 € können es nicht sein. Zieh die 15 € von 20 € ab."], [35, "Du hast zusammengezählt. Das Geld gibst du aber aus."]], sonst: "Zieh 15 von 20 ab.", hilfen: ["Du hattest 20 €, davon gehen 15 € weg.", "20 − 15 = 5."] }],
  { ende: 5, zeig: i => { if (i < 3) return pizzaBild(-1); $("regel-1").hidden = false; spiel($("b-punkt"), 3900, pizzaBild); } });

const apfel = (add, x, y) => { add(el("circle", { cx: x, cy: y, r: 15, fill: "#c93b34", stroke: "#6e1b17", "stroke-width": 2.5 })); add(linie([x, y - 14], [x + 4, y - 23], { stroke: "#5a3b1e", "stroke-width": 3.5 })); };
const birne = (add, x, y) => { add(el("path", { d: `M${x} ${y - 21}Q${x + 8} ${y - 20} ${x + 8} ${y - 8}Q${x + 17} ${y} ${x + 14} ${y + 9}Q${x} ${y + 21} ${x - 14} ${y + 9}Q${x - 17} ${y} ${x - 8} ${y - 8}Q${x - 8} ${y - 20} ${x} ${y - 21}Z`, fill: "#b5c93f", stroke: "#5c6a16", "stroke-width": 2.5 })); add(linie([x, y - 20], [x - 3, y - 28], { stroke: "#5a3b1e", "stroke-width": 3.5 })); };
function tueten(t) {
  const svg = $("b-klammer"), add = neuBild(svg, 270);
  reihe(4).forEach(k => { const x = 16 + k * 176; add(el("path", { d: `M${x} 60L${x + 10} 210H${x + 150}L${x + 160} 60Z`, fill: "#e6cfa2", stroke: "#8a6a3e", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: `M${x + 50} 60Q${x + 80} 4 ${x + 110} 60`, fill: "none", stroke: "#8a6a3e", "stroke-width": 5 }));
    apfel(add, x + 54, 104); apfel(add, x + 106, 104); [34, 80, 126].forEach(d => birne(add, x + d, 170));
    if (t >= 0) sicht(text(add, x + 80, 242, 5 * (k + 1) + "", 42, k === 3 ? "t-z" : ""), weich(t, 400 + k * 700, 350)); });
  svg.setAttribute("aria-label", "4 Tüten. In jeder sind 2 Äpfel und 3 Birnen." + (t < 0 ? "" : " Gezählt: 5, 10, 15, 20."));
}
folge($("a-klammer"), [
  { frage: "Tipp das Zeichen an, mit dem du anfängst.", tipp: "(2 + 3) · 4", ok: "Erst die Klammer: Du zählst, wie viel Obst in einer Tüte ist.", nicht: { "·": "3 · 4 zählt nur die Birnen. In jeder Tüte sind aber auch 2 Äpfel. Darum steht um 2 + 3 eine Klammer." } },
  { frage: "Wie viel ist 2 + 3?", zeile: U("(2 + 3) · 4"), wert: 5, ok: "In einer Tüte sind 5 Stück Obst.", fehler: [[6, "Du hast 2 · 3 gerechnet. In der Klammer steht plus."], [14, "Das wäre 2 + 3 · 4 ohne Klammer. Rechne zuerst, was in der Klammer steht."]], sonst: "Zähl das Obst in einer Tüte.", hilfen: ["2 Äpfel und 3 Birnen.", "2 + 3 = 5."] },
  { frage: "Wie viel Obst ist in allen 4 Tüten?", zeile: "5 · 4", wert: 20, ok: "5 · 4 = 20. Mit Klammer sind es 20, ohne Klammer wären es 2 + 12 = 14. Bei den Stühlen gab es nur 3 volle Stapel. Hier sind alle 4 Tüten gleich voll.", fehler: [[14, "14 kommt ohne Klammer heraus: 2 + 3 · 4. Hier sind aber in jeder Tüte auch 2 Äpfel."], [9, "Du hast 5 + 4 gerechnet. Es sind 4 Tüten mit je 5."]], sonst: "4 Tüten mit je 5 Stück Obst.", hilfen: ["In jeder Tüte sind 5.", "5 · 4 = 20."] }],
  { ende: 20, zeig: i => { if (i < 3) tueten(-1); else { $("regel-2").hidden = false; spiel($("b-klammer"), 3000, tueten); } } });

function fliesen(t) {
  const svg = $("b-hoch"), add = neuBild(svg, 290), g = 52, f = (x, y, c) => add(kasten(x, y, g - 5, g - 5, { rx: 4, fill: c, "fill-opacity": .75, stroke: RAND, "stroke-width": 2.5 }));
  const lose = [[24, 150], [84, 150], [144, 150], [54, 90], [114, 90]]; lose.forEach(([x, y]) => f(x, y, BLAU));
  [300, 510].forEach(x => reihe(9).forEach(i => f(x + (i % 3) * g, 45 + Math.floor(i / 3) * g, ORANGE)));
  spanne(add, 22, 193, 216, "5", { farbe: GR, kl: "t-gross", px: 40 });
  if (t < 0) { spanne(add, 298, 455, 216, "3²", { farbe: KL, kl: "t-klein", px: 40 }); spanne(add, 508, 665, 216, "3²", { farbe: KL, kl: "t-klein", px: 40 }); }
  else { const u = weich(t, 300, 400), v = weich(t, 1500, 400); if (!v) { spanne(add, 298, 455, 216, "9", { farbe: KL, kl: "t-klein", px: 40, u }); spanne(add, 508, 665, 216, "9", { farbe: KL, kl: "t-klein", px: 40, u }); } else spanne(add, 298, 665, 216, "2 · 9 = 18", { farbe: KL, kl: "t-klein", px: 40, u: v }); }
  svg.setAttribute("aria-label", "5 einzelne Fliesen. Daneben 2 Quadrate mit je 3 Reihen und 3 Spalten." + (t < 0 ? "" : " Das sind 5 und 2 mal 9."));
}
folge($("a-hoch"), [
  { frage: "Du willst zuerst wissen, wie viele Fliesen ein ganzes Quadrat hat. Was tippst du dafür an?", tipp: "5 + 2 · 3²", ok: "Erst die Hochzahl: So viele Fliesen hat ein Quadrat.", nicht: { "·": "Das Mal sagt: 2 Quadrate. Dafür musst du erst wissen, wie viele Fliesen ein ganzes Quadrat hat.", "+": "Die 5 einzelnen Fliesen kommen erst am Ende dazu. Wie viele sind in einem Quadrat?" } },
  { frage: "Wie viel ist 3²?", zeile: U("5 + 2 · 3²"), wert: 9, ok: "3² = 3 · 3 = 9.", fehler: [[6, "3² heißt 3 · 3, nicht 3 · 2."], [36, "Die kleine 2 oben gehört nur zur 3, nicht zur 2 davor."], [5, "3² heißt 3 · 3, nicht 3 + 2."]], sonst: "3² heißt 3 · 3.", hilfen: ["3 Reihen mit je 3 Fliesen.", "3 · 3 = 9."] },
  { frage: "Wie viele Fliesen sind es zusammen?", zeile: "5 + 2 · 9", wert: 23, ok: "Erst mal: 2 · 9 = 18. Dann plus: 5 + 18 = 23.", fehler: [[63, "Du hast zuerst 5 + 2 gerechnet. Punkt vor Strich: erst 2 · 9."], [18, "Das sind die beiden Quadrate. Die 5 einzelnen fehlen noch."], [41, "Du hast 2 · 3 = 6 und dann 6² gerechnet. Ein Quadrat hat 9 Fliesen, zwei haben 18."], [16, "Du hast alles zusammengezählt. 2 · 9 heißt: zwei Quadrate mit je 9."]], sonst: "Erst 2 · 9, dann plus 5.", hilfen: ["Punkt vor Strich: 2 · 9 = 18.", "5 + 18 = 23."] }],
  { ende: 23, zeig: i => { if (i < 3) fliesen(-1); else { $("regel-3").hidden = false; spiel($("b-hoch"), 2100, fliesen); } } });

/* Gleicher Rang: erst Bus, dann Kekse */
function bus(t) {
  const svg = $("b-links"), add = neuBild(svg, 300); add(kasten(20, 40, 680, 150, { rx: 18, fill: "#e9b93c", stroke: "#6b5312", "stroke-width": 4 })); add(kasten(38, 56, 644, 84, { rx: 8, fill: "#eaf4fa", stroke: "#6b5312", "stroke-width": 3 })); for (const x of [130, 590]) { add(el("circle", { cx: x, cy: 192, r: 28, fill: "#3a3532" })); add(el("circle", { cx: x, cy: 192, r: 12, fill: "#c9c4bb" })); }
  reihe(20).forEach(i => { const wer = i < 7 ? 0 : i < 12 ? 2 : 1, u = !wer || t < 0 ? 0 : weich(t, (wer === 1 ? 400 : 2100) + (i % 8) * 60, 800), p = [56 + i * 32, 104], q = [wer === 1 ? 60 + (i - 12) * 30 : 440 + (i - 7) * 30, 256], [x, y] = misch(p, q, u), f = wer === 1 ? "#b84a00" : wer === 2 ? "#8a1660" : "#1259a8", c = t < 0 ? "#4f5a66" : f; add(el("circle", { cx: x, cy: y - 14, r: 9, fill: c })); add(el("path", { d: `M${x - 11} ${y + 16}Q${x - 11} ${y - 4} ${x} ${y - 4}Q${x + 11} ${y - 4} ${x + 11} ${y + 16}Z`, fill: c })); });
  if (t < 0) { text(add, 360, 20, "20 Leute im Bus", 34); text(add, 360, 258, "erst 8 raus, dann 5 raus", 36); } else { sicht(text(add, 318, 256, "− 8", 38, "t-klein"), weich(t, 1300, 300)); sicht(text(add, 632, 256, "− 5", 38, "t-z"), weich(t, 2900, 300)); }
  svg.setAttribute("aria-label", t < 0 ? "Ein Bus mit 20 Leuten. Erst steigen 8 aus, dann 5." : "8 Leute sind ausgestiegen, dann noch 5. 7 sitzen noch im Bus.");
}
function kekse(t) {
  const svg = $("b-links"), add = neuBild(svg, 300), zu = weich(t, 300, 900), X = [100, 273, 446, 620];
  if (t >= 0) X.forEach(x => sicht(add(el("ellipse", { cx: x, cy: 150, rx: 80, ry: 58, fill: "#eef1f4", stroke: "#7b8794", "stroke-width": 4 })), 1)); else X.forEach(x => add(el("ellipse", { cx: x, cy: 200, rx: 80, ry: 46, fill: "#eef1f4", stroke: "#7b8794", "stroke-width": 4 })));
  reihe(24).forEach(i => { const p = [50 + (i % 12) * 56, 50 + Math.floor(i / 12) * 44], k = i % 4, n = Math.floor(i / 4), q = [X[k] - 40 + (n % 3) * 40, 132 + Math.floor(n / 3) * 38], [x, y] = t < 0 ? p : misch(p, q, zu); add(el("circle", { cx: x, cy: y, r: 16, fill: "#c98a45", stroke: "#6d431a", "stroke-width": 2.5 })); for (const [a, b] of [[-5, -4], [5, -2], [-1, 6]]) add(el("circle", { cx: x + a, cy: y + b, r: 2.6, fill: "#4a2a12" })); });
  if (t < 0) text(add, 360, 272, "24 Kekse, 4 Teller, 2 davon für dich", 34); else sicht(spanne(add, 22, 351, 232, "deine 2 Teller", { farbe: ZZ, kl: "t-z", px: 36 }), weich(t, 1500, 400));
  svg.setAttribute("aria-label", t < 0 ? "24 Kekse und 4 leere Teller. 2 Teller sind für dich." : "Auf jedem der 4 Teller liegen 6 Kekse. 2 Teller sind für dich.");
}
const TL = ["Im Bus sitzen 20 Leute. An der ersten Haltestelle steigen 8 aus, an der zweiten 5. Niemand steigt ein. Im Bus bleiben <span class=\"ganz\">20 − 8 − 5</span> Leute.", "Du verteilst 24 Kekse auf 4 Teller, auf jeden gleich viele. 2 von den Tellern sind für dich. Du bekommst <span class=\"ganz\">24 : 4 · 2</span> Kekse."];
folge($("a-links"), [
  { frage: "Wie viele Leute sitzen noch im Bus?", zeile: "20 − 8 − 5", wert: 7, ok: "Erst 20 − 8 = 12, dann 12 − 5 = 7.", danach: () => spiel($("b-links"), 3300, bus), weiter: "Weiter zu den Keksen", fehler: [[17, "Du hast zuerst 8 − 5 = 3 gerechnet. Dann wären nur 3 Leute ausgestiegen. Es sind aber erst 8 und dann noch 5."], [12, "Das stimmt nach der ersten Haltestelle. Dann steigen noch 5 aus."], [13, "13 Leute sind ausgestiegen. Wie viele sitzen noch im Bus?"]], sonst: "Zieh erst die 8 ab, dann von dem Ergebnis die 5.", hilfen: ["Nach der ersten Haltestelle: 20 − 8 = 12.", "Nach der zweiten: 12 − 5 = 7."] },
  { frage: "Tipp das Zeichen an, mit dem du bei den Keksen anfängst.", tipp: "24 : 4 · 2", ok: "Erst wird verteilt. Dann nimmst du 2 Teller.", nicht: { "·": "Dann wären es 24 : 8, also 8 Teller. Es gibt aber nur 4. Was passiert mit den Keksen zuerst?" } },
  { frage: "Wie viele Kekse bekommst du?", zeile: U("24 : 4 · 2"), wert: 12, ok: "24 : 4 = 6 Kekse auf jedem Teller. 6 · 2 = 12.", fehler: [[3, "Du hast zuerst 4 · 2 gerechnet. Mal und geteilt haben den gleichen Rang, dann geht es von links los."], [6, "So viele liegen auf einem Teller. Du bekommst 2 Teller."]], sonst: "Erst 24 : 4, dann das Ergebnis mal 2.", hilfen: ["Auf jedem Teller liegen 24 : 4 = 6 Kekse.", "2 Teller: 6 · 2 = 12."] }],
  { zeig: i => { $("t-links").innerHTML = i === 0 ? TL[0] : TL[1]; $("h-links").textContent = i === 0 ? "Wie viele Leute bleiben im Bus?" : "Wie viele Kekse bekommst du?"; if (i === 0) bus(-1); else if (i < 3) { still($("b-links")); kekse(-1); } else { $("regel-4").hidden = false; spiel($("b-links"), 2000, kekse); } } });

/* Heft */
{ const z = weg("30 − 2 · (9 − 4) + 1"); zeilenBild($("b-heft"), z); beimZeigen.heft = einmal(() => spiel($("b-heft"), 4600, t => zeilenBild($("b-heft"), z, t)));
  $("heft-1").innerHTML = heftSchritte([
    ["Schreib die Aufgabe ab. Such, was zuerst dran ist: die Klammer.", "30 − 2 · (9 − 4) + 1"],
    ["Rechne die Klammer aus: 9 − 4 = 5. Schreib alles andere ab.", "= 30 − 2 · 5 + 1"],
    ["Jetzt kommt mal: 2 · 5 = 10. Der Rest bleibt stehen.", "= 30 − 10 + 1"],
    ["Nur noch minus und plus, also von links: 30 − 10 = 20.", "= 20 + 1"],
    ["Zuletzt 20 + 1 = 21.", "= 21"]]); }

/* Falsche Gleichheitskette */
function kette(t) {
  const svg = $("b-gleich"), add = neuBild(svg, 230), T = ["2 + 3", "=", "5 · 4", "=", "20"], X = [120, 236, 360, 484, 590];
  T.forEach((w, i) => text(add, X[i], 60, w, 52)); spanne(add, 50, 190, 104, t < 0 ? "?" : "5", { farbe: GR, kl: "t-gross", px: 46 }); spanne(add, 290, 430, 104, t < 0 ? "?" : "20", { farbe: KL, kl: "t-klein", px: 46 });
  if (t >= 0) { const u = weich(t, 500, 400); sicht(add(linie([222, 90], [250, 30], { stroke: ZZ, "stroke-width": 7 })), u); sicht(text(add, 236, 196, "ist nicht gleich", 34, "t-z"), u); }
  svg.setAttribute("aria-label", t < 0 ? "2 plus 3 ist gleich 5 mal 4 ist gleich 20. Unter 2 plus 3 und unter 5 mal 4 steht ein Fragezeichen." : "2 plus 3 sind 5, aber 5 mal 4 sind 20. Das erste Gleichheitszeichen ist durchgestrichen.");
}
folge($("a-gleich"), [
  { frage: "Vergleich, was links und rechts vom ersten = steht. Ist das gleich viel?", antworten: [["Ja, beides ist 20.", false, "Rechne nur den linken Teil: Wie viel ist 2 + 3?"], ["Ja, beides ist 5.", false, "Rechne nur den rechten Teil: Wie viel ist 5 · 4?"], ["Nein, links ist 5 und rechts 20.", true, "2 + 3 ist 5, aber 5 · 4 ist 20. Das Zeichen = heißt: Links und rechts ist gleich viel. Mia meint damit „und dann rechne ich weiter“. Dafür darf es nicht stehen, auch wenn 20 am Ende stimmt."]] },
  { frage: "Wie schreibt Mia (2 + 3) · 4 richtig auf?", antworten: [["(2 + 3) · 4 = 5 · 4 = 20", true, "Jetzt ist überall gleich viel: 20 = 20 = 20. Schreib in jeder Zeile die ganze Rechnung ab, auch den Teil, der noch nicht dran ist."], ["(2 + 3) = 5 · 4 = 20", false, "Links vom ersten = steht immer noch nur 2 + 3, also 5. Die · 4 fehlt dort."], ["2 + 3 · 4 = 5 · 4 = 20", false, "Ohne Klammer ist links 2 + 12 = 14. Rechts ist 20."]] }],
  { zeig: i => { if (i === 0) kette(-1); else if (i === 1) spiel($("b-gleich"), 1200, kette); } });

/* Zwei Rechner */
function rechner(add, x, name, oben, unten, da = 1) {
  add(kasten(x, 8, 250, 394, { rx: 20, fill: "#4a5563", stroke: "#232a33", "stroke-width": 4 })); add(kasten(x + 18, 26, 214, 104, { rx: 8, fill: "#dcebd5", stroke: "#232a33", "stroke-width": 3 }));
  const e = text(add, x + 125, 52, oben, 30), r = text(add, x + 216, 102, unten, 46, "", "end"); for (const w of [e, r]) { w.style.fill = "#1c2a1c"; w.style.stroke = "none"; } sicht(r, da);
  [...(name === "Rechner A" ? ["C", "(", ")", "÷"] : ["C", "%", "√", "÷"]), "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ",", "±", "="].forEach((k, i) => { const a = x + 20 + (i % 4) * 54, b = 144 + Math.floor(i / 4) * 50, op = i % 4 === 3; add(kasten(a, b, 48, 43, { rx: 8, fill: op ? "#e08a3a" : "#f2f4f6" })); const q = text(add, a + 24, b + 23, k, 30); q.style.fill = "#232a33"; q.style.stroke = "none"; });
  text(add, x + 125, 432, name, 36);
}
function zweiRechner(a = "2 + 3 × 4 =", ra = "14", b = "2 + 3 × 4 =", rb = "20", t = 1e6) { const svg = $("b-rechner"), add = neuBild(svg, 460); rechner(add, 70, "Rechner A", a, ra, weich(t, 400, 300)); rechner(add, 400, "Rechner B", b, rb, weich(t, 400, 300)); svg.setAttribute("aria-label", `Rechner A: ${a} ${ra}. Rechner B: ${b} ${rb}.`); }
folge($("a-rechner"), [
  { frage: "Welcher Rechner hält sich an Punkt vor Strich?", antworten: [["Rechner A", true, "2 + 3 · 4 = 2 + 12 = 14. Rechner B rechnet nach jeder Taste sofort weiter: erst 2 + 3, dann mal 4. Das machen viele kleine Tischrechner."], ["Rechner B", false, "Rechne selbst: Erst 3 · 4, dann plus 2. Was kommt heraus?"], ["beide", false, "Die Ergebnisse sind verschieden. Eines passt nicht zur Regel."]] },
  { frage: "Du hast nur Rechner B. Er rechnet immer von links. Was tippst du, damit für 2 + 3 · 4 das Richtige herauskommt?", antworten: [["2 + 4 × 3 =", false, "B rechnet dann 2 + 4 = 6 und 6 · 3 = 18. Fang mit dem Mal an."], ["3 + 2 × 4 =", false, "B rechnet dann 3 + 2 = 5 und 5 · 4 = 20. Fang mit dem Mal an."], ["3 × 4 + 2 =", true, "Erst 3 · 4 = 12, dann plus 2: 14. Beim Plus darfst du die Reihenfolge tauschen."]] },
  { frage: "Jetzt Rechner A. Du willst (2 + 3) · 4 ausrechnen. Was tippst du?", antworten: [["2 + 3 × 4 =", false, "Ohne Klammer rechnet A zuerst 3 · 4. Dann kommt 14 heraus."], ["( 2 + 3 ) × 4 =", true, "Die Klammer musst du mittippen. Dann kommt 20 heraus. Prüf deinen eigenen Rechner: Tipp 2 + 3 × 4 = und schau, ob 14 herauskommt."]] }],
  { zeig: i => i < 2 ? zweiRechner() : i === 2 ? spiel($("b-rechner"), 900, t => zweiRechner(undefined, "14", "3 × 4 + 2 =", "14", t)) : spiel($("b-rechner"), 900, t => zweiRechner("(2 + 3) × 4 =", "20", "3 × 4 + 2 =", "14", t)) });

/* ---------- 3 Geschichten ---------- */
const karte = (add, x, y) => { const g = add(el("g", { transform: `translate(${x} ${y})` })); g.append(el("path", { d: "M0 0H76V14A9 9 0 0 0 76 32V46H0V32A9 9 0 0 0 0 14Z", fill: "#7fb2e0", stroke: "#1d3f63", "stroke-width": 3 })); const t = gr(schrift([38, 24], "8 €"), 28); t.style.fill = "#10263d"; t.style.stroke = "none"; g.append(t); };
const popcorn = (add, x, y) => { const g = add(el("g", { transform: `translate(${x} ${y})` })); for (const [a, b] of [[8, 0], [22, -7], [36, -7], [50, 0], [29, 2]]) g.append(el("circle", { cx: a, cy: b, r: 9, fill: "#fff3c4", stroke: "#8a6a1e", "stroke-width": 2 })); g.append(el("path", { d: "M0 4H58L50 58H8Z", fill: "#f0a268", stroke: "#7a3310", "stroke-width": 3, "stroke-linejoin": "round" })); const t = gr(schrift([29, 32], "3 €"), 27); t.style.fill = "#3b1606"; t.style.stroke = "none"; g.append(t); };
const KINO = [["4 Kinder gehen ins Kino. Jedes kauft eine Karte und ein Popcorn.", "(8 + 3) · 4", 4, 4, "Eine Karte und ein Popcorn gehören zusammen: 8 + 3 = 11 € für jedes Kind. Das 4-mal: 44 €."], ["4 Kinder kaufen je eine Karte. Zusammen kaufen sie ein Popcorn.", "8 · 4 + 3", 4, 1, "4 Karten sind 32 €. Das eine Popcorn kommt einmal dazu: 35 €."], ["Leo kauft eine Karte für sich und 4 Popcorn für seine Freunde.", "8 + 3 · 4", 1, 4, "Die Karte kostet 8 €, die 4 Popcorn 3 · 4 = 12 €. Zusammen 20 €."]];
function kino(nr) {
  const svg = $("b-kino"), add = neuBild(svg, 190);
  if (nr < 0) { karte(add, 170, 82); popcorn(add, 460, 90); text(add, 208, 36, "Kinokarte", 34); text(add, 490, 36, "Popcorn", 34); svg.setAttribute("aria-label", "Eine Kinokarte kostet 8 Euro, ein Popcorn 3 Euro."); return; }
  const [, r, k, p] = KINO[nr]; if (nr === 0) reihe(4).forEach(i => { const x = 12 + i * 177; add(kasten(x, 14, 165, 100, { rx: 12, fill: "none", stroke: ZZ, "stroke-width": 4 })); karte(add, x + 9, 42); popcorn(add, x + 98, 36); });
  else { const b = k * 88 + p * 74 + 30, x = 360 - b / 2; reihe(k).forEach(i => karte(add, x + i * 88, 42)); reihe(p).forEach(i => popcorn(add, x + k * 88 + 30 + i * 74, 36)); }
  text(add, 360, 154, `${r} = ${ergebnis(r)} €`, 44, "t-z"); svg.setAttribute("aria-label", `${r} = ${ergebnis(r)} Euro`);
}
{ kino(-1); const ziel = $("a-kino"); ziel.innerHTML = '<div class="aufgabe"><p>Tipp zuerst eine Rechnung an. Tipp dann auf die Geschichte, die dazu passt.</p><div class="karten"></div><ol class="geschichten"></ol><div class="antwort" role="status"></div></div>';
  const aus = ziel.querySelector(".antwort"), K = ziel.querySelector(".karten"), G = ziel.querySelector(".geschichten"); let an = null, offen = 3; const sag = (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " : ""}${t}</p>`; inSicht(aus); };
  const NEIN = { "0-1": "Hier würden 4 Kinder nur ein Popcorn kaufen. In dieser Geschichte hat jedes Kind eins.", "0-2": "Hier stünde nur eine Karte für 8 €. In dieser Geschichte kauft jedes Kind eine Karte.", "1-0": "In der Klammer steht Karte und Popcorn, beides 4-mal. In dieser Geschichte gibt es nur ein Popcorn.", "1-2": "Hier wird das Popcorn mal 4 genommen. In dieser Geschichte gibt es 4 Karten.", "2-0": "In der Klammer steht Karte und Popcorn, beides 4-mal. Leo kauft nur eine Karte.", "2-1": "Hier wird die Karte mal 4 genommen. Leo kauft nur eine Karte." };
  [2, 0, 1].forEach(r => { const b = document.createElement("button"); b.type = "button"; b.textContent = KINO[r][1]; b.onclick = () => { K.querySelectorAll("button").forEach(x => { x.classList.toggle("an", x === b); x.setAttribute("aria-pressed", x === b); }); an = [r, b]; }; K.append(b); });
  KINO.forEach(([g, r, , , grund], i) => { const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.textContent = g; li.append(b); G.append(li);
    b.onclick = () => { if (li.classList.contains("fertig")) return; if (!an) return sag(false, "Tipp zuerst oben eine Rechnung an."); if (an[0] !== i) return sag(false, NEIN[`${i}-${an[0]}`]);
      li.classList.add("fertig"); b.insertAdjacentHTML("beforeend", `<b>${r} = ${ergebnis(r)}</b>`); an[1].remove(); an = null; kino(i); offen--; sag(true, grund + (offen ? "" : " Dieselben drei Zahlen, drei verschiedene Ergebnisse. Es kommt darauf an, was 4-mal gekauft wird.")); $("b-kino").closest(".rahmen").classList.add("klebt"); if (!offen) geloest(ziel, aus); }; }); }

/* 30 − (12 − 5): Streifen, 30 lang */
function schal(t, stufe = 0) {
  const svg = $("b-minus"), add = neuBild(svg, 236), e = 22, x = 30, st = { stroke: RAND, "stroke-width": 3 };
  add(kasten(x, 74, 30 * e, 62, { fill: BLAU, "fill-opacity": .45, ...st })); 
  if (t < 0) { spanne(add, x, x + 30 * e, 56, "30 €", { ueber: true, farbe: GR, kl: "t-gross", px: 38 }); if (stufe) text(add, 360, 186, "Schal: 12 €, heute 5 € billiger", 36); else { text(add, 360, 186, "30 − (12 − 5)", 44); } }
  else { const a = weich(t, 300, 500), b = weich(t, 1500, 700); add(kasten(x + 18 * e, 74, 12 * e, 62, { fill: ORANGE, "fill-opacity": .8 * a, ...st })); if (b) add(kasten(x + 18 * e, 74, 5 * e, 62, { fill: "#8cc06f", "fill-opacity": b, ...st }));
    spanne(add, x + 18 * e, x + 30 * e, 56, "12 €", { ueber: true, farbe: KL, kl: "t-klein", px: 36, u: a }); if (b) { text(add, x + 20.5 * e, 106, "5 €", 34).setAttribute("opacity", b); }
    const c = weich(t, 2500, 400); spanne(add, x, x + 23 * e - 3, 156, "23 € bleiben", { farbe: ZZ, kl: "t-z", px: 38, u: c }); spanne(add, x + 23 * e + 3, x + 30 * e, 156, "7 € bezahlt", { farbe: KL, kl: "t-klein", px: 29, u: c }); }
  svg.setAttribute("aria-label", t < 0 ? "Ein Streifen, 30 Euro lang." : "Vom Streifen mit 30 gehen 12 weg, 5 davon kommen zurück. 23 Euro bleiben, 7 Euro sind bezahlt.");
}
folge($("a-minus"), [
  { frage: "Welche Geschichte passt?", antworten: [["Du hast 30 €. Ein Schal kostet 12 €, heute ist er 5 € billiger. Du kaufst ihn. Wie viel Geld bleibt dir?", true, "In der Klammer steht, was du bezahlst: 12 − 5. Das geht von den 30 € weg."], ["Du hast 30 €. Du kaufst einen Schal für 12 € und Socken für 5 €. Wie viel Geld bleibt dir?", false, "Hier gibst du 12 € und noch einmal 5 € aus: 30 − 12 − 5. In der Klammer wird die 5 aber von der 12 abgezogen."], ["Du hast 30 €. Du bekommst 12 € geschenkt und gibst 5 € aus. Wie viel Geld hast du dann?", false, "Hier wird es erst mehr: 30 + 12 − 5. In der Rechnung steht vor der Klammer aber ein Minus."]] },
  { frage: "Tipp das Zeichen an, mit dem du anfängst.", tipp: "30 − (12 − 5)", ok: "Zuerst die Klammer: Was kostet der Schal heute?" },
  { frage: "Wie viel Geld bleibt dir?", zeile: U("30 − (12 − 5)"), einheit: "€", wert: 23, ok: "Der Schal kostet 12 − 5 = 7 €. 30 − 7 = 23.", fehler: [[13, "Du hast 30 − 12 − 5 gerechnet. Die 5 € gibst du aber nicht aus, um die wird der Schal billiger. Rechne erst die Klammer."], [7, "7 € kostet der Schal. Wie viel bleibt von deinen 30 €?"], [18, "Der Schal kostet heute nicht mehr 12 €. Er ist 5 € billiger."]], sonst: "Rechne erst die Klammer aus. Zieh das Ergebnis von 30 ab.", hilfen: ["Der Schal kostet heute 12 − 5 = 7 €.", "30 − 7 = 23."] }],
  { zeig: i => i === 0 ? schal(-1) : i < 3 ? schal(-1, 1) : spiel($("b-minus"), 3000, schal) });

/* Klammern setzen: Zahlenstrahl mit Ziel */
function zielBild(rechnung, soll, ist, t = 1e6, von = ist) {
  const svg = $("b-setzen"), add = neuBild(svg, 250), X = n => 40 + n * 32, v = von + (ist - von) * weich(t, 200, 800); text(add, 360, 36, rechnung, 44);
  add(linie([X(0), 160], [X(20), 160], { stroke: LEISE, "stroke-width": 4 })); reihe(21).forEach(i => add(linie([X(i), i % 5 ? 153 : 148], [X(i), i % 5 ? 167 : 172], { stroke: LEISE, "stroke-width": 3 }))); [0, 5, 10, 15, 20].forEach(i => text(add, X(i), 194, i + "", 30));
  add(linie([X(soll), 160], [X(soll), 92], { stroke: ZZ, "stroke-width": 5 })); add(el("path", { d: `M${X(soll)} 90h-116v36h116z`, fill: ZZ })); const z = text(add, X(soll) - 58, 109, `Ziel ${soll}`, 30); z.style.fill = "var(--papier)"; z.style.stroke = "none";
  const w = Math.min(Math.max(v, 0), 20.4); add(el("circle", { cx: X(w), cy: 160, r: 12, fill: KL })); text(add, Math.min(Math.max(X(w), 60), 640), 230, `jetzt ${zahl(ist)}`, 32, "t-klein"); svg.setAttribute("aria-label", `${rechnung} ergibt ${zahl(ist)}. Das Ziel ist ${soll}.`);
}
{ const A = [["3 · 4 + 2", 18, "3 · (4 + 2) = 3 · 6 = 18.", ["18 ist 3 · 6. Wie bekommst du 6 aus 4 und 2?", "Die Klammer geht vor der 4 auf und hinter der 2 zu: 3 · (4 + 2)."]], ["18 − 6 : 2", 6, "(18 − 6) : 2 = 12 : 2 = 6.", ["6 ist 12 : 2. Wie bekommst du 12 aus 18 und 6?", "Die Klammer geht vor der 18 auf und hinter der 6 zu: (18 − 6) : 2."]], ["15 − 7 − 2", 10, "15 − (7 − 2) = 15 − 5 = 10. Ohne Klammer wären es 8 − 2 = 6.", ["10 ist 15 − 5. Wie bekommst du 5 aus 7 und 2?", "Die Klammer geht vor der 7 auf und hinter der 2 zu: 15 − (7 − 2)."]]];
  let alt = 0, k = 0; const zug = w => { const [r, s] = A[k], v = alt; alt = w; spiel($("b-setzen"), 1100, t => zielBild(r, s, w, t, v)); };
  folge($("a-setzen"), A.map(([r, s, ok, hilfen]) => ({ frage: `Es soll ${s} herauskommen. Tipp die erste und die letzte Zahl an, die in die Klammer sollen.`, setzen: r, ziel: s, ok, hilfen, beiWert: zug })), { name: "Aufgabe", zeig: i => { if (i < 3) { k = i; alt = ergebnis(A[i][0]); still($("b-setzen")); zielBild(A[i][0], A[i][1], alt); } } }); }

/* ---------- 4 Geschickt rechnen ---------- */
/* Drei Zahlenkarten, die 4 wandert neben die 25 */
function karten(t) {
  const svg = $("b-tauschen"), add = neuBild(svg, 240), u = t < 0 ? 0 : weich(t, 400, 900), K = [[130, "25", KL], [360, "17", GR], [590, "4", KL]], ziel = [130, 590, 360];
  K.forEach(([x, w, f], i) => { const p = x + (ziel[i] - x) * u, y = 76 + (i === 2 ? -48 : i === 1 ? 48 : 0) * Math.sin(u * Math.PI) * .8; add(kasten(p - 62, y - 46, 124, 92, { rx: 12, fill: "var(--papier)", stroke: t < 0 ? LEISE : f, "stroke-width": 5 })); text(add, p, y + 2, w, 56, t < 0 ? "" : i === 1 ? "t-gross" : "t-klein"); });
  text(add, 245, 78, "·", 56); text(add, 475, 78, "·", 56); if (t >= 0) { spanne(add, 70, 420, 142, "100", { farbe: KL, kl: "t-klein", px: 46, u: weich(t, 1600, 400) }); sicht(text(add, 590, 190, "100 · 17", 42, "t-z"), weich(t, 2300, 400)); }
  svg.setAttribute("aria-label", t < 0 ? "Drei Zahlenkarten: 25 mal 17 mal 4" : "Die Karten sind vertauscht: 25 mal 4 ist 100, dann mal 17.");
}
folge($("a-tauschen"), [
  { frage: "Welche zwei nimmst du am bequemsten zuerst mal?", antworten: [["25 und 17", false, "Das geht, ist aber mühsam: 25 · 17 = 425. Such ein Paar, bei dem 10, 100 oder 1000 herauskommt."], ["17 und 4", false, "Das geht, ist aber mühsam: 17 · 4 = 68, und dann noch 68 · 25. Such ein Paar, bei dem 10, 100 oder 1000 herauskommt."], ["25 und 4", true, "25 · 4 = 100. Denk an Geld: 4-mal 25 Cent ist 1 Euro."]] },
  { frage: "Wie viel ist 25 · 17 · 4?", wert: 1700, ok: "25 · 4 = 100 und 100 · 17 = 1700. Tauschen darfst du auch, wenn überall plus steht. Bei minus und geteilt nicht: 5 − 3 ist nicht 3 − 5.", fehler: [[170, "Du hast mal 10 gerechnet. 25 · 4 ist 100."], [117, "Du hast 100 + 17 gerechnet. Es heißt mal."], [100, "Das ist 25 · 4. Die 17 fehlt noch."], [425, "Das ist 25 · 17. Es fehlt noch mal 4."]], sonst: "Nimm die 100 mal 17.", hilfen: ["25 · 4 = 100.", "100 · 17: Häng zwei Nullen an die 17. Das ist 1700."] }],
  { zeig: i => i < 1 ? karten(-1) : spiel($("b-tauschen"), 2800, t => karten(i === 1 ? Math.min(t, 1500) : t)) });

function ueber50(i, t = 1e6) {
  const svg = $("b-ueber50"), add = neuBild(svg, 296), X = [60, 200, 660], y = 176, u = 1, v = i > 2 ? weich(t, 200, 900) : 0;
  const bogen = (a, b, h, f, w) => { const L = 900, e = add(el("path", { d: `M${a} ${y - 8}Q${(a + b) / 2} ${y - h} ${b} ${y - 8}`, fill: "none", stroke: f, "stroke-width": 6, "stroke-linecap": "round" })); if (w < 1) { e.setAttribute("stroke-dasharray", L); e.setAttribute("stroke-dashoffset", L * (1 - w)); } };
  add(linie([30, y], [700, y], { stroke: LEISE, "stroke-width": 4 })); [[X[0], "47"], [X[1], "50"], [X[2], i > 2 ? "85" : i === 2 ? "?" : "47 + 38"]].forEach(([x, w], k) => { add(linie([x, y - 12], [x, y + 12], { stroke: "var(--text)", "stroke-width": 5 })); text(add, w.length > 3 ? x - 22 : x, y + 40, w, w.length > 3 ? 36 : 42, k === 2 ? "t-z" : ""); });
  add(kasten(419, y - 8, 22, 16, { fill: "var(--papier)" })); for (const x of [416, 438]) add(linie([x - 6, y + 16], [x + 6, y - 16], { stroke: LEISE, "stroke-width": 4 }));
  bogen(X[0], X[1], 110, KL, u); text(add, 130, 88, i ? "+ 3" : "+ ?", 38, "t-klein"); if (i) bogen(X[1], X[2], 170, GR, i === 1 ? weich(t, 200, 700) : 1); if (i === 1) text(add, 430, 62, "+ ?", 38, "t-gross"); if (i >= 2) text(add, 430, 62, "+ 35", 38, "t-gross"); if (v && v < 1) add(el("circle", { cx: X[1] + (X[2] - X[1]) * v, cy: y, r: 12, fill: GR }));
  text(add, 360, 268, "Zusammen sollen es + 38 sein.", 32); svg.setAttribute("aria-label", `Zahlenstrahl: von 47 ${i ? "plus 3 " : ""}bis 50, dann weiter bis ${i > 2 ? "85" : "zum Ergebnis"}.`);
}
folge($("a-ueber50"), [
  { frage: "Wie viel fehlt von 47 bis 50?", wert: 3, ok: "47 + 3 = 50.", fehler: [[13, "Von 47 bis 60 sind es 13. Bis 50 ist es weniger."]], sonst: "Zähl weiter: 48, 49, 50.", hilfen: ["48, 49, 50", "Es fehlen 3."] },
  { frage: "Von den 38 hast du 3 verbraucht. Wie viel musst du noch dazuzählen?", wert: 35, ok: "38 − 3 = 35.", fehler: [[41, "Die 3 sind schon weg. Zieh sie von 38 ab."], [38, "3 von den 38 hast du schon dazugezählt."]], sonst: "Zieh 3 von 38 ab.", hilfen: ["Zusammen sollen 38 dazukommen, 3 sind schon da.", "38 − 3 = 35."] },
  { frage: "Wie viel ist 47 + 38?", zeile: "50 + 35", wert: 85, ok: "50 + 35 = 85. Du hast 38 in 3 + 35 zerlegt, damit du bei einer glatten Zahl Halt machst.", fehler: [[75, "Zähl die Zehner noch einmal: 5 Zehner und 3 Zehner."], [88, "Du hast 50 + 38 gerechnet. Die 3 bis zur 50 hast du dann doppelt gezählt."]], sonst: "Zähl 35 zur 50 dazu.", hilfen: ["50 + 30 = 80.", "80 + 5 = 85."] }],
  { ende: 85, zeig: i => i === 0 ? ueber50(0) : i === 2 ? ueber50(2) : spiel($("b-ueber50"), 1200, t => ueber50(i, t)) });

function flaeche(a, b, t = 1e6) {
  const svg = $("b-verteilen"), add = neuBild(svg, 270), e = 25, x = 100, W = 20 * e, S = 3 * e, H = 6 * e, d = 26;
  add(kasten(x, 24, W, H, { fill: KL, "fill-opacity": .2, stroke: KL, "stroke-width": 4 })); add(kasten(x + W, 24, S, H, { fill: GR, "fill-opacity": .2, stroke: GR, "stroke-width": 4 }));
  for (const i of reihe(22)) add(linie([x + (i + 1) * e, 26], [x + (i + 1) * e, 22 + H], { stroke: LEISE, "stroke-width": 1.5, opacity: .55 })); for (const i of reihe(5)) add(linie([x + 2, 24 + (i + 1) * e], [x + W + S - 2, 24 + (i + 1) * e], { stroke: LEISE, "stroke-width": 1.5, opacity: .55 }));
  if (a) add(kasten(x + W / 2 - 56, 24 + H / 2 - 32, 112, 62, { rx: 8, fill: "var(--papier)" })); if (b) add(kasten(x + W + 6, 24 + H / 2 - 28, S - 12, 54, { rx: 8, fill: "var(--papier)" }));
  text(add, x + W / 2, 24 + H / 2, a, 50, "t-klein"); text(add, x + W + S / 2, 24 + H / 2, b, b.length > 1 ? 40 : 46, "t-gross"); spanne(add, x, x + W - 3, 194, "20", { px: 38 }); spanne(add, x + W + 3, x + W + S, 194, "3", { px: 38 }); add(linie([78, 26], [78, 22 + H], { stroke: LEISE, "stroke-width": 4 })); for (const y of [26, 22 + H]) add(linie([68, y], [88, y], { stroke: LEISE, "stroke-width": 4 })); text(add, 46, 24 + H / 2, "6", 38);
  svg.setAttribute("aria-label", `Ein Rechteck, 6 hoch. Der linke Teil ist 20 lang und hat ${a || "?"} Kästchen. Der rechte Teil ist 3 lang und hat ${b || "?"} Kästchen.`.replace(/\?/g, "noch unbekannt viele"));
}
folge($("a-verteilen"), [
  { frage: "Wie viele Kästchen hat der linke Teil?", zeile: "6 · 20", wert: 120, ok: "6 · 20 = 120.", fehler: [[12, "6 · 2 = 12. Es sind aber 20, also zehnmal so viel."], [26, "Du hast zusammengezählt. Es sind 6 Reihen mit je 20 Kästchen."]], sonst: "Der linke Teil ist 20 lang und 6 hoch.", hilfen: ["20 sind 2 Zehner. 6 · 2 Zehner = 12 Zehner.", "12 Zehner sind 120, also 6 · 20 = 120."] },
  { frage: "Wie viele Kästchen hat der rechte Teil?", zeile: "6 · 3", wert: 18, ok: "6 · 3 = 18.", fehler: [[3, "3 ist nur die Länge. Der rechte Teil ist auch 6 hoch."], [9, "Du hast zusammengezählt. Es sind 6 Reihen mit je 3 Kästchen."]], sonst: "Der rechte Teil ist 3 lang und 6 hoch.", hilfen: ["3 lang und 6 hoch", "6 · 3 = 18."] },
  { frage: "Wie viel ist 6 · 23?", zeile: "120 + 18", wert: 138, ok: "120 + 18 = 138. Beide Teile sind 6 hoch, darum nimmst du beide mal 6: 6 · 23 = 6 · 20 + 6 · 3.", fehler: [[123, "Du hast die 3 nur einmal dazugezählt. Auch der rechte Teil ist 6 hoch."], [128, "Fast. Zähl 120 und 18 noch einmal zusammen."]], sonst: "Zähl beide Teile zusammen.", hilfen: ["Links 120, rechts 18.", "120 + 18 = 138."] }],
  { ende: 138, zeig: i => { if (i < 3) flaeche(i ? "120" : "?", i === 0 ? "" : i === 1 ? "?" : "18"); else spiel($("b-verteilen"), 1600, t => { flaeche("120", "18"); const r = $("b-verteilen").querySelectorAll("rect"); blinkt(r[0], t, 100); blinkt(r[1], t, 700); }); } });

/* 7-mal 100 € hin, 7-mal 2 € zurück */
function jacken(t, i = 9) {
  const svg = $("b-fast100"), add = neuBild(svg, i ? 310 : 154);
  reihe(7).forEach(k => { const x = 14 + k * 100; add(el("path", { d: `M${x + 32} 14L${x + 14} 26L${x + 1} 92L${x + 15} 96L${x + 25} 54V108H${x + 67}V54L${x + 77} 96L${x + 91} 92L${x + 78} 26L${x + 60} 14L${x + 46} 34Z`, fill: "#5b87b8", stroke: "#22405f", "stroke-width": 3, "stroke-linejoin": "round" })); add(linie([x + 46, 34], [x + 46, 106], { stroke: "#22405f", "stroke-width": 2.5 })); for (const q of [31, 53]) add(linie([x + q, 84], [x + q + 8, 84], { stroke: "#22405f", "stroke-width": 3 })); add(el("path", { d: `M${x + 32} 14L${x + 38} 38L${x + 46} 34L${x + 54} 38L${x + 60} 14`, fill: "none", stroke: "#22405f", "stroke-width": 2.5 })); const p = text(add, x + 46, 130, "98 €", 30); 
    if (i > 0) { const u = i === 1 ? weich(t, 200 + k * 180, 400) : 1; const g = add(el("g", { opacity: u })); g.append(kasten(x + 4, 152, 86, 44, { rx: 4, fill: "#9fcf9a", stroke: "#2c5c2a", "stroke-width": 3 })); const e = gr(schrift([x + 47, 175], "100"), 30); e.style.fill = "#16351a"; e.style.stroke = "none"; g.append(e); }
    if (i > 0) { if (i > 1) { muenze(add, x + 47, 172 + 62 * (i === 2 ? weich(t, 200 + k * 180, 600) : 1), 20); const e = text(add, x + 47, 173 + 62 * (i === 2 ? weich(t, 200 + k * 180, 600) : 1), "2", 28); e.style.fill = "#3b2a00"; e.style.stroke = "none"; } else add(el("circle", { cx: x + 47, cy: 234, r: 20, fill: "none", stroke: LEISE, "stroke-width": 3, "stroke-dasharray": "5 6", opacity: weich(t, 1500, 400) })); } });
  if (i === 1) sicht(text(add, 360, 280, "zusammen ? € zu viel", 34, "t-klein"), weich(t, 1500, 400)); else if (i === 2) sicht(text(add, 360, 280, "7 · 2 = 14 € zu viel", 34, "t-klein"), weich(t, 1500, 400)); else if (i > 2) sicht(text(add, 360, 280, "700 − 14 = 686 €", 40, "t-z"), weich(t, 300, 400));
  svg.setAttribute("aria-label", "7 Jacken, jede kostet 98 Euro." + (i > 0 ? " Zu jeder Jacke liegt ein Schein mit 100 Euro." : "") + (i > 1 ? " Bei jeder Jacke sind 2 Euro zu viel." : ""));
}
folge($("a-fast100"), [
  { frage: "Tu so, als kostet jede Jacke 100 €. Was kosten dann alle 7?", einheit: "€", wert: 700, ok: "7 · 100 = 700. Das ist etwas zu viel.", fehler: [[107, "Du hast zusammengezählt. Es sind 7 Jacken für je 100 €."]], sonst: "7 Jacken für je 100 €.", hilfen: ["7-mal 100", "7 · 100 = 700."] },
  { frage: "Bei jeder Jacke waren es 2 € zu viel. Wie viel ist das bei allen 7 Jacken?", einheit: "€", wert: 14, ok: "7 · 2 = 14.", fehler: [[2, "2 € sind es bei einer Jacke. Du kaufst aber 7."], [9, "Du hast 7 + 2 gerechnet. Es sind 7-mal 2 €."]], sonst: "Bei jeder der 7 Jacken sind es 2 €.", hilfen: ["Bei jeder Jacke 2 €, und es sind 7 Jacken.", "7 · 2 = 14."] },
  { frage: "Was kosten die 7 Jacken wirklich?", einheit: "€", wert: 686, ok: "700 − 14 = 686. Als Rechnung: 7 · 98 = 7 · 100 − 7 · 2.", fehler: [[698, "Du hast nur 2 € abgezogen. Bei jeder der 7 Jacken waren es 2 € zu viel."], [714, "Die 14 € waren zu viel. Zieh sie ab."], [696, "Fast. Rechne 700 − 14 noch einmal."]], sonst: "Zieh die 14 € von den 700 € ab.", hilfen: ["700 € waren 14 € zu viel.", "700 − 14 = 686."] }],
  { ende: 686, zeig: i => i === 0 ? jacken(1e6, 0) : spiel($("b-fast100"), 2100, t => jacken(t, i)) });

function sitzreihen(svg, a, b, k, t, was = "Reihen") {
  const n = a + b, e = Math.min(24, 250 / n), add = neuBild(svg, n * e + 104), dx = Math.min(560 / k, 30), x = 360 - dx * (k - 1) / 2 + 60, u = t < 0 ? 0 : weich(t, 400, 800), luft = 34 * (1 - u);
  reihe(n).forEach(j => reihe(k).forEach(i => add(el("circle", { cx: x + i * dx, cy: 18 + j * e + (j >= a ? luft : 0), r: Math.min(8, e * .36), fill: j < a ? KL : GR }))));
  const klam = (y0, y1, w, kl, f, o = 1) => { const g = add(el("g", { opacity: o })); g.append(el("path", { d: `M${x - 18} ${y0}H${x - 32}V${y1}H${x - 18}`, fill: "none", stroke: f, "stroke-width": 4 }), gr(schrift([x - 42, (y0 + y1) / 2], w, kl, "end"), 34)); }, y = j => 18 + j * e;
  if (u < 1) { klam(y(0) - 6, y(a - 1) + 6, a + "", "t-klein", KL, 1 - u); klam(y(a) + luft - 6, y(n - 1) + luft + 6, b + "", "t-gross", GR, 1 - u); } else klam(y(0) - 6, y(n - 1) + 6, n + "", "t-z", ZZ, 1);
  text(add, x + dx * (k - 1) / 2, n * e + 76, `${k} Stühle in jeder Reihe`, 32); svg.setAttribute("aria-label", t < 0 ? `Punkte als Stühle: oben ${a} Reihen, darunter ${b} Reihen, in jeder ${k} Stühle` : `Alle ${n} Reihen stehen zusammen, in jeder ${k} Stühle`);
}
folge($("a-reihen"), [
  { frage: "Zwei von diesen Wegen stimmen. Bei welchem davon nimmst du nur einmal mit 17 mal?", antworten: [["Erst 6 · 17, dann 4 · 17, dann zusammenzählen", false, "Das stimmt, aber du nimmst zweimal mit 17 mal. Einmal reicht. Was ist bei allen Reihen gleich?"], ["Erst 17 + 4, dann mal 6 und mal 17", false, "Das Mal kommt vor dem Plus. Außerdem sind 17 Stühle und 4 Reihen verschiedene Dinge."], ["Erst alle Reihen zusammenzählen, dann mal 17", true, "In jeder Reihe stehen 17 Stühle. Darum darfst du zuerst die Reihen zusammenzählen. Dann nimmst du nur einmal mit 17 mal."]] },
  { frage: "Wie viele Reihen sind es zusammen?", einheit: "Reihen", wert: 10, ok: "6 + 4 = 10 Reihen.", fehler: [[24, "Du hast 6 · 4 gerechnet. Die Reihen kommen zusammen: plus."], [34, "Du hast 17 + 17 gerechnet. Gefragt ist nur, wie viele Reihen es sind."]], sonst: "6 Reihen vorne und 4 Reihen hinten.", hilfen: ["Vorne 6, hinten 4.", "6 + 4 = 10."] },
  { frage: "Wie viele Stühle sind es zusammen?", einheit: "Stühle", wert: 170, ok: "10 · 17 = 170. Diesen Trick nennt man <strong>ausklammern</strong>: Die 17 steht nur noch einmal da.", fehler: [[340, "Du hast die 17 doppelt genommen. In jeder Reihe stehen 17, und es sind 10 Reihen."], [102, "Das sind nur die 6 Reihen vorne. Die 4 hinten fehlen."], [27, "Du hast 10 + 17 gerechnet. Es sind 10 Reihen mit je 17."]], sonst: "10 Reihen mit je 17 Stühlen.", hilfen: ["10 Reihen, in jeder 17 Stühle.", "10 · 17 = 170."] }],
  { ende: 170, zeig: i => { if (i < 3) sitzreihen($("b-reihen"), 6, 4, 17, -1); else { $("regel-5").hidden = false; spiel($("b-reihen"), 1500, t => sitzreihen($("b-reihen"), 6, 4, 17, t)); } } });

/* ---------- 5 Schätzen ---------- */
function plaetze(t) {
  const svg = $("b-saal"), add = neuBild(svg, 372), e = 19, dx = 18.6, x = 116, y = 24, W = 30 * dx, u = t < 0 ? 0 : weich(t, 300, 900);
  if (u) { add(kasten(x - 9, y - 9 , 30 * dx * u, 20 * e, { fill: KL, "fill-opacity": .25, stroke: KL, "stroke-width": 4 })); }
  reihe(19).forEach(j => reihe(31).forEach(i => add(el("circle", { cx: x + i * dx, cy: y + j * e, r: 5.6, fill: GR }))));
  text(add, 50, y + 150, "19", 38); text(add, 50, y + 184, "Reihen", 26); 
  svg.setAttribute("viewBox", "0 0 720 440"); if (t < 0) spanne(add, x - 8, x + W + 8, 380, "31 Plätze in jeder Reihe", { px: 32 }); else sicht(text(add, x + W / 2, 419, "ungefähr 20 Reihen mit 30: 600", 34, "t-klein"), weich(t, 1200, 400));
  svg.setAttribute("aria-label", "Ein Saal mit 19 Reihen und 31 Plätzen in jeder Reihe" + (t < 0 ? "" : ". Ein Rechteck für 20 Reihen mit je 30 Plätzen liegt darüber, es passt fast genau."));
}
folge($("a-saal"), [
  { frage: "Schätze zuerst nach Gefühl. Schieb den Regler.", regler: [0, 2000, 50, 0], einheit: "Plätze", passt: v => v >= 350 && v <= 900, sonst: v => v < 350 ? "Das ist zu wenig. Schon 10 Reihen mit je 31 Plätzen sind 310." : "Das ist zu viel. 10 Reihen mit je 31 Plätzen sind nur 310.", ok: v => `${v} liegt im richtigen Bereich. Jetzt schätzt du genauer, mit runden Zahlen.` },
  { frage: "Runde 19 und 31 auf ganze Zehner. Wie viel ist das miteinander malgenommen?", zeile: "19 · 31 ≈ ?", wert: 600, ok: "19 ist fast 20, 31 ist fast 30: 20 · 30 = 600. Das Zeichen ≈ heißt „ungefähr“.", fehler: [[60, "2 · 3 = 6. Bei 20 · 30 kommen zwei Nullen dazu, nicht eine."], [589, "Das ist das genaue Ergebnis. Für den Überschlag rundest du vorher: 20 und 30."], [300, "19 liegt näher bei 20 als bei 10."], [800, "31 liegt näher bei 30 als bei 40."], [400, "19 wird 20 und 31 wird 30, nicht 40 und 10."], [50, "Du hast 20 + 30 gerechnet. Es sind 20 Reihen mit je 30."]], sonst: "Nimm 20 statt 19 und 30 statt 31.", hilfen: ["19 ≈ 20 und 31 ≈ 30.", "2 · 3 = 6, dazu zwei Nullen: 20 · 30 = 600."] },
  { frage: "Der Professor tippt 19 · 31 in den Rechner und liest 5890 ab. Kann das stimmen?", antworten: [["Ja, der Rechner irrt sich nicht.", false, "Der Rechner nicht, aber beim Tippen vertut man sich leicht. Vergleich mit deinem Überschlag 600."], ["Nein, es müssten ungefähr 600 sein.", true, "5890 ist fast zehnmal so viel. Er hat eine Null zu viel getippt: 190 · 31. Richtig sind 589 Plätze."], ["Nein, es müssten genau 600 sein.", false, "600 ist nur ein Überschlag. Das genaue Ergebnis darf ein bisschen daneben liegen."]] }],
  { zeig: i => i < 2 ? plaetze(-1) : i === 2 ? spiel($("b-saal"), 1700, plaetze) : 0 });

function teppich(t, i = 0) {
  const svg = $("b-komma"), add = neuBild(svg, 330), e = 58, x = 150, y = 22, W = 6.9 * e, H = 4.1 * e, u = t < 0 ? 0 : weich(t, 300, 700);
  add(kasten(x, y, W, H, { fill: "#b7506a", "fill-opacity": .45, stroke: "#6e1f35", "stroke-width": 4 }));
  if (u) { reihe(28).forEach(k => sicht(add(kasten(x + (k % 7) * e, y + Math.floor(k / 7) * e, e, e, { fill: "none", stroke: "var(--text)", "stroke-width": 2, "stroke-dasharray": "6 6" })), weich(t, 300 + k * 40, 200))); sicht(add(kasten(x + W / 2 - 168, y + H / 2 - 32, 336, 62, { rx: 8, fill: "var(--papier)" })), weich(t, 1600, 400)); sicht(text(add, x + W / 2, y + H / 2, "ungefähr 28 m²", 44, "t-z"), weich(t, 1600, 400)); }
  spanne(add, x, x + W, y + H + 22, "6,9 m", { px: 36 }); add(linie([x - 24, y], [x - 24, y + H], { stroke: LEISE, "stroke-width": 4 })); for (const q of [y, y + H]) add(linie([x - 34, q], [x - 14, q], { stroke: LEISE, "stroke-width": 4 })); text(add, x - 40, y + H / 2, "4,1 m", 36, "", "end");
  svg.setAttribute("aria-label", "Ein Teppich, 6,9 Meter lang und 4,1 Meter breit." + (t < 0 ? "" : " Darüber liegen 28 Quadrate mit je 1 Quadratmeter."));
}
folge($("a-komma"), [
  { frage: "Runde beide Zahlen auf ganze Meter. Wie viele Quadratmeter (m²) sind es ungefähr?", zeile: "6,9 · 4,1 ≈ ?", einheit: "m²", wert: 28, ok: "6,9 ≈ 7 und 4,1 ≈ 4, also 7 · 4 = 28.", fehler: [[24, "6,9 liegt näher bei 7 als bei 6."], [28.29, "Das ist genau gerechnet. Der Überschlag kommt vorher, mit gerundeten Zahlen: 7 und 4."], [11, "Du hast 7 + 4 gerechnet. Für die Fläche nimmst du Länge mal Breite."], [35, "4,1 liegt näher bei 4 als bei 5."], [30, "Das ist nah dran. Runde jede Zahl für sich: 6,9 wird 7 und 4,1 wird 4."]], sonst: "Nimm 7 statt 6,9 und 4 statt 4,1.", hilfen: ["6,9 ≈ 7 und 4,1 ≈ 4.", "7 · 4 = 28."] },
  { frage: "Der Professor tippt 6,9 · 4,1 in den Rechner. Auf seinem Zettel steht dann 2829, das Komma ist verwischt. Welches Ergebnis stimmt?", antworten: [["2,829", false, "Das sind nicht einmal 3 Quadratmeter. Dein Überschlag war 28."], ["28,29", true, "28,29 liegt ganz nah an 28. Mach den Überschlag immer vorher. Wer das Ergebnis schon kennt, rundet leicht so, dass es passt."], ["282,9", false, "Das ist zehnmal so viel wie dein Überschlag. Das ist größer als ein Tennisplatz."]] }],
  { zeig: i => { if (i < 1) teppich(-1); else if (i === 1) { $("h-komma").textContent = "Wo sitzt das Komma?"; spiel($("b-komma"), 2100, teppich); } } });

/* Hauswand 12 m · 8 m, Tür 2 m. Der Regler zieht eine Messlatte auf, darin stehen Türen übereinander. */
const HW = { x: 150, b: 372, e: 41 };
function haus(h, b, i) {
  const svg = $("b-haus"), add = neuBild(svg, 470), { x, b: y, e } = HW, W = 12 * e, H = 8 * e, tuer = (a, c, geist) => add(kasten(a, c, .95 * e, 2 * e, geist ? { fill: ZZ, "fill-opacity": .22, stroke: ZZ, "stroke-width": 3 } : { fill: "#8a4b2a", stroke: "#4a2412", "stroke-width": 3 }));
  add(kasten(0, y, 720, 12, { fill: "#8cb36c" })); add(kasten(x, y - H, W, H, { fill: "#e9d3a4", stroke: RAND, "stroke-width": 4 }));
  for (const [r, c] of [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2], [2, 3]]) add(kasten(x + (1.2 + c * 2.8) * e, y - H + (.8 + r * 2.6) * e, 1.2 * e, 1.3 * e, { fill: "#bfe0f2", stroke: RAND, "stroke-width": 3 }));
  const tx = x + 4.1 * e; tuer(tx, y - 2 * e); add(el("circle", { cx: tx + .78 * e, cy: y - e, r: 3.5, fill: "#f0c23b" })); if (i < 1) { const w = text(add, tx - 10, y - e, "2 m", 32, "", "end"); w.style.fill = "#24221f"; w.style.stroke = "#fff"; }
  const g = add(el("g", { transform: `translate(${x + W + 1.05 * e} ${y}) scale(${1.8 * e / 160})`, "stroke-linecap": "round", "stroke-linejoin": "round" })); if (profAn) g.innerHTML = profBild("peilt");
  if (i === 0) { const L = 96; text(add, L + 20, y + 40, "Latte", 34, "t-z"); for (let k = 0; k < h - .01; k += 2) { const s = Math.min(2, h - k); if (s === 2) text(add, L - 10, y - (k + 1) * e, "2 m", 30, "t-z", "end"); add(kasten(L, y - (k + s) * e, .95 * e, s * e, { fill: ZZ, "fill-opacity": .22, stroke: ZZ, "stroke-width": 3 })); } add(linie([10, y - h * e], [x + 90, y - h * e], { stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "9 7" })); }
  if (i === 1) { text(add, x - 14, y + 34, "Latte", 34, "t-z", "end"); for (let k = 0; k < b - .01; k += 2) { const s = Math.min(2, b - k), L2 = x + (k + 1) * e; if (s === 2) text(add, L2, y + 74, "2 m", 30, "t-z"); add(kasten(x + k * e, y + 16, s * e, .8 * e, { fill: ZZ, "fill-opacity": .22, stroke: ZZ, "stroke-width": 3 })); } add(linie([x + b * e, y - 70], [x + b * e, y + 54], { stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "9 7" })); }
  if (i > 0) { add(linie([116, y], [116, y - h * e], { stroke: KL, "stroke-width": 5 })); for (const q of [y, y - h * e]) add(linie([104, q], [128, q], { stroke: KL, "stroke-width": 5 })); text(add, 100, y - H / 2, `${zahl(h)} m`, 32, "t-klein", "end"); }
  if (i > 1) spanne(add, x, x + b * e, y + 34, `${zahl(b)} m`, { farbe: GR, kl: "t-gross", px: 36 }); if (i > 1) { add(kasten(x + W / 2 - (i === 2 ? 40 : 170), y - H / 2 - 36, i === 2 ? 80 : 340, 74, { rx: 8, fill: "var(--papier)" })); text(add, x + W / 2, y - H / 2 + 4, i === 2 ? "?" : `rund ${zahl(rund(h * b))} m²`, 54, "t-z"); }
  svg.setAttribute("aria-label", "Eine Hauswand mit einer Tür, die 2 Meter hoch ist." + (i === 0 ? ` Daneben eine Messlatte aus Türen, jetzt ${zahl(h)} Meter hoch.` : ""));
}
{ let h = 2, b = 2; const S = [
  { frage: "Schieb den Regler, bis die Latte so hoch ist wie die Wand. Jedes Stück der Latte ist 2 m hoch, so hoch wie die Tür.", regler: [1, 9, .5, 2], einheit: "m", passt: v => v >= 7 && v <= 9, sonst: v => v < 2 ? "Dann wäre die Wand niedriger als die Tür." : `${zahl(v)} m sind zu niedrig. Vergleich die gestrichelte Linie mit der Oberkante der Wand.`, beiZug: v => { h = v; haus(h, b, 0); }, ok: v => `Etwa 4 Türen passen übereinander, das sind rund 8 m. Du hast ${zahl(v)} m geschätzt.` },
  { frage: "Schieb den Regler, bis die Latte so lang ist wie die Wand. Jedes Stück der Latte ist wieder 2 m lang.", regler: [1, 13.5, .5, 2], einheit: "m", passt: v => v >= 10.5 && v <= 13.5, sonst: v => `${zahl(v)} m sind zu kurz. Schieb den Regler weiter, bis die gestrichelte Linie am rechten Rand der Wand ist.`, beiZug: v => { b = v; haus(h, b, 1); }, ok: v => `Rund 12 m, also etwa 6-mal die Höhe der Tür. Du hast ${zahl(v)} m geschätzt.` },
  { get frage() { return `Rechne mit deinen Schätzungen: ${zahl(h)} m hoch und ${zahl(b)} m lang. Wie viele Quadratmeter hat die Wand mit Tür und Fenstern ungefähr?`; }, einheit: "m²", get wert() { return h * b; }, get tol() { return h * b * .08; }, get ok() { return `${zahl(h)} · ${zahl(b)} = ${zahl(h * b)}. Bei einer Schätzung reicht „rund ${zahl(Math.round(h * b / 10) * 10)} m²“. Größen, die man dafür kennen sollte: Tür 2 m, großer Schritt 1 m, ein Stockwerk etwa 3 m.`; }, get fehler() { return [[h + b, "Du hast zusammengezählt. Für die Fläche nimmst du Höhe mal Länge."], [2 * (h + b), "Das ist der Weg um die Wand herum. Für die Fläche nimmst du Höhe mal Länge."]]; }, sonst: "Nimm Höhe mal Länge. Du darfst vorher runden.", get hilfen() { return [`Höhe mal Länge: ${zahl(h)} · ${zahl(b)}`, `Das sind ${zahl(h * b)} m².`]; } }];
  folge($("a-haus"), S, { zeig: i => { $("h-haus").textContent = ["Wie hoch ist die Hauswand?", "Wie lang ist die Hauswand?"][i] || "Wie groß ist die Hauswand ungefähr?"; haus(h, b, i); } }); }

/* ---------- 6 Üben ---------- */
const SU = $("b-ueben");
const rechnungBild = r => { const z = weg(r); return i => i < 1 ? zeilenBild(SU, z, 1e6, { frage: true }) : spiel(SU, 700 + (z.length - 1) * 1100, t => zeilenBild(SU, z, t)); };
/* Zwei Schritte: erst das, was zuerst dran ist, dann das Ergebnis */
const nurText = r => { const z = weg(r), w = z.map(q => q.t), s = z.slice(0, -1).map((q, i) => `Schritt ${i + 1}: ${q.n.was} = ${zahl(q.n.wert, 4)}. Dann steht da ${w[i + 1]}.`); return s; };
const ARTEN = {
  punkt() {
    const plus = Math.random() < .5; let a, b, c; do { b = zw(2, 9); c = zw(3, 9); a = plus ? zw(3, 20) : b * c + zw(2, 25); } while (a === 5 || (a === 20 && b === 3) || b * c === a);
    const r = `${a} ${plus ? "+" : "−"} ${b} · ${c}`, e = ergebnis(r), l = (plus ? a + b : a - b) * c, B = rechnungBild(r), Z = weg(r);
    return { was: `Rechne ${r}.`, ende: e, zeig: i => i === 0 ? zeilenBild(SU, [{ t: r, n: null, offen: true }]) : i === 1 ? zeilenBild(SU, [...Z.slice(0, -1), { t: "?", n: null }]) : B(1), schritte: [
      { frage: "Was rechnest du zuerst aus? Schreib das Ergebnis davon auf.", wert: b * c, ok: `Punkt vor Strich: ${b} · ${c} = ${b * c}.`, fehler: [[plus ? a + b : a - b, `Das ist Strichrechnung. Zuerst kommt mal: ${b} · ${c}.`], [l, `Du hast von links gerechnet. Zuerst kommt ${b} · ${c}.`]], sonst: `Such das Mal. Wie viel ist ${b} · ${c}?`, hilfen: ["Punkt vor Strich: Erst kommt mal.", `${b} · ${c} = ${b * c}.`] },
      { frage: `Wie viel ist ${r}?`, wert: e, ok: `${a} ${plus ? "+" : "−"} ${b * c} = ${e}.`, fehler: [[l, "Du hast von links gerechnet. Mal kommt vor plus und minus."]], sonst: `Rechne ${a} ${plus ? "+" : "−"} ${b * c}.`, hilfen: [`Jetzt steht da: ${a} ${plus ? "+" : "−"} ${b * c}.`, `Das ist ${e}.`] }] };
  },
  klammer() {
    const art = zw(0, 2); let r, f, x; if (art === 0) { const k = zw(3, 9), a = zw(2, 9), b = zw(2, 9); r = `${k} · (${a} + ${b})`; f = k * a + b; x = `Du hast nur die ${a} mal ${k} genommen. In der Klammer steht zusammen ${a + b}.`; }
    else if (art === 1) { const k = zw(2, 6), b = zw(2, 8), a = b + zw(2, 9); r = `(${a} − ${b}) · ${k}`; f = a - b * k; x = "So wäre es ohne Klammer. Rechne zuerst die Klammer aus."; }
    else { const c = zw(2, 7), b = c + zw(2, 8), a = b + c + zw(3, 20); if (a === 30 && b === 12) return ARTEN.klammer(); r = `${a} − (${b} − ${c})`; f = a - b - c; x = `Du hast beide abgezogen. In der Klammer wird die ${c} aber von der ${b} abgezogen. Es geht nur ${b - c} weg.`; }
    const e = ergebnis(r), h = nurText(r), n = naechster(teile(r)); return { was: `Rechne ${r}.`, zeig: rechnungBild(r), schritte: [{ frage: `Wie viel ist ${r}?`, wert: e, ok: `Erst die Klammer: ${n.was} = ${n.wert}. Dann ${weg(r)[1].t} = ${e}.`, fehler: [[f, x], [n.wert, "Das ist die Klammer. Rechne jetzt noch den Rest."]], sonst: "Rechne zuerst aus, was in der Klammer steht.", hilfen: ["Zuerst die Klammer.", ...h.slice(0, 1), `${weg(r)[1].t} = ${e}.`] }] };
  },
  rueck() {
    let a, b, x; do { a = zw(2, 12); b = zw(2, 6); x = zw(2, 9); } while (b === x || (a === 2 && b === 3)); const z = a + b * x, t = `${a} + ${b} · ? = ${z}`, bild = i => { const add = neuBild(SU, i ? 180 : 110), u = i ? `${a} + ${b} · ${x} = ${z}` : t; text(add, 360, 56, u, 50); if (i) text(add, 360, 132, `Probe: ${a} + ${b * x} = ${z}`, 40, "t-z"); };
    return { was: "Rückwärts: Welche Zahl fehlt an der Stelle vom Fragezeichen?", zeig: bild, schritte: [{ frage: `${t}. Welche Zahl steht für das Fragezeichen?`, wert: x, ok: `Probe: ${b} · ${x} = ${b * x}, und ${a} + ${b * x} = ${z}.`, fehler: [[z - a, `So groß ist ${b} · ? zusammen. Welche Zahl mal ${b} ergibt ${z - a}?`], [z / (a + b), `Du hast zuerst ${a} + ${b} gerechnet. Mal kommt vor plus.`]], sonst: k => k * b + a > z ? "Die Zahl ist zu groß. Setz sie ein und rechne nach." : "Die Zahl ist zu klein. Setz sie ein und rechne nach.", hilfen: [`Geh rückwärts: Ohne die ${a} bleiben ${z} − ${a} = ${z - a}.`, `${b} · ? = ${z - a}. Also ist die Zahl ${z - a} : ${b} = ${x}.`] }] };
  },
  links() {
    const art = zw(0, 2); let r, f; if (art === 0) { const c = zw(2, 9), b = c + zw(2, 9), a = b + c + zw(4, 30); if (a === 20 || a === 15) return ARTEN.links(); r = `${a} − ${b} − ${c}`; f = a - b + c; } else if (art === 1) { const c = zw(2, 9), b = zw(2, 9), a = b + c + zw(4, 30); r = `${a} − ${b} + ${c}`; f = a - b - c; } else { const c = zw(2, 4), b = zw(2, 6), a = b * c * zw(1, 4); if (a === 24 || a / b < 2) return ARTEN.links(); r = `${a} : ${b} · ${c}`; f = a / b / c; }
    const e = ergebnis(r), z = weg(r); return { was: `Rechne ${r}.`, zeig: rechnungBild(r), schritte: [{ frage: `Wie viel ist ${r}?`, wert: e, ok: `Von links nach rechts: ${z[0].n.was} = ${z[0].n.wert}, dann ${z[1].t} = ${e}.`, fehler: [[f, art === 1 ? "Du hast zuerst plus gerechnet. Plus kommt nicht vor minus. Es geht von links los." : "Du hast rechts angefangen. Bei gleichem Rang geht es von links los."], [z[0].n.wert, "Das ist der erste Schritt. Einer kommt noch."]], sonst: "Beide Zeichen haben den gleichen Rang. Fang links an.", hilfen: ["Fang links an.", ...nurText(r).slice(0, 1), `${z[1].t} = ${e}.`] }] };
  },
  geschichte() {
    const n = zw(3, 6), k = wuerfel([6, 7, 9, 10]), p = wuerfel([2, 4, 5].filter(v => v !== n)), alle = Math.random() < .5, r = alle ? `(${k} + ${p}) · ${n}` : `${k} · ${n} + ${p}`, e = ergebnis(r), falsch = ergebnis(alle ? `${k} · ${n} + ${p}` : `(${k} + ${p}) · ${n}`);
    const bild = i => { const add = neuBild(SU, i ? 250 : 180), b = Math.min(118, 690 / n), x0 = 360 - b * n / 2, ding = (x, y, w, f, t) => { add(kasten(x, y, w, 56, { rx: 8, fill: f, stroke: RAND, "stroke-width": 3 })); const q = text(add, x + w / 2, y + 29, t + " €", 30); q.style.fill = "#241a12"; q.style.stroke = "none"; };
      reihe(n).forEach(j => { ding(x0 + j * b + 6, 40, b - 12, "#9cc4e6", k); if (alle) ding(x0 + j * b + 6, 104, b - 12, "#f2b588", p); }); if (!alle) ding(360 - 52, 104, 104, "#f2b588", p); text(add, 360, 20, `${n} Kinder`, 30); if (i) text(add, 360, 212, `${r} = ${e} €`, 42, "t-z"); };
    return { was: alle ? `${n} Kinder gehen ins Schwimmbad. Jedes zahlt ${k} € Eintritt (blau) und kauft ein Eis für ${p} € (orange).` : `${n} Kinder gehen ins Schwimmbad. Jedes zahlt ${k} € Eintritt (blau). Zusammen kaufen sie eine Tüte Pommes für ${p} € (orange).`, zeig: bild, schritte: [{ frage: "Was kostet alles zusammen?", einheit: "€", wert: e, ok: `${r} = ${e}.`, fehler: [[falsch, alle ? "Das Eis hast du nur einmal gezählt. Jedes Kind kauft eins." : "Die Pommes hast du für jedes Kind gezählt. Sie kaufen sie nur einmal."], [k * n, `Das ist nur der Eintritt. ${alle ? "Das Eis fehlt" : "Die Pommes fehlen"} noch.`], [k + p, "Das zahlt ein einziges Kind. Es sind aber mehr."]], sonst: "Überleg, was für jedes Kind bezahlt wird und was nur einmal.", hilfen: alle ? [`Ein Kind zahlt ${k} + ${p} = ${k + p} €.`, `${n} Kinder: ${k + p} · ${n} = ${e} €.`] : [`Eintritt für alle: ${k} · ${n} = ${k * n} €.`, `Dazu einmal ${p} €: ${k * n} + ${p} = ${e} €.`] }] };
  },
  fast100() {
    const n = zw(3, 9), m = wuerfel([97, 98, 99, 101, 102].filter(v => !(v === 98 && n === 7))), d = m - 100, D = Math.abs(d), z = d < 0 ? "−" : "+", r = `${n} · ${m}`, e = n * m, w = [`${r}`, `${n} · 100 ${z} ${n} · ${D}`, `${n * 100} ${z} ${n * D}`, `${e}`];
    const bild = (i, t = 1e6) => { const add = neuBild(SU, i ? 330 : 120); w.slice(0, i ? 4 : 1).forEach((q, k) => sicht(text(add, 150, 50 + k * 76, (k ? "= " : "") + q + (i ? "" : " = ?"), 46, k === 3 ? "t-z" : "", "start"), k ? weich(t, k * 900 - 600, 400) : 1)); };
    return { was: `Rechne ${r} geschickt über ${n} · 100.`, zeig: i => i ? spiel(SU, 2800, t => bild(1, t)) : bild(0), schritte: [{ frage: `Wie viel ist ${r}?`, wert: e, ok: `${n * 100} ${z} ${n * D} = ${e}.`, fehler: [[n * 100 + d, `Du hast die ${D} nur einmal ${d < 0 ? "abgezogen" : "dazugezählt"}. Es sind ${n}-mal ${D}.`], [n * 100 - n * d, d < 0 ? `${m} ist kleiner als 100. Zieh den Rest ab.` : `${m} ist größer als 100. Zähl den Rest dazu.`], [n * 100, `Das ist ${n} · 100. Jetzt fehlt noch der kleine Unterschied.`]], sonst: `Rechne zuerst ${n} · 100. Dann ${n}-mal den kleinen Unterschied von ${D}.`, hilfen: [`${n} · 100 = ${n * 100}.`, `${m} ist ${D} ${d < 0 ? "weniger" : "mehr"} als 100. Das ${n}-mal: ${n} · ${D} = ${n * D}.`, `${n * 100} ${z} ${n * D} = ${e}.`] }] };
  },
  reihen() {
    const a = zw(3, 8), b = 10 - a, k = wuerfel([13, 14, 15, 16, 18, 19].filter(v => v)), r = `${a} · ${k} + ${b} · ${k}`; if (a === b) return ARTEN.reihen();
    return { was: `Rechne ${r} geschickt. Im Bild ist jeder Punkt ein Stuhl.`, zeig: i => i ? spiel(SU, 1500, t => sitzreihen(SU, a, b, k, t)) : sitzreihen(SU, a, b, k, -1), schritte: [{ frage: `Wie viele Stühle sind ${r}?`, einheit: "Stühle", wert: 10 * k, ok: `(${a} + ${b}) · ${k} = 10 · ${k} = ${10 * k}.`, fehler: [[20 * k, `Die ${k} zählt nicht doppelt. Es sind 10 Reihen mit je ${k}.`], [a * k, "Das ist nur der erste Teil."], [b * k, "Das ist nur der zweite Teil."], [a * b * k, `Die Reihen kommen zusammen: ${a} + ${b}, nicht ${a} · ${b}.`]], sonst: "Wie viele Reihen sind es zusammen?", hilfen: [`${a} + ${b} = 10 Reihen.`, `10 · ${k} = ${10 * k}.`] }] };
  },
  schaetzen() {
    let a, b, A, B; do { A = zw(2, 9) * 10; B = zw(2, 9) * 10; a = A + wuerfel([-2, -1, 1, 2]); b = B + wuerfel([-2, -1, 1, 2]); } while (A === B || A + B === 50);
    const e = A * B, bild = i => { const add = neuBild(SU, i ? 270 : 120); text(add, 360, 54, `${a} · ${b}${i ? "" : " ≈ ?"}`, 50); if (i) { text(add, 360, 134, `≈ ${A} · ${B} = ${e}`, 46, "t-klein"); text(add, 360, 214, `genau: ${a * b}`, 40, "t-z"); } };
    return { was: `Mach einen Überschlag für ${a} · ${b}. Runde beide Zahlen auf ganze Zehner.`, zeig: bild, schritte: [{ frage: `Wie viel ist ${a} · ${b} ungefähr?`, wert: e, ok: `${A} · ${B} = ${e}. Das genaue Ergebnis ${a * b} liegt in der Nähe.`, fehler: [[a * b, `Das ist genau gerechnet. Für den Überschlag rundest du vorher: ${A} und ${B}.`], [e / 10, `Bei ${A} · ${B} kommen zwei Nullen dazu, nicht eine.`], [e * 10, `Bei ${A} · ${B} kommen nur zwei Nullen dazu.`], [A + B, "Du hast zusammengezählt. Es heißt mal."]], sonst: `Runde ${a} und ${b} auf den nächsten Zehner.`, hilfen: [`${a} ≈ ${A} und ${b} ≈ ${B}.`, `${A / 10} · ${B / 10} = ${e / 100}, dazu zwei Nullen: ${e}.`] }] };
  },
  komma() {
    let a, b; do { a = zw(2, 9) * 10 + wuerfel([-2, -1, 1, 2]); b = zw(2, 9) * 10 + wuerfel([-2, -1, 1, 2]); } while ((a === 69 && b === 41) || a % 10 * (b % 10) % 10 === 0 || a === b); const p = a * b, x = zahl(a / 10), y = zahl(b / 10), e = p / 100, A = Math.round(a / 10), B = Math.round(b / 10);
    const bild = i => { const add = neuBild(SU, i ? 210 : 130); text(add, 360, 54, `${x} · ${y} = ${i ? zahl(e) : "?"}`, 50); text(add, 360, i ? 146 : 108, i ? `Überschlag: ${A} · ${B} = ${A * B}` : `Ziffern: ${p}`, i ? 40 : 32, i ? "t-klein" : ""); };
    return { was: `Ohne Komma ist ${a} · ${b} = ${p}. Setz das Komma mit einem Überschlag.`, zeig: bild, schritte: [{ frage: `Wie viel ist ${x} · ${y}?`, wert: e, ok: `Überschlag: ${A} · ${B} = ${A * B}. ${zahl(e)} liegt in der Nähe.`, fehler: [[p / 10, `Der Überschlag ist ${A} · ${B} = ${A * B}. Dein Ergebnis ist zehnmal so groß wie das richtige.`], [p / 1000, `Der Überschlag ist ${A} · ${B} = ${A * B}. Dein Ergebnis ist viel zu klein.`], [p, "Hier fehlt noch das Komma."], [A * B, "Das ist der Überschlag. Setz jetzt das Komma in die Ziffern."]], sonst: `Nimm die Ziffern ${p} und setz das Komma so, dass es zum Überschlag passt.`, hilfen: [`Runde: ${x} ≈ ${A} und ${y} ≈ ${B}. ${A} · ${B} = ${A * B}.`, `Welche Zahl aus den Ziffern ${p} liegt bei ${A * B}? ${zahl(e)}.`] }] };
  },
  hoch() {
    let a, b, c; do { a = zw(2, 12); b = zw(2, 5); c = zw(3, 5); } while (c === 3 && b === 2 || b === c); const r = `${a} + ${b} · ${c}²`, e = ergebnis(r);
    return { was: `Rechne ${r}.`, zeig: rechnungBild(r), schritte: [{ frage: `Wie viel ist ${r}?`, wert: e, ok: `${c}² = ${c * c}, dann ${b} · ${c * c} = ${b * c * c}, dann ${a} + ${b * c * c} = ${e}.`, fehler: [[a + (b * c) ** 2, `Du hast zuerst ${b} · ${c} gerechnet. Die Hochzahl gehört nur zur ${c}.`], [a + b * c * 2, `${c}² heißt ${c} · ${c}, nicht ${c} · 2.`], [(a + b) * c * c, `Du hast zuerst ${a} + ${b} gerechnet. Plus kommt zuletzt.`], [b * c * c, `Die ${a} fehlt noch.`]], sonst: "Erst die Hochzahl, dann mal, dann plus.", hilfen: [`Hochzahl: ${c}² = ${c} · ${c} = ${c * c}.`, `Mal: ${b} · ${c * c} = ${b * c * c}.`, `Plus: ${a} + ${b * c * c} = ${e}.`] }] };
  }
};
const PLAN = ["punkt", "klammer", "rueck", "geschichte", "links", "fast100", "schaetzen", "reihen", "hoch", "komma"];
/* Aufgaben, bei denen ein typischer Irrweg zufällig zur Lösung führt, werden neu gewürfelt */
const heikel = a => a.schritte.some(s => s.fehler.some(([w]) => nahe(w, s.wert, 1e-6) || (a.ende != null && s !== a.schritte[a.schritte.length - 1] && nahe(w, a.ende, 1e-6))));
const wuerfle = art => { let a; do a = ARTEN[art](); while (heikel(a)); return a; };
let richtig = 0, nr = 0, akt = null, soll = 0;
function ueben() {
  let a; do a = wuerfle(PLAN[nr] || wuerfel(PLAN)); while (akt && a.was === akt.was); akt = a; nr++; still(SU); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was;
  const n = a.schritte.length; folgeNeu(); folge($("a-ueben"), a.schritte, { offen: true, ende: a.ende ?? null, zeig: i => { if (i < n) soll = a.schritte[i].wert; a.zeig(i); if (!SU.getAttribute("aria-label") || i === 0) SU.setAttribute("aria-label", "Bild zur Aufgabe: " + a.was); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
}
/* Jede Aufgabe bekommt ein frisches Feld, sonst hängen alte Zuhörer daran */
function folgeNeu() { const a = $("a-ueben"), b = a.cloneNode(false); a.replaceWith(b); }
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
/* 4 Reihen mit 7 Plätzen: 2 stehen schon, 5 fehlen. t: 20 aus dem Keller, 6 zurück */
function keller(svg, t) {
  const add = neuBild(svg, 350), s = .92, u = t < 0 ? 0 : weich(t, 300, 900), v = t < 0 ? 0 : weich(t, 2200, 700);
  text(add, 190, 24, "4 Reihen", 32); reihe(4).forEach(j => reihe(7).forEach(i => { const x = 22 + i * 47, y = 100 + j * 62; if (i < 2) stuhl(add, x, y, s, BLAU); else { if (u < 1) sicht(stuhl(add, x, y, s, "", true), 1 - u); if (u) sicht(stuhl(add, x, y, s, ORANGE), u); } }));
  if (u < 1) sicht(text(add, 210, 324, "gestrichelt: fehlen noch", 32, "t-z"), 1 - u);
  add(kasten(440, 84, 262, 150, { rx: 10, fill: "var(--text)", "fill-opacity": .07, stroke: "var(--text)", "stroke-width": 4 })); text(add, 571, 116, "Keller", 34); const w = v >= .5 ? "16 + 6 = 22" : u > .6 ? "36 − 20 = 16" : "am Anfang 36"; text(add, 571, 180, w, t < 0 || w[0] === "a" ? 34 : 40, t < 0 ? "" : "t-z");
  text(add, 571, 284, "zurück: 6 Stühle", 32, "t-klein"); add(el("path", { d: "M571 264V244M561 254L571 242L581 254", fill: "none", stroke: KL, "stroke-width": 5, "stroke-linecap": "round" }));
  svg.setAttribute("aria-label", "4 Reihen mit je 7 Plätzen. In jeder Reihe stehen schon 2 Stühle, 5 Plätze sind leer. Im Keller sind 36 Stühle. 6 Stühle kommen später zurück." + (t > 3000 ? " Am Ende sind 22 Stühle im Keller." : ""));
}
keller($("b-erwisch-1"), -1);
erwisch([["Zuerst die Klammer: 7 − 2 = 5. Dann steht da 36 − 4 · 5 + 6.", "Diese Zeile stimmt. In jeder Reihe fehlen 5 Stühle."], ["Punkt vor Strich: 4 · 5 = 20. Dann steht da 36 − 20 + 6.", "Diese Zeile stimmt. Er holt 20 Stühle aus dem Keller."], ["Jetzt plus: 20 + 6 = 26. Dann steht da 36 − 26.", null], ["36 − 26 = 10. Im Keller sind 10 Stühle.", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Von links nach rechts: 36 − 20 = 16. Dann steht da 16 + 6.", 4: "" }, tipp: "Was passiert mit den 6 Stühlen? Werden es im Keller dadurch mehr oder weniger?", ok: "Er hat plus vor minus gerechnet. Beide haben den gleichen Rang, also geht es von links los. So hat er die 6 Stühle weggenommen, statt sie zurückzubringen." });
folge($("a-erwisch-2"), [{ frage: "Wie viele Stühle sind am Ende im Keller?", einheit: "Stühle", wert: 22, ok: "36 − 4 · 5 + 6 = 36 − 20 + 6 = 16 + 6 = 22. Mit den 6 zurückgebrachten Stühlen sind es 6 mehr als 16.", fehler: [[10, "Das ist sein Ergebnis. Die 6 Stühle kommen in den Keller zurück, also werden es mehr."], [16, "So viele sind es, bevor er die 6 zurückbringt."], [166, "Du hast zuerst 36 − 4 gerechnet. Mehr als 36 Stühle waren nie im Keller."], [14, "Du hast 4 · 7 gerechnet. In jeder Reihe stehen aber schon 2 Stühle."], [20, "So viele holt er heraus. Wie viele sind am Ende im Keller?"]], sonst: "Klammer, dann mal, dann von links nach rechts.", hilfen: ["Klammer: 7 − 2 = 5. Mal: 4 · 5 = 20.", "Von links: 36 − 20 = 16.", "16 + 6 = 22."] }],
  { zeig: i => i ? spiel($("b-erwisch-2"), 3300, t => keller($("b-erwisch-2"), t)) : keller($("b-erwisch-2"), -1) });

/* Schluss: 3 Stapel mit je 6. Er zählt, prüft Stuhl 20 und setzt sich. */
function endeFrage() { const svg = $("b-ende"), add = neuBild(svg, 300), b = 214, s = 1.8; for (const x of X1.slice(0, 2)) stuhl(add, x, b, s, BLAU); for (const x of X1.slice(2)) { stuhl(add, x, b, s, ORANGE); add(el("path", { d: `M${x - 8} 36H${x + 62}V184q-12 -14 -24 0t-23 0t-23 0Z`, fill: "#cfd8e3", stroke: RAND, "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: `M${x + 72} 36h12V${b}h-12`, fill: "none", stroke: ZZ, "stroke-width": 4 })); text(add, x + 106, 126, "?", 50, "t-z"); } spanne(add, 34, 186, 234, "2 einzelne", { px: 34 }); spanne(add, 280, 676, 234, "3 Stapel mit je ?", { px: 34 }); svg.setAttribute("aria-label", "2 einzelne Stühle und 3 zugedeckte Stapel. Wie viele Stühle in jedem Stapel sind, ist gesucht."); }
async function szeneEndlich() {
  const svg = $("b-ende"), blase = $("blase-ende"), nr = (laeufe.get(svg) || 0) + 1; laeufe.set(svg, nr); const alt = () => laeufe.get(svg) !== nr || !svg.getBoundingClientRect().height, zeit = zeitlauf(alt), T = ["2 + 3 · 6", "= 2 + 18 = 20"], N = 6, S1 = wandern(6, 1e6), x20 = platz(19, 6)[0] + 14, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = !profAn; };
  svg.setAttribute("aria-label", "Professor Daumen prüft Stuhl 20 und setzt sich darauf. Diesmal steht dort ein Stuhl."); const rahmen = svg.closest(".rahmen"); rahmen.classList.add("klebt");
  const P = p => profAn ? p : null, SITZ = { x: x20 - 1, y: BODEN + 12, wie: ["stolz", { ...SITZT, hals: "translate(0 0)" }] };
  if (!ruhig) {
    await warte(700); if (alt()) return; await zeit(2500, u => saal(svg, { stuehle: wandern(6, u * 2500), tafel: T, prof: P({ x: 690 }) })); if (alt()) return;
    saal(svg, { stuehle: S1, n: N, tafel: T, prof: P({ x: 690, wie: ["steht", { arm: [40, 60], gesicht: "peilt" }] }) }); sag("„18, 19, 20. Der hier ist echt.“"); await warte(2300); if (alt()) return;
    await zeit(500, u => saal(svg, { stuehle: S1, n: N, tafel: T, prof: P({ x: 690 + (SITZ.x - 690) * u, y: BODEN + 4 + 8 * u, wie: ["steht", SITZT] }) })); if (alt()) return;
  }
  saal(svg, { stuehle: S1, n: N, tafel: T, prof: P(SITZ) }); sag("„Den Vortrag halte ich heute im Sitzen. Sicher ist sicher.“");
}
folge($("a-ende"), [{ frage: "Es sollen genau 20 Stühle sein: 2 + 3 · ? = 20. Wie viele Stühle gehören in jeden Stapel?", einheit: "Stühle", wert: 6, ok: "2 + 3 · 6 = 2 + 18 = 20.", fehler: [[4, "Mit 4 Stühlen je Stapel waren es nur 14. So ist er am Anfang auf dem Boden gelandet."], [18, "18 Stühle sind in allen 3 Stapeln zusammen. Wie viele sind in einem?"], [5, "Dann wären es 2 + 15 = 17 Stühle."]], sonst: k => `Rechne nach: 2 + 3 · ${zahl(k)} = ${zahl(2 + 3 * k)}. Gesucht ist 20.`, hilfen: ["Ohne die 2 einzelnen Stühle bleiben 20 − 2 = 18 für die Stapel.", "18 : 3 = 6 Stühle in jedem Stapel."] }],
  { zeig: i => { if (i) { $("schluss").hidden = false; szeneEndlich(); } else endeFrage(); } });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-gleich", { gesicht: "verlegen", satz: "„Auf Seite 2 in meinem Buch steht genau so eine Zeile. Ich hole den Radiergummi.“" });
nachHilfe("a-setzen", { seite: "links" });
nachAntwort("a-komma", { gesicht: "erschrocken", satz: "„Ich habe 282,9 Quadratmeter bestellt. Der Rest liegt jetzt beim Nachbarn.“" });
starten();

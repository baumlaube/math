"use strict";
/* Lektion Wo sich Geraden treffen: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Durchgehend: Tarif A blau, Tarif B grün, Schnittpunkt lila, Startbetrag orange, dritter Tarif in Textfarbe. */
const OR = "var(--klein)", LI = "var(--z)", BL = "var(--gross)", GR = "var(--gut)", TX = "var(--text)", LE = "var(--leise)";
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93); // Wiederholknopf rechts oben, links stehen Zahlen
const leeren = (svg, h, titel) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); if (titel) svg.setAttribute("aria-label", titel); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (p, t, kl = "", anker = "middle", px = 38) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };
const nw = t => `<span class="nowrap">${t}</span>`, um = t => `<span class="um">| ${t}</span>`;
const eur = n => (Math.abs(n - Math.round(n)) < 1e-9 ? zahl(n) : n.toFixed(2).replace(".", ",")) + " €";
const mx = m => (m === 1 ? "" : m === -1 ? "−" : zahl(m)) + "x", lin = (m, t) => mx(m) + (t > 0 ? ` + ${zahl(t)}` : t < 0 ? ` − ${zahl(-t)}` : "");
const setz = (m, t, x) => (m === 1 ? zahl(x) : `${zahl(m)} · ${zahl(x)}`) + (t > 0 ? ` + ${zahl(t)}` : t < 0 ? ` − ${zahl(-t)}` : "");
/* Rechnungen und Zahlen mit Einheit nicht an unschönen Stellen umbrechen */
const fest = t => String(t).replace(/(^|[^\w²])([xymt]) = (?=[−\d])/g, "$1$2\u00a0=\u00a0").replace(/ · /g, "\u00a0·\u00a0").replace(/x ([+−]) (?=\d)/g, "x\u00a0$1\u00a0").replace(/ ([=+−:≈]) (?=[\d(x−y])/g, " $1\u00a0").replace(/(\d) (?=(?:€|m|cm|km|GB|Cent)(?![a-zäöü]))/g, "$1\u00a0");

/* ---------- Koordinatensystem ab 0 ----------
   xm, ym: Ende der Achsen, dx, dy: Wert je Kästchen, lx, ly: Abstand der Zahlen, zy: Höhe eines Kästchens, oben: freier Platz darüber.
   geraden: [{ m, t, farbe, name: [Text, x, dx, dy], strich, breite }], anteil 0 bis 1: so weit sind sie schon gezeichnet.
   S: [x, y, Text, dx, dy] Schnittpunkt mit Hilfslinien, zeit/ab: Er erscheint ab dieser Zeit. zonen: [[von, bis, Farbe, Name, Höhe]], zone 0 bis 1. */
function koord(svg, o) {
  const { xm, dx = 1, lx = dx, ym, dy = 1, ly = dy, zy = 50, oben = 0, xn = "x", yn = "y", geraden = [], anteil = 1, zonen = [], zone = 0, zeit = 1e6, ab = 0 } = o;
  const X0 = 96, T = 76 + oben, ux = (720 - X0 - 58) / xm, Y0 = T + ym / dy * zy, P = (a, b) => [X0 + a * ux, Y0 - b / dy * zy], add = leeren(svg, Y0 + 92, o.titel), gi = { stroke: "var(--linie)", "stroke-width": 2 };
  for (const [a, b, f] of zonen) if (zone) add(rechteck(P(a, 0)[0], P(0, ym)[1], (b - a) * ux, Y0 - P(0, ym)[1], { fill: f, opacity: .14 * zone }));
  for (let i = 0; i <= xm + 1e-9; i += dx) add(linie(P(i, 0), P(i, ym), gi));
  for (let j = 0; j <= ym + 1e-9; j += dy) add(linie(P(0, j), P(xm, j), gi));
  o.vor?.(add, P);
  const a = { stroke: TX, "stroke-width": 4 };
  add(linie(P(0, 0), [P(xm, 0)[0] + 30, Y0], a)); add(linie(P(0, 0), [X0, T - 24], a)); add(el("path", { d: `M${P(xm, 0)[0] + 42} ${Y0}l-18 -10v20zM${X0} ${T - 36}l-10 18h20z`, fill: TX }));
  for (let i = 0; i <= xm; i += lx) add(schrift([P(i, 0)[0], Y0 + 28], zahl(i)));
  for (let j = ly; j <= ym; j += ly) add(schrift([X0 - 20, P(0, j)[1] + 2], zahl(j), "", "end"));
  add(schrift([X0 + 24, T - 52], yn, "", "start")); add(schrift([712, Y0 + 70], xn, "", "end"));
  const namen = [];
  for (const g of geraden) {
    const yb = ym + .25 * dy, xe = xm + .2 * dx, bis = Math.min(xe, g.m > 0 ? (yb - g.t) / g.m : g.m < 0 ? -g.t / g.m : xe) * anteil, f = g.farbe || BL;
    if (bis > 0) add(linie(P(0, g.t), P(bis, g.m * bis + g.t), { stroke: f, "stroke-width": g.breite || 7, ...(g.strich ? { "stroke-dasharray": "2 17" } : {}) }));
    if (g.name) { const [n, x, ddx, ddy] = g.name, q = P(x, g.m * x + g.t), s = gross([q[0] + ddx, q[1] + ddy], n, "", "middle", 38); s.style.fill = f; namen.push(s); }
  }
  for (const [x, y, f] of o.punkte || []) add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 11, fill: f || BL }));
  if (o.S && zeit >= ab) {
    const [x, y, t, ddx = 22, ddy = 30] = o.S, q = P(x, y), s = { stroke: LI, "stroke-width": 5, "stroke-dasharray": "3 11" };
    if (!o.ohneHilfslinien) { add(linie(q, P(x, 0), s)); add(linie(q, P(0, y), s)); }
    const c = add(el("circle", { cx: q[0], cy: q[1], r: 12, fill: LI }));
    if (t) { const e = add(gross([q[0] + ddx, q[1] + ddy], t, "t-z", ddx < 0 ? "end" : ddx ? "start" : "middle", 36)); e.style.strokeWidth = "9px"; nameFliegt(e, zeit, ab, [420, T + 40], [c]); } else blinkt(c, zeit, ab + 200);
  }
  namen.forEach(add);
  if (zone) for (const [a, b, f, n, h] of zonen) if (n) n.split("\n").forEach((z, i) => { const e = add(gross([P((a + b) / 2, 0)[0], P(0, h)[1] + i * 38], z, "", "middle", 34)); e.style.fill = f; e.style.strokeWidth = "8px"; e.setAttribute("opacity", zone); });
  o.nach?.(add, P); return P;
}
/* Nach der Lösung: Die Geraden wachsen, der Schnittpunkt bekommt seinen Namen, dann färben sich die Bereiche */
const loesung = (id, o) => { const svg = typeof id === "string" ? $(id) : id; spiel(svg, 4300, t => koord(svg, { ...o, anteil: weich(t, 200, 1500), zeit: t, ab: 1800, zone: weich(t, 3200, 900) })); };
const sofort = (id, o) => koord($(id), o);

/* ---------- Tabelle: Kopfzeile, Zeile A, Zeile B. hell: Spalte wird umrandet, u: wie weit das schon ist ---------- */
function tabelle(svg, { kopf, xs, a, b, hell = -1, text = "", t = 1e6, titel }) {
  const L0 = 206, w = (708 - L0) / xs.length, h = 72, add = leeren(svg, 3 * h + 24 + (text ? 62 : 0), titel);
  [xs, a, b].forEach((z, i) => {
    add(rechteck(10, 12 + i * h, 698, h, { fill: i ? "none" : "var(--tipp)", stroke: LE, "stroke-width": 3 })); add(gross([22, 12 + (i + .5) * h + 2], kopf[i], ["", "t-gross", "t-gut"][i], "start", kopf[1].length > 9 && kopf[1].length < 12 ? 31 : 33));
    z.forEach((v, j) => { add(linie([L0 + j * w, 12 + i * h], [L0 + j * w, 12 + (i + 1) * h], { stroke: LE, "stroke-width": 3 })); add(gross([L0 + (j + .5) * w, 12 + (i + .5) * h + 2], v, String(v).includes("?") ? "t-z" : ["", "t-gross", "t-gut"][i], "middle", 36)); });
  });
  if (hell >= 0) { const r = add(rechteck(L0 + hell * w + 2, 10, w - 4, 3 * h + 4, { rx: 8, fill: "none", stroke: LI, "stroke-width": 7 })); blinkt(r, t, 500); }
  if (text) { const x = Math.min(Math.max(L0 + (hell + .5) * w, 210), 500); add(gross([x, 3 * h + 50], text, "t-z", "middle", 36)); }
}
/* Zwei Angebote nebeneinander, darunter die Frage. zeilen: [[Bezeichnung, A, B], …] */
function vergleich(svg, { kopf = ["Tarif A", "Tarif B"], zeilen, frage, titel }) {
  const H = 96 + zeilen.length * 64 + (frage ? 74 : 0), add = leeren(svg, H + 16, titel || `${zeilen.map(z => `${z[0]}: ${kopf[0]} ${z[1]}, ${kopf[1]} ${z[2]}`).join(". ")}.${frage ? ` ${frage}` : ""}`), M = [396, 606];
  add(rechteck(12, 8, 696, H, { rx: 16, fill: "var(--papier)", stroke: LE, "stroke-width": 4 }));
  M.forEach((x, i) => add(gross([x, 48], kopf[i], i ? "t-gut" : "t-gross", "middle", kopf[0].length > 8 ? 32 : 36))); add(linie([30, 80], [690, 80], { stroke: "var(--linie)", "stroke-width": 3 }));
  zeilen.forEach(([l, a, b], i) => { const y = 116 + i * 64; add(gross([30, y], l, "", "start", 34)); [a, b].forEach((v, j) => add(gross([M[j], y], v, v.includes("?") ? "t-z" : j ? "t-gut" : "t-gross", "middle", 38))); });
  if (frage) { const y = 96 + zeilen.length * 64; add(linie([30, y], [690, y], { stroke: TX, "stroke-width": 3 })); add(gross([360, y + 42], frage, "t-z", "middle", 38)); }
}

/* ---------- Eingabe: ein Feld oder mehrere getrennte, jedes für sich geprüft ----------
   felder: [{ vor, wert, auch, tol, einheit, name, fehler: [{ wert, text }], sonst }]. auch: Wer schon weiter ist, liegt nicht falsch. ziel.loesung(): Wert im ersten offenen Feld. */
function felder(ziel, { frage, felder: fs, nach = "", ok, hilfen, dann, offen = false }) {
  const ein = (f, i) => `<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${f.name || f.vor || "Deine Antwort"}${f.einheit ? " in " + f.einheit : ""}">`;
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${fest(frage)}</p><form class="eingabe"><span class="paar${nach ? " punkt" : ""}">${fs.map((f, i) => nw(`${f.vor || ""} ${ein(f, i)}${f.einheit ? ` ${f.einheit}` : ""}${i === fs.length - 1 ? nach : ""}`)).join("")}</span>
    <button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = fs.map(() => false), feld = i => box.querySelector(`input[data-i="${i}"]`);
  let versuche = 0, stufe = 0, zu = false;
  ziel.loesung = () => zu ? null : fs[da.indexOf(false)].wert;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = fest(html); inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  const passt = (n, f) => nahe(n, f.wert, f.tol ?? .006) || (f.auch !== undefined && nahe(n, f.auch, .006));
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (fs.length === 2 && !da[0] && !da[1] && !feld(1).value.trim()) { const t = feld(0).value.replace(/[a-zA-Z()\s]*\(|\)/g, "").split(/\s*(?:[|;]|und)\s*/); if (t.length === 2 && t[1]) { feld(0).value = t[0]; feld(1).value = t[1]; } }
    const voll = fs.map((f, i) => i).filter(i => !da[i] && feld(i).value.trim());
    if (!voll.length || voll.some(i => isNaN(lies(feld(i).value)))) return zeig("<p>Tipp bitte eine Zahl ein, keine Wörter.</p>", "hinweis");
    let falsch = null; const gut = [];
    for (const i of voll) { const n = lies(feld(i).value); if (passt(n, fs[i])) { da[i] = true; gut.push(i); if (fs.length > 1) { const b = document.createElement("b"); b.className = "fest"; b.textContent = zahl(fs[i].wert); feld(i).replaceWith(b); } } else falsch ??= [i, n]; }
    if (da.every(Boolean)) {
      zu = true; box.classList.add("geloest"); h.hidden = box.querySelector(".haupt").hidden = true; box.querySelectorAll("input").forEach(i => { i.readOnly = true; });
      zeig(`<p><strong>Richtig.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
    }
    const lob = gut.length ? `<strong>${zahl(fs[gut[0]].wert)} stimmt.</strong> ` : "";
    if (!falsch) { zeig(`<p>${lob}Jetzt fehlt noch das andere Feld.</p>`, "hinweis"); feld(da.indexOf(false)).focus({ preventScroll: true }); return; }
    versuche++; const [i, n] = falsch, f = naechsterFehler(fs[i].fehler || [], n, .02);
    let t = `<p>${lob}${f ? f.text : typeof fs[i].sonst === "function" ? fs[i].sonst(n) : fs[i].sonst}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld(i).focus({ preventScroll: true }); feld(i).select();
  };
}
/* Auswahl wie in kurs.js, dazu Hilfe und offen (danach kommt noch ein Schritt) */
function wahl(ziel, { frage, antworten, hilfen = [], dann, offen = false }) {
  ziel.hidden = false; ziel.loesung = () => null;
  ziel.innerHTML = `<div class="aufgabe"><p>${fest(frage)}</p><div class="auswahl"></div>${hilfen.length ? `<button type="button" class="hilfe wahl-hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>` : ""}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); let n = 0;
  if (h) h.onclick = () => { n++; aus.className = "antwort hinweis"; aus.innerHTML = fest(hilfen.slice(0, n).map(t => `<p>${t}</p>`).join("")); if (n === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; inSicht(aus); };
  for (const [t, stimmt, rueck] of antworten) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = fest(t); if (stimmt) b._gut = true;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = fest(`<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`); inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (h) h.hidden = true; if (!offen) geloest(ziel, aus); dann && dann(); }
    };
    box.querySelector(".auswahl").append(b);
  }
}
/* Mehrere Schritte an derselben Stelle. Nach jedem richtigen Schritt steht die Rückmeldung über der nächsten Frage. s.bild zeichnet, was dieser Schritt fragt. */
function kette(ziel, schritte) {
  const los = (i, schon) => {
    const s = schritte[i], letzter = i + 1 === schritte.length; s.bild?.();
    const o = { ...s, offen: s.offen || !letzter, frage: `${schon ? `<span class="schon"><strong>Richtig.</strong> ${schon}</span>` : ""}${schritte.length > 1 ? `Schritt ${i + 1} von ${schritte.length}: ` : ""}${s.frage}`,
      dann: (...a) => { s.dann?.(...a); if (letzter) return; los(i + 1, s.ok || s.antworten.find(q => q[1])[2]); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel.firstChild); } };
    s.antworten ? wahl(ziel, o) : felder(ziel, o);
  };
  los(0);
}
const ein = ({ wert, auch, tol, fehler, sonst, einheit, vor, ...o }) => ({ ...o, felder: [{ wert, auch, tol, fehler, sonst, einheit, vor }] });
const sauber = (alle, ...l) => alle.filter((f, i) => Number.isFinite(f.wert) && !l.some(s => Math.abs(f.wert - s) < .03) && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));

/* ---------- Der Copyshop ----------
   n: so viele Kopien liegen da (jedes Blatt eine Kopie), karte: Tarif mit Karte ist gewählt, zeilen: Anzeige am Kopierer [[Text, Farbe]], flug: [0 bis 1, …] Blätter in der Luft, gesicht: ein Blatt klebt am Kopf, kipp: Neigung */
const HELL = "#9df29d", BLAU = "#a9d3ff", WEISS = "#fff", BODEN = 432, PX = 366;
const wirr = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const PLATZ = [...Array(58)].map((_, i) => { const r = (wirr(i) + wirr(i + 100)) / 2, x = 120 + r * 330, h = Math.max(0, 1 - Math.abs(x - 285) / 175) * Math.sqrt(i / 58) * 84; return [x, BODEN + 16 - h + wirr(i + 200) * 14, wirr(i + 300) * 70 - 35]; });
const blatt = (add, x, y, w, k = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${k})` })); g.innerHTML = '<rect x="-24" y="-17" width="48" height="34" fill="#fff" stroke="#7d776b" stroke-width="2"/><path d="M-16 -8H14M-16 0H16M-16 8H4" stroke="#9aa0ab" stroke-width="3"/>'; };
function kopierer(svg, { n = 0, karte = false, zeilen = [], flug = [], gesicht = false, kipp = 0, hoch = 0, wie } = {}) {
  svg.classList.add("hell"); const add = leeren(svg, 540), txt = (p, t, f, px = 32, a = "start") => { const e = add(gross(p, t, "", a, px)); e.style.fill = f; e.style.stroke = "none"; return e; };
  add(rechteck(0, 0, 720, BODEN, { fill: "#f3e9d2" })); add(rechteck(0, BODEN, 720, 540 - BODEN, { fill: "#b9a68a" })); add(rechteck(0, BODEN - 10, 720, 10, { fill: "#d9c7a5" }));
  const tafel = (y, h, f, an, zz) => { add(rechteck(12, y, 336, h, { rx: 10, fill: an ? "#ffe9a8" : "#fff", stroke: f, "stroke-width": an ? 9 : 5 })); zz.forEach((t, i) => txt([28, y + 28 + i * 38], t, i ? "#24221f" : f, i ? 32 : 34)); };
  tafel(12, 96, "#1259a8", false, ["Ohne Karte", "jede Kopie 10 Cent"]); tafel(120, 134, "#1d6b34", karte, ["Mit Karte", "Karte einmal 4 €", "jede Kopie 3 Cent"]);
  // Kopierer: Anzeige oben, Deckel, Kasten, links kommen die Blätter heraus
  add(rechteck(560, 214, 40, 70, { fill: "#6d7480" })); add(rechteck(436, 12, 276, 206, { rx: 12, fill: "#3d4a63" })); add(rechteck(446, 22, 256, 186, { rx: 6, fill: "#10151c" }));
  zeilen.forEach(([t, f], i) => txt([574, 22 + 186 / 2 + 2 + (i - (zeilen.length - 1) / 2) * 52], t, f || WEISS, 36, "middle"));
  add(rechteck(456, 296, 250, 140, { rx: 8, fill: "#8d95a3" })); add(rechteck(446, 278, 266, 24, { rx: 8, fill: "#5d6470" })); add(rechteck(500, 340, 176, 32, { rx: 4, fill: "#a9b0bc" })); add(rechteck(500, 384, 176, 32, { rx: 4, fill: "#a9b0bc" }));
  add(rechteck(434, 330, 30, 9, { fill: "#3d4a63" })); add(el("circle", { cx: 456, cy: 290, r: 9, fill: "#d6402b" }));
  PLATZ.slice(0, n).forEach((p, i) => { if (i % 2) blatt(add, ...p); });
  const p = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${PX} ${BODEN + 6 - hoch}) rotate(${kipp}) scale(-1.2 1.2)` })); p.innerHTML = profBild(wie || (gesicht ? ["steht", { arm: [60, 100], arm2: [40, 90] }] : flug.length ? ["steht", { arm: [78, 96], arm2: [66, 92], gesicht: kipp ? "erschrocken" : "freundlich" }] : "steht"));
  if (gesicht) { const g = el("g"); p.append(g); blatt(e => (g.append(e), e), -8, -112, 14, .95); }
  PLATZ.slice(0, n).forEach((p, i) => { if (!(i % 2)) blatt(add, ...p); });
  flug.forEach((u, i) => { const [zx, zy, w] = PLATZ[(n + i) % 58]; blatt(add, 440 + (zx - 440) * u, 334 + (zy - 334) * u - 420 * u * (1 - u), w + 300 * u * (i % 2 ? 1 : -1)); });
}
const verlauf = (ms, f, alt = () => false) => new Promise(g => { if (ruhig) { f(1, 0); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, t); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* von a bis b Kopien: Blätter fliegen heraus, der Zähler läuft, der Professor wackelt */
const druckt = (svg, a, b, ms, alt, extra = () => ({}), wand = "") => verlauf(ms, (u, t) => { const n = Math.floor(a + (b - a) * u), v = (a + (b - a) * u) % 1; kopierer(svg, { n, karte: true, flug: u < 1 ? [.35, .7, 1].map((k, i) => (v / 3 + i / 3)) : [], kipp: u < 1 ? 5 * Math.sin(t / 60) : 0, zeilen: [[`${n} Kopien`]], ...extra(n) }); if (wand) denkRaum(svg, 234, wand); }, alt);
/* Denkblase: Die Kosten wachsen, ohne Karte und mit Karte. Ab wie vielen Blättern lohnt sie sich? */
const KOPIE_BLASE = { x: 24, y: -226, b: 672, h: 222, kopf: [392, 236] };
const abWann = g => {
  const saeulen = (x, hoehen, f, fuss) => hoehen.forEach((h, i) => { g.append(rechteck(x + i * 30, -46 - h, 22, h, { fill: f })); if (fuss) g.append(rechteck(x + i * 30, -46 - fuss, 22, fuss, { fill: "#1d6b34" })); });
  denkText(g, 170, -152, "10 ct", 42, "#1259a8"); saeulen(114, [14, 28, 42, 56], "#1259a8"); denkText(g, 378, -152, "4 € + 3 ct", 42, "#1d6b34"); saeulen(322, [56, 61, 66, 71], "#7fc08d", 50);
  g.append(rechteck(540, -156, 86, 112, { fill: "#fff", stroke: "#24221f", "stroke-width": 5 })); denkText(g, 583, -98, "?", 92, DENKFRAGE); };
const nurCent = g => { denkText(g, 222, -104, "3 ct", 84, "#1d6b34"); denkText(g, 356, -104, "<", 84); denkText(g, 508, -104, "10 ct", 84, "#1259a8"); }; // sein Denkfehler: vergisst die 4 € für die Karte
async function szeneKopierer(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = !t; }; blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen steht im Copyshop. Ohne Karte kostet jede Kopie 10 Cent. Mit Karte: Die Karte kostet 4 Euro, jede Kopie 3 Cent. In seiner Denkblase wachsen die Kosten ohne und mit Karte, daneben ein Blatt mit Fragezeichen: Ab wie vielen Kopien lohnt sich die Karte? Dann denkt er: 3 Cent sind weniger als 10 Cent. Er nimmt den Tarif mit Karte und macht 5 Kopien. Das kostet 4,15 Euro, ohne Karte wären es 50 Cent gewesen. Darum kopiert er immer weiter. Die Blätter fliegen ihm um die Ohren, eines klebt ihm im Gesicht. Bei 40 Kopien hält er an. In der Denkblase steht wieder die Frage."></svg>';
  const svg = ziel.firstChild, fuenf = [["5 Kopien"], ["mit: 4,15 €", HELL], ["ohne: 0,50 €", BLAU]], schluss = "„Wer hat das Licht ausgemacht?“", WAND = "#f3e9d2";
  const bild = o => { kopierer(svg, o); denkRaum(svg, 234, WAND); }, frage = () => denkBlase(svg, KOPIE_BLASE, abWann), ende = { n: 40, karte: true, gesicht: true, zeilen: [["40 Kopien"]] };
  if (ruhig) { bild(ende); frage(); sag(schluss); return fertig(); }
  bild({ zeilen: [["0 Kopien"]] }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, KOPIE_BLASE, abWann, nurCent); if (alt()) return;
  sag("„5 Kopien, bitte. Mit Karte!“"); await druckt(svg, 0, 5, 1100, alt, () => ({}), WAND); if (alt()) return;
  bild({ n: 5, karte: true, zeilen: fuenf, wie: ["steht", { gesicht: "erschrocken" }] }); sag("„4,15 €? Ohne Karte wären es 50 Cent!“"); await warte(1500); if (alt()) return;
  sag("„Dann kopiere ich weiter, bis sich die Karte lohnt.“"); await druckt(svg, 5, 40, 2500, alt, n => ({ gesicht: n > 24 }), WAND); if (alt()) return;
  bild(ende); sag(schluss); await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}

/* ---------- 1 Kopierer ---------- */
const L1 = z => kopierer($("l1"), { n: 40, karte: true, zeilen: z }); L1([["40 Kopien"], ["günstiger: ?", "#ffc7ea"]]);
beimZeigen["kopierer-1"] = einmal(filmBuehne($("kopierer-1"), szeneKopierer));
wahl($("a-film"), { frage: "Der Professor hat jetzt 40 Kopien. Was ist für 40 Kopien zusammen günstiger?", hilfen: ["Ohne Karte: 40 · 10 Cent = 400 Cent, das sind 4 €.", "Mit Karte: 40 · 3 Cent = 120 Cent, das sind 1,20 €. Dazu 4 € für die Karte: 5,20 €."],
  dann: () => L1([["40 Kopien"], ["mit: 5,20 €", HELL], ["ohne: 4,00 €", BLAU]]), antworten: [
  ["Mit Karte, denn 3 Cent sind weniger als 10 Cent", false, "So denkt der Professor auch. Aber die Karte selbst kostet auch 4 €. Rechne alles zusammen."],
  ["Beides kostet gleich viel, nämlich 4 €", false, "4 € kostet schon die Karte allein. Die 40 Kopien mit Karte kommen noch dazu."],
  ["Ohne Karte", true, "Ohne Karte kosten 40 Kopien 4 €. Mit Karte sind es 4 € + 1,20 € = 5,20 €. Die Karte lohnt sich noch nicht. Ab wann sie sich lohnt, findest du am Ende heraus."]] });

/* ---------- 2 Zwei Tarife ---------- */
const TA = [9, 11, 13, 15, 17, 19], TB = (a, b) => [3, 7, 11, a, b, 23], T1 = (a, b, o = {}) => tabelle($("t1"), { kopf: ["Stunden", "Tarif A in €", "Tarif B in €"], xs: [0, 1, 2, 3, 4, 5], a: TA, b: TB(a, b), titel: `Tabelle. Stunden 0 bis 5. Tarif A: ${TA.join(", ")} Euro. Tarif B: ${TB(a, b).join(", ")} Euro.`.replaceAll("?", "gesucht"), ...o });
kette($("a-tarif1"), [
  { frage: "In der Tabelle fehlen zwei Preise. Was kosten 3 und 4 Stunden mit Tarif B?", bild: () => T1("?", "?"), ok: "11 + 4 = 15 und 15 + 4 = 19.", felder: [
    { vor: "3 Stunden:", einheit: "€", wert: 15, fehler: [{ wert: 12, text: "Der Startbetrag von 3 € fehlt noch." }, { wert: 13, text: "Bei Tarif B kommen in jeder Stunde 4 € dazu, nicht 2 €." }, { wert: 21, text: "Den Startbetrag zahlst du nur einmal." }, { wert: 11, text: "11 € kosten 2 Stunden. Wie viel kommt in der dritten Stunde dazu?" }], sonst: "2 Stunden kosten mit Tarif B 11 €. Jede Stunde mehr kostet 4 €." },
    { vor: "4 Stunden:", einheit: "€", wert: 19, fehler: [{ wert: 17, text: "17 € kosten 4 Stunden mit Tarif A. Gefragt ist Tarif B." }, { wert: 16, text: "Der Startbetrag von 3 € fehlt noch." }], sonst: "Jede Stunde mehr kostet mit Tarif B 4 €. Was kosten 4 Stunden?" }],
    hilfen: ["2 Stunden kosten mit Tarif B 11 €. Jede Stunde mehr kostet 4 €.", "3 Stunden: 11 + 4 = 15.", "4 Stunden: 15 + 4 = 19."] },
  ein({ frage: "Bei wie vielen Stunden kosten beide Tarife gleich viel?", bild: () => T1(15, 19), einheit: "Stunden", wert: 3, ok: "Bei 3 Stunden kosten beide 15 €. Davor ist B günstiger, danach A.", fehler: [{ wert: 15, text: "15 € ist der Preis. Gefragt sind die Stunden, sie stehen in der ersten Zeile." }, { wert: 0, text: "Bei 0 Stunden kostet A schon 9 €, B erst 3 €." }], sonst: "Such die Spalte, in der bei A und B derselbe Preis steht.", hilfen: ["Vergleich in jeder Spalte die beiden Preise.", "In der Spalte mit 3 Stunden steht zweimal 15 €."],
    dann: () => spiel($("t1"), 1900, t => T1(15, 19, { hell: 3, text: t > 900 ? "gleich viel" : " ", t })) })]);

const SUP = { xm: 6, ym: 27, dy: 3, zy: 52, xn: "x: Stunden", yn: "y: Preis in €", geraden: [{ m: 2, t: 9, name: ["A", 5.6, 0, 40] }, { m: 4, t: 3, farbe: GR, name: ["B", 4.9, -34, -4] }], titel: "Koordinatensystem mit zwei Geraden. Tarif A beginnt bei 9 Euro und steigt um 2 Euro je Stunde. Tarif B beginnt bei 3 Euro und steigt um 4 Euro je Stunde." };
const stunden = () => { const x = +$("std").value; $("std-wert").textContent = x; koord($("t2"), { ...SUP, vor: (add, P) => { add(linie(P(x, 0), P(x, 27), { stroke: LI, "stroke-width": 5, "stroke-dasharray": "3 11" })); }, punkte: [[x, 2 * x + 9], [x, 4 * x + 3, GR]] }); };
$("std").oninput = stunden; stunden();
kette($("a-tarif2"), [
  { frage: "Stell den Regler auf 1 Stunde. Welcher Tarif ist günstiger?", hilfen: ["Weiter unten heißt: weniger Euro.", "Bei 1 Stunde liegt der grüne Punkt unten, also Tarif B."], antworten: [["Tarif A", false, "Schau auf die zwei Punkte über der 1. Welcher liegt weiter unten? Weiter unten heißt: weniger Euro."], ["Tarif B", true, "1 Stunde kostet mit B 7 €, mit A 11 €. Der Punkt von B liegt tiefer."], ["Beide gleich", false, "Dann müssten die zwei Punkte aufeinander liegen."]] },
  { frage: "Stell den Regler auf 5 Stunden. Welcher Tarif ist jetzt günstiger?", hilfen: ["Bei 5 Stunden liegt der blaue Punkt unten, also Tarif A."], antworten: [["Tarif A", true, "5 Stunden kosten mit A 19 €, mit B 23 €. Dazwischen, bei 3 Stunden, treffen sich die Geraden. Diese Stelle heißt <strong>Schnittpunkt</strong>. Dort kosten beide 15 €. Davor ist B günstiger, danach A."], ["Tarif B", false, "Das war bei 1 Stunde so. Schau auf die zwei Punkte über der 5. Welcher liegt weiter unten?"], ["Beide gleich", false, "Dann müssten die zwei Punkte aufeinander liegen."]],
    dann: () => { $("t2-regler").hidden = true; loesung("t2", { ...SUP, S: [3, 15, "Schnittpunkt", 24, 34], zonen: [[0, 3, GR, "B ist\ngünstiger", 25.5], [3, 6, BL, "A ist\ngünstiger", 5]] }); } }]);

/* ---------- 3 Schnittpunkt ---------- */
const BOW = { xm: 6, ym: 20, dy: 2, zy: 50, xn: "x: Spiele", yn: "y: Preis in €", geraden: [{ m: 1, t: 10, name: ["A", 1, 0, -30] }, { m: 3, t: 2, farbe: GR, name: ["B", 1, 34, 14] }], titel: "Koordinatensystem mit zwei Geraden A und B. Unten stehen die Spiele, links der Preis in Euro. Die Geraden schneiden sich im Punkt S." };
const bow = (t, o = {}) => koord($("s1"), { ...BOW, S: [4, 14, t, 20, 34], ohneHilfslinien: true, ...o }); bow("S(?|?)");
kette($("a-lesen1"), [
  { frage: "Lies den Schnittpunkt S ab. Schreib zuerst x, dann y.", nach: ")", ok: "4 nach rechts, 14 nach oben: S(4|14).", dann: () => bow("S(4|14)", { ohneHilfslinien: false }), felder: [
    { vor: "S(", name: "S, erste Zahl", wert: 4, fehler: [{ wert: 14, text: "Du hast x und y vertauscht. Zuerst kommt die Zahl, die du unten abliest." }, { wert: 0, text: "Bei 0 beginnen die Geraden. S ist die Stelle, an der sie sich treffen." }, { wert: 10, text: "10 € ist der Startbetrag von A. S ist die Stelle, an der sich die Geraden treffen." }, { wert: 2, text: "2 € ist der Startbetrag von B. S ist die Stelle, an der sich die Geraden treffen." }], sonst: "Geh von S gerade nach unten. Welche Zahl steht dort?" },
    { vor: "|", name: "S, zweite Zahl", wert: 14, fehler: [{ wert: 4, text: "Du hast x und y vertauscht. Die zweite Zahl liest du links ab." }, { wert: 10, text: "10 € ist der Startbetrag von A. Geh von S gerade nach links zur y-Achse." }, { wert: 2, text: "2 € ist der Startbetrag von B. Geh von S gerade nach links zur y-Achse." }, { wert: 13, text: "Ein Kästchen nach oben sind hier 2 €." }], sonst: "Geh von S gerade nach links. Ein Kästchen nach oben sind 2 €." }],
    hilfen: ["Geh von S gerade nach unten: Dort steht 4. Das ist x.", "Geh von S gerade nach links: Dort steht 14. Das ist y."] },
  { frage: "Was sagt der Punkt S(4|14) über das Bowling?", hilfen: ["x ist die Anzahl der Spiele, y ist der Preis.", "x = 4 heißt 4 Spiele, y = 14 heißt 14 €. S liegt auf beiden Geraden."], antworten: [["Bei 14 Spielen kosten beide Bahnen 4 €.", false, "Hier sind x und y vertauscht. Was steht unten im Bild, was steht links?"], ["Bei 4 Spielen kosten beide Bahnen 14 €.", true, "x = 4 sind die Spiele, y = 14 ist der Preis. S liegt auf beiden Geraden, darum gilt der Preis für beide Bahnen."], ["Bahn A kostet 4 €, Bahn B kostet 14 €.", false, "S liegt auf beiden Geraden. Er hat eine Zahl für die Spiele und eine für den Preis."]],
    dann: () => loesung("s1", { ...BOW, S: [4, 14, "S(4|14)", 20, 34], zonen: [[0, 4, GR, "B ist günstiger", 19], [4, 6, BL, "A ist\ngünstiger", 4.5]] }) }]);

const EB = { xm: 4, ym: 18, dy: 2, zy: 54, xn: "x: Stunden", yn: "y: Preis in €", geraden: [{ m: 2, t: 9, name: ["A", 3.6, 0, 42] }, { m: 6, t: 2, farbe: GR, name: ["B", 1, 36, 14] }], titel: "Koordinatensystem mit zwei Geraden A und B. Sie schneiden sich zwischen 1 und 2 Stunden, nicht auf einer Gitterlinie." };
koord($("s2"), { ...EB, S: [1.75, 12.5, "S", 14, 36], ohneHilfslinien: true });
wahl($("a-lesen2"), { frage: "S ist der Schnittpunkt. Bei wie vielen Stunden kosten beide Tarife gleich viel? Wähl aus, was du im Bild sicher ablesen kannst.", hilfen: ["Geh von S gerade nach unten zur x-Achse.", "Du kommst zwischen der 1 und der 2 an."], antworten: [
  ["genau bei 2 Stunden", false, "Schau genau hin: Über der 2 liegt B schon höher als A."], ["zwischen 1 und 2 Stunden", true, "Mehr verrät das Bild nicht sicher. Wer es genau wissen will, muss rechnen."], ["zwischen 12 und 13 Stunden", false, "Das ist der Preis in €, er steht links. Die Stunden stehen unten."], ["bei 9 Stunden", false, "9 € ist der Startbetrag von A. Such die Stelle, an der sich die Geraden treffen."]],
  dann: () => spiel($("s2"), 2600, t => koord($("s2"), { ...EB, S: [1.75, 12.5, "S", 14, 36], ohneHilfslinien: true, nach: (add, P) => { const u = weich(t, 300, 1200), q = P(1.75, 12.5), z = P(1.75, 12.5 * (1 - u)); add(linie(q, z, { stroke: LI, "stroke-width": 5, "stroke-dasharray": "3 11" })); if (u === 1) { const l = add(linie(P(1, 0), P(2, 0), { stroke: LI, "stroke-width": 11 })); blinkt(l, t, 1600); } } })) });

sofort("h1", { xm: 6, ym: 30, dy: 5, zy: 76, xn: "x: Stunden", yn: "y: Preis in €", geraden: [{ m: 2, t: 15, name: ["A", 1, 0, -30] }, { m: 5, t: 3, farbe: GR, name: ["B", 1.5, 34, 14] }], S: [4, 23, "S(4|23)", 20, 34], titel: "Tarif A beginnt bei 15 Euro, Tarif B bei 3 Euro. Die Geraden schneiden sich in S(4|23)." });
$("heft-1").innerHTML = fest(heftSchritte([
  ["Schreib zu jedem Tarif die Gleichung auf: Preis pro Stunde mal x, plus Startbetrag.", "A: y = 2x + 15<br>B: y = 5x + 3"],
  ["Im Schnittpunkt kosten beide gleich viel. Darum darfst du 2x + 15 und 5x + 3 gleichsetzen.", `2x + 15 = 5x + 3${um("− 2x")}`],
  ["Auf beiden Seiten der Gleichung 2x weg. Jetzt steht nur noch rechts ein x.", `15 = 3x + 3${um("− 3")}`],
  ["Auf beiden Seiten 3 weg.", `12 = 3x${um(": 3")}`],
  ["Beide Seiten durch 3. Das sind die Stunden.", "4 = x"],
  ["Setz 4 für x in A ein. Das ist der Preis.", "y = 2 · 4 + 15 = 23"],
  ["Probe in B: Setz auch dort 4 ein. Es muss derselbe Preis herauskommen.", "5 · 4 + 3 = 23 ✓"],
  ["Schreib den Schnittpunkt auf und sag, was er bedeutet.", "S(4|23)"], ["Davor ist B günstiger, weil der Startbetrag kleiner ist. Danach ist A günstiger, weil jede Stunde weniger kostet.", "Bei 4 Stunden<br>kosten beide 23 €."]]));

/* Karte mit Startbetrag, Preis je Einheit und der Frage */
const TARIF = (id, ta, ma, tb, mb, je, frage, kopf) => vergleich(typeof id === "string" ? $(id) : id, { kopf, zeilen: [["Startbetrag", eur(ta), eur(tb)], [je, eur(ma), eur(mb)]], frage });
const KANU = f => TARIF("r1", 14, 3, 2, 5, "jede Stunde", f);
kette($("a-rechnen1"), [
  ein({ frage: "Bei wie vielen Stunden kosten beide gleich viel?", bild: () => KANU("gleich viel bei ? Stunden"), vor: "x =", einheit: "Stunden", wert: 6, ok: "3x + 14 = 5x + 2. Auf beiden Seiten 3x und 2 weg: 12 = 2x. Also x = 6.", fehler: [{ wert: 12, text: "12 = 2x stimmt. Teile noch durch 2." }, { wert: 8, text: "Du hast 14 + 2 gerechnet. Die 2 muss auf beiden Seiten weg, also 14 − 2." }, { wert: 1.5, text: "Du hast 3x und 5x zusammengezählt. Zieh auf beiden Seiten 3x ab: 5x − 3x = 2x." }, { wert: 2, text: "Du hast 3x und 5x zusammengezählt. Zieh auf beiden Seiten 3x ab: 5x − 3x = 2x." }, { wert: 32, text: "32 € ist der Preis. Gefragt sind die Stunden." }], sonst: "Setz die beiden rechten Seiten gleich: 3x + 14 = 5x + 2.", hilfen: ["Gleichsetzen: 3x + 14 = 5x + 2.", "Auf beiden Seiten 3x weg: 14 = 2x + 2.", "Auf beiden Seiten 2 weg: 12 = 2x.", "Beide Seiten durch 2: x = 6."] }),
  ein({ frage: "Was kosten 6 Stunden?", bild: () => KANU("6 Stunden kosten ? €"), vor: "y =", einheit: "€", wert: 32, ok: "In A: 3 · 6 + 14 = 32. Probe in B: 5 · 6 + 2 = 32 ✓. Der Schnittpunkt ist S(6|32): Bei 6 Stunden kosten beide 32 €.", fehler: [{ wert: 18, text: "Der Startbetrag von 14 € fehlt noch." }, { wert: 30, text: "Der Startbetrag von 2 € fehlt noch." }, { wert: 20, text: "Du hast 6 + 14 gerechnet. 3x heißt 3 mal x." }], sonst: "Setz 6 für x in eine der beiden Gleichungen ein.", hilfen: ["Nimm A: y = 3 · 6 + 14.", "18 + 14 = 32."],
    dann: () => loesung("r1", { xm: 8, ym: 40, dy: 5, zy: 58, ly: 10, xn: "x: Stunden", yn: "y: Preis in €", geraden: [{ m: 3, t: 14, name: ["A", 7.6, 0, 44] }, { m: 5, t: 2, farbe: GR, name: ["B", 2, 34, 16] }], S: [6, 32, "S(6|32)", 18, 40], zonen: [[0, 6, GR, "B ist günstiger", 37], [6, 8, BL, "A ist\ngünstiger", 9]], titel: "Zwei Geraden. Sie schneiden sich in S(6|32)." }) })]);
const EBK = f => TARIF("r2", 9, 2, 2, 6, "jede Stunde", f);
kette($("a-rechnen2"), [
  ein({ frage: "Bei wie vielen Stunden kosten beide gleich viel? Schreib x als Kommazahl, nicht in Stunden und Minuten.", bild: () => EBK("gleich viel bei ? Stunden"), vor: "x =", einheit: "Stunden", wert: 1.75, ok: "2x + 9 = 6x + 2, also 7 = 4x und x = 7 : 4 = 1,75.", fehler: [{ wert: 7, text: "7 = 4x stimmt. Teile noch durch 4." }, { wert: 1.8, tol: .04, text: "Fast. Rechne 7 : 4 genau aus." }, { wert: 1.7, tol: .02, text: "Fast. Rechne 7 : 4 genau aus." }, { wert: 4 / 7, text: "Du hast 4 : 7 gerechnet. Aus 7 = 4x wird x = 7 : 4." }, { wert: 11 / 4, text: "Du hast 9 + 2 gerechnet. Die 2 muss auf beiden Seiten weg, also 9 − 2." }, { wert: 7 / 8, text: "Du hast 2x und 6x zusammengezählt. Zieh auf beiden Seiten 2x ab." }, { wert: 12.5, text: "Das ist der Preis. Gefragt sind die Stunden." }, { wert: 105, tol: .004, text: "105 Minuten stimmt. Gefragt sind aber Stunden: Rechne 105 : 60." }, { wert: 1.45, tol: .004, text: "Meinst du 1 Stunde und 45 Minuten? 45 Minuten sind 0,75 Stunden, denn 45 : 60 = 0,75." }], sonst: "Setz gleich: 2x + 9 = 6x + 2. Im Bild lag x zwischen 1 und 2.", hilfen: ["Gleichsetzen: 2x + 9 = 6x + 2.", "Auf beiden Seiten 2x weg: 9 = 4x + 2.", "Auf beiden Seiten 2 weg: 7 = 4x.", "7 : 4 = 1,75."] }),
  ein({ frage: "Was kosten 1,75 Stunden?", bild: () => EBK("1,75 Stunden kosten ? €"), vor: "y =", einheit: "€", wert: 12.5, ok: "In A: 2 · 1,75 + 9 = 12,5. Probe in B: 6 · 1,75 + 2 = 12,5 ✓. 1,75 Stunden sind 1 Stunde und 45 Minuten. So lange kosten beide 12,50 €.", fehler: [{ wert: 3.5, text: "Der Startbetrag von 9 € fehlt noch." }, { wert: 10.5, text: "Der Startbetrag von 2 € fehlt noch." }, { wert: 10.75, text: "Du hast 1,75 + 9 gerechnet. 2x heißt 2 mal x." }], sonst: "Setz 1,75 für x in eine der beiden Gleichungen ein.", hilfen: ["Nimm A: y = 2 · 1,75 + 9.", "3,5 + 9 = 12,5."],
    dann: () => loesung("r2", { ...EB, S: [1.75, 12.5, "S(1,75|12,5)", 16, 40], zonen: [[0, 1.75, GR, "B ist\ngünstiger", 17], [1.75, 4, BL, "A ist günstiger", 4]], titel: "Zwei Geraden. Sie schneiden sich in S(1,75|12,5)." }) })]);

/* ---------- 4 Ab wann? ---------- */
const TASSE = f => vergleich($("a1"), { kopf: ["A", "B"], zeilen: [["Vorlage, einmal", "20 €", "0 €"], ["jede Tasse", "6 €", "8 €"]], frage: f });
kette($("a-ab1"), [
  ein({ frage: "Bei wie vielen Tassen kosten beide gleich viel?", bild: () => TASSE("gleich viel bei ? Tassen"), einheit: "Tassen", wert: 10, ok: "6x + 20 = 8x, also 20 = 2x und x = 10. Beide kosten dann 80 €.", fehler: [{ wert: 20, text: "20 = 2x stimmt. Teile noch durch 2." }, { wert: 80, text: "80 € ist der Preis. Gefragt sind die Tassen." }, { wert: 20 / 14, text: "Du hast 6x und 8x zusammengezählt. Zieh auf beiden Seiten 6x ab." }, { wert: 11, text: "Bei 11 Tassen kostet A 86 € und B 88 €. Gefragt ist zuerst, wann beide gleich viel kosten." }], sonst: "x ist die Anzahl der Tassen. A kostet 6x + 20, B kostet 8x. Setz gleich.", hilfen: ["x ist die Anzahl der Tassen. Gleichsetzen: 6x + 20 = 8x.", "Auf beiden Seiten 6x weg: 20 = 2x.", "20 : 2 = 10."] }),
  ein({ frage: "Ab wie vielen Tassen bezahlt die Klasse bei A weniger als bei B?", bild: () => TASSE("A günstiger ab ? Tassen"), einheit: "Tassen", wert: 11, ok: "Bei 10 Tassen kosten beide 80 €. Die nächste ganze Zahl ist 11: A kostet 6 · 11 + 20 = 86 €, B kostet 8 · 11 = 88 €.", fehler: [{ wert: 10, text: "Bei genau 10 Tassen kosten beide 80 €. Gefragt ist, ab wann A <strong>weniger</strong> kostet." }, { wert: 9, text: "9 Tassen kosten bei A 74 € und bei B 72 €. Da ist B günstiger." }], sonst: "Bei 10 Tassen kosten beide gleich viel. Rechne für die Zahl danach nach.", hilfen: ["Bei 10 Tassen kosten beide gleich viel. Weniger zahlt man bei A erst danach.", "Halbe Tassen gibt es nicht. Nach 10 kommt 11."],
    dann: () => spiel($("a1"), 1900, t => tabelle($("a1"), { kopf: ["Tassen", "A in €", "B in €"], xs: [9, 10, 11], a: [74, 80, 86], b: [72, 80, 88], hell: 2, t, text: t > 900 ? "A ist günstiger" : " ", titel: "9 Tassen: A 74 Euro, B 72 Euro. 10 Tassen: beide 80 Euro. 11 Tassen: A 86 Euro, B 88 Euro." })) })]);
const BAD = f => vergleich($("a2"), { kopf: ["ohne Karte", "mit Karte"], zeilen: [["Karte, einmal", "0 €", "20 €"], ["jeder Besuch", "5 €", "2 €"]], frage: f });
kette($("a-ab2"), [
  ein({ frage: "x ist die Anzahl der Besuche. Setz beide Preise gleich. Wie groß ist x? Runde auf eine Stelle nach dem Komma, noch nicht auf ganze Besuche.", bild: () => BAD("gleich viel bei x = ?"), vor: "x ≈", wert: 6.7, tol: .04, auch: 7, ok: "5x = 2x + 20, also 3x = 20 und x = 20 : 3 ≈ 6,7. Das Zeichen ≈ heißt „ungefähr gleich“.", fehler: [{ wert: 6.6, tol: .03, text: "20 : 3 = 6,66… Die zweite Stelle ist eine 6, also rundest du auf." }, { wert: 20, text: "3x = 20 stimmt. Teile noch durch 3." }, { wert: 20 / 7, tol: .06, text: "Du hast 5x und 2x zusammengezählt. Zieh auf beiden Seiten 2x ab." }, { wert: 4, text: "Bei 4 Besuchen kosten die Eintritte ohne Karte 20 €. Mit Karte kommen zu den 20 € aber noch 2 € pro Besuch dazu." }, { wert: 10, text: "20 : 2 hilft hier nicht. Zieh auf beiden Seiten 2x ab, dann steht 3x = 20 da." }], sonst: "Ohne Karte: 5x. Mit Karte: 2x + 20. Setz gleich.", hilfen: ["Gleichsetzen: 5x = 2x + 20.", "Auf beiden Seiten 2x weg: 3x = 20.", "20 : 3 = 6,66…, gerundet 6,7."] }),
  ein({ frage: "6,7 Besuche gibt es nicht. Ab wie vielen Besuchen ist die Karte zum ersten Mal günstiger?", bild: () => BAD("Karte günstiger ab ? Besuchen"), einheit: "Besuche", wert: 7, ok: "Bei 6 Besuchen ist die Karte noch teurer: 32 € statt 30 €. Bei 7 Besuchen ist sie günstiger: 34 € statt 35 €.", fehler: [{ wert: 6, text: "6 liegt vor 6,7. Rechne nach: 6 Besuche kosten ohne Karte 30 €, mit Karte 32 €." }, { wert: 6.7, tol: .05, text: "Du kannst nicht 6,7-mal baden gehen. Welche ganze Zahl kommt danach?" }, { wert: 8, text: "Bei 8 ist die Karte günstiger. Aber gilt das vorher auch schon?" }], sonst: "Welche ganze Zahl kommt gleich nach 6,7?", hilfen: ["Vor 6,7 ist die Karte noch teurer, danach günstiger.", "Die erste ganze Zahl nach 6,7 ist 7."],
    dann: () => { $("ab-merke").hidden = $("ab-mehr").hidden = false; spiel($("a2"), 1900, t => tabelle($("a2"), { kopf: ["Besuche", "ohne Karte", "mit Karte"], xs: [6, 7, 8], a: ["30 €", "35 €", "40 €"], b: ["32 €", "34 €", "36 €"], hell: 1, t, text: t > 900 ? "Karte günstiger" : " ", titel: "6 Besuche: ohne Karte 30 Euro, mit Karte 32 Euro. 7 Besuche: 35 und 34 Euro. 8 Besuche: 40 und 36 Euro." })); } })]);

/* ---------- 5 Sonderfälle ---------- */
const PAR = { xm: 5, ym: 18, dy: 2, zy: 50, xn: "x: Stunden", yn: "y: Preis in €", geraden: [{ m: 2, t: 8, name: ["A", 4, -26, -22] }, { m: 2, t: 3, farbe: GR, name: ["B", 4, 26, 28] }], titel: "Zwei Geraden für Laden A und Laden B. A beginnt bei 8 Euro, B bei 3 Euro. Beide steigen um 2 Euro je Stunde." };
sofort("p1", PAR);
wahl($("a-parallel"), { frage: "Ab wann ist Laden A günstiger als Laden B?", hilfen: ["Bei 0 Stunden kostet A 5 € mehr als B. Wie ist es bei 1 Stunde?", "In jeder Stunde kommen bei beiden 2 € dazu. A bleibt also immer 5 € teurer."], antworten: [
  ["nach 5 Stunden", false, "5 ist der Unterschied in €: 8 − 3 = 5. Rechne nach: Was kosten 5 Stunden bei A und bei B?"], ["weiter rechts, außerhalb vom Bild", false, "Dafür müsste A langsamer teurer werden als B. Wie viel kommt bei A in jeder Stunde dazu, wie viel bei B?"],
  ["nie", true, "A ist immer 5 € teurer, denn in jeder Stunde kommen bei beiden 2 € dazu. Gleiche Steigung heißt: Die Geraden sind <strong>parallel</strong>. Sie haben keinen Schnittpunkt."], ["sofort", false, "Bei 0 Stunden kostet A schon 8 €, B nur 3 €."]],
  dann: () => spiel($("p1"), 3000, t => koord($("p1"), { ...PAR, nach: (add, P) => { const x = 3 * weich(t, 300, 2300), p = P(x, 2 * x + 3), q = P(x, 2 * x + 8); add(linie(p, q, { stroke: LI, "stroke-width": 8 })); add(gross([p[0] + 16, (p[1] + q[1]) / 2 + 4], "5 €", "t-z", "start", 36)).style.strokeWidth = "9px"; } })) });
{ const add = leeren($("p2"), 336, "Tarif A: Startbetrag 6 Euro, jede Stunde 4 Euro. Tarif B: Startbetrag 6 Euro, jede halbe Stunde 2 Euro. Gesucht ist, wann beide gleich viel kosten.");
  add(rechteck(12, 8, 696, 320, { rx: 16, fill: "var(--papier)", stroke: LE, "stroke-width": 4 }));
  [["Tarif A", "jede Stunde 4 €"], ["Tarif B", "jede halbe Stunde 2 €"]].forEach(([n, z], i) => { const y = 44 + i * 116, k = i ? "t-gut" : "t-gross"; add(gross([30, y], n, k, "start", 38)); add(gross([220, y], "Startbetrag 6 €", k, "start", 36)); add(gross([220, y + 48], z, k, "start", 36)); add(linie([30, y + 82], [690, y + 82], { stroke: i ? TX : "var(--linie)", "stroke-width": 3 })); });
  add(gross([360, 286], "Wann kosten beide gleich viel?", "t-z", "middle", 38)); }
const GLEICH = { xm: 5, ym: 24, dy: 2, ly: 4, zy: 40, xn: "x: Stunden", yn: "y: Preis in €", titel: "Beide Tarife ergeben dieselbe Gerade. Sie beginnt bei 6 Euro und steigt um 4 Euro je Stunde." };
wahl($("a-dieselbe"), { frage: "Wann kosten Tarif A und Tarif B gleich viel?", hilfen: ["Rechne Tarif B auf eine ganze Stunde um: zwei halbe Stunden, jede 2 €.", "Auch bei B kostet eine Stunde also 4 €. Der Startbetrag ist auch gleich."], antworten: [
  ["nur bei 0 Stunden", false, "Bei 0 Stunden kosten beide 6 €, das stimmt. Rechne auch 1 Stunde aus: Was kosten bei B zwei halbe Stunden?"], ["nie", false, "Schau auf den Startbetrag: Schon bei 0 Stunden kosten beide 6 €."],
  ["immer", true, "Zwei halbe Stunden kosten bei B 2 · 2 € = 4 €. Beide Tarife haben dieselbe Gleichung y = 4x + 6. Es ist <strong>dieselbe Gerade</strong>. Sie haben unendlich viele gemeinsame Punkte."], ["B ist immer günstiger, denn 2 € sind weniger als 4 €", false, "Die 2 € gelten nur für eine halbe Stunde. Was kostet bei B eine ganze?"]],
  dann: () => spiel($("p2"), 3400, t => koord($("p2"), { ...GLEICH, nach: (add, P) => { const s = u => P(4.5 * u, 18 * u + 6), u = weich(t, 200, 1200), v = weich(t, 1500, 1500); if (u) add(linie(P(0, 6), s(u), { stroke: BL, "stroke-width": 16 })); if (v) add(linie(P(0, 6), s(v), { stroke: "#7fd694", "stroke-width": 6 })); const n = (x, y, z, f) => { const e = add(gross([P(x, 0)[0], P(0, y)[1]], z, "", "start", 38)); e.style.fill = f; }; if (u === 1) n(2.9, 13.6, "A", BL); if (v === 1) n(3.3, 13.6, "und B", GR); } })) });

/* Die drei Fälle mit Geraden, die schon vorkamen */
{ const add = leeren($("p0"), 372, "Drei Zeichnungen. Schlittschuhe: zwei parallele Geraden, kein gemeinsamer Punkt. Ruderboot: zweimal dieselbe Gerade, unendlich viele gemeinsame Punkte. Board: Die Geraden schneiden sich in einem Punkt.");
  [["Schlittschuhe", 2, 8, 2, 3, "kein Punkt"], ["Ruderboot", 4, 6, 4, 6, "unendlich viele"], ["Board", 2, 9, 4, 3, "1 Punkt"]].forEach(([n, m1, t1, m2, t2, w], i) => {
    const x = 6 + i * 238, X = x + 32, Y = 296, P = (a, b) => [X + a * 36, Y - b * 8.6], eins = m1 === m2 && t1 === t2;
    add(rechteck(x, 6, 232, 360, { rx: 12, fill: "var(--papier)", stroke: LE, "stroke-width": 3 })); add(gross([x + 116, 40], n, "", "middle", 31)); add(gross([x + 116, 334], w, "t-z", "middle", 27));
    add(linie(P(0, 0), P(5, 0), { stroke: TX, "stroke-width": 3 })); add(linie(P(0, 0), P(0, 25), { stroke: TX, "stroke-width": 3 }));
    add(linie(P(0, t1), P(4.5, 4.5 * m1 + t1), { stroke: BL, "stroke-width": eins ? 14 : 6 })); add(linie(P(0, t2), P(4.5, 4.5 * m2 + t2), { stroke: eins ? "#7fd694" : GR, "stroke-width": 6 }));
    if (m1 !== m2) add(el("circle", { cx: P(3, 15)[0], cy: P(3, 15)[1], r: 10, fill: LI })); }); }

/* Sortieren: ein gemeinsamer Punkt, keiner oder unendlich viele. Nach jeder richtigen Antwort erscheint die kleine Zeichnung. */
const PAARE = [[3, 5, 3, 1, 1, "Beide Steigungen sind 3, die Startwerte sind verschieden. Die Geraden sind parallel."], [2, 4, 4, 2, 0, "Die Steigungen 2 und 4 sind verschieden. Also treffen sich die Geraden genau einmal."], [1, 5, 1, 5, 2, "5 + x ist dasselbe wie x + 5. Es ist dieselbe Gerade."], [-2, 6, 2, 6, 0, "Die Steigungen −2 und 2 sind verschieden. Beide Geraden beginnen bei 6, dort treffen sie sich."]];
const GTEXT = PAARE.map(([a, b, c, d], i) => [`y = ${lin(a, b)}`, i === 2 ? "y = 5 + x" : `y = ${lin(c, d)}`]), ARTEN3 = ["1 Punkt", "keiner", "unendlich viele"], klar = PAARE.map(() => false);
function paareBild(neu = -1, t = 1e6) {
  const add = leeren($("p3"), 500, "Vier Paare von Gleichungen: " + GTEXT.map((g, i) => `${i + 1}: ${g[0]} und ${g[1]}`).join("; ") + ".");
  PAARE.forEach(([m1, t1, m2, t2], i) => {
    const x = 8 + (i % 2) * 356, y = 8 + (i >> 1) * 246; add(rechteck(x, y, 348, 238, { rx: 12, fill: "var(--papier)", stroke: LE, "stroke-width": 3 }));
    add(el("circle", { cx: x + 30, cy: y + 32, r: 20, fill: "var(--linie)" })); add(gross([x + 30, y + 34], i + 1, "", "middle", 30)); GTEXT[i].forEach((g, k) => add(gross([x + 62, y + 34 + k * 44], g, k ? "t-gut" : "t-gross", "start", 36)));
    if (!klar[i]) return;
    const X = x + 90, Y = y + 226, P = (a, b) => [X + a * 40, Y - b * 11.5]; add(linie(P(0, 0), P(4.4, 0), { stroke: TX, "stroke-width": 3 })); add(linie(P(0, 0), P(0, 11), { stroke: TX, "stroke-width": 3 }));
    const u = i === neu ? weich(t, 200, 1200) : 1, bis = (m, b) => Math.min(4.2, m > 0 ? (11 - b) / m : m < 0 ? -b / m : 4.2) * u; add(linie(P(0, t1), P(bis(m1, t1), m1 * bis(m1, t1) + t1), { stroke: BL, "stroke-width": i === 2 ? 13 : 6 })); add(linie(P(0, t2), P(bis(m2, t2), m2 * bis(m2, t2) + t2), { stroke: i === 2 ? "#7fd694" : GR, "stroke-width": 6 }));
    if (m1 !== m2 && u === 1) { const s = (t2 - t1) / (m1 - m2), c = add(el("circle", { cx: P(s, 0)[0], cy: P(0, m1 * s + t1)[1], r: 9, fill: LI })); if (i === neu) blinkt(c, t, 1500); }
  });
}
paareBild();
{ let hilfe = 0; const aus = $("t-sorten"), zeig = (t, art) => { aus.className = "antwort " + art; aus.innerHTML = fest(t); inSicht(aus); };
  PAARE.forEach((p, i) => {
    const d = document.createElement("div"); d.innerHTML = `<b><span class="t3">${i + 1}: ${nw(GTEXT[i][0])}</span> und <span class="tb">${nw(GTEXT[i][1])}</span></b>`;
    ARTEN3.forEach((a, k) => { const b = document.createElement("button"); b.type = "button"; b.textContent = a; if (k === p[4]) b._gut = true; b.setAttribute("aria-label", `Paar ${i + 1}: ${a}`);
      b.onclick = () => { if (klar[i]) return; if (k !== p[4]) { b.className = "nein"; return zeig(`<p>Paar ${i + 1}: ${p[4] === 2 ? "Schau dir beide Gleichungen genau an. Unterscheiden sich die Geraden überhaupt?" : p[4] === 1 ? "Vergleich die Zahlen vor dem x. Kommen sich die Geraden näher?" : "Vergleich die Zahlen vor dem x. Sind die Geraden gleich steil?"}</p>`, "hinweis"); }
        klar[i] = true; b.className = "ja"; const alle = klar.every(Boolean); zeig(`<p><strong>Richtig.</strong> ${p[5]}</p>`, "ok"); spiel($("p3"), 2500, t => paareBild(i, t)); $("p3").closest(".rahmen").querySelector(".ecke")?.remove(); $("p3").closest(".rahmen").classList.remove("klebt");
        if (alle) { $("sorten-hilfe").hidden = true; geloest(aus, aus); } };
      d.append(b); }); $("sorten").append(d); });
  $("sorten-hilfe").onclick = () => { const h = ["Vergleich zuerst m, die Zahl vor dem x. Verschiedene Steigung: Die Geraden treffen sich genau einmal.", "Gleiche Steigung: Vergleich t. Ist t verschieden, sind sie parallel. Ist auch t gleich, ist es dieselbe Gerade.", "Paar 1: keiner. Paar 2: 1 Punkt. Paar 3: unendlich viele. Paar 4: 1 Punkt."]; hilfe = Math.min(hilfe + 1, 3); zeig(h.slice(0, hilfe).map(t => `<p>${t}</p>`).join(""), "hinweis"); if (hilfe === 3) $("sorten-hilfe").hidden = true; }; }

/* ---------- 6 Im Alltag ---------- */
const UMZ = (id, f) => vergleich($(id), { kopf: ["Firma A", "Firma B"], zeilen: [["Grundgebühr", "40 €", "15 €"], ["jeder km", "0,50 €", "1 €"]], frage: f });
UMZ("u1", "x km kosten y €"); wahl($("a-umzug1"), { frage: "x ist die Anzahl der Kilometer, y ist der Preis in €. Welche Gleichungen passen?", hilfen: ["Die Grundgebühr zahlst du einmal. Sie steht allein.", "Den Preis pro Kilometer zahlst du x-mal. Er steht vor dem x."], antworten: [
  ["A: y = 40x + 0,5 und B: y = 15x + 1", false, "Dann würde bei A jeder Kilometer 40 € kosten. Was zahlst du einmal, was für jeden Kilometer?"], ["A: y = 0,5x + 40 und B: y = x + 15", true, "Der Preis pro Kilometer steht vor dem x, die Grundgebühr hinten. Bei B kostet jeder Kilometer 1 €, also 1 · x = x."], ["A: y = 40,5x und B: y = 16x", false, "Dann würdest du die Grundgebühr für jeden Kilometer bezahlen. Du zahlst sie nur einmal."], ["A: y = 0,5x + 15 und B: y = x + 40", false, "Hier sind die Grundgebühren vertauscht. Firma A verlangt 40 €."]] });
kette($("a-umzug2"), [
  ein({ frage: "Bei wie vielen Kilometern kosten beide gleich viel?", bild: () => UMZ("u2", "gleich viel bei ? km"), vor: "x =", einheit: "km", wert: 50, ok: "0,5x + 40 = x + 15. Auf beiden Seiten 0,5x und 15 weg: 25 = 0,5x. Also x = 50.", fehler: [{ wert: 25, text: "25 = 0,5x stimmt. Wenn ein halbes x schon 25 ist, wie groß ist dann ein ganzes x?" }, { wert: 12.5, text: "Du hast 25 halbiert. 25 ist aber erst ein halbes x. Ein ganzes x ist doppelt so groß." }, { wert: 110, text: "Du hast 40 + 15 gerechnet. Die 15 muss auf beiden Seiten weg, also 40 − 15." }, { wert: 65, text: "65 € ist der Preis. Gefragt sind die Kilometer." }, { wert: 25 / 1.5, tol: .1, text: "Du hast 0,5x und x zusammengezählt. Zieh auf beiden Seiten 0,5x ab." }], sonst: "Setz gleich: 0,5x + 40 = x + 15.", hilfen: ["Gleichsetzen: 0,5x + 40 = x + 15.", "Auf beiden Seiten 0,5x weg: 40 = 0,5x + 15.", "Auf beiden Seiten 15 weg: 25 = 0,5x.", "Ein halbes x ist 25. Ein ganzes x ist doppelt so viel: 50."] }),
  ein({ frage: "Was kosten 50 km?", bild: () => UMZ("u2", "50 km kosten ? €"), vor: "y =", einheit: "€", wert: 65, ok: "In B: 50 + 15 = 65. Probe in A: 0,5 · 50 + 40 = 65 ✓.", fehler: [{ wert: 25, text: "Die Grundgebühr von 40 € fehlt noch." }, { wert: 50, text: "Die Grundgebühr von 15 € fehlt noch." }, { wert: 90, text: "Du hast 50 + 40 gerechnet. Bei A kostet jeder Kilometer nur 0,50 €." }], sonst: "Setz 50 für x in eine der beiden Gleichungen ein.", hilfen: ["Nimm B: y = 50 + 15.", "50 + 15 = 65."] }),
  { frage: "Familie Aydın muss 80 km fahren. Welche Firma ist günstiger?", bild: () => UMZ("u2", "günstiger bei 80 km: ?"), hilfen: ["80 km liegt hinter dem Schnittpunkt bei 50 km.", "A: 0,5 · 80 + 40 = 80. B: 80 + 15 = 95."], antworten: [["Firma A", true, "80 km liegt hinter dem Schnittpunkt. A kostet 0,5 · 80 + 40 = 80 €, B kostet 80 + 15 = 95 €."], ["Firma B, denn die Grundgebühr ist kleiner", false, "Das hilft nur bei kurzen Strecken, also vor dem Schnittpunkt. Rechne für 80 km nach."], ["Beide kosten gleich viel", false, "Gleich viel kosten sie nur bei 50 km."]],
    dann: () => loesung("u2", { xm: 100, dx: 10, lx: 20, ym: 110, dy: 10, ly: 20, zy: 46, xn: "x: Kilometer", yn: "y: Preis in €", geraden: [{ m: .5, t: 40, name: ["A", 95, 0, 42] }, { m: 1, t: 15, farbe: GR, name: ["B", 20, 34, 18] }], S: [50, 65, "S(50|65)", 16, 38], zonen: [[0, 50, GR, "B ist\ngünstiger", 102], [50, 100, BL, "A ist günstiger", 20]], punkte: [[80, 80], [80, 95, GR]], titel: "Zwei Geraden. Sie schneiden sich in S(50|65). Bei 80 Kilometern liegt A tiefer." }) }]);

const DREI = { xm: 9, ym: 21, dy: 3, zy: 64, xn: "x: GB im Monat", yn: "y: Preis in €", geraden: [{ m: 3, t: 0, name: ["A", 6.2, 34, 0] }, { m: 1, t: 8, farbe: GR, name: ["B", .6, 0, -30] }, { m: 0, t: 15, farbe: TX, name: ["C", 8.6, 0, 34] }], titel: "Koordinatensystem mit drei Geraden. A beginnt bei 0 und steigt um 3 Euro je GB. B beginnt bei 8 Euro und steigt um 1 Euro je GB. C ist waagrecht bei 15 Euro." };
const dreiB = (n, o = {}) => koord($("d1"), { ...DREI, geraden: DREI.geraden.slice(0, n), ...o });
kette($("a-drei"), [
  { frage: "Welche Gleichung gehört zu Tarif C, der Flatrate?", bild: () => dreiB(2, { nach: (add, P) => { add(gross(P(6.4, 3), "C fehlt noch im Bild", "t-z", "middle", 34)).style.strokeWidth = "9px"; } }), hilfen: ["C kostet immer 15 €. Die GB spielen keine Rolle.", "Darum kommt x in der Gleichung nicht vor."], antworten: [["y = 15x", false, "Dann würde jedes GB 15 € kosten."], ["y = 15", true, "Der Preis ist immer 15 €, darum steht kein x da. Die Gerade ist waagrecht. Jetzt ist sie auch im Bild."], ["y = x + 15", false, "Dann würde jedes GB noch 1 € extra kosten. Bei der Flatrate kommt nichts dazu."]] },
  ein({ frage: "Bei wie vielen GB kosten A und B gleich viel?", bild: () => dreiB(3), einheit: "GB", wert: 4, ok: "3x = x + 8, also 2x = 8 und x = 4. Bis dahin ist A der günstigste Tarif.", fehler: [{ wert: 5, text: "Bei 5 GB treffen sich A und C. Gefragt sind A und B." }, { wert: 7, text: "Bei 7 GB treffen sich B und C. Gefragt sind A und B." }, { wert: 12, text: "12 € ist der Preis. Die GB stehen unten." }, { wert: 8, text: "8 € ist der Startbetrag von B. Such die Stelle, an der sich A und B treffen." }, { wert: 2, text: "Du hast 3x und x zusammengezählt. Zieh auf beiden Seiten x ab." }], sonst: "Such im Bild die Stelle, an der sich A und B treffen. Lies unten ab.", hilfen: ["Gleichsetzen: 3x = x + 8.", "Auf beiden Seiten x weg: 2x = 8.", "8 : 2 = 4."] }),
  ein({ frage: "Die Flatrate C soll günstiger sein als A und auch günstiger als B. Mehr als wie viele GB musst du dafür im Monat brauchen?", bild: () => dreiB(3), vor: "mehr als", einheit: "GB", wert: 7, ok: "x + 8 = 15, also x = 7. Bis 4 GB ist A am günstigsten, von 4 bis 7 GB ist es B, danach C.", fehler: [{ wert: 5, text: "Ab 5 GB ist C günstiger als A. Aber B ist dort noch günstiger: 5 + 8 = 13 €." }, { wert: 4, text: "Bei 4 GB kosten A und B 12 €. C kostet 15 €, also mehr." }, { wert: 15, text: "15 € ist der Preis von C. Die GB stehen unten." }, { wert: 8, text: "Bei 8 GB ist C schon günstiger als B. Wo treffen sich B und C genau?" }], sonst: "Wo kreuzt C die Gerade, die davor am tiefsten liegt?", hilfen: ["Kurz bevor C am günstigsten wird, liegt B am tiefsten.", "Setz B und C gleich: x + 8 = 15.", "Auf beiden Seiten 8 weg: x = 7."],
    dann: () => spiel($("d1"), 4200, t => dreiB(3, { zone: weich(t, 2900, 900), zonen: [[0, 4, BL, "A", 1.5], [4, 7, GR, "B", 1.5], [7, 9, LE, "C", 1.5]], nach: (add, P) => { const u = 9 * weich(t, 300, 2500), f = x => Math.min(3 * x, x + 8, 15), k = [0, 4, 7, 9], q = k.filter(x => x < u).concat(u); if (u) add(el("polyline", { points: punkte(q.map(x => P(x, f(x)))), fill: "none", stroke: LI, "stroke-width": 12, "stroke-linejoin": "round", "stroke-linecap": "round" })); if (u === 9) add(gross([P(4.6, 0)[0], P(0, 5.2)[1]], "am günstigsten", "t-z", "middle", 36)); } })) })]);

/* Straße von der Seite: Haus, Lena zu Fuß, Ben auf dem Rad. b, l: Entfernung in m */
const person = (add, x, y, farbe, rad) => { const g = add(el("g", { transform: `translate(${x} ${y})`, fill: "none", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  g.innerHTML = rad ? `<g stroke="${TX}" stroke-width="4"><circle cx="-22" cy="-15" r="14"/><circle cx="22" cy="-15" r="14"/><path d="M-22-15L-6-36H14L22-15M-6-36L2-15H-22M14-36l-2-9h8"/></g><path d="M-6-42L4-64L14-46M-6-42L6-30L2-15" stroke="${farbe}"/><circle cx="8" cy="-78" r="10" fill="#f2c6a0" stroke="${farbe}" stroke-width="4"/>` : `<path d="M0-34L-11 0M0-34L11 0M0-34V-62M0-56L-12-40M0-56L13-44" stroke="${farbe}"/><circle cx="0" cy="-76" r="10" fill="#f2c6a0" stroke="${farbe}" stroke-width="4"/>`; };
/* 0 m ist die Haustür rechts am Haus. Ben startet davor, beim Einholen ist er knapp hinter Lena. */
const SX = m => 92 + m * 570 / 1400, BX = m => SX(m) + 36 - 78 * Math.min(m / 1000, 1);
function strasse(add, l, b, { frage = "", y = 190, namen = true } = {}) {
  add(rechteck(0, y, 720, 12, { fill: LE })); add(el("path", { d: `M12 ${y}v-64l40 -32l40 32v64z`, fill: "var(--tipp)", stroke: TX, "stroke-width": 4 })); add(rechteck(60, y - 44, 22, 44, { fill: LE }));
  person(add, SX(l), y, BL); person(add, BX(b), y, GR, true);
  if (namen) { const n = (x, t, f, a = "middle") => { const e = add(gross([x, y - 112], t, "", a, 34)); e.style.fill = f; }; if (Math.abs(l - b) > 150) { n(SX(l), "Lena", BL); n(BX(b), "Ben", GR); } else n(SX(l) - 20, "Ben und Lena", TX); }
  if (frage) add(gross([SX(1130), y - 48], frage, "t-z", "middle", 38));
}
const wegBild = f => { const add = leeren($("w1"), 340, "Eine Straße. Links steht das Haus. Ben fährt dort mit dem Rad los, 200 Meter in jeder Minute. Lena ist schon 600 Meter weiter und geht 80 Meter in jeder Minute. Gesucht ist, wann Ben sie einholt."); strasse(add, 600, 0, { frage: f }); const y = 226; add(linie([SX(0), y], [SX(600), y], { stroke: OR, "stroke-width": 5 })); for (const x of [0, 600]) add(linie([SX(x), y - 11], [SX(x), y + 11], { stroke: OR, "stroke-width": 5 })); add(gross([SX(300), y + 32], "600 m", "t-klein")); add(gross([14, 312], "Ben: 200 m pro min", "t-gut", "start", 34)); add(gross([706, 312], "Lena: 80 m pro min", "t-gross", "end", 34)); };
const WEG = { oben: 200, xm: 7, ym: 1400, dy: 200, zy: 54, xn: "x: Minuten", yn: "y: Meter von zu Hause", geraden: [{ m: 80, t: 600, name: ["Lena", 1.2, 0, -34] }, { m: 200, t: 0, farbe: GR, name: ["Ben", 2.4, 44, 14] }], titel: "Oben die Straße, darunter zwei Geraden für Lena und Ben. Sie schneiden sich in S(5|1000)." };
kette($("a-einholen"), [
  { frage: "Welche Gleichung gibt Lenas Entfernung von zu Hause an?", bild: () => wegBild("wann?"), hilfen: ["Als Ben losfährt (x = 0), ist Lena schon 600 m weit weg.", "In jeder Minute kommen 80 m dazu, also 80 mal x."], antworten: [["y = 80x", false, "Dann wäre Lena bei x = 0 noch zu Hause. Sie hat aber schon einen Vorsprung."], ["y = 600x + 80", false, "Dann würde Lena 600 m in jeder Minute gehen. Was kommt in jeder Minute dazu?"], ["y = 80x + 600", true, "Lena hat 600 m Vorsprung, das ist der Startwert. In jeder Minute kommen 80 m dazu. Ben startet bei 0, für ihn gilt y = 200x."]] },
  ein({ frage: "Nach wie vielen Minuten holt Ben sie ein? Lena: y = 80x + 600. Ben: y = 200x.", bild: () => wegBild("nach ? min"), einheit: "Minuten", wert: 5, ok: "Beim Einholen sind beide gleich weit von zu Hause weg: 200x = 80x + 600. Also 120x = 600 und x = 5.", fehler: [{ wert: 3, text: "In 3 Minuten fährt Ben 600 m. Aber Lena ist in dieser Zeit weitergegangen." }, { wert: 7.5, text: "600 : 80 ist die Zeit, die Lena für 600 m braucht. Setz die beiden Gleichungen gleich." }, { wert: 600 / 280, tol: .06, text: "Du hast 200x und 80x zusammengezählt. Zieh auf beiden Seiten 80x ab." }, { wert: 1000, text: "Das ist die Entfernung in Metern. Gefragt sind die Minuten." }], sonst: "Beim Einholen sind beide gleich weit von zu Hause weg. Setz gleich.", hilfen: ["Gleichsetzen: 200x = 80x + 600.", "Auf beiden Seiten 80x weg: 120x = 600.", "600 : 120 = 5."] }),
  ein({ frage: "Wie weit von zu Hause weg treffen sie sich?", bild: () => wegBild("5 min: ? m"), einheit: "m", wert: 1000, ok: "Ben: 200 · 5 = 1000. Probe bei Lena: 80 · 5 + 600 = 1000 ✓. Nach 5 Minuten treffen sie sich, 1000 m von zu Hause weg.", fehler: [{ wert: 400, text: "So weit ist Lena in diesen 5 Minuten gegangen. Die 600 m Vorsprung kommen dazu." }, { wert: 600, text: "Bei 600 m war Lena, als Ben losfuhr." }], sonst: "Setz 5 für x in eine der beiden Gleichungen ein.", hilfen: ["Nimm Ben: y = 200 · 5.", "200 · 5 = 1000."],
    dann: () => spiel($("w1"), 5200, t => { const x = 5 * weich(t, 300, 3300), da = x === 5; koord($("w1"), { ...WEG, zeit: t, ab: 3700, S: da ? [5, 1000, "S(5|1000)", 14, 40] : null, punkte: da ? [] : [[x, 80 * x + 600], [x, 200 * x, GR]], nach: add => strasse(add, 80 * x + 600, 200 * x, { y: 156 }) }); }) })]);

const EIS = (k, f) => vergleich($("b1"), { kopf: ["ohne Karte", "mit Karte"], zeilen: [["Karte, einmal", "0 €", k], ["jeder Besuch", "6 €", "4 €"]], frage: f });
kette($("a-rueck"), [
  ein({ frage: "Was kosten 15 Besuche ohne Karte?", bild: () => EIS("offen", "15 Besuche ohne Karte: ? €"), einheit: "€", wert: 90, auch: 30, ok: "15 · 6 = 90. Mit Karte sollen 15 Besuche auch 90 € kosten.", fehler: [{ wert: 60, text: "60 € kosten 15 Besuche zu je 4 €. Gefragt ist zuerst: ohne Karte." }, { wert: 21, text: "Du hast zusammengezählt. 15 Besuche kosten 15 mal 6 €." }], sonst: "15 Besuche, jeder kostet ohne Karte 6 €.", hilfen: ["Jeder Besuch kostet ohne Karte 6 €.", "15 · 6 = 90."] }),
  ein({ frage: "15 Besuche sollen auch mit Karte 90 € kosten. Wie teuer muss die Karte selbst sein?", bild: () => EIS("? €", "15 Besuche: beides 90 €"), einheit: "€", wert: 30, ok: "Die Besuche kosten mit Karte 15 · 4 = 60 €. Es fehlen 90 − 60 = 30 €. Mit Karte gilt also y = 4x + 30, ohne Karte y = 6x. Ab dem 16. Besuch lohnt sich die Karte.", fehler: [{ wert: 60, text: "60 € kosten die 15 Besuche mit Karte. Wie viel fehlt bis 90 €?" }, { wert: 90, text: "90 € kostet alles zusammen, Karte und Besuche." }, { wert: 2, text: "2 € spart man bei jedem Besuch. Es sind aber 15 Besuche." }, { wert: 86, text: "Du hast nur einen Besuch abgezogen. Es sind 15 Besuche zu je 4 €." }], sonst: "Was kosten die 15 Besuche mit Karte? Der Rest bis 90 € ist der Preis der Karte.", hilfen: ["Mit Karte kosten 15 Besuche 15 · 4 = 60 €.", "Bis 90 € fehlen 90 − 60 = 30 €."],
    dann: () => loesung("b1", { xm: 25, dx: 5, ym: 140, dy: 20, zy: 60, xn: "x: Besuche", yn: "y: Preis in €", geraden: [{ m: 6, t: 0, name: ["ohne", 6, 60, 12] }, { m: 4, t: 30, farbe: GR, name: ["mit", 3, -8, -40] }], S: [15, 90, "S(15|90)", 16, 38], zonen: [[15, 25, GR, "Karte\nlohnt sich", 38]], titel: "Zwei Geraden: ohne Karte y = 6x, mit Karte y = 4x + 30. Sie schneiden sich in S(15|90)." }) })]);

/* ---------- 7 Üben ---------- */
const PLAN = ["schnitt", "rueck", "ab", "lesen", "spar", "kerzen", "einholen"], zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const DINGE = [["Kajak leihen", "jede Stunde", "Stunden"], ["Billard spielen", "jede Stunde", "Stunden"], ["E-Scooter fahren", "jeder Kilometer", "Kilometer"], ["Bogenschießen", "jede Stunde", "Stunden"], ["Hüpfburg mieten", "jede Stunde", "Stunden"]];
const ORTE = ["Kletterhalle", "Trampolinhalle", "Zoo", "Kegelbahn"], IN = { Kletterhalle: "In einer Kletterhalle", Trampolinhalle: "In einer Trampolinhalle", Zoo: "In einem Zoo", Kegelbahn: "Auf einer Kegelbahn" };
/* Zahlen von den Seiten davor: beim Üben nicht noch einmal */
const SCHON = ["2,9,4,3", "1,10,3,2", "2,9,6,2", "2,15,5,3", "3,14,5,2", "2,12,4,2"];
let richtig = 0, nr = 0, fig = null;
/* Passendes Koordinatensystem zu zwei Geraden mit Schnittpunkt (x|y): a beginnt höher */
function passend(x, y, a, b, o = {}) {
  const [na, nb] = o.namen || ["A", "B"], xe = x * 1.45 + .5, sx = [1, 2, 5, 10].find(s => xe / s <= 9), xm = Math.ceil(xe / sx) * sx, oben = Math.max(a.t, b.t, y, a.m > 0 ? y * 1.15 : 0), s = [1, 2, 5, 10, 20, 50, 100, 200, 500].find(q => oben / q <= 9.5), n = Math.ceil(oben / s);
  return { xm, dx: sx, ym: n * s, dy: s, ly: n > 7 && s < 100 ? 2 * s : s, zy: 480 / n, geraden: [{ farbe: BL, ...a }, { farbe: GR, ...b }], S: [x, y, `S(${zahl(x)}|${zahl(y)})`, ...(a.m < 0 ? [16, -28] : [16, 40])], zonen: [[0, x, b.farbe || GR], [x, xm, a.farbe || BL]], legende: [na, nb], ...o };
}
/* Namen beim Üben: auf der freien Seite der Geraden, die obere bekommt ihren Namen darüber, die untere darunter */
const mitNamen = o => ({ ...o, nach: (add, P) => o.geraden.forEach((g, i) => { const x = o.S[0] * .38, q = P(x, g.m * x + g.t), links = (g.m > 0) === (i === 0), e = add(gross([q[0] + (links ? -8 : 14), q[1] + (i ? 24 : -20)], o.legende[i], "", links ? "end" : "start", 36)); e.style.fill = g.farbe; e.style.strokeWidth = "8px"; }) });
function ueben() {
  const alt = fig?.art, gefuehrt = nr < 3, art = PLAN[nr] || wuerfel(PLAN.filter(a => a !== alt)), svg = $("s7"), r = svg.closest(".rahmen"); nr++;
  $("ueb-neu").classList.remove("haupt"); laeufe.set(svg, (laeufe.get(svg) || 0) + 1); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove();
  let schritte, geg; const ende = (x, y, a, b, o) => () => loesung(svg, mitNamen(passend(x, y, a, b, o)));
  if (art === "schnitt" || art === "spar") {
    const [name, jede, pl] = wuerfel(DINGE); let m1, m2, t1, t2, x, d; do { m1 = zf(1, 4); d = zf(2, 4); x = zf(3, 8); t2 = zf(1, 9); m2 = m1 + d; t1 = t2 + d * x; } while (SCHON.includes(`${m1},${t1},${m2},${t2}`) || [m1, m2, t2, t1, d].includes(x) || t1 > 36 || m1 === t2);
    const y = m1 * x + t1, karte = f => () => TARIF(svg, t1, m1, t2, m2, jede, f);
    if (art === "schnitt") {
      geg = `${name}: x ist die Anzahl der ${pl}, y ist der Preis in €.${gefuehrt ? ` <span class="t3">${nw(`A: y = ${lin(m1, t1)}`)}</span>, <span class="tb">${nw(`B: y = ${lin(m2, t2)}`)}</span>` : ""}`;
      schritte = [ein({ frage: `Bei wie vielen ${pl === "Kilometer" ? "Kilometern" : pl} kosten beide Tarife gleich viel?`, bild: karte(`gleich viel bei ? ${pl === "Stunden" ? "Stunden" : "km"}`), vor: "x =", einheit: pl, wert: x, ok: `${nw(`${lin(m1, t1)} = ${lin(m2, t2)}`)}, also ${nw(`${d * x} = ${d}x`)} und x = ${x}.`, fehler: sauber([{ wert: d * x, text: `${d * x} = ${d}x stimmt. Teile noch durch ${d}.` }, { wert: y, text: `Das ist der Preis. Gefragt sind die ${pl}.` }, { wert: (t1 + t2) / d, text: `Die ${t2} muss auf beiden Seiten weg. Rechne ${t1} − ${t2}.` }, { wert: (t1 - t2) / (m1 + m2), tol: .05, text: `Du hast die x zusammengezählt. Zieh auf beiden Seiten ${mx(m1)} ab.` }, { wert: t1, text: "Das ist der Startbetrag von A. Gesucht ist die Stelle, an der beide gleich viel kosten." }, { wert: t2, text: "Das ist der Startbetrag von B. Gesucht ist die Stelle, an der beide gleich viel kosten." }], x), sonst: "Setz die beiden rechten Seiten gleich.", hilfen: [`Gleichsetzen: ${nw(`${lin(m1, t1)} = ${lin(m2, t2)}`)}.`, `Auf beiden Seiten ${mx(m1)} weg: ${nw(`${t1} = ${d}x + ${t2}`)}.`, `Auf beiden Seiten ${t2} weg: ${nw(`${d * x} = ${d}x`)}.`, `${d * x} : ${d} = ${x}.`] }),
        ein({ frage: `Was kosten ${x} ${pl}?`, bild: karte(`${x} ${pl} kosten ? €`), vor: "y =", einheit: "€", wert: y, ok: `In A: ${setz(m1, t1, x)} = ${y}. Probe in B: ${setz(m2, t2, x)} = ${y} ✓. Schnittpunkt: ${nw(`S(${x}|${y})`)}. Davor ist B günstiger, danach A.`, fehler: sauber([{ wert: m1 * x, text: `Der Startbetrag von ${t1} € fehlt noch.` }, { wert: m2 * x, text: `Der Startbetrag von ${t2} € fehlt noch.` }], y), sonst: `Setz ${x} für x in eine der beiden Gleichungen ein.`, hilfen: [`Nimm A: ${nw(`y = ${setz(m1, t1, x)}`)}.`, `${m1 * x} + ${t1} = ${y}.`], dann: ende(x, y, { m: m1, t: t1 }, { m: m2, t: t2 }, { xn: "x: " + pl, yn: "y: Preis in €" }) })];
    } else {
      let n; do { n = zf(1, x + 5); } while (Math.abs(n - x) < 2 || n === t2 || n === m1 || [m1 * n, m2 * n, d * Math.abs(n - x)].includes(Math.min(m1 * n + t1, m2 * n + t2))); const pa = m1 * n + t1, pb = m2 * n + t2, A = pa < pb, w = Math.min(pa, pb);
      geg = `${name}: Es gibt zwei Tarife. Du brauchst ${n} ${n === 1 ? pl.replace("Stunden", "Stunde") : pl} und nimmst den günstigeren Tarif.`;
      schritte = [ein({ frage: `Was kosten ${n} ${n === 1 ? pl.replace("Stunden", "Stunde") : pl} im günstigeren Tarif?`, bild: karte(`${n} ${n === 1 ? pl.replace("Stunden", "Stunde") : pl}, günstiger: ? €`), einheit: "€", wert: w, ok: `A: ${setz(m1, t1, n)} = ${pa}. B: ${setz(m2, t2, n)} = ${pb}. Tarif ${A ? "A" : "B"} ist günstiger. Beide Geraden schneiden sich bei x = ${x}, und ${n} liegt ${n < x ? "davor" : "danach"}.`, fehler: sauber([{ wert: Math.max(pa, pb), text: `So viel kostet es mit Tarif ${A ? "B" : "A"}. Der andere ist günstiger.` }, { wert: m1 * n, text: `Bei A fehlt noch der Startbetrag von ${t1} €.` }, { wert: m2 * n, text: `Bei B fehlt noch der Startbetrag von ${t2} €.` }, { wert: Math.abs(pa - pb), text: "Das ist der Unterschied. Gefragt ist der Preis im günstigeren Tarif." }], w), sonst: "Rechne beide Tarife aus und vergleich.", hilfen: [`Tarif A: ${setz(m1, t1, n)} = ${pa}.`, `Tarif B: ${setz(m2, t2, n)} = ${pb}.`, `Der kleinere Preis ist ${w} €.`],
        dann: () => { const o = mitNamen(passend(Math.max(x, n / 1.4), Math.max(y, w), { m: m1, t: t1 }, { m: m2, t: t2 }, { xn: "x: " + pl, yn: "y: Preis in €" })); loesung(svg, { ...o, S: [x, y, "S", 14, 36], ohneHilfslinien: true, zonen: [[0, x, GR], [x, o.xm, BL]], nach: mitNamen({ ...o, S: [x, y] }).nach, punkte: [[n, w, A ? BL : GR]] }); } })];
    }
  } else if (art === "rueck") {
    const ort = wuerfel(ORTE); let a, b, n; do { a = zf(3, 7); b = a + zf(2, 4); n = wuerfel([6, 8, 10, 12, 20]); } while (n === a || n === b || b === 2 * a); const t = (b - a) * n, g = b * n, karte = (f, k = "? €") => () => vergleich(svg, { kopf: ["ohne Karte", "mit Karte"], zeilen: [["Karte, einmal", "0 €", k], ["jeder Besuch", `${b} €`, `${a} €`]], frage: f });
    geg = `Rückwärts: ${IN[ort]} kostet jeder Besuch ${b} €, mit Karte nur ${a} €. Bei genau ${n} Besuchen sollen beide Wege gleich viel kosten.`;
    const s1 = ein({ frage: `Was kosten ${n} Besuche ohne Karte?`, bild: karte(`${n} Besuche ohne Karte: ? €`, "offen"), einheit: "€", wert: g, auch: t, ok: `${n} · ${b} = ${g}.`, fehler: sauber([{ wert: a * n, text: "Das kosten die Besuche mit Karte. Gefragt ist zuerst: ohne Karte." }, { wert: n + b, text: `${n} Besuche kosten ${n} mal ${b} €.` }], g, t), sonst: `${n} Besuche, jeder kostet ohne Karte ${b} €.`, hilfen: [`Jeder Besuch kostet ohne Karte ${b} €.`, `${n} · ${b} = ${g}.`] });
    const s2 = ein({ frage: "Wie teuer muss die Karte selbst sein?", bild: karte(`${n} Besuche: beides gleich viel`), einheit: "€", wert: t, ok: `Ohne Karte kosten ${n} Besuche ${n} · ${b} = ${g} €, mit Karte ${n} · ${a} = ${a * n} €. Es fehlen ${g} − ${a * n} = ${t} €.`, fehler: sauber([{ wert: a * n, text: "So viel kosten die Besuche mit Karte. Wie viel fehlt bis zum Preis ohne Karte?" }, { wert: g, text: "So viel kostet alles zusammen. Ein Teil davon sind die Besuche." }, { wert: b - a, text: `So viel spart man bei einem Besuch. Es sind aber ${n} Besuche.` }], t), sonst: `Was kosten ${n} Besuche ohne Karte, was mit Karte? Der Unterschied ist der Preis der Karte.`, hilfen: [...(gefuehrt ? [] : [`Ohne Karte: ${n} · ${b} = ${g} €.`]), `Mit Karte kosten die Besuche ${n} · ${a} = ${a * n} €.`, `${g} − ${a * n} = ${t}.`], dann: ende(n, g, { m: a, t, farbe: GR }, { m: b, t: 0, farbe: BL }, { xn: "x: Besuche", yn: "y: Preis in €", namen: ["mit", "ohne"] }) });
    schritte = gefuehrt ? [s1, s2] : [s2];
  } else if (art === "ab") {
    const ort = wuerfel(ORTE); let a, d, K; do { a = zf(2, 4); d = wuerfel([3, 3, 7]); K = wuerfel([16, 20, 22, 25, 32, 40, 50]); } while (K % d === 0 || (K === 20 && d === 3) || K / d > 14 || K / d < 2); const b = a + d, w = Math.ceil(K / d), x = rund(K / d, 1), v = w - 1, karte = f => () => vergleich(svg, { kopf: ["ohne Karte", "mit Karte"], zeilen: [["Karte, einmal", "0 €", `${K} €`], ["jeder Besuch", `${b} €`, `${a} €`]], frage: f });
    geg = `${IN[ort]} kostet jeder Besuch ${b} €. Mit einer Karte für einmal ${K} € kostet jeder Besuch nur ${a} €.`;
    const h = [`Gleichsetzen: ${nw(`${b}x = ${a}x + ${K}`)}.`, `Auf beiden Seiten ${a}x weg: ${nw(`${d}x = ${K}`)}.`, `${K} : ${d} ≈ ${zahl(x)}.`];
    const s1 = ein({ frage: "x ist die Anzahl der Besuche. Setz beide Preise gleich. Wie groß ist x? Runde auf eine Stelle nach dem Komma, noch nicht auf ganze Besuche.", bild: karte("gleich viel bei x = ?"), vor: "x ≈", wert: x, tol: .06, auch: w, ok: `${b}x = ${a}x + ${K}, also ${d}x = ${K} und x ≈ ${zahl(x)}.`, fehler: sauber([{ wert: K, text: `${d}x = ${K} stimmt. Teile noch durch ${d}.` }, { wert: K / (a + b), tol: .06, text: `Du hast ${b}x und ${a}x zusammengezählt. Zieh auf beiden Seiten ${a}x ab.` }, { wert: K / b, tol: .06, text: `Auch mit Karte kostet jeder Besuch noch ${a} €.` }], x, w), sonst: `Ohne Karte: ${b}x. Mit Karte: ${a}x + ${K}. Setz gleich.`, hilfen: h });
    const s2 = ein({ frage: "Ab wie vielen Besuchen ist die Karte zum ersten Mal günstiger?", bild: karte("Karte günstiger ab ? Besuchen"), einheit: "Besuche", wert: w, ok: `${v} Besuche: ohne Karte ${b * v} €, mit Karte ${a * v + K} €. ${w} Besuche: ohne Karte ${b * w} €, mit Karte ${a * w + K} €.`, fehler: sauber([{ wert: v, text: `Rechne nach: ${v} Besuche kosten ohne Karte ${b * v} €, mit Karte ${a * v + K} €.` }, { wert: K / d, tol: .06, text: "Es gibt nur ganze Besuche. Welche ganze Zahl kommt danach?" }, { wert: w + 1, text: "Da ist die Karte günstiger. Aber gilt das einen Besuch vorher auch schon?" }], w), sonst: `Rechne aus, wann beide gleich viel kosten. Nimm die nächste ganze Zahl.`, hilfen: [...(gefuehrt ? [] : h), `Die erste ganze Zahl nach ${zahl(x)} ist ${w}.`],
      dann: () => spiel(svg, 1900, t => tabelle(svg, { kopf: ["Besuche", "ohne Karte", "mit Karte"], xs: [v, w, w + 1], a: [v, w, w + 1].map(q => `${b * q} €`), b: [v, w, w + 1].map(q => `${a * q + K} €`), hell: 1, t, text: t > 900 ? "Karte günstiger" : " " })) });
    schritte = gefuehrt ? [s1, s2] : [s2];
  } else if (art === "lesen") {
    let m1, m2, x, y, t1, t2; do { m1 = wuerfel([-1, -2, 1, .5]); m2 = wuerfel([1, 2, 3]); x = zf(2, 5); y = zf(3, 8); t1 = y - m1 * x; t2 = y - m2 * x; } while (m2 <= m1 || t1 > 10 || t1 < 0 || t2 < 0 || t1 % 1 || x === y || [t1, t2].includes(x) || [t1, t2].includes(y) || (m1 === .5 && m2 === 1));
    const wo = m1 < 0 ? [0, 52] : [16, 38], o = { xm: 7, ym: 10, zy: 50, geraden: [{ m: m1, t: t1 }, { m: m2, t: t2, farbe: GR }], ohneHilfslinien: true, titel: `Zwei Geraden in einem Koordinatensystem. Die eine beginnt bei ${t1}, die andere bei ${t2}. Gesucht ist ihr Schnittpunkt S.` };
    geg = "Zwei Geraden schneiden sich im Punkt S."; const st = [{ wert: t1, text: `Bei ${t1} beginnt eine Gerade an der y-Achse. S ist die Stelle, an der sich beide treffen.` }, { wert: t2, text: `Bei ${t2} beginnt eine Gerade an der y-Achse. S ist die Stelle, an der sich beide treffen.` }];
    schritte = [{ frage: "Lies den Schnittpunkt S ab. Schreib zuerst x, dann y.", bild: () => koord(svg, { ...o, S: [x, y, "S", ...wo] }), nach: ")", felder: [{ vor: "S(", name: "S, erste Zahl", wert: x, fehler: sauber([{ wert: y, text: "Du hast x und y vertauscht. Zuerst kommt die Zahl, die du unten abliest." }, ...st], x), sonst: "Geh von S gerade nach unten. Welche Zahl steht dort?" }, { vor: "|", name: "S, zweite Zahl", wert: y, fehler: sauber([{ wert: x, text: "Du hast x und y vertauscht. Die zweite Zahl liest du links ab." }, ...st], y), sonst: "Geh von S gerade nach links. Welche Zahl steht dort?" }],
      ok: `${x} nach rechts, ${y} nach oben: ${nw(`S(${x}|${y})`)}.`, hilfen: [`Geh von S gerade nach unten: Dort steht ${x}. Das ist x.`, `Geh von S gerade nach links: Dort steht ${y}. Das ist y.`], dann: () => loesung(svg, { ...o, ohneHilfslinien: false, S: [x, y, `S(${x}|${y})`, ...wo] }) }];
  } else if (art === "kerzen") {
    let a, b, x, h, k, y; do { b = zf(1, 2); a = b + zf(1, 2); x = zf(2, 6); y = zf(4, 9); h = y + a * x; k = y + b * x; } while ([a, b, y, h - k].includes(x) || [a * x, b * x].includes(y) || h > 28); const D = h - k, e = a - b, karte = f => () => vergleich(svg, { kopf: ["Kerze A", "Kerze B"], zeilen: [["am Anfang", `${h} cm`, `${k} cm`], ["jede Stunde", `−${a} cm`, `−${b} cm`]], frage: f });
    geg = `Zwei Kerzen werden gleichzeitig angezündet. Kerze A ist ${h} cm hoch und wird jede Stunde ${a} cm kürzer. Kerze B ist ${k} cm hoch und wird jede Stunde ${b} cm kürzer.`;
    schritte = [ein({ frage: "Nach wie vielen Stunden sind beide Kerzen gleich hoch?", bild: karte("gleich hoch nach ? Stunden"), einheit: "Stunden", wert: x, ok: `A ist am Anfang ${D} cm höher und verliert jede Stunde ${e} cm mehr als B. ${D} : ${e} = ${x}.`, fehler: sauber([{ wert: D, text: `So viele cm ist A am Anfang höher. Jede Stunde holt B ${e} cm auf.` }, { wert: y, text: "So hoch sind sie dann. Gefragt sind die Stunden." }, { wert: D / (a + b), tol: .05, text: "Beide werden kürzer. Rechne aus, wie viel A in jeder Stunde mehr verliert als B." }], x), sonst: `Setz gleich: ${nw(`${h} − ${mx(a)} = ${k} − ${mx(b)}`)}.`, hilfen: [`A ist am Anfang ${h} − ${k} = ${D} cm höher.`, `A verliert jede Stunde ${a} − ${b} = ${e} cm mehr als B.`, `${D} : ${e} = ${x}.`] }),
      ein({ frage: "Wie hoch sind beide Kerzen dann?", bild: karte(`nach ${x} Stunden: ? cm`), einheit: "cm", wert: y, ok: `A: ${h} − ${a} · ${x} = ${y}. Probe bei B: ${k} − ${b} · ${x} = ${y} ✓.`, fehler: sauber([{ wert: a * x, text: "So viel ist von A abgebrannt. Wie viel ist noch übrig?" }, { wert: b * x, text: "So viel ist von B abgebrannt. Wie viel ist noch übrig?" }, { wert: h + a * x, text: "Die Kerze wird kürzer, nicht länger." }], y), sonst: "Wie viel brennt in dieser Zeit von A ab? Wie viel bleibt übrig?", hilfen: [`Von A brennen ${x} · ${a} = ${a * x} cm ab.`, `${h} − ${a * x} = ${y}.`], dann: ende(x, y, { m: -a, t: h }, { m: -b, t: k }, { xn: "x: Stunden", yn: "y: Höhe in cm", zonen: [] }) })];
  } else {
    let v, V, x; do { v = wuerfel([60, 70, 80, 90]); V = wuerfel([180, 210, 240, 260]); x = zf(2, 8); } while ((V - v) * x > 1100 || (V - v) * x % 50 || V === 2 * v); const D = V - v, t = D * x, y = V * x, karte = f => () => vergleich(svg, { kopf: ["zu Fuß", "mit Rad"], zeilen: [["Vorsprung", `${t} m`, "0 m"], ["jede Minute", `${v} m`, `${V} m`]], frage: f });
    geg = `Tarek geht zu Fuß, ${v} m in jeder Minute. Er ist ${t} m voraus, da fährt Mia mit dem Rad los, ${V} m in jeder Minute.`;
    schritte = [ein({ frage: "Nach wie vielen Minuten holt Mia ihn ein?", bild: karte("eingeholt nach ? Minuten"), einheit: "Minuten", wert: x, ok: `${nw(`${V}x = ${v}x + ${t}`)}, also ${nw(`${D}x = ${t}`)} und x = ${x}.`, fehler: sauber([{ wert: t / V, tol: .06, text: `So lange braucht Mia für ${t} m. In dieser Zeit geht Tarek aber weiter.` }, { wert: t / (v + V), tol: .06, text: `Du hast ${V} und ${v} zusammengezählt. Beide sind in dieselbe Richtung unterwegs, also abziehen.` }, { wert: t / v, tol: .06, text: "So lange braucht Tarek für seinen Vorsprung. Setz die beiden Wege gleich." }, { wert: y, text: "Das ist die Entfernung in m. Gefragt sind die Minuten." }], x), sonst: "Beim Einholen sind beide gleich weit gekommen. Setz die beiden Wege gleich.", hilfen: [`Mia: ${nw(`y = ${V}x`)}. Tarek: ${nw(`y = ${v}x + ${t}`)}. Gleichsetzen: ${nw(`${V}x = ${v}x + ${t}`)}.`, `Auf beiden Seiten ${v}x weg: ${nw(`${D}x = ${t}`)}.`, `${t} : ${D} = ${x}.`] }),
      ein({ frage: "Wie viele Meter ist Mia bis dahin gefahren?", bild: karte("Mia ist ? m gefahren"), einheit: "m", wert: y, ok: `${V} · ${x} = ${y}. Probe bei Tarek: ${v} · ${x} + ${t} = ${y} ✓.`, fehler: sauber([{ wert: v * x, text: "So weit ist Tarek in dieser Zeit gegangen." }, { wert: t, text: "So groß war der Vorsprung am Anfang." }], y), sonst: `Mia fährt ${V} m in jeder Minute, ${x} Minuten lang.`, hilfen: [`${x} Minuten, jede Minute ${V} m.`, `${x} · ${V} = ${y}.`], dann: ende(x, y, { m: v, t }, { m: V, t: 0 }, { xn: "x: Minuten", yn: "y: Weg in m", zonen: [], namen: ["Tarek", "Mia"] }) })];
  }
  fig = { art, hilfe: false }; $("ueb-gegeben").innerHTML = fest(geg);
  const letzte = schritte.at(-1); schritte.forEach(s => { const d = s.dann; s.offen = true; s.dann = (v, stufe) => { fig.hilfe ||= stufe >= s.hilfen.length; d?.(); if (s !== letzte) return;
    if (fig.hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); }; });
  kette($("a-ueben"), schritte);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => $("a-ueben").loesung(); // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn, Ende ---------- */
TARIF("f1", 12, 2, 2, 4, "jede Stunde", "Wo steckt der Fehler?");
erwisch([["2x + 12 = 4x + 2", "Diese Zeile stimmt. Er hat beide Tarife gleichgesetzt."], ["10 = 2x, also x = 5", "Diese Zeile stimmt. Auf beiden Seiten 2x und 2 weg, dann durch 2."], ["y = 2 · 5 + 12 = 22. Der Schnittpunkt ist S(5|22).", "Diese Zeile stimmt. Probe in B: 4 · 5 + 2 = 22."], ["Bei 3 Stunden bin ich vor dem Schnittpunkt. Also ist Tarif A günstiger.", null], ["Mit Tarif A bezahle ich 2 · 3 + 12 = 18 €.", "Das ist richtig gerechnet. Aber schon vorher stimmt eine Zeile nicht."]].map(([t, r]) => [fest(t), r]),
  { richtig: { 4: "Bei 3 Stunden bin ich vor dem Schnittpunkt. Also ist Tarif B günstiger.", 5: 0 }, tipp: "Vergleich die beiden Preise für 3 Stunden.", ok: "Vor dem Schnittpunkt ist Tarif B günstiger, denn B hat den kleineren Startbetrag. Tarif A lohnt sich erst nach 5 Stunden." });
const F2 = f => TARIF("f2", 12, 2, 2, 4, "jede Stunde", f);
kette($("a-erwisch"), [ein({ frage: "Was kosten 3 Stunden im günstigeren Tarif?", bild: () => F2("3 Stunden, günstiger: ? €"), einheit: "€", wert: 14, ok: "Tarif A: 2 · 3 + 12 = 18. Tarif B: 4 · 3 + 2 = 14. B ist 4 € günstiger.", fehler: [{ wert: 18, text: "18 € kosten 3 Stunden mit Tarif A. Rechne auch Tarif B aus und vergleich." }, { wert: 12, text: "Der Startbetrag von 2 € fehlt noch." }, { wert: 22, text: "22 € kosten 5 Stunden. Er braucht nur 3." }, { wert: 4, text: "4 € spart er. Gefragt ist, was er bezahlt." }], sonst: "Rechne beide Tarife für 3 Stunden aus und vergleich.", hilfen: ["Rechne beide Tarife für 3 Stunden aus und vergleich.", "Tarif A: 2 · 3 + 12 = 18.", "Tarif B: 4 · 3 + 2 = 14. Das ist weniger."],
  dann: () => loesung("f2", { xm: 8, ym: 30, dy: 5, zy: 76, xn: "x: Stunden", yn: "y: Preis in €", geraden: [{ m: 2, t: 12, name: ["A", 7.6, 0, 44] }, { m: 4, t: 2, farbe: GR, name: ["B", 1.2, 36, 14] }], S: [5, 22, "S(5|22)", 18, 38], punkte: [[3, 18], [3, 14, GR]], zonen: [[0, 5, GR, "B ist günstiger", 27.5], [5, 8, BL, "A ist\ngünstiger", 7]], titel: "Zwei Geraden. Sie schneiden sich in S(5|22). Bei 3 Stunden liegt B tiefer." }) })]);

const SZ = o => kopierer($("sz"), { karte: true, n: 40, ...o }); SZ({ zeilen: [["Bisher:"], ["40 Kopien"]] });
let endLauf = 0;
async function lohntSich() {
  const n = ++endLauf, alt = () => n !== endLauf || !$("sz").getBoundingClientRect().height, sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = !t; }, r = $("sz").closest(".rahmen"), schluss = "„6 Cent gespart!“", z = k => [[`${k} Kopien`], [`mit: ${eur(rund(4 + .03 * k))}`, HELL], [`ohne: ${eur(rund(.1 * k))}`, BLAU]];
  $("ende-titel").textContent = "Die Karte hat sich gelohnt."; $("ende-lage").hidden = true; $("ende-rest").hidden = false; r.classList.add("klebt"); $("sz").setAttribute("aria-label", "Der Kopierer druckt weiter bis 58 Kopien. Mit Karte kostet das 5,74 Euro, ohne Karte wären es 5,80 Euro. Der Professor steht im Papier und freut sich.");
  if (!ruhig && !r.querySelector(".ecke")) { r.insertAdjacentHTML("beforeend", `<div class="ecke"><button type="button" class="rund" aria-label="Noch mal ansehen" title="Noch mal ansehen">${symbol("arrow-clockwise")}</button></div>`); r.querySelector(".ecke button").onclick = lohntSich; }
  if (ruhig) { SZ({ n: 58, wie: "stolz", zeilen: z(58) }); return sag(schluss); }
  sag(""); SZ({ zeilen: z(40) }); await warte(1200); if (alt()) return;
  await druckt($("sz"), 40, 57, 3600, alt, k => ({ zeilen: z(k), gesicht: k > 48 })); if (alt()) return;
  SZ({ n: 57, gesicht: true, zeilen: z(57) }); sag("„Bei 57 fehlt noch 1 Cent!“"); await warte(2200); if (alt()) return; sag("");
  await druckt($("sz"), 57, 58, 900, alt, k => ({ zeilen: z(k), gesicht: true })); if (alt()) return;
  await verlauf(1500, u => SZ({ n: 58, wie: "stolz", zeilen: z(58), hoch: 26 * Math.abs(Math.sin(u * 3 * Math.PI)) * (1 - u) }), alt); if (alt()) return; SZ({ n: 58, wie: "stolz", zeilen: z(58) }); sag(schluss);
}
kette($("a-ende"), [
  { frage: "x ist die Anzahl der Kopien, y der Preis in Cent. Welche Gleichungen passen?", hilfen: ["Rechne alles in Cent: 4 € sind 400 Cent.", "Ohne Karte gibt es keinen Startbetrag: 10 Cent mal x.", "Mit Karte: 3 Cent mal x, dazu einmal 400 Cent."], antworten: [
    ["ohne: y = 10x, mit: y = 3x + 4", false, "4 sind Euro, 3 sind Cent. Die 4 € musst du auch in Cent schreiben."], ["ohne: y = 10x, mit: y = 400x + 3", false, "Dann würde er für jede Kopie eine neue Karte kaufen."], ["ohne: y = 10x, mit: y = 3x + 400", true, "Jede Kopie kostet ohne Karte 10 Cent. Mit Karte sind es 3 Cent, dazu einmal 400 Cent."], ["ohne: y = 10x, mit: y = 3x", false, "Hier fehlt der Preis für die Karte."]] },
  ein({ frage: "Setz gleich: 10x = 3x + 400. Wie groß ist x? Runde auf eine Stelle nach dem Komma, noch nicht auf ganze Kopien.", vor: "x ≈", wert: 57.1, tol: .06, auch: 58, ok: "Auf beiden Seiten 3x weg: 7x = 400. Also x = 400 : 7 ≈ 57,1.", fehler: [{ wert: 400 / 13, tol: .1, text: "Du hast 10x und 3x zusammengezählt. Zieh auf beiden Seiten 3x ab." }, { wert: 40, text: "Bei 40 Kopien kosten die Kopien ohne Karte so viel wie die Karte allein. Mit Karte kommen aber noch 3 Cent pro Kopie dazu." }, { wert: 400, text: "7x = 400 stimmt. Teile noch durch 7." }, { wert: 57, tol: .03, text: "Fast. Runde auf eine Stelle nach dem Komma." }, { wert: 400 / 3, tol: .1, text: "Zieh zuerst auf beiden Seiten 3x ab. Dann steht links 7x." }], sonst: "Zieh auf beiden Seiten 3x ab. Teile dann.", hilfen: ["Auf beiden Seiten 3x weg: 7x = 400.", "400 : 7 = 57,14…, gerundet 57,1."] }),
  ein({ frage: "Bei welcher Kopienzahl insgesamt lohnt sich die Karte zum ersten Mal?", einheit: "Kopien", wert: 58, ok: "57 Kopien: mit Karte 5,71 €, ohne 5,70 €. 58 Kopien: mit Karte 5,74 €, ohne 5,80 €.", fehler: [{ wert: 57, text: "57 liegt noch vor 57,1. Mit Karte: 57 · 3 + 400 = 571 Cent. Ohne: 570 Cent." }, { wert: 57.1, tol: .06, text: "Es gibt nur ganze Kopien. Welche ganze Zahl kommt danach?" }, { wert: 18, text: "18 Kopien fehlen ihm noch. Gefragt ist, wie viele es insgesamt sind." }, { wert: 59, text: "Bei 59 ist die Karte günstiger. Aber gilt das vorher auch schon?" }], sonst: "Welche ganze Zahl kommt gleich nach 57,1?", hilfen: ["Vor 57,1 ist die Karte noch teurer, danach günstiger.", "Die erste ganze Zahl nach 57,1 ist 58."], dann: lohntSich })]);
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-film", { satz: "„Noch nicht gelohnt. Aber Schmierpapier habe ich jetzt genug.“" });
nachHilfe("a-einholen", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen" });
starten();

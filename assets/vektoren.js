"use strict";
/* Lektion Vektoren: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: x (rechts, links) orange, y (oben, unten) blau, erster Pfeil grün, zweiter Pfeil und Gesuchtes lila. */
const OR = "var(--klein)", BL = "var(--gross)", GR = "var(--gut)", LI = "var(--z)", TX = "var(--text)", LE = "var(--leise)";
const KL = { [OR]: "t-klein", [BL]: "t-gross", [GR]: "t-gut", [LI]: "t-z", [TX]: "" };
const kl = n => n < 0 ? `(${zahl(n)})` : zahl(n);
/* Schreibweisen im Text: Spaltenvektor, Pfeil über dem Namen, Punkt */
const sp = (x, y) => { const t = n => typeof n === "number" ? zahl(n) : n; return `<span class="spalte" role="img" aria-label="Vektor: oben ${t(x)}, unten ${t(y)}"><i>${t(x)}</i><i>${t(y)}</i></span>`; };
const vk = (n, k = "") => `<span class="vek ${k}" role="img" aria-label="Vektor ${n}">${n}</span>`;
const pt = (n, [x, y]) => `${n}(${zahl(x)}|${zahl(y)})`;
const nw = t => `<span class="nowrap">${t}</span>`, zeileF = (...t) => `<span class="formel">${t.join(" ")}</span>`;
document.querySelectorAll("[data-spalte]").forEach(e => { e.outerHTML = sp(...e.dataset.spalte.split(" ").map(Number)); });
document.querySelectorAll("[data-v]").forEach(e => { e.outerHTML = vk(e.dataset.v, e.className); });
/* Rechnungen nicht an unschönen Stellen umbrechen */
const fest = t => String(t).replace(/\|(?=−)/g, "|\u2060").replace(/([\d)²]) ([·:+−]) (?=[\d(−√])/g, "$1\u00a0$2\u00a0").replace(/ = (?=[\d(−√])/g, " =\u00a0").replace(/(\d) (?=(?:km|LE|FE|Kästchen)\b)/g, "$1\u00a0");

/* ---------- Zeichnen ---------- */
const txt = (add, p, t, f = TX, px = 30, an = "middle") => { const e = schrift(p, t, KL[f] ?? "", an); e.style.fontSize = px + "px"; e.style.strokeWidth = "8px"; return add(e); };
const breitVon = (t, px = 30) => String(t).length * px * .56;
/* Koordinatensystem oder nur Kästchen. x, y: von bis. karo: 0 bis 1. zahlen: Zahlen an den Achsen. grund: Farbe der Fläche */
function netz(svg, { x: [x0, x1], y: [y0, y1], karo = 1, achsen = true, zahlen = true, ohne = [], ohneY = ohne, rand = 28, grund = null, linien = LE }) {
  const m = (720 - 2 * rand) / (x1 - x0), H = Math.round((y1 - y0) * m + 2 * rand), P = (x, y) => [rand + (x - x0) * m, rand + (y1 - y) * m];
  svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren(); const add = e => (svg.append(e), e);
  if (grund) add(el("rect", { width: 720, height: H, fill: grund }));
  if (karo) { let d = ""; for (let i = x0; i <= x1; i++) d += `M${P(i, y0)}L${P(i, y1)}`; for (let i = y0; i <= y1; i++) d += `M${P(x0, i)}L${P(x1, i)}`; add(el("path", { d, stroke: linien, "stroke-width": 1.5, opacity: .42 * karo, fill: "none" })); }
  if (achsen) {
    const s = { stroke: TX, "stroke-width": 3.5 }, O = P(0, 0), r = rand - 5, a = [P(x0, 0)[0] - r, P(x1, 0)[0] + r], b = [P(0, y0)[1] + r, P(0, y1)[1] - r];
    add(linie([a[0], O[1]], [a[1] - 6, O[1]], s)); add(linie([O[0], b[0]], [O[0], b[1] + 6], s));
    add(el("path", { d: `M${a[1]} ${O[1]}l-15 -8v16zM${O[0]} ${b[1]}l-8 15h16z`, fill: TX }));
    const nah = m < 50 ? 2 : 1;
    const zg = el("g"), za = e => (zg.append(e), e); if (zahlen) { queueMicrotask(() => { if (O && svg.contains(zg)) svg.append(zg); }); add(zg); for (let i = x0; i <= x1; i++) if (i && i % nah === 0 && i < x1 && !ohne.includes(i)) txt(za, [P(i, 0)[0] - (i < 0 ? 5 : 0), O[1] + 22], zahl(i), TX, 25); for (let i = y0; i <= y1; i++) if (i && i % nah === 0 && i < y1 && !ohneY.includes(i)) txt(za, [O[0] - 13, P(0, i)[1]], zahl(i), TX, 25, "end"); }
    txt(add, [a[1] - 12, O[1] + 26], "x", TX, 28); txt(add, [O[0] + 24, b[1] + 12], "y", TX, 28);
  }
  return { add, P, m, H, svg };
}
/* Pfeil von A nach B (Bildpunkte). u: so weit ist er gewachsen. name: steht neben der Mitte, seite: +1 oder −1 */
function pfeilV(add, A, B, { f = GR, w = 8, u = 1, name = null, seite = 1, strich = null, op = 1, weg = 34 } = {}) {
  if (u <= 0) return; const E = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], l = Math.hypot(E[0] - A[0], E[1] - A[1]); if (l < 2) return;
  const e = [(E[0] - A[0]) / l, (E[1] - A[1]) / l], n = [-e[1], e[0]], k = Math.min(28, l * .8), h = k * .42, z = [E[0] - e[0] * k, E[1] - e[1] * k];
  const g = add(el("g", { opacity: op }));
  g.append(linie(A, [E[0] - e[0] * k * .8, E[1] - e[1] * k * .8], { stroke: f, "stroke-width": w, "stroke-linecap": "butt", ...(strich ? { "stroke-dasharray": strich } : {}) }), el("polygon", { points: punkte([E, [z[0] + n[0] * h, z[1] + n[1] * h], [z[0] - n[0] * h, z[1] - n[1] * h]]), fill: f }));
  if (name && u === 1) vname(add, [(A[0] + B[0]) / 2 + n[0] * weg * seite, (A[1] + B[1]) / 2 + n[1] * weg * seite + 3], name, f);
  return g;
}
/* Name mit Pfeil darüber */
function vname(add, p, t, f = TX, px = 32) {
  const b = Math.max(18, t.length * px * .62), y = p[1] - px * .62, g = add(el("g")), d = `M${p[0] - b / 2} ${y}h${b}m-8 -5l8 5l-8 5`;
  g.append(el("path", { d, fill: "none", stroke: "var(--papier)", "stroke-width": 8 })); txt(e => (g.append(e), e), p, t, f, px); g.append(el("path", { d, fill: "none", stroke: f, "stroke-width": 3 })); return g;
}
/* Punkt mit Namen. r: Richtung, in der der Name steht. Der Name bleibt im Bild. */
function punktN(add, p, t, r = [0, -1], f = TX, px = 30, H = 1e4) {
  add(el("circle", { cx: p[0], cy: p[1], r: 9, fill: f, stroke: "var(--papier)", "stroke-width": 2 })); if (!t) return;
  const l = Math.hypot(...r) || 1, e = [r[0] / l, r[1] / l], an = e[0] > .4 ? "start" : e[0] < -.4 ? "end" : "middle", b = breitVon(t, px);
  let x = p[0] + e[0] * 19, y = p[1] + e[1] * 30; const li = an === "start" ? x : an === "end" ? x - b : x - b / 2; x += Math.max(0, 8 - li) - Math.max(0, li + b - 712); y = Math.min(Math.max(y, 20), H - 18);
  return txt(add, [x, y], t, f, px, an);
}
/* Spaltenvektor im Bild, Mitte bei p */
function spalteB(add, p, x, y, px = 32) {
  const b = Math.max(String(zahl(x)).length, String(zahl(y)).length) * px * .33 + 12, h = px * 1.15, g = add(el("g")), a = e => (g.append(e), e);
  g.append(el("rect", { x: p[0] - b - 10, y: p[1] - h, width: 2 * b + 20, height: 2 * h, rx: 8, fill: "var(--papier)", opacity: .9 }));
  txt(a, [p[0], p[1] - px * .54], zahl(x), OR, px); txt(a, [p[0], p[1] + px * .56], zahl(y), BL, px);
  g.append(el("path", { d: `M${p[0] - b + 4} ${p[1] - h + 3}q-13 ${h - 3} 0 ${2 * h - 6}M${p[0] + b - 4} ${p[1] - h + 3}q13 ${h - 3} 0 ${2 * h - 6}`, fill: "none", stroke: TX, "stroke-width": 3 })); return g;
}
/* Die beiden Wege vom Fuß zur Spitze: erst zur Seite, dann hoch oder runter, u: 0 bis 2 */
function wege(add, P, [ax, ay], [bx, by], u = 2, namen = true) {
  const s = { "stroke-width": 7, "stroke-linecap": "butt" }, A = P(ax, ay), E = P(bx, ay), B = P(bx, by), x = Math.min(u, 1), y = Math.max(u - 1, 0);
  if (x > 0) add(linie(A, misch(A, E, x), { ...s, stroke: OR })); if (y > 0) add(linie(E, misch(E, B, y), { ...s, stroke: BL }));
  if (!namen) return; const dx = bx - ax, dy = by - ay;
  if (x === 1) txt(add, [(A[0] + E[0]) / 2, A[1] + (dy > 0 ? 28 : -26)], `${Math.abs(dx)} nach ${dx > 0 ? "rechts" : "links"}`, OR, 28);
  if (y === 1) { const t = `${Math.abs(dy)} nach`, w = dy > 0 ? "oben" : "unten", re = dx > 0, q = [E[0] + (re ? 16 : -16), (E[1] + B[1]) / 2]; txt(add, [q[0], q[1] - 16], t, BL, 28, re ? "start" : "end"); txt(add, [q[0], q[1] + 16], w, BL, 28, re ? "start" : "end"); }
}

/* ---------- Aufgaben: Zahl, Spaltenvektor, Punkt, Antippen, Auswahl ---------- */
/* Gemeinsamer Kasten mit Rückmeldung und Hilfe */
function rahmenBau(ziel, t, innen) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${t.kopf ? `<span class="schritt">${t.kopf}</span>` : ""}${fest(t.frage)}</p>${innen}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), hilfen = t.hilfen || [], o = { box, aus, versuche: 0, stufe: 0, zu: false };
  o.zeig = (html, art = "hinweis") => { aus.className = "antwort " + art; aus.innerHTML = fest(html); inSicht(aus); };
  o.text = () => hilfen.slice(0, o.stufe).map(z => `<p>${z}</p>`).join("");
  o.mehr = () => { o.stufe = Math.min(o.stufe + 1, hilfen.length); if (o.stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  if (h) h.onclick = () => { o.mehr(); o.zeig(o.text()); };
  o.falsch = s => { o.versuche++; let z = `<p>${s}</p>`; if (o.versuche >= 2 && hilfen.length) { o.mehr(); z += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + o.text(); } o.zeig(z); };
  o.gut = s => { o.zu = true; box.classList.add("geloest"); if (h) h.hidden = true; const k = box.querySelector(".haupt"); if (k) k.hidden = true; o.zeig(`<p><strong>Richtig.</strong> ${s}</p>`, "ok"); if (!t.offen) geloest(ziel, aus); t.dann?.(o.versuche, o.stufe); };
  return o;
}
const KNOEPFE = `<button class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>`;
/* art: "zahl", "spalte" oder "punkt". soll: Zahl oder [x, y]. fehler: [[Wert, Text]] oder [[x, y, Text]], null heißt beliebig. vor: steht vor dem Feld */
function eingabe(ziel, t) {
  const zwei = t.art !== "zahl", soll = [].concat(t.soll), feld = (k, n) => `<input type="text" inputmode="decimal" autocomplete="off" class="${k}" ${k ? `placeholder="${k}"` : ""} aria-label="${n}">`, minus = zwei || t.minus ? '<button type="button" class="minus" aria-label="Minus einfügen oder wegnehmen">−</button>' : "";
  const mitte = t.art === "spalte" ? `<span class="vfeld">${t.vor ? `${t.vor} =` : ""}<span class="paar">${feld("x", "oben, x")}${feld("y", "unten, y")}</span>${minus}</span>` : t.art === "punkt" ? `<span class="vfeld"><span class="reihe">${t.vor}(${feld("x", "erste Zahl, x")}|${feld("y", "zweite Zahl, y")})</span>${minus}</span>` : `${t.vor ? `${t.vor} =` : ""}${feld("", "Deine Antwort" + (t.einheit ? " in " + t.einheit : ""))}<span>${t.einheit || ""}</span>${minus}`;
  const o = rahmenBau(ziel, t, `<form class="eingabe ${zwei ? "vektor" : "einzeln"}">${mitte}${KNOEPFE}</form>`), f = [...o.box.querySelectorAll("input")]; let zuletzt = f[0];
  f.forEach(e => { e.onfocus = () => { zuletzt = e; }; });
  const m = o.box.querySelector(".minus"); if (m) { m.onpointerdown = e => e.preventDefault(); // das Feld behält den Cursor, die Tastatur bleibt offen
    m.onclick = () => { if (o.zu) return; const e = zuletzt; e.value = /^\s*[−–-]/.test(e.value) ? e.value.replace(/^\s*[−–-]\s*/, "") : "−" + e.value; e.focus({ preventScroll: true }); e.setSelectionRange(e.value.length, e.value.length); }; }
  const namen = t.art === "spalte" ? ["obere", "untere"] : ["erste", "zweite"];
  o.box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (o.zu) return;
    if (zwei && !f[1].value.trim()) { const q = f[0].value.replace(/^[A-Z]?\s*\(|\)$/g, "").split(/[|;]/); if (q.length === 2 && q[1].trim()) [f[0].value, f[1].value] = q; }
    const n = f.map(i => lies(i.value)), leer = f.findIndex(i => !i.value.trim());
    if (leer > 0) { o.zeig(`<p>Es fehlt noch die ${namen[1]} Zahl.</p>`); return f[1].focus({ preventScroll: true }); }
    if (n.some(isNaN)) { const i = n.findIndex(isNaN); o.zeig(`<p>Tipp bitte ${zwei ? "in jedes Feld eine Zahl" : "eine Zahl"} ein, zum Beispiel 7${zwei ? " oder −7" : ""}.</p>`); return f[i].focus({ preventScroll: true }); }
    const tol = t.tol ?? .006, ok = n.map((v, i) => nahe(v, soll[i], tol));
    if (ok.every(Boolean)) { f.forEach(i => { i.readOnly = true; }); return o.gut(t.ok); }
    if (t.sprung?.(n, t.art)) return;
    const treffer = (t.fehler || []).find(z => n.every((v, i) => z[i] === null || nahe(v, z[i], tol)));
    let s = treffer?.at(-1);
    if (!s && zwei && soll[0] !== soll[1] && nahe(n[0], soll[1], tol) && nahe(n[1], soll[0], tol)) s = t.art === "spalte" ? "Du hast die beiden Zahlen vertauscht. Oben steht x, also rechts oder links. Unten steht y, also oben oder unten." : "Du hast die beiden Zahlen vertauscht. Zuerst kommt x, dann y.";
    if (!s && zwei && ok.some(Boolean)) { const i = ok[0] ? 1 : 0; s = `Die ${namen[1 - i]} Zahl stimmt. ` + (t.einzeln?.[i] || (nahe(n[i], -soll[i], tol) ? `Prüf bei der ${namen[i]}n Zahl das Vorzeichen.` : `Rechne die ${namen[i]} Zahl noch einmal.`)); }
    o.falsch(s || (typeof t.sonst === "function" ? t.sonst(n) : t.sonst)); const i = zwei && ok[0] && !ok[1] ? 1 : 0; f[i].focus({ preventScroll: true }); f[i].select();
  };
}
/* Punkt im Netz antippen. karte: liefert { svg, P, m, x, y }. start: dort erscheint die Marke, wenn man zuerst eine Pfeiltaste drückt. */
function tippen(ziel, t) {
  const o = rahmenBau(ziel, t, `<div class="schieber"><button type="button" class="haupt">${symbol("check")}Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button><span class="nowrap">${[["←", -1, 0, "links"], ["↑", 0, 1, "oben"], ["↓", 0, -1, "unten"], ["→", 1, 0, "rechts"]].map(([z, x, y, w]) => `<button type="button" class="fein" data-x="${x}" data-y="${y}" aria-label="Marke ein Kästchen nach ${w}">${z}</button>`).join(" ")}</span></div>${t.tasten ? '<p class="neben">Tipp ins Bild. Mit den Pfeiltasten schiebst du deine Marke weiter.</p>' : ""}`), k = t.karte(), svg = k.svg;
  let da = null; const marke = el("g", { "pointer-events": "none" }); svg.append(marke); svg.classList.add("tippen");
  const setze = (x, y) => { da = [Math.min(Math.max(x, k.x[0]), k.x[1]), Math.min(Math.max(y, k.y[0]), k.y[1])]; const p = k.P(...da); marke.replaceChildren(el("circle", { cx: p[0], cy: p[1], r: 17, fill: LI, "fill-opacity": .25, stroke: LI, "stroke-width": 5 }), el("circle", { cx: p[0], cy: p[1], r: 5, fill: LI })); };
  svg.onclick = e => { if (o.zu) return; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), N = k.P(0, 0); setze(Math.round((q.x - N[0]) / k.m), Math.round((N[1] - q.y) / k.m)); };
  o.box.querySelectorAll(".fein").forEach(b => { b.onclick = () => { const [x, y] = da || t.start; setze(x + +b.dataset.x, y + +b.dataset.y); }; });
  o.box.querySelector(".haupt").onclick = () => {
    if (o.zu) return; if (!da) return o.zeig("<p>Tipp zuerst im Bild auf die Stelle.</p>");
    if (da[0] === t.soll[0] && da[1] === t.soll[1]) { svg.onclick = null; svg.classList.remove("tippen"); return o.gut(t.ok); }
    o.falsch((t.fehler || []).find(([x, y]) => x === da[0] && y === da[1])?.[2] || (typeof t.sonst === "function" ? t.sonst(da) : t.sonst)); };
  ziel.setze = setze; // für Prüfskripte
}
function wahl(ziel, t) {
  const o = rahmenBau(ziel, t, `<div class="auswahl${t.quer ? " quer" : ""}"></div>${t.hilfen ? `<button type="button" class="hilfe wahl-hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>` : ""}`);
  for (const [s, stimmt, r] of t.antworten) { const b = document.createElement("button"); b.type = "button"; b.innerHTML = s; b.onclick = () => { if (o.zu) return; if (stimmt) { b.style.borderColor = "var(--gut)"; o.gut(r); } else o.zeig(`<p>${r}</p>`); }; b.dataset.gut = stimmt ? 1 : ""; o.box.querySelector(".auswahl").append(b); }
}
const stelle = (ziel, t) => { ziel.t = t; (t.art === "tipp" ? tippen : t.art === "wahl" ? wahl : eingabe)(ziel, t); };
/* Mehrere Schritte untereinander: basis-1, basis-2 … Fehlt ein Kasten, entsteht er in #basis. bild(): zeigt, was dieser Schritt fragt.
   Wer gleich das Endergebnis eintippt, springt zum letzten Schritt. */
function schritte(basis, liste, { dann, name = "Schritt" } = {}) {
  const letzter = liste.length - 1, kasten = i => $(`${basis}-${i + 1}`) || $(basis).appendChild(el2(`${basis}-${i + 1}`));
  liste.forEach((_, i) => { kasten(i).hidden = i > 0; });
  const los = (i, wert) => { const s = liste[i], ziel = kasten(i); s.bild?.();
    if (i && s.klebt !== false) (s.svg || ziel.closest(".seite").querySelector(".rahmen svg[role=img]")).closest(".rahmen").classList.add("klebt");
    stelle(ziel, { ...s, kopf: s.kopf ?? `${name} ${i + 1} von ${liste.length}`, offen: i < letzter, dann: (...a) => { s.dann?.(...a); if (i < letzter) { los(i + 1); inSicht(kasten(i + 1)); kasten(i + 1).querySelector("input")?.focus({ preventScroll: true }); } else dann?.(...a); },
      sprung: i < letzter && s.springt !== false && liste[letzter].art !== "tipp" && liste[letzter].art !== "wahl" ? (n, art) => { const z = liste[letzter], e = [].concat(z.soll); if ((art === "zahl") !== (z.art === "zahl") || e.some((v, k) => !nahe(n[k], v, z.tol ?? .006))) return false;
        ziel.innerHTML = '<p class="antwort ok">Du bist schon beim letzten Schritt.</p>'; los(letzter, n); return true; } : null });
    if (wert) { const f = ziel.querySelectorAll("input"); wert.forEach((v, k) => { f[k].value = zahl(v); }); f[0].form.requestSubmit(); } };
  los(0);
}
const el2 = id => { const d = document.createElement("div"); d.id = id; return d; };
/* Wiederholknopf: links ist die Stelle in Prozent der Bildbreite */
const spiel = (id, ms, bild, links = 7) => bewegung($(id), ms, bild, links);

/* ---------- Der Professor und seine Sachen ---------- */
const figurP = (add, h, x, y, s = .75, re = false) => { const g = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) scale(${re ? -s : s} ${s})` })); g.innerHTML = profBild(h); return g; };
const baum = (add, x, y, s) => { const g = add(el("g", { transform: `translate(${x - 106 * s} ${y - 245 * s}) scale(${s})` })); g.innerHTML = TANNE; };
const loch = (add, x, y, u = 1, s = 1) => add(el("ellipse", { cx: x, cy: y, rx: 27 * u * s, ry: 12 * u * s, fill: "#4a3524" }));
/* Schatzkiste, steigt aus dem Loch. inhalt: Text auf dem Zettel darin */
function kiste(add, x, y, u, s = 1, seite = "") {
  if (u <= 0) return; const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s * u})` })), auf = Math.max(0, u * 2 - 1);
  g.innerHTML = `<rect x="-22" y="${-34 - 34 * auf}" width="44" height="46" fill="#fffbe9" stroke="#7a5b2a" stroke-width="2" opacity="${auf}"/>${seite ? "" : `<path d="M-12 ${-14 - 34 * auf}L10 ${-26 - 34 * auf}m-9 -1l9 1l-5 8" fill="none" stroke="#1d6b34" stroke-width="4" opacity="${auf}"/>`}<path d="M-34 0H34V-30H-34Z" fill="#a5672f" stroke="#4a3018" stroke-width="3"/><path d="M-34-30L${-34 + 8 * auf} ${-30 - 18 * (1 - auf * .3)}H${34 - 8 * auf}L34-30Z" fill="#c07d3c" stroke="#4a3018" stroke-width="3" opacity="${1 - auf}"/><rect x="-6" y="-26" width="12" height="13" fill="#ffd34d" stroke="#4a3018" stroke-width="2"/>`;
  if (seite && auf === 1) { const t = schrift([0, -53], seite); t.style.fontSize = "24px"; t.style.strokeWidth = "0"; t.style.fill = "#24221f"; g.append(t); }
}
/* Spaten in der Hand: t in ms, er sticht auf und ab */
const GRAEBT = t => ["steht", { arm: [48 + 8 * Math.sin(t / 130), 30], arm2: [30 + 8 * Math.sin(t / 130), 40], hals: "rotate(-6 -1 -92)" }];
const spaten = (add, x, y, t, re, s = .75) => { const g = add(el("g", { class: "prof-figur", transform: `translate(${x} ${y + 7 * Math.sin(t / 130)}) scale(${re ? -s : s} ${s})` })); g.innerHTML = '<path d="M-28-72L-46 2" stroke="#7a4b2a" stroke-width="6" stroke-linecap="round"/><path d="M-35-74L-21-70" stroke="#7a4b2a" stroke-width="7" stroke-linecap="round"/><path d="M-53-4L-38 0L-43 22L-50 24Z" fill="#8b93a0" stroke="#4d545e" stroke-width="2"/>'; };

/* ---------- 1 Die Schatzkarte ---------- */
const SK = { m: 76, x: [-3, 5], y: [-1, 5], P: (x, y) => [262 + x * 76, 420 - y * 76] };
/* prof: [Haltung, x, y, nach rechts]. strahl: Höhe vom Wasser in Pixeln. grab: Uhr fürs Graben. kiste: 0 bis 1 */
function schatzkarte(svg, { prof = null, strahl = 0, t = 0, grab = null, kiste: k = 0, loch1 = 0, loch2 = 0 } = {}) {
  svg.setAttribute("viewBox", "0 0 720 500"); svg.replaceChildren(); const add = e => (svg.append(e), e), { P } = SK;
  add(el("rect", { width: 720, height: 500, fill: "#dcebc4" })); let d = ""; for (let x = -4; x <= 6; x++) d += `M${P(x, 0)[0]} 0V500`; for (let y = -1; y <= 5; y++) d += `M0 ${P(0, y)[1]}H720`; add(el("path", { d, stroke: "#6f8a52", "stroke-width": 2, opacity: .6 }));
  const zet = add(el("g")); zet.innerHTML = '<path d="M10 12H262L268 146L14 150Z" fill="#fffbe9" stroke="#7a5b2a" stroke-width="3"/>'; const ta = e => (zet.append(e), e); ["Vom Baum aus:", "3 nach rechts,", "2 nach oben"].forEach((s, i) => { const e = txt(ta, [26, 40 + i * 41], s, TX, 29, "start"); e.style.strokeWidth = "0"; });
  baum(add, ...P(0, 0), .62); add(el("circle", { cx: P(0, 0)[0], cy: P(0, 0)[1], r: 8, fill: "#24221f" })); txt(add, [P(0, 0)[0], P(0, 0)[1] + 32], "Baum", TX, 30);
  const L = P(2, 3); if (loch1) loch(add, ...L, loch1); if (loch2) loch(add, ...P(3, 2), loch2);
  if (strahl > 0) { const o = L[1] - strahl; add(el("ellipse", { cx: L[0], cy: L[1] + 4, rx: 46, ry: 14, fill: "#4a9ad0", opacity: .6 })); add(el("path", { d: `M${L[0] - 9} ${L[1]}L${L[0] - 13} ${o}H${L[0] + 13}L${L[0] + 9} ${L[1]}Z`, fill: "#4a9ad0" }));
    let s = ""; for (let i = 0; i < 7; i++) { const u = (t / 620 + i / 7) % 1, r = i % 2 ? 1 : -1, w = 24 + i * 5; s += `M${L[0] + r * w * u} ${o + strahl * u * u - 18 * u * (1 - u) * 4}v11`; } add(el("path", { d: s, stroke: "#2f7fb5", "stroke-width": 7, "stroke-linecap": "round" })); }
  if (k) kiste(add, ...P(3, 2), k);
  if (prof) { figurP(add, prof[0], prof[1], prof[2], .75, prof[3]); if (grab !== null) spaten(add, prof[1], prof[2], grab, prof[3]); }
}
/* Denkblase: Baum, 3 nach rechts, 2 nach oben, Kiste mit „?“. Am Schluss nur die Kiste */
const denkWeg = (g, x, y, r, h, f = "#24221f") => { const st = { fill: "none", stroke: f, "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" }; denkText(g, x, y, r, 84, f); g.append(el("path", { d: `M${x + 40} ${y}h66m-16 -16l16 16l-16 16`, ...st })); denkText(g, x + 162, y, h, 84, f); g.append(el("path", { d: `M${x + 212} ${y + 34}v-68m-16 16l16 -16l16 16`, ...st })); };
const woKiste = g => { baum(e => (g.append(e), e), 124, -44, .5); denkWeg(g, 204, -100, "3", "2"); kiste(e => (g.append(e), e), 532, -66, .5, 3); denkText(g, 620, -96, "?", 100, DENKFRAGE); };
const vertauscht = g => denkWeg(g, 270, -100, "2", "3", "#b84a00"); // sein Denkfehler: falsch gemerkt
const nurKiste = g => { kiste(e => (g.append(e), e), 366, -88, .5, 4.4); denkText(g, 498, -126, "?", 130, DENKFRAGE); };
async function szeneKarte(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = '<svg class="hell" role="img" aria-label="Eine Schatzkarte. Auf einem Zettel steht: Vom Baum aus 3 nach rechts, 2 nach oben. In der Denkblase von Professor Daumen sind ein Baum, 3 nach rechts, 2 nach oben und eine Schatzkiste mit Fragezeichen. Dann denkt er: 2 nach rechts, 3 nach oben. Er geht vom Baum los, gräbt ein Loch und trifft eine Wasserleitung. Der Wasserstrahl hebt ihn hoch. In der Denkblase ist jetzt nur noch die Kiste mit Fragezeichen."></svg>';
  const svg = ziel.firstChild, { P } = SK, S = P(0, 0), E = P(2, 0), Z = P(2, 3), oben = t => 58 + 5 * Math.sin(t / 170), G = 34, letzt = "„Einen Schatz hatte ich mir trockener vorgestellt.“";
  const bild = o => { schatzkarte(svg, o); denkRaum(svg, 226, "#dcebc4"); let d = ""; for (let x = -4; x <= 6; x++) d += `M${P(x, 0)[0]} -226V0`; for (let y = 6; y <= 8; y++) d += `M0 ${P(0, y)[1]}H720`; svg.firstChild.after(el("path", { d, stroke: "#6f8a52", "stroke-width": 2, opacity: .6 })); }, nass = t => bild({ loch1: 1, strahl: oben(t), t, prof: ["erschrickt", Z[0], Z[1] - oben(t) + 6, false] }), frage = () => denkBlase(svg, { x: 200, y: -218, b: 440, h: 200, kopf: [426, 24] }, nurKiste);
  if (ruhig) { nass(300); frage(); sag(letzt); return fertig(); }
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  bild({ prof: [["steht", { arm: [40, 150] }], S[0], S[1], true] }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { x: 40, y: -216, b: 660, h: 220, kopf: [300, 318] }, woKiste, vertauscht); if (alt()) return;
  await zeit(800, (u, t) => bild({ prof: [["steht", { schritt: t / 83 }], S[0] + (E[0] - G - S[0]) * u, S[1], true] })); if (alt()) return;
  await zeit(1100, (u, t) => bild({ prof: [["steht", { schritt: t / 83 }], E[0] - G, E[1] + (Z[1] - E[1]) * u, true] })); if (alt()) return;
  sag("„Hier muss er sein.“"); await zeit(1300, (u, t) => bild({ prof: [GRAEBT(t), Z[0] - G, Z[1], true], grab: t, loch1: u })); if (alt()) return;
  blase.hidden = true; await zeit(400, (u, t) => bild({ loch1: 1, strahl: 58 * u, t, prof: ["erschrickt", Z[0] - G * (1 - u), Z[1] - 52 * u, false] })); if (alt()) return;
  sag(letzt); await zeit(1000, (u, t) => nass(t)); if (alt()) return;
  nass(1000); await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}
const nebenLoch = { loch1: 1, strahl: 40, t: 200, prof: ["verlegen", 340, 192, true] };
stelle($("a-schatz"), { art: "tipp", frage: "Wo liegt der Schatz? Tipp auf die Stelle in der Karte.", soll: [3, 2], start: [0, 0], tasten: true, karte: () => { schatzkarte($("b-schatz"), nebenLoch); return { svg: $("b-schatz"), ...SK }; },
  ok: "Vom Baum aus 3 nach rechts, dann 2 nach oben. In der Kiste liegt der nächste Zettel.",
  fehler: [[2, 3, "Dort hat der Professor gegraben: 2 nach rechts und 3 nach oben. Auf dem Zettel steht etwas anderes."], [-3, 2, "Du bist nach links gegangen. Auf dem Zettel steht: nach rechts."], [3, -2, "Du bist nach unten gegangen. Auf dem Zettel steht: nach oben."], [4, 3, "Zähl vom Baum weg. Der erste Schritt endet eine Linie weiter, nicht am Baum."], [0, 0, "Das ist der Baum. Dort gehst du los."], [3, 0, "3 nach rechts stimmt. Jetzt noch 2 nach oben."]],
  sonst: "Setz den Finger auf den schwarzen Punkt unten am Baum. Zähl von dort nach rechts, dann nach oben.", hilfen: ["Der schwarze Punkt am Baum ist der Start.", "Geh auf der Linie 3 Kästchen nach rechts.", "Geh von dort 2 Kästchen nach oben. Du bist zwei Reihen über dem Start und eine Linie rechts vom Wasserloch."],
  dann: () => { const A = [340, 192], Z = SK.P(3, 2), B = [Z[0] - 36, Z[1]]; $("film-noch").style.display = "none"; spiel("b-schatz", 5200, t => { const u = weich(t, 300, 1500), g = t - 1900, k = weich(t, 3500, 900); schatzkarte($("b-schatz"), { loch1: 1, strahl: 40, t, loch2: weich(t, 1900, 1500), kiste: k, grab: g > 0 && g < 1600 ? t : null, prof: [u < 1 ? ["steht", { schritt: t / 83 }] : g > 0 && g < 1600 ? GRAEBT(t) : k ? "stolz" : "steht", A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, true] }); }, 80); } });
beimZeigen["schatz-1"] = einmal(filmBuehne($("schatz-1"), szeneKarte));

/* ---------- 2 Pfeile ---------- */
const KO = { x: [-5, 5], y: [-4, 4] };
function koordBild({ fertig = [], t = null } = {}) {
  const k = netz($("b-koord"), KO), { add, P } = k; wege(add, P, [0, 0], [4, 3], 2, false); punktN(add, P(4, 3), "P(4|3)", [-.2, -1]);
  fertig.forEach(([n, x, y], i) => { if (t !== null && i === fertig.length - 1) { wege(add, P, [0, 0], [x, y], weich(t, 200, 800) + weich(t, 1100, 800), false); if (t < 1900) return; } punktN(add, P(x, y), pt(n, [x, y]), y < 0 ? [1, -.2] : [0, -1], LI); });
  return { ...k, ...KO };
}
const punktTipp = (n, x, y, vorher) => ({ art: "tipp", svg: $("b-koord"), frage: `Tipp auf den Punkt ${nw(pt(n, [x, y]))}.`, soll: [x, y], start: [0, 0], karte: () => koordBild({ fertig: vorher }), ok: `Vom Nullpunkt ${Math.abs(x)} nach ${x < 0 ? "links" : "rechts"} und ${Math.abs(y)} nach ${y < 0 ? "unten" : "oben"}.`,
  fehler: [[y, x, "Du hast die beiden Zahlen vertauscht. Die erste Zahl geht nach rechts oder links, die zweite nach oben oder unten."], [-x, y, "Schau auf das Vorzeichen der ersten Zahl. Minus heißt links."], [x, -y, "Schau auf das Vorzeichen der zweiten Zahl. Minus heißt unten."]], sonst: "Starte im Nullpunkt. Die erste Zahl geht nach rechts oder links, die zweite nach oben oder unten.",
  hilfen: [`Die erste Zahl ist ${zahl(x)}: Geh vom Nullpunkt ${Math.abs(x)} nach ${x < 0 ? "links" : "rechts"}.`, `Die zweite Zahl ist ${zahl(y)}: Geh von dort ${Math.abs(y)} nach ${y < 0 ? "unten" : "oben"}.`], dann: () => spiel("b-koord", 2100, t => koordBild({ fertig: [...vorher, [n, x, y]], t }), 7) });
/* Der nächste Schritt zeichnet neu. Darum läuft die Bewegung erst nach dem letzten Punkt, beim ersten steht er sofort im Bild. */
schritte("a-koord", [{ ...punktTipp("A", -3, 2, []), tasten: true, dann: null }, punktTipp("B", 2, -4, [["A", -3, 2]])], { name: "Punkt" });

const PF = { x: [0, 11], y: [0, 7], achsen: false };
function pfeilBild(t = 0) {
  const { add, P } = netz($("b-pfeil"), PF); wege(add, P, [1, 4], [4, 6]); pfeilV(add, P(1, 4), P(4, 6)); punktN(add, P(1, 4), "Fuß", [-1, 0], TX, 28); txt(add, [P(4, 6)[0] - 14, P(4, 6)[1] - 24], "Spitze", TX, 28); spalteB(add, P(6.6, 5), 3, 2);
  const A = [7, 1], B = [9, 6]; wege(add, P, A, B, weich(t, 200, 800) + weich(t, 1200, 900)); pfeilV(add, P(...A), P(...B), { f: LI }); punktN(add, P(...A), null, null, LI);
  if (t >= 2100) spalteB(add, P(6.6, 2.4), 2, 5); else txt(add, [P(7.3, 3.4)[0], P(0, 3.4)[1]], "?", LI, 44);
}
pfeilBild();
stelle($("a-pfeil"), { art: "spalte", frage: "Lies den lila Pfeil vom Fuß zur Spitze ab. Welcher Vektor ist das?", soll: [2, 5], ok: "2 nach rechts steht oben, 5 nach oben steht unten.", fehler: [[3, 2, "Das ist der grüne Beispielpfeil. Gefragt ist der lila Pfeil."], [9, 6, "Zähl ab dem Fuß vom Pfeil, nicht ab dem Rand."]], sonst: "Starte am Fuß vom lila Pfeil. Zähl zuerst die Kästchen nach rechts, dann die nach oben.",
  hilfen: ["Der Fuß ist der lila Punkt unten, die Spitze ist oben.", "Vom Fuß aus sind es 2 Kästchen nach rechts. Das kommt nach oben.", "Dann sind es 5 Kästchen nach oben. Das kommt nach unten: " + sp(2, 5)], dann: () => spiel("b-pfeil", 2600, pfeilBild, 93) });

const MI = { x: [0, 10], y: [0, 7], achsen: false };
function minusBild(A, B, v, t = null) { const { add, P } = netz($("b-minus"), MI), u = t === null ? 0 : weich(t, 200, 800) + weich(t, 1200, 800); wege(add, P, A, B, u); pfeilV(add, P(...A), P(...B), { f: LI }); punktN(add, P(...A), u ? "" : "Fuß", [B[0] < A[0] ? 1 : -1, 0], LI, 28); if (t !== null && t >= 2000) spalteB(add, P(B[0] < A[0] ? 8.6 : 1.4, 5), ...v); }
schritte("a-minus", [{ art: "wahl", quer: true, springt: false, bild: () => minusBild([7, 2], [3, 5]), frage: "Welcher Vektor passt zu diesem Pfeil?", antworten: [[sp(4, 3), false, "So ginge der Pfeil 4 nach rechts. Er geht aber nach links."], [sp(-4, 3), true, "4 nach links heißt −4. 3 nach oben heißt 3."], [sp(4, -3), false, "So ginge der Pfeil 4 nach rechts und 3 nach unten."], [sp(-3, 4), false, "Oben steht immer x, also der Weg nach rechts oder links. Zähl ihn noch einmal."], [sp(-4, -3), false, "So ginge der Pfeil 4 nach links und 3 nach unten. Er geht aber nach oben."]], dann: () => { $("merke-minus").hidden = false; } },
  { art: "spalte", bild: () => minusBild([3, 6], [6, 1]), frage: "Welcher Vektor ist dieser Pfeil?", soll: [3, -5], ok: "3 nach rechts, 5 nach unten.", fehler: [[3, 5, "Die Richtung nach unten fehlt noch. Unten heißt Minus."], [-3, 5, "Die Vorzeichen sind genau andersherum. Der Pfeil geht nach rechts und nach unten."], [-3, -5, "Nach unten heißt Minus, das stimmt. Nach rechts heißt aber Plus."], [-5, 3, "Du hast die beiden Zahlen vertauscht. Oben steht x, also rechts oder links."]], sonst: "Starte am Fuß. Zähl zur Seite, dann nach oben oder unten.", hilfen: ["Vom Fuß bis zur Spitze sind es 3 Kästchen nach rechts: oben steht 3.", "Dann sind es 5 Kästchen nach unten. Unten heißt Minus: " + sp(3, -5)], dann: () => spiel("b-minus", 2400, t => minusBild([3, 6], [6, 1], [3, -5], t), 93) }], { name: "Pfeil" });

/* Gleiche Pfeile */
const GL = { x: [0, 12], y: [0, 7], achsen: false }, GV = [[0, 6], [3, 7]], GP = [[[4, 5], [7, 6]], [[11, 7], [8, 6]], [[0, 2], [6, 4]], [[8, 4], [11, 3]], [[5, 0], [8, 1]]], GOK = [1, 5];
function gleichBild(an = [], t = null) {
  const { add, P, m } = netz($("b-gleich"), GL), v = GV.map(q => P(...q));
  pfeilV(add, ...v, { f: GR, w: 10, name: "v", seite: 1 });
  GP.forEach((q, i) => { const n = i + 1, gut = GOK.includes(n), u = t === null || !gut ? 0 : weich(t, i ? 1800 : 300, 1200), d = [(GV[0][0] - q[0][0]) * m * u, -(GV[0][1] - q[0][1]) * m * u], [A, B] = q.map(z => P(...z)).map(z => [z[0] + d[0], z[1] + d[1]]), sel = an.includes(n) || (t !== null && gut);
    pfeilV(add, A, B, { f: sel ? LI : TX, w: sel ? 10 : 7, op: t !== null && !gut ? .25 : 1 }); if (u < .5) { const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + (n === 2 || n === 3 ? 36 : -30)]; add(el("circle", { cx: M[0], cy: M[1], r: 21, fill: "var(--papier)", stroke: sel ? LI : TX, "stroke-width": 3 })); txt(add, [M[0], M[1] + 1], n, sel ? LI : TX, 28); } });
  return { P, m };
}
{ const ziel = $("a-gleich"), an = new Set(), o = rahmenBau(ziel, { frage: "Tipp alle Pfeile an, die denselben Vektor zeigen wie der grüne Pfeil.", hilfen: ["Zähl beim grünen Pfeil: 3 nach rechts, 1 nach oben.", "Zähl jeden anderen Pfeil genauso ab, immer vom Fuß zur Spitze. 2 geht nach links, 4 geht nach unten, 3 ist länger.", "Es bleiben die Pfeile 1 und 5."], dann: () => spiel("b-gleich", 3300, t => gleichBild([], t), 60) }, `<div class="auswahl quer">${GP.map((_, i) => `<button type="button" data-n="${i + 1}" aria-pressed="false">${i + 1}</button>`).join("")}</div><p class="eingabe">${KNOEPFE.replace("<button class", '<button type="button" class')}</p>`);
  const k = gleichBild(), um = n => { if (o.zu) return; an.has(n) ? an.delete(n) : an.add(n); o.box.querySelectorAll("[data-n]").forEach(b => { const ja = an.has(+b.dataset.n); b.classList.toggle("an", ja); b.setAttribute("aria-pressed", ja); }); gleichBild([...an]); };
  o.box.querySelectorAll("[data-n]").forEach(b => { b.onclick = () => um(+b.dataset.n); }); $("b-gleich").classList.add("tippen");
  $("b-gleich").onclick = e => { const q = new DOMPoint(e.clientX, e.clientY).matrixTransform($("b-gleich").getScreenCTM().inverse()), weit = GP.map(z => { const [A, B] = z.map(w => k.P(...w)), l = (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2, u = Math.min(Math.max(((q.x - A[0]) * (B[0] - A[0]) + (q.y - A[1]) * (B[1] - A[1])) / l, 0), 1); return Math.hypot(q.x - A[0] - u * (B[0] - A[0]), q.y - A[1] - u * (B[1] - A[1])); }), b = Math.min(...weit); if (b < 52) um(weit.indexOf(b) + 1); };
  o.box.querySelector(".haupt").onclick = () => { if (o.zu) return; if (!an.size) return o.zeig("<p>Tipp zuerst einen Pfeil an.</p>");
    const WARUM = { 2: "Pfeil 2 geht nach links und nach unten, genau andersherum.", 3: "Pfeil 3 hat dieselbe Richtung, ist aber doppelt so lang.", 4: "Pfeil 4 ist gleich lang, geht aber nach unten." }, f = [2, 3, 4].find(n => an.has(n));
    if (f) return o.falsch(WARUM[f]); if (an.size < 2) return o.falsch(`Pfeil ${[...an][0]} stimmt. Es gibt noch einen.`);
    $("b-gleich").classList.remove("tippen"); o.gut("Beide gehen 3 nach rechts und 1 nach oben. Gleiche Länge und gleiche Richtung: derselbe Vektor, egal wo der Pfeil liegt."); }; }

/* Schrank verschieben: Zimmer von oben */
const ZI = { x: [-6, 7], y: [-6, 5] }, SR = { A: [2, -4], B: [5, -4], C: [2, -1] }, SV = [-7, 2];
function zimmer(da = [], t = null) {
  const k = netz($("b-schieben"), { ...ZI, ohne: [-6, -5, 6], ohneY: [-6, -5, 4] }), { add, P, m } = k, u = t === null ? 0 : weich(t, 1100, 2000), e = Object.entries(SR), S = e.map(([, q]) => P(...q));
  const a = P(-5, 4), b = P(6, -5); add(el("rect", { x: a[0], y: a[1], width: b[0] - a[0], height: b[1] - a[1], fill: "none", stroke: TX, "stroke-width": 7 }));
  add(linie(P(-5, -.3), P(-5, -1.7), { stroke: "#c98a4b", "stroke-width": 15, "stroke-linecap": "butt" })); txt(add, [P(-5, 0)[0] - 10, P(0, 0)[1] + 22], "−5", TX, 25, "end"); if (u < .6) txt(add, [P(-5, 0)[0] + 16, P(0, -1.2)[1]], "Tür", TX, 28, "start");
  const poly = (dx, dy, op, st) => add(el("polygon", { points: punkte(e.map(([, q]) => P(q[0] + dx, q[1] + dy))), fill: "#c07d3c", "fill-opacity": op, stroke: "#7a4b2a", "stroke-width": 4, ...(st ? { "stroke-dasharray": "9 8" } : {}) }));
  poly(0, 0, t === null ? .75 : .15, t !== null); if (t !== null) poly(SV[0] * u, SV[1] * u, .85);
  if (t !== null) S.forEach((p, i) => pfeilV(add, p, P(e[i][1][0] + SV[0], e[i][1][1] + SV[1]), { u: weich(t, 200, 700), w: 5, op: .8 }));
  const R = { A: [-1, .35], B: [.6, 1], C: [1, -.6] }; e.forEach(([n, q]) => { punktN(add, P(...q), n, R[n]); if (da.includes(n) && (t === null || u === 1)) punktN(add, P(q[0] + SV[0], q[1] + SV[1]), n + "′", n === "A" ? [.55, 1] : n === "B" ? [.6, 1] : [1, -.3], LI); });
  return { ...k, ...ZI };
}
const eckTipp = (n, vorher) => { const q = SR[n], s = [q[0] + SV[0], q[1] + SV[1]]; return { art: "tipp", frage: `Tipp auf die Stelle, an der die Ecke ${n}′ liegt. Starte bei ${n}.`, soll: s, start: q, karte: () => zimmer(vorher), ok: `Von ${n} aus 7 nach links und 2 nach oben.`,
  fehler: [[q[0] - 2, q[1] + 7, "Du hast die beiden Zahlen vertauscht. Oben steht −7, das heißt 7 nach links."], [q[0] + 2, q[1] - 7, "Oben steht x: 7 nach links. Unten steht y: 2 nach oben."], [q[0] - 7, q[1] - 2, "7 nach links stimmt. Die 2 hat kein Minus, also nach oben."], [q[0], q[1], `Das ist noch ${n}. Verschieb die Ecke 7 nach links und 2 nach oben.`], ...(n === "B" ? [[s[0] - 3, s[1], "Das ist A′. Starte jetzt bei B."]] : n === "C" ? [[s[0], s[1] - 3, "Das ist A′. Starte jetzt bei C."]] : [])], sonst: `Setz den Finger auf ${n}. Geh 7 nach links und 2 nach oben.`, hilfen: [`Starte bei ${n}. Oben im Vektor steht −7: Geh 7 Kästchen nach links.`, "Unten steht 2: Geh von dort 2 Kästchen nach oben.", `${n}′ hat die Koordinaten (${zahl(s[0])}|${zahl(s[1])}).`] }; };
schritte("a-schieben", [eckTipp("A", []), eckTipp("B", ["A"]), { ...eckTipp("C", ["A", "B"]), ok: "Jede Ecke ist denselben Weg gegangen: 7 nach links, 2 nach oben. Der Schrank ist gleich groß geblieben und hat sich nicht gedreht.", dann: () => spiel("b-schieben", 3300, t => zimmer(["A", "B", "C"], t), 93) }], { name: "Ecke" });

/* ---------- 3 Von A nach B ---------- */
/* Zwei Punkte ohne Kästchen. Nach der Antwort erscheinen Kästchen, Wege und Pfeil. n: Namen, R: Richtungen der Namen, F: Index vom Fuß */
function zweiPunkte(svg, G, a, b, { n = ["A", "B"], R = null, t = null, um = false, wert = true, frage = true } = {}) {
  const u = t === null ? 0 : 1, { add, P, H } = netz(svg, { ...G, karo: t === null ? 0 : weich(t, 0, 500), zahlen: false }), [f, s] = um ? [b, a] : [a, b], A = P(...f), B = P(...s);
  if (u) { wege(add, P, f, s, weich(t, 500, 700) + weich(t, 1300, 700)); pfeilV(add, A, B, { u: weich(t, 2200, 700), f: LI }); } else if (frage) pfeilV(add, A, B, { f: LI, strich: "10 9", w: 5, op: .75 });
  [a, b].forEach((q, i) => punktN(add, P(...q), wert ? pt(n[i], q) : n[i], R ? R[i] : [q[0] - (a[0] + b[0]) / 2, -(q[1] - (a[1] + b[1]) / 2)], TX, 30, H));
}
function spBild(t = null) {
  const { add, P } = netz($("b-sp1"), { x: [0, 9], y: [0, 6], karo: 0, zahlen: false, rand: 52 }), A = P(2, 1), B = P(8, 5), d = { stroke: LE, "stroke-width": 3, "stroke-dasharray": "5 8" }, u = t === null ? 0 : weich(t, 200, 800), v = t === null ? 0 : weich(t, 1300, 800), w = { "stroke-width": 9, "stroke-linecap": "butt" };
  for (const [Q, x, y] of [[A, 2, 1], [B, 8, 5]]) { add(linie(Q, P(x, 0), d)); add(linie(Q, P(0, y), d)); txt(add, [P(x, 0)[0], P(0, 0)[1] + 26], x, OR, 32); txt(add, [P(0, 0)[0] - 26, P(0, y)[1]], y, BL, 32); }
  if (t === null) { add(linie(P(2, 0), P(8, 0), { ...w, stroke: OR, opacity: .45 })); add(linie(P(0, 1), P(0, 5), { ...w, stroke: BL, opacity: .45 })); txt(add, [P(5, 0)[0], P(0, 0)[1] + 28], "?", OR, 38); txt(add, [P(0, 0)[0] - 26, P(0, 3)[1]], "?", BL, 38); }
  if (u) add(linie(P(2, 0), P(2 + 6 * u, 0), { ...w, stroke: OR })); if (v) add(linie(P(0, 1), P(0, 1 + 4 * v), { ...w, stroke: BL }));
  if (u === 1) txt(add, [P(5, 0)[0], P(0, 0)[1] + 26], "8 − 2 = 6", OR, 30); if (v === 1) txt(add, [P(0, 0)[0] + 16, P(0, 3)[1]], "5 − 1 = 4", BL, 30, "start");
  pfeilV(add, A, B, { f: LI, strich: t === null ? "10 9" : null, w: t === null ? 5 : 8, u: t === null ? 1 : weich(t, 2300, 700), op: t === null ? .75 : 1 }); punktN(add, A, "A", [1, .5]); punktN(add, B, "B", [0, -1]);
}
spBild();
stelle($("a-sp1"), { art: "spalte", vor: vk("AB"), frage: `Welcher Vektor führt von A nach B?`, soll: [6, 4], ok: "Von 2 bis 8 sind es 6 nach rechts. Von 1 bis 5 sind es 4 nach oben.", fehler: [[8, 5, "Das sind die Zahlen von B. Du startest aber nicht im Nullpunkt, sondern bei A."], [10, 6, "Du hast zusammengezählt. Gesucht ist, wie weit es von A bis B ist."], [-6, -4, "Das ist der Weg von B nach A. Du gehst nach rechts und nach oben."]], sonst: "Wie weit ist es unten von 2 bis 8? Und wie weit links von 1 bis 5?", hilfen: ["Schau nur auf x: A steht bei 2, B steht bei 8. Wie weit ist es von 2 bis 8?", "Schau nur auf y: A steht bei 1, B steht bei 5. Wie weit ist es von 1 bis 5?", `6 nach rechts, 4 nach oben: ${sp(6, 4)}`], dann: () => spiel("b-sp1", 3200, spBild, 93) });

$("satz-sp").innerHTML = zeileF(vk("AB"), "=", sp("x<sub>B</sub> − x<sub>A</sub>", "y<sub>B</sub> − y<sub>A</sub>"));
{ const { add, P } = netz($("b-sp2"), { x: [-4, 6], y: [-3, 5], zahlen: false }), A = [3, -2], B = [-1, 4]; pfeilV(add, P(...A), P(...B), { f: LI, name: "AB", seite: 1, weg: 44 }); punktN(add, P(...A), "Fuß A(3|−2)", [0, 1]); punktN(add, P(...B), "Spitze B(−1|4)", [1, -.5]); }
$("heft-sp").innerHTML = heftSchritte([["A ist der Fuß, B ist die Spitze. Schreib oben x von B minus x von A. Schreib unten y von B minus y von A.", zeileF(vk("AB"), "=", sp("−1 − 3", "4 − (−2)"))], ["Rechne beide Zeilen aus. Unten stehen zwei Minus hintereinander. Daraus wird Plus: 4 + 2 = 6.", zeileF(vk("AB"), "=", sp(-4, 6))], ["Prüf am Bild: Von A nach B geht es 4 nach links und 6 nach oben. Das passt zu den Vorzeichen.", "✓"]]);

const G3 = { x: [-5, 5], y: [-7, 1] }, sp3 = t => zweiPunkte($("b-sp3"), G3, [-3, -2], [2, -6], { t, R: [[-1, -.2], [0, 1]] }); sp3(null);
stelle($("a-sp3"), { art: "spalte", vor: vk("AB"), frage: `A(−3|−2) und B(2|−6): Berechne den Vektor ${vk("AB")}.`, soll: [5, -4], ok: "2 − (−3) = 5 und −6 − (−2) = −4. Also 5 nach rechts, 4 nach unten.", fehler: [[-5, 4, "Du hast Fuß minus Spitze gerechnet. Das ist der Weg von B nach A. Richtig ist Spitze minus Fuß."], [-1, -8, "Vor der 3 und der 2 steht schon ein Minus. Du ziehst eine Minuszahl ab: 2 − (−3) heißt 2 + 3."], [-1, -4, "Unten stimmt. Oben ziehst du −3 ab: 2 − (−3) heißt 2 + 3."], [5, -8, "Oben stimmt. Unten ziehst du −2 ab: −6 − (−2) heißt −6 + 2."], [2, -6, "Das sind die Zahlen von B. Zieh noch die Zahlen von A ab."]], sonst: "Oben: x von B minus x von A. Unten: y von B minus y von A.",
  hilfen: [`Setz ein: ${sp("2 − (−3)", "−6 − (−2)")}`, "Zwei Minus hintereinander werden Plus: oben 2 + 3, unten −6 + 2.", `2 + 3 = 5 und −6 + 2 = −4: ${sp(5, -4)}`], dann: () => spiel("b-sp3", 3000, sp3, 93) });

const G4 = { x: [-2, 8], y: [-5, 3] }, nam = (t, pfeil = false) => zweiPunkte($("b-namen"), G4, [1, -4], [5, 2], { t, n: ["K", "R"], um: true, frage: pfeil, R: [[1, .6], [1, -.3]] });
schritte("a-namen", [{ art: "wahl", quer: true, bild: () => nam(null), frage: `Der Vektor heißt ${vk("RK")}. Welcher Punkt ist der Fuß?`, antworten: [["K", false, "K steht an zweiter Stelle, also ist K die Spitze. Das Alphabet spielt keine Rolle."], ["R", true, "R steht zuerst, also beginnt der Pfeil bei R. Die Reihenfolge der Buchstaben zählt, nicht das Alphabet."]] },
  { art: "spalte", vor: vk("RK"), bild: () => nam(null, true), frage: "K(1|−4) und R(5|2): Berechne den Vektor.", soll: [-4, -6], ok: "Spitze K minus Fuß R: 1 − 5 = −4 und −4 − 2 = −6. Der erste Buchstabe ist immer der Fuß, egal wie die Punkte heißen.", fehler: [[4, 6, "Du hast R minus K gerechnet. Das ist der Weg von K nach R. Die Spitze ist hier K."], [-4, -2, "Oben stimmt. Unten: −4 − 2. Du bist schon bei −4 und gehst noch 2 weiter nach unten."], [-4, 6, "Oben stimmt. Unten: −4 − 2. Von R nach K geht es nach unten."]], sonst: "Spitze minus Fuß. Die Spitze ist K, der Fuß ist R.", hilfen: [`Setz ein, K minus R: ${sp("1 − 5", "−4 − 2")}`, `Oben −4. Unten: von −4 noch 2 nach unten, das ist −6: ${sp(-4, -6)}`], dann: () => spiel("b-namen", 3000, t => nam(t), 93) }]);

const PU = { x: [-6, 6], y: [-4, 5] };
function punktBild(was, t = null) {
  const k = netz($("b-punkt"), PU), { add, P } = k, v = [5, -6], A = was === 1 ? [-3, 4] : [-1, 3], B = [A[0] + 5, A[1] - 6];
  if (t !== null) { wege(add, P, A, B, weich(t, 200, 700) + weich(t, 1000, 700), false); pfeilV(add, P(...A), P(...B), { u: weich(t, 1900, 700), name: "v", seite: -1 }); }
  if (was === 1 || t !== null) punktN(add, P(...A), was === 1 ? "P(−3|4)" : t > 2500 ? "F(−1|3)" : "", was === 1 ? [-.3, -1] : [-1, -.3], was === 1 ? TX : LI); if (was === 2 || t > 2600) punktN(add, P(...B), was === 1 ? "Q(2|−2)" : "S(4|−3)", [1, .4], was === 1 ? LI : TX);
  return { ...k, ...PU };
}
schritte("a-punkt", [{ art: "tipp", frage: `Der Fuß ist P(−3|4). Starte in P und geh den Vektor ${sp(5, -6)}. Tipp auf die Spitze Q.`, soll: [2, -2], start: [-3, 4], karte: () => punktBild(1), ok: "Q(2|−2). Rechne nach: −3 + 5 = 2 und 4 + (−6) = −2. Fuß plus Vektor ist Spitze.", fehler: [[5, -6, "Du hast im Nullpunkt angefangen. Starte bei P."], [-8, 10, "Oben im Vektor steht 5: nach rechts. Unten steht −6: nach unten."], [-9, 9, "Du hast die beiden Zahlen im Vektor vertauscht."], [5, -4, "Das passt nicht ganz. Starte bei P: 5 nach rechts, dann 6 nach unten."]], sonst: "Starte bei P. Geh 5 nach rechts, dann 6 nach unten.", hilfen: ["Starte bei P(−3|4). Geh 5 Kästchen nach rechts.", "Geh von dort 6 Kästchen nach unten.", "Du landest bei (2|−2)."] },
  { art: "punkt", vor: "F", bild: () => punktBild(2), frage: `Jetzt rückwärts: Derselbe Vektor ${sp(5, -6)} endet in der Spitze S(4|−3). Wo ist sein Fuß F?`, soll: [-1, 3], ok: "4 − 5 = −1 und −3 − (−6) = 3. Spitze minus Vektor ist Fuß. Probe: Von F aus 5 nach rechts und 6 nach unten kommst du zu S.", fehler: [[9, -9, "Du hast den Vektor angehängt. S ist aber schon die Spitze. Geh rückwärts."], [-1, -9, "Die erste Zahl stimmt. Bei der zweiten: −3 − (−6) heißt −3 + 6."], [1, -3, "Du hast Vektor minus Spitze gerechnet. Nimm Spitze minus Vektor."]], sonst: "Geh von S aus den Vektor rückwärts: 5 nach links, 6 nach oben.", hilfen: ["Rückwärts heißt: von S aus 5 nach links und 6 nach oben.", "Als Rechnung: 4 − 5 und −3 − (−6).", "4 − 5 = −1 und −3 + 6 = 3, also F(−1|3)."], dann: () => spiel("b-punkt", 3000, t => punktBild(2, t), 93) }], { name: "Aufgabe" });

/* ---------- 4 Aneinanderhängen ---------- */
const KE = { x: [-6, 6], y: [-3, 5], achsen: false }, KS = [-4, -2], KM = [-2, 1], KZ = [2, 0];
function kette1(teil, t = null) {
  const k = netz($("b-kette1"), KE), { add, P } = k, da = teil > 0, a = !da ? 0 : 1, b = a;
  if (da) { pfeilV(add, P(...KS), P(...KM), { u: a, name: "a", seite: -1 }); pfeilV(add, P(...KM), P(...KZ), { u: b, f: LI, name: "b", seite: -1 }); }
  if (teil === 1) pfeilV(add, P(...KS), P(...KZ), { f: TX, strich: "10 9", w: 5, op: .8 });
  if (t !== null) { pfeilV(add, P(...KS), P(...KZ), { f: TX, u: weich(t, 200, 1000) }); wege(add, P, KS, KZ, weich(t, 1300, 700) + weich(t, 2100, 600)); }
  punktN(add, P(...KS), "S", [-1, 0], TX, 34); if (da) punktN(add, P(...KZ), "Z", [1, -.2], TX, 34);
  const zet = add(el("g")); zet.append(el("rect", { x: P(.7, 0)[0], y: 10, width: 710 - P(.7, 0)[0], height: 118, fill: "#fffbe9", stroke: "#7a5b2a", "stroke-width": 3 })); const z = add(el("g", { class: "hell" })), za = e => (z.append(e), e); vname(za, [P(1.2, 0)[0], 72], "a", GR); txt(za, [P(1.75, 0)[0], 70], "=", TX, 30); spalteB(za, [P(2.6, 0)[0], 70], 2, 3); vname(za, [P(3.8, 0)[0], 72], "b", LI); txt(za, [P(4.35, 0)[0], 70], "=", TX, 30); spalteB(za, [P(5.25, 0)[0], 70], 4, -1);
  return { ...k, ...KE };
}
schritte("a-kette1", [{ art: "tipp", frage: "Geh beide Vektoren nacheinander. Wo stehst du am Ende? Tipp auf die Stelle.", soll: KZ, start: KS, karte: () => kette1(0), ok: "Erst 2 nach rechts und 3 nach oben, dann 4 nach rechts und 1 nach unten.", fehler: [[-2, 1, "Hier endet der erste Vektor. Häng jetzt noch den zweiten an."], [0, -3, "Hier wärst du nach dem zweiten Vektor allein. Geh vorher den ersten."], [2, 2, "Der zweite Vektor hat unten −1. Das heißt 1 nach unten."], [0, 3, "Beim zweiten Vektor steht die 4 oben: 4 nach rechts. Die −1 steht unten: 1 nach unten."]], sonst: "Starte bei S. Geh erst 2 nach rechts und 3 nach oben. Von dort 4 nach rechts und 1 nach unten.", hilfen: ["Erster Vektor: Von S aus 2 nach rechts und 3 nach oben.", "Zweiter Vektor: Von dort 4 nach rechts und 1 nach unten.", "Du landest 6 Kästchen rechts und 2 Kästchen über S."] },
  { art: "spalte", bild: () => kette1(1), frage: "Du willst ohne Umweg von S nach Z. Welcher eine Vektor führt dorthin?", soll: [6, 2], ok: "2 + 4 = 6 nach rechts. 3 nach oben und 1 nach unten bleiben 2 nach oben.", fehler: [[6, 4, "Oben stimmt. Unten: Erst geht es 3 hoch, dann 1 wieder runter."], [-6, -2, "Das ist der Weg von Z zurück nach S."], [2, -4, "Du hast abgezogen. Beide Wege kommen aber hintereinander, also zusammenzählen."], [2, 0, "Lies den Weg ab: Starte bei S und zähl nach rechts und nach oben."]], sonst: "Starte bei S. Wie weit geht es insgesamt nach rechts, wie weit nach oben?", hilfen: ["Nach rechts: erst 2, dann 4.", "Nach oben: erst 3 hoch, dann 1 runter.", `${sp("2 + 4", "3 + (−1)")} = ${sp(6, 2)}`], dann: () => { $("merke-kette").hidden = false; spiel("b-kette1", 2900, t => kette1(2, t), 7); } }]);
$("summe").innerHTML = [vk("a", "ta"), "+", vk("b", "tb"), "=", sp(2, 3), "+", sp(4, -1), "=", sp(6, 2)].join(" ");

const K2 = [[2, 0], [5, 1], [0, 3], [-2, -1]], K2G = { x: [-4, 7], y: [-2, 4], achsen: false };
function kette2(teil, t = null) {
  const { add, P } = netz($("b-kette2"), { ...K2G, karo: teil > 1 ? 1 : 0 }), q = K2.map(z => P(...z)), F = [GR, LI, OR]; [0, 1, 2].forEach(i => pfeilV(add, q[i], q[i + 1], { f: F[i], name: "abc"[i], seite: [1, -1, -1][i], op: teil > 1 ? .45 : 1 }));
  if (teil === 2 || (teil === 1 && t !== null)) pfeilV(add, q[0], q[3], { f: TX, u: t === null ? 1 : weich(t, 200, 900) });
  if (teil === 3) pfeilV(add, q[3], q[0], { f: TX, u: weich(t, 300, 1100) }); if (teil === 3) { wege(add, P, K2[3], K2[0], weich(t, 1600, 600) + weich(t, 2300, 500), false); }
  punktN(add, q[0], "S", [1, .8], TX, 34); punktN(add, q[3], "Z", [-1, .2], TX, 34);
}
$("drei-v").innerHTML = [["a", 3, 1, "ta"], ["b", -5, 2, "tb"], ["c", -2, -4, "t1"]].map(([n, x, y, k]) => `<span class="nowrap">${vk(n, k)} = ${sp(x, y)}</span>`).join("&ensp;");
schritte("a-kette2", [{ art: "spalte", springt: false, bild: () => kette2(1), frage: "Welcher eine Vektor führt von S nach Z? Zähl die drei oberen Zahlen zusammen, dann die drei unteren.", soll: [-4, -1], ok: "Oben: 3 + (−5) + (−2) = −4. Unten: 1 + 2 + (−4) = −1.", fehler: [[10, 7, "Du hast die Minuszeichen weggelassen. −5 heißt 5 nach links."], [4, 1, "Das ist der Weg von Z zurück nach S. Gefragt ist der Weg von S nach Z."], [-4, 7, "Oben stimmt. Unten: Die −4 heißt 4 nach unten."], [-2, 3, "Der dritte Vektor fehlt noch."]], sonst: "Zähl alle oberen Zahlen zusammen, dann alle unteren.", hilfen: ["Oben: 3 + (−5) + (−2). Du gehst 3 nach rechts, dann 5 und 2 nach links.", "Unten: 1 + 2 + (−4). Du gehst 3 nach oben, dann 4 nach unten.", `Zusammen: ${sp(-4, -1)}`] },
  { art: "spalte", bild: () => kette2(2), frage: "Am Ziel merkt der Professor: Der Spaten liegt noch am Start. Welcher Vektor führt von Z ohne Umweg zurück zu S?", soll: [4, 1], ok: "Der Hinweg ging 4 nach links und 1 nach unten. Der Rückweg geht 4 nach rechts und 1 nach oben.", fehler: [[-4, -1, "Das ist noch der Hinweg. Zurück geht es in die andere Richtung."], [4, -1, "Oben stimmt. Auch unten dreht sich die Richtung um."], [-4, 1, "Unten stimmt. Auch oben dreht sich die Richtung um."]], sonst: `Der Hinweg war ${sp(-4, -1)}. Dreh beide Richtungen um.`, hilfen: [`Der Hinweg war ${sp(-4, -1)}: 4 nach links, 1 nach unten.`, `Zurück: 4 nach rechts, 1 nach oben: ${sp(4, 1)}`], dann: () => { $("merke-gegen").hidden = false; spiel("b-kette2", 2900, t => kette2(3, t), 93); } }]);

/* ---------- 5 Vierecke und Mitte ---------- */
const P1 = { x: [-4, 7], y: [-4, 3] };
function para1(t = null) {
  const k = netz($("b-para1"), P1), { add, P } = k, A = P(-2, -1), B = P(2, -2), C = P(3, 1), D = P(-1, 2), s = { stroke: TX, "stroke-width": 6 };
  if (t !== null) { const u = weich(t, 900, 1300), d = misch([0, 0], [A[0] - B[0], A[1] - B[1]], u); if (t > 2300) { add(el("polygon", { points: punkte([A, B, C, D]), fill: LI, opacity: .15 })); add(linie(C, D, s)); } pfeilV(add, [B[0] + d[0], B[1] + d[1]], [C[0] + d[0], C[1] + d[1]], {}); }
  add(linie(A, B, s)); pfeilV(add, B, C, { op: t === null || t < 900 ? 1 : .6 });
  punktN(add, A, "A", [-1, .6], TX, 34); punktN(add, B, "B", [.3, 1], TX, 34); punktN(add, C, "C", [1, -.3], TX, 34); if (t > 2200) punktN(add, D, "D", [-.6, -1], LI, 34); return { ...k, ...P1 };
}
stelle($("a-para1"), { art: "tipp", frage: "Tipp auf die Stelle, an der D liegt.", soll: [-1, 2], start: [3, 1], karte: () => para1(), ok: "Von B nach C geht es 1 nach rechts und 3 nach oben. Von A nach D ist es genauso. D liegt bei (−1|2).", fehler: [[-3, -4, "Das wird ein Parallelogramm, aber die Reihenfolge stimmt nicht. Außen herum käme A, B, C, D nicht der Reihe nach. D muss neben C und neben A liegen."], [7, 0, "Das wird ein Parallelogramm, aber die Reihenfolge stimmt nicht. D muss neben C und neben A liegen."], [-1, 1, "Fast. Zähl von B nach C genau ab und geh denselben Weg von A aus."], [0, 2, "Fast. Zähl von B nach C genau ab und geh denselben Weg von A aus."]], sonst: "D liegt gegenüber von B. Die Seite von A nach D ist so lang wie die von B nach C und hat dieselbe Richtung.", hilfen: ["Zähl den grünen Pfeil ab: Von B nach C geht es 1 nach rechts und 3 nach oben.", "Geh von A aus 1 nach rechts und 3 nach oben."], dann: () => spiel("b-para1", 2800, para1, 93) });

$("heft-para").innerHTML = `<svg id="b-hpara" role="img" aria-label="Das Parallelogramm mit A(−2|−1), B(2|−2), C(3|1) und D. Die Pfeile von B nach C und von A nach D sind gleich."></svg>` + heftSchritte([["Das ist das Parallelogramm von eben, nur ohne Kästchen. Der Vektor von A nach D ist derselbe wie der von B nach C. Berechne ihn: Spitze minus Fuß.", zeileF(vk("BC"), "=", sp("3 − 2", "1 − (−2)"), "=", sp(1, 3))], ["Häng ihn an A an: Fuß plus Vektor.", "D(−2 + 1|−1 + 3)"], ["Rechne aus.", "D(−1|2)"]]);
/* Parallelogramm oder Dreieck aus Eckpunkten, ohne Kästchen. offen: letzte Ecke fehlt noch */
const wegVon = (q, alle) => { const M = [0, 1].map(i => alle.reduce((s, z) => s + z[i], 0) / alle.length); return [q[0] - M[0], -(q[1] - M[1])]; };
{ const { add, P } = netz($("b-hpara"), { x: [-4, 5], y: [-3, 3], karo: 0, zahlen: false }), Q = { A: [-2, -1], B: [2, -2], C: [3, 1], D: [-1, 2] }, V = Object.values(Q); add(el("polygon", { points: punkte(V.map(q => P(...q))), fill: TX, "fill-opacity": .06, stroke: TX, "stroke-width": 5 })); pfeilV(add, P(2, -2), P(3, 1)); pfeilV(add, P(-2, -1), P(-1, 2)); const R = { A: [-.2, 1], B: [0, 1], C: [.1, -1], D: [-.3, -1] }; for (const n in Q) punktN(add, P(...Q[n]), n === "D" ? "D" : pt(n, Q[n]), R[n], n === "D" ? LI : TX); }
const P2 = { x: [-4, 10], y: [-6, 4] };
function para2(teil, t = null) {
  const { add, P } = netz($("b-para2"), { ...P2, karo: t === null ? 0 : 1, zahlen: false }), A = P(1, -4), B = P(6, -2), C = P(4, 3), D = P(-1, 1), s = { stroke: TX, "stroke-width": 5 };
  if (t > 1700) { add(el("polygon", { points: punkte([A, B, C, D]), fill: LI, opacity: .15 })); add(linie(C, D, s)); } add(linie(A, B, s)); pfeilV(add, B, C, { f: GR }); if (t !== null) pfeilV(add, A, D, { f: GR, u: weich(t, 500, 1000) });
  punktN(add, A, "A(1|−4)", [.7, 1]); punktN(add, B, "B(6|−2)", [1, .3]); punktN(add, C, "C(4|3)", [.2, -1]); if (t > 1700) punktN(add, D, "D(−1|1)", [-1, -.3], LI);
}
schritte("a-para2", [{ art: "spalte", vor: vk("BC"), svg: $("b-para2"), bild: () => para2(1), frage: "Berechne den Vektor von B nach C.", soll: [-2, 5], ok: "4 − 6 = −2 und 3 − (−2) = 5.", fehler: [[2, -5, "Du hast Fuß minus Spitze gerechnet. Die Spitze ist C."], [-2, 1, "Oben stimmt. Unten: 3 − (−2) heißt 3 + 2."], [10, 1, "Du hast zusammengezählt. Rechne Spitze minus Fuß."]], sonst: "Spitze minus Fuß: C minus B.", hilfen: [`Setz ein, C minus B: ${sp("4 − 6", "3 − (−2)")}`, `4 − 6 = −2 und 3 + 2 = 5: ${sp(-2, 5)}`] },
  { art: "punkt", vor: "D", svg: $("b-para2"), bild: () => para2(2), frage: `Häng ${sp(-2, 5)} an die richtige Ecke an. Wo liegt D?`, soll: [-1, 1], ok: "Fuß A plus Vektor: 1 + (−2) = −1 und −4 + 5 = 1.", fehler: [[3, -9, "Du hast den Vektor abgezogen. A ist der Fuß, also Fuß plus Vektor."], [2, 8, "Du hast den Vektor an C angehängt. D liegt neben A: Häng ihn an A an."], [4, 3, "Das ist wieder C. Du hast den Vektor an B angehängt. Häng ihn an A an."], [9, -7, "Dieses Viereck hat eine andere Reihenfolge. D liegt gegenüber von B. Häng den Vektor an A an."]], sonst: "Der Vektor von A nach D ist derselbe wie der von B nach C. Rechne A plus Vektor.", hilfen: ["Außen herum kommt nach D wieder A. Also führt der Vektor von A nach D.", "Fuß plus Vektor: 1 + (−2) und −4 + 5.", "D(−1|1)"], dann: () => spiel("b-para2", 2300, t => para2(3, t), 93) }]);

const M1 = { x: [-4, 8], y: [-1, 7] }, M2 = { x: [-7, 5], y: [-4, 6] };
function mitteBild(teil, t = null) {
  const eins = teil === 1, G = eins ? M1 : M2, k = netz($("b-mitte"), { ...G, karo: eins || t !== null ? 1 : 0, zahlen: eins }), { add, P, H } = k, a = eins ? [-2, 1] : [-5, 4], b = eins ? [6, 5] : [3, -2], m = eins ? [2, 3] : [-1, 1], A = P(...a), B = P(...b), M = P(...m);
  add(linie(A, B, { stroke: TX, "stroke-width": 5 }));
  if (t !== null) { pfeilV(add, A, M, { u: weich(t, 200, 900) }); pfeilV(add, M, B, { u: weich(t, 1300, 900), f: LI }); }
  punktN(add, A, pt("A", a), eins ? [-.3, 1] : [-.1, -1], TX, 30, H); punktN(add, B, pt("B", b), eins ? [-.2, -1] : [.1, 1], TX, 30, H); if (t > 1100) punktN(add, M, eins ? "M(2|3)" : "M(−1|1)", eins ? [.3, 1] : [1, -.6], LI); return { ...k, ...G };
}
const mittePlatz = () => spiel("b-mitte", 2400, t => mitteBild(1, t), 93);
schritte("a-mitte", [{ art: "tipp", frage: "Der Punkt M ist die Mitte der Strecke AB. Tipp auf M.", soll: [2, 3], start: [-2, 1], karte: () => mitteBild(1), ok: "Von A nach B geht es 8 nach rechts und 4 nach oben. Bis zur Mitte ist es die Hälfte: 4 nach rechts und 2 nach oben.", fehler: [[4, 2, "Du hast die Hälfte vom Weg im Nullpunkt angehängt. Starte bei A."], [3, 3, "Fast. Dieser Punkt liegt nicht genau auf der Strecke."], [0, 2, "Der Punkt liegt auf der Strecke, aber näher bei A."], [4, 4, "Der Punkt liegt auf der Strecke, aber näher bei B."]], sonst: "Wie weit ist es von A nach B nach rechts und nach oben? Nimm davon die Hälfte.", hilfen: ["Von A nach B sind es 8 nach rechts und 4 nach oben.", "Die Hälfte davon: 4 nach rechts und 2 nach oben.", "Geh diesen halben Weg von A aus. Du landest bei (2|3)."], dann: () => { $("merke-mitte").hidden = false; } },
  { art: "punkt", vor: "M", bild: () => mitteBild(2), frage: "Jetzt ohne Kästchen: A(−5|4) und B(3|−2). Wo liegt der Mittelpunkt M?", soll: [-1, 1], ok: "(−5 + 3) : 2 = −1 und (4 + (−2)) : 2 = 1.", fehler: [[-2, 2, "Das ist die Summe. Teile noch beide Zahlen durch 2."], [4, -3, "Das ist der halbe Weg von A nach B. Du suchst aber den Punkt. Zähl zusammen, statt abzuziehen."], [-4, 3, "Du hast abgezogen. Für die Mitte zählst du beide x zusammen, dann beide y."], [8, -6, "Das ist der Vektor von A nach B. Gesucht ist der Punkt in der Mitte."], [4, 3, "Achte auf die Vorzeichen: −5 + 3 und 4 + (−2)."], [-1, 3, "Die erste Zahl stimmt. Bei der zweiten: 4 + (−2) = 2, dann durch 2."]], sonst: "Zähl beide x zusammen und teile durch 2. Mach dasselbe mit y.", hilfen: ["x: −5 + 3 = −2. Teile durch 2.", "y: 4 + (−2) = 2. Teile durch 2.", "M(−1|1)"], dann: () => spiel("b-mitte", 2400, t => mitteBild(2, t), 93) }], { name: "Aufgabe" });
$("mitte-zahlen").innerHTML = `<span class="nowrap">(−2 + 6) : 2 = 2</span>&ensp;<span class="nowrap">(1 + 5) : 2 = 3</span>`;
$("satz-mitte").innerHTML = zeileF(`M<span style="font-size:1.9em;font-weight:300">(</span>${bruch("x<sub>A</sub> + x<sub>B</sub>", "2")} | ${bruch("y<sub>A</sub> + y<sub>B</sub>", "2")}<span style="font-size:1.9em;font-weight:300">)</span>`);

/* ---------- 6 Länge und Fläche ---------- */
function laengeBild(teil, antwort = "?", t = null) {
  const zwei = teil === 3, { add, P } = netz($("b-laenge"), zwei ? { x: [-9, 9], y: [-1, 13], achsen: false, karo: 0 } : { x: [-1, 7], y: [-1, 4], achsen: false }), A = zwei ? [3, 0] : [1, 0], v = zwei ? [-5, 12] : [4, 3], B = [A[0] + v[0], A[1] + v[1]], pa = P(...A), pb = P(...B), E = P(B[0], A[1]);
  wege(add, P, A, B, 2, false); const r = 26; add(el("path", { d: `M${E[0] + (zwei ? r : -r)} ${E[1]}v${-r}h${zwei ? -r : r}`, fill: "none", stroke: TX, "stroke-width": 3 }));
  pfeilV(add, pa, pb, { f: LI, w: t === null ? 8 : 8 + 7 * Math.sin(weich(t, 200, 900) * Math.PI) }); punktN(add, pa, null, null, LI); if (zwei) { txt(add, [(pa[0] + E[0]) / 2, pa[1] + 26], "5", OR, 34); txt(add, [E[0] - 18, (pa[1] + pb[1]) / 2], "12", BL, 34, "end"); spalteB(add, P(6, 9.5), -5, 12, 36); } else { txt(add, [(pa[0] + E[0]) / 2, pa[1] + 30], "4", OR, 34); txt(add, [E[0] + 24, (pa[1] + pb[1]) / 2], "3", BL, 34); spalteB(add, P(.35, 3), 4, 3, 36); }
  const M = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]; txt(add, zwei ? [M[0] + 26, M[1] - 20] : [M[0] - 22, M[1] - 32], antwort, LI, 36, zwei ? "start" : "end");
}
schritte("a-laenge", [{ art: "wahl", bild: () => laengeBild(1), kopf: "Schritt 1 von 3", frage: "Welche Rechnung passt zur Länge vom Pfeil?", antworten: [["Länge = 4 + 3", false, "Das ist der Umweg: erst zur Seite, dann hoch. Der Pfeil ist die Abkürzung."], ["Länge² = 4² − 3²", false, "Abziehen musst du, wenn eine kurze Seite fehlt. Der Pfeil ist die längste Seite."], ["Länge² = 4² + 3²", true, "Die beiden kurzen Seiten sind 4 und 3. Ihre Quadrate ergeben zusammen das Quadrat der längsten Seite."]] },
  { art: "zahl", frage: "Wie viel ist 4² + 3²?", soll: 25, ok: "4 · 4 = 16 und 3 · 3 = 9. Zusammen 25.", fehler: [[7, "Du hast 4 + 3 gerechnet. 4² heißt 4 · 4."], [14, "4² heißt 4 · 4, nicht 4 · 2."], [49, "Du hast erst zusammengezählt. Rechne erst 4 · 4 und 3 · 3."]], sonst: "4² heißt 4 · 4. 3² heißt 3 · 3. Zähl beides zusammen.", hilfen: ["4 · 4 = 16 und 3 · 3 = 9.", "16 + 9 = 25."], kopf: "Schritt 2 von 3" },
  { art: "zahl", bild: () => laengeBild(2), einheit: "LE", frage: "Länge mal Länge ist 25. Wie lang ist der Pfeil?", soll: 5, ok: "√25 = 5, denn 5 · 5 = 25.", fehler: [[25, "25 ist die Länge mal sich selbst. Zieh noch die Wurzel."], [12.5, "Du hast halbiert. Gesucht ist die Zahl, die mal sich selbst 25 ergibt."], [7, "7 wäre der Umweg: erst zur Seite, dann hoch. Der Pfeil ist die Abkürzung."]], sonst: "Welche Zahl mal sich selbst ergibt 25?", hilfen: ["Welche Zahl mal sich selbst ergibt 25?", "5 · 5 = 25, also ist der Pfeil 5 LE lang."], kopf: "Schritt 3 von 3", springt: false, dann: () => { $("merke-laenge").hidden = false; } },
  { art: "zahl", bild: () => laengeBild(3), einheit: "LE", frage: `Jetzt mit Minus: Wie lang ist der Vektor ${sp(-5, 12)}?`, soll: 13, ok: "(−5)² + 12² = 25 + 144 = 169, und √169 = 13. Eine Zahl mal sich selbst ist nie negativ. Das Minus stört also nicht.", tol: .06, fehler: [[7, "Du hast −5 + 12 gerechnet. Nimm die Quadrate: (−5)² + 12²."], [17, "17 wäre der Umweg. Der Pfeil ist die Abkürzung."], [10.9, "Du hast 144 − 25 gerechnet. (−5)² ist aber (−5) · (−5) = 25, ohne Minus."], [169, "169 ist die Länge mal sich selbst. Zieh noch die Wurzel."]], sonst: "Rechne (−5)² + 12². Zieh dann die Wurzel.", hilfen: ["(−5)² = (−5) · (−5) = 25. Minus mal Minus ist Plus.", "12² = 144, zusammen 169.", "13 · 13 = 169, also 13 LE."], kopf: "Und jetzt du", dann: () => spiel("b-laenge", 1300, t => laengeBild(3, "13 LE", t), 7) }]);
$("satz-laenge").innerHTML = zeileF(`<span>|${vk("v")}| = √(x² + y²)</span>`);

const BO = { x: [-7, 6], y: [-5, 4] };
function seekarte(teil, t = null) {
  const { add, P, H } = netz($("b-boot"), { ...BO, karo: t === null ? 0 : .8, zahlen: false, grund: "#bfe0f2", linien: "#2f6f9f" }), h = P(-5, 2), j = P(3, -4), u = t === null ? 0 : weich(t, 500, 2600);
  add(el("ellipse", { cx: j[0] + 30, cy: j[1] + 6, rx: 66, ry: 25, fill: "#f0dba0", stroke: "#b89a55", "stroke-width": 3 })); add(el("path", { d: `M${j[0] + 56} ${j[1]}q8 -34 0 -58`, stroke: "#8a5a2e", "stroke-width": 7, fill: "none" })); add(el("path", { d: `M${j[0] + 56} ${j[1] - 58}q-30 -14 -40 12q24 -12 40 -12q30 -14 40 12q-24 -12 -40 -12q0 -20 -22 -26q14 12 22 26`, fill: "#2f7d46" }));
  add(el("rect", { x: h[0] - 96, y: h[1] - 9, width: 84, height: 18, fill: "#a5672f", stroke: "#5c3f20", "stroke-width": 2 }));
  pfeilV(add, h, j, { f: LI, strich: t === null ? "10 9" : null, w: 5 }); if (teil === 2 || t !== null) wege(add, P, [-5, 2], [3, -4], 2, true);
  const b = misch(h, j, u), g = add(el("g", { transform: `translate(${b[0]} ${b[1]})` })); g.innerHTML = '<path d="M-30-4H32L22 14H-22Z" fill="#c22a22" stroke="#5b1512" stroke-width="2"/><path d="M0-4V-50" stroke="#5c3f20" stroke-width="4"/><path d="M4-48L32-10H4Z" fill="#fff" stroke="#625d55" stroke-width="2"/>';
  punktN(add, h, null); txt(add, [12, h[1] - 70], "Hafen H(−5|2)", TX, 30, "start"); punktN(add, j, "Insel J(3|−4)", [-1, .5], TX, 30, H); if (t > 3000) txt(add, [(h[0] + j[0]) / 2 - 26, (h[1] + j[1]) / 2 + 26], "10 km", LI, 36, "end");
}
schritte("a-boot", [{ art: "spalte", vor: vk("HJ"), bild: () => seekarte(1), frage: "Welcher Vektor führt vom Hafen H zur Insel J?", soll: [8, -6], ok: "3 − (−5) = 8 und −4 − 2 = −6.", fehler: [[-8, 6, "Das ist die Fahrt von der Insel zurück zum Hafen. Rechne Spitze minus Fuß, also J minus H."], [-2, -6, "Unten stimmt. Oben: 3 − (−5) heißt 3 + 5."], [-2, -2, "Du hast zusammengezählt. Rechne Spitze minus Fuß, also J minus H."], [8, -2, "Oben stimmt. Unten: −4 − 2. Von −4 geht es noch 2 weiter nach unten."]], sonst: "Spitze minus Fuß: J minus H.", hilfen: [`Setz ein, J minus H: ${sp("3 − (−5)", "−4 − 2")}`, `3 + 5 = 8 und −4 − 2 = −6: ${sp(8, -6)}`] },
  { art: "zahl", einheit: "km", bild: () => seekarte(2), frage: "Wie weit fährt das Boot?", soll: 10, tol: .06, ok: "8² + (−6)² = 64 + 36 = 100, und √100 = 10.", fehler: [[14, "14 km wäre der Umweg: erst nach rechts, dann nach unten. Das Boot fährt geradeaus."], [2, "Du hast 8 − 6 gerechnet. Nimm die Quadrate: 8² + (−6)²."], [5.3, "Du hast 64 − 36 gerechnet. (−6)² ist aber plus 36."], [100, "100 ist die Länge mal sich selbst. Zieh noch die Wurzel."], [50, "Du hast 100 halbiert. Zieh die Wurzel: Welche Zahl mal sich selbst ergibt 100?"]], sonst: "Rechne 8² + (−6)² und zieh die Wurzel.", hilfen: ["8² = 64 und (−6)² = 36.", "64 + 36 = 100.", "10 · 10 = 100, also 10 km."], dann: () => spiel("b-boot", 3300, t => seekarte(3, t), 93) }]);

/* Fläche: Die bunten Dreiecke rutschen zusammen, übrig bleibt 5 · 4 − 2 · 1 */
function flaeche1(teil, t = null) {
  const svg = $("b-fl1"), m = 82, X = 62, Y = 34, P = (x, y) => [X + x * m, Y + (5 - y) * m], u = teil > 1 ? 1 : t === null ? 0 : weich(t, 300, 1300), v = teil > 1 ? 1 : t === null ? 0 : weich(t, 1800, 1300);
  svg.setAttribute("viewBox", "0 0 720 506"); svg.replaceChildren(); const add = e => (svg.append(e), e), pol = (ps, f, op, dx = 0, dy = 0) => ["var(--papier)", f].forEach((f, i) => add(el("polygon", { points: punkte(ps.map(([x, y]) => P(x + dx, y + dy))), fill: f, "fill-opacity": i ? op : 1, stroke: f, "stroke-width": 3, "stroke-linejoin": "round" })));
  const ende = v === 1; add(el("rect", { x: X, y: Y, width: 7 * m, height: 5 * m, fill: BL, opacity: .3 })); // alles ist blau, die Stücke decken ab
  pol([[5, 0], [7, 0], [7, 1], [5, 1]], LE, .35); pol([[0, 4], [2, 4], [2, 5], [0, 5]], LE, .35);
  pol([[2, 4], [2, 5], [7, 5]], OR, .4); pol([[0, 0], [0, 4], [2, 4]], LI, .35); pol([[0, 0], [5, 0], [5, 1]], OR, .4, 2 * u, 4 * u); pol([[5, 1], [7, 1], [7, 5]], LI, .35, -5 * v, -v);
  let d = ""; for (let i = 0; i <= 7; i++) d += `M${P(i, 0)}L${P(i, 5)}`; for (let i = 0; i <= 5; i++) d += `M${P(0, i)}L${P(7, i)}`; add(el("path", { d, stroke: LE, "stroke-width": 1.5, opacity: .45 })); add(el("rect", { x: X, y: Y, width: 7 * m, height: 5 * m, fill: "none", stroke: TX, "stroke-width": 4 }));
  if (!u) { pfeilV(add, P(0, 0), P(5, 1), { name: "a", seite: -1, weg: 38 }); pfeilV(add, P(0, 0), P(2, 4), { f: LI, name: "b", seite: 1, weg: 38 }); }
  if (ende) { const s = { stroke: TX, "stroke-width": 3 }, mass = (a, b, t2, p) => { add(linie(a, b, s)); const l = a[0] === b[0]; for (const q of [a, b]) add(linie([q[0] - (l ? 9 : 0), q[1] - (l ? 0 : 9)], [q[0] + (l ? 9 : 0), q[1] + (l ? 0 : 9)], s)); txt(add, p, t2, TX, 32); }; mass([P(2, 0)[0], P(0, 0)[1] + 20], [P(7, 0)[0], P(0, 0)[1] + 20], "5", [P(4.5, 0)[0], P(0, 0)[1] + 44]); mass([P(7, 0)[0] + 22, P(0, 0)[1]], [P(7, 0)[0] + 22, P(0, 4)[1]], "4", [P(7, 0)[0] + 48, P(0, 2)[1]]); }
}
schritte("a-fl1", [{ art: "wahl", bild: () => flaeche1(1), frage: "Wir schieben das untere orange Dreieck nach oben und das rechte lila Dreieck nach links, jeweils zum gleichen Dreieck. Ist die nicht bedeckte Fläche danach größer, kleiner oder gleich groß?", antworten: [["größer", false, "Dafür müssten am Ende Stücke übereinanderliegen. Jedes findet aber seinen eigenen Platz."], ["kleiner", false, "Dafür müssten bunte Stücke dazukommen. Es sind aber dieselben wie vorher, nur an anderer Stelle."], ["gleich groß", true, "Dieselben Stücke decken gleich viel ab, ohne übereinanderzuliegen. Also bleibt gleich viel Blau, nur in einer anderen Form."]], dann: () => { } },
  { art: "zahl", einheit: "Kästchen", frage: "Wie viele Kästchen sind jetzt nicht bedeckt, also blau?", soll: 18, bild: () => spiel("b-fl1", 3300, t => flaeche1(1, t), 93), ok: "Die blaue Fläche ist 5 breit und 4 hoch, das sind 20. Rechts unten fehlt ein graues Stück mit 2 · 1 = 2. Also 20 − 2 = 18. So groß ist auch das Parallelogramm.", fehler: [[20, "5 · 4 = 20 ist richtig. Rechts unten fehlt aber noch das graue Stück."], [35, "35 hat das ganze Rechteck. Gesucht ist nur das Blaue."], [22, "Das graue Stück rechts unten fehlt. Zieh es ab."], [19, "Das graue Stück rechts unten ist 2 breit und 1 hoch. Wie viele Kästchen sind das?"], [16, "Zieh nur das graue Stück unten rechts ab. Das obere liegt nicht im 5 mal 4 großen Teil."]], sonst: "Das Blaue ist 5 breit und 4 hoch. Eine Ecke fehlt.", hilfen: ["Ohne die Lücke wäre das Blaue 5 breit und 4 hoch: 5 · 4 = 20.", "Rechts unten fehlt das graue Stück: 2 · 1 = 2.", "20 − 2 = 18."] }]);

/* Über Kreuz */
{ const svg = $("b-kreuz"); svg.setAttribute("viewBox", "0 0 720 330"); const add = e => (svg.append(e), e), x = [250, 470], y = [112, 216];
  vname(add, [x[0], 40], "a", GR, 36); vname(add, [x[1], 40], "b", LI, 36);
  for (const [a, b] of [[0, 1], [1, 0]]) add(linie([x[0] + 26, y[a] + (a ? -12 : 12)], [x[1] - 26, y[b] + (b ? -12 : 12)], { stroke: TX, "stroke-width": 5 }));
  [[5, 1], [2, 4]].forEach((v, i) => { txt(add, [x[i], y[0]], v[0], OR, 48); txt(add, [x[i], y[1]], v[1], BL, 48); add(el("path", { d: `M${x[i] - 34} 80q-20 84 0 168M${x[i] + 34} 80q20 84 0 168`, fill: "none", stroke: TX, "stroke-width": 4 })); });
  [["1", "5 · 4", y[1]], ["2", "1 · 2", y[0]]].forEach(([n, s, h]) => { add(el("circle", { cx: 560, cy: h, r: 19, fill: "none", stroke: TX, "stroke-width": 3 })); txt(add, [560, h + 1], n, TX, 26); txt(add, [592, h], s, TX, 38, "start"); });
  txt(add, [360, 296], "5 · 4 − 1 · 2 = 18", TX, 40); }
$("satz-fl").innerHTML = nw("F = x<sub>a</sub> · y<sub>b</sub> − y<sub>a</sub> · x<sub>b</sub>");
/* Parallelogramm aus zwei Vektoren am Punkt O. n: Namen, oder Punkte */
function flaeche2(svg, G, a, b, { text = "?", t = null } = {}) {
  const { add, P } = netz(svg, { ...G, achsen: false, karo: t === null ? 0 : weich(t, 0, 600) }), O = P(0, 0), A = P(...a), B = P(...b), C = P(a[0] + b[0], a[1] + b[1]);
  add(el("polygon", { points: punkte([O, A, C, B]), fill: BL, "fill-opacity": .12 + (t === null ? 0 : .2 * weich(t, 400, 700)), stroke: TX, "stroke-width": 3, "stroke-dasharray": "9 7" })); const lr = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : -1; pfeilV(add, O, A, { name: "a", seite: lr }); pfeilV(add, O, B, { f: LI, name: "b", seite: -lr }); txt(add, [(O[0] + C[0]) / 2, (O[1] + C[1]) / 2], text, TX, 38);
}
const FG = { x: [-1, 9], y: [-2, 4] }; flaeche2($("b-fl2"), FG, [6, -1], [2, 3], {});
stelle($("a-fl2"), { art: "zahl", minus: true, einheit: "FE", frage: `Wie groß ist das Parallelogramm aus ${vk("a", "ta")} = ${sp(6, -1)} und ${vk("b", "tb")} = ${sp(2, 3)}?`, soll: 20, ok: "6 · 3 − (−1) · 2 = 18 − (−2) = 18 + 2 = 20.", fehler: [[16, "Du bist fast da: (−1) · 2 = −2. Davon noch das Minus davor: 18 − (−2) heißt 18 + 2."], [-20, "Du hast mit b angefangen. Die Rechnung stimmt, aber eine Fläche ist nie negativ. Lass das Minus weg."], [10, "Du hast halbiert. Das Parallelogramm ist die ganze Fläche."], [18, "Das ist nur der erste Teil: 6 · 3. Zieh noch (−1) · 2 ab."], [9, "Du hast nicht über Kreuz gerechnet. Nimm 6 mal 3 und −1 mal 2."], [15, "Du hast nicht über Kreuz gerechnet. Nimm 6 mal 3 und −1 mal 2."]], sonst: "Schreib beide Vektoren nebeneinander. Rechne über Kreuz: links oben mal rechts unten, minus links unten mal rechts oben.", hilfen: ["Links oben mal rechts unten: 6 · 3 = 18.", "Links unten mal rechts oben: (−1) · 2 = −2.", "18 − (−2) = 18 + 2 = 20."], dann: () => spiel("b-fl2", 1300, t => flaeche2($("b-fl2"), FG, [6, -1], [2, 3], { t, text: "20 FE" }), 93) });

/* Dreieck als halbes Parallelogramm */
function dreieck(svg, G, Q, { t = null, vek = 0, text = "", halb = 0, karo = 0, R = {} } = {}) {
  const { add, P, H } = netz(svg, { ...G, zahlen: false, karo }), [a, b, c] = Q, d = [b[0] + c[0] - a[0], b[1] + c[1] - a[1]], A = P(...a), B = P(...b), C = P(...c), D = P(...d), M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
  if (halb) { const w = 180 * (1 - halb); add(el("polygon", { points: punkte([B, D, C]), fill: OR, "fill-opacity": .25, stroke: OR, "stroke-width": 3, "stroke-dasharray": "9 7", transform: `rotate(${w} ${M[0]} ${M[1]})` })); }
  add(el("polygon", { points: punkte([A, B, C]), fill: BL, "fill-opacity": .25, stroke: TX, "stroke-width": 5, "stroke-linejoin": "round" })); if (vek > 0) pfeilV(add, A, B, {}); if (vek > 1) pfeilV(add, A, C, { f: LI });
  if (text) txt(add, [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], text, TX, 36); ["A", "B", "C"].forEach((n, i) => punktN(add, P(...Q[i]), pt(n, Q[i]), R[n] || wegVon(Q[i], Q), TX, 30, H));
}
const D1 = [[1, 1], [5, 2], [3, 5]], D1G = { x: [-1, 9], y: [-1, 7] }, D1R = { A: [0, 1], B: [1, .3], C: [-.6, -1] }, halbBild = (t = 1e4) => dreieck($("b-fl3"), D1G, D1, { halb: weich(t, 600, 1500) || .0001, vek: 2, R: D1R }); halbBild();
beimZeigen["flaeche-3"] = () => { if (ruhig) return; spiel("b-fl3", 2200, halbBild, 93); $("b-fl3").parentNode.classList.remove("klebt"); };
$("heft-fl").innerHTML = heftSchritte([["Nimm zwei Vektoren, die an derselben Ecke anfangen, hier bei A. Rechne jedes Mal Spitze minus Fuß.", zeileF(vk("AB"), "=", sp(4, 1)) + zeileF(vk("AC"), "=", sp(2, 4))], ["Rechne über Kreuz: links oben mal rechts unten, minus links unten mal rechts oben. Das ist die Fläche vom Parallelogramm: 14&nbsp;FE.", nw("4 · 4 − 1 · 2 = 14")], ["Das Dreieck ist die Hälfte davon.", nw("F = 14 : 2 = 7 FE")]]);
const D2 = [[-2, -1], [4, 1], [1, 5]], D2G = { x: [-5, 7], y: [-3, 7] }, D2R = { A: [-.4, 1], B: [1, .3], C: [0, -1] }, d2 = o => dreieck($("b-fl4"), D2G, D2, { R: D2R, ...o });
schritte("a-fl3", [{ art: "spalte", vor: vk("AB"), svg: $("b-fl4"), bild: () => d2({}), frage: "Berechne den Vektor von A nach B.", soll: [6, 2], springt: false, ok: "4 − (−2) = 6 und 1 − (−1) = 2.", fehler: [[2, 0, "Vor beiden Zahlen von A steht schon ein Minus. 4 − (−2) heißt 4 + 2."], [-6, -2, "Du hast Fuß minus Spitze gerechnet. Die Spitze ist B."]], sonst: "Spitze minus Fuß: B minus A.", hilfen: [`Setz ein, B minus A: ${sp("4 − (−2)", "1 − (−1)")}`, `Das ist ${sp(6, 2)}`] },
  { art: "spalte", vor: vk("AC"), svg: $("b-fl4"), bild: () => d2({ vek: 1 }), frage: "Berechne den Vektor von A nach C.", soll: [3, 6], springt: false, ok: "1 − (−2) = 3 und 5 − (−1) = 6.", fehler: [[-1, 4, "Vor beiden Zahlen von A steht schon ein Minus. 1 − (−2) heißt 1 + 2."], [-3, -6, "Du hast Fuß minus Spitze gerechnet. Die Spitze ist C."], [-3, 4, "Das ist der Vektor von B nach C. Fang wieder bei A an."]], sonst: "Spitze minus Fuß: C minus A.", hilfen: [`Setz ein, C minus A: ${sp("1 − (−2)", "5 − (−1)")}`, `Das ist ${sp(3, 6)}`] },
  { art: "zahl", minus: true, einheit: "FE", svg: $("b-fl4"), bild: () => d2({ vek: 2, text: "?" }), frage: `Die Vektoren sind ${sp(6, 2)} und ${sp(3, 6)}. Wie groß ist das Dreieck?`, soll: 15, ok: "6 · 6 − 2 · 3 = 36 − 6 = 30. Das ist das Parallelogramm. Das Dreieck ist halb so groß: 15.", fehler: [[30, "30 FE hat das ganze Parallelogramm. Das Dreieck ist die Hälfte."], [-15, "Eine Fläche ist nie negativ. Lass das Minus weg."], [21, "Zwischen den beiden Malaufgaben steht Minus: 36 − 6."], [42, "Zwischen den beiden Malaufgaben steht Minus: 36 − 6. Und halbiere am Ende."], [3, "Du hast nicht über Kreuz gerechnet. Nimm 6 mal 6 und 2 mal 3."], [33, "Halbiere erst am Ende: 36 − 6, dann durch 2."]], sonst: "Rechne über Kreuz und halbiere dann.", hilfen: ["Links oben mal rechts unten: 6 · 6 = 36.", "Links unten mal rechts oben: 2 · 3 = 6. 36 − 6 = 30.", "Das Dreieck ist die Hälfte: 30 : 2 = 15."], dann: () => spiel("b-fl4", 2300, t => d2({ vek: 2, text: "15 FE", halb: weich(t, 400, 1500) || .0001 }), 93) }]);

/* ---------- 7 Üben ---------- */
const zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ohne0 = (a, b) => { let n; do n = zw(a, b); while (!n); return n; }, plus = (a, b) => [a[0] + b[0], a[1] + b[1]], minusV = (a, b) => [a[0] - b[0], a[1] - b[1]], det = (a, b) => a[0] * b[1] - a[1] * b[0];
const punkt = (r = 6) => { let q; do q = [ohne0(-r, r), ohne0(-r, r)]; while (q[0] === q[1]); return q; };
/* Vektor, bei dem Vertauschen und Vorzeichenfehler auffallen. Vektoren aus Heft und Beispielen kommen nicht vor. */
const VERGEBEN = ["-4,6", "1,3", "4,1", "2,4", "5,-4", "6,4"], vektor = (r = 7) => { let v; do v = [ohne0(-r, r), ohne0(-r, r)]; while (Math.abs(v[0]) === Math.abs(v[1]) || Math.hypot(...v) < 3 || VERGEBEN.includes(v.join())); return v; };
/* Ausschnitt so wählen, dass alles hineinpasst und das Bild nicht zu hoch wird */
function ausschnitt(Q, rand = 2, null0 = true) {
  const X = [...Q.map(q => q[0]), ...(null0 ? [0] : [])], Y = [...Q.map(q => q[1]), ...(null0 ? [0] : [])], y = [Math.min(...Y) - 1, Math.max(...Y) + 1]; let x = [Math.min(...X) - rand, Math.max(...X) + rand];
  while (x[1] - x[0] < (y[1] - y[0]) * 1.2) { x[0]--; if (x[1] - x[0] < (y[1] - y[0]) * 1.2) x[1]++; } return { x, y };
}
const setz = (f, g, o) => `${zahl(f)} ${o} ${kl(g)}`;
const probe = v => `${Math.abs(v[0])} nach ${v[0] < 0 ? "links" : "rechts"}, ${Math.abs(v[1])} nach ${v[1] < 0 ? "unten" : "oben"}`;
/* Fehler, die zufällig die richtige Antwort sind oder doppelt vorkommen, fliegen heraus */
const sauber = (l, soll) => { const s = [].concat(soll), k = z => z.slice(0, -1).join(); return l.filter((z, i) => k(z) !== s.join() && !l.slice(0, i).some(w => k(w) === k(z))); };
const svgU = $("b-ueben");
/* Zwei Punkte: vor der Antwort ohne Kästchen und ohne Pfeil */
const bildZwei = (a, b, n, um, neu = null) => (t = null) => { const G = ausschnitt([a, b], 3), { add, P, H } = netz(svgU, { ...G, karo: t === null ? 0 : 1, zahlen: false }), [f, s] = um ? [b, a] : [a, b]; if (t !== null) wege(add, P, f, s, weich(t, 200, 700) + weich(t, 1000, 700)); pfeilV(add, P(...f), P(...s), { f: LI, u: t === null ? 1 : weich(t, 1800, 700), ...(t === null ? { strich: "10 9", w: 5, op: .75 } : {}) }); [a, b].forEach((q, i) => punktN(add, P(...q), pt(n[i], q), q === f ? [f[0] - s[0], 0] : [0, f[1] - s[1]], TX, 30, H)); };
const spitzeMinusFuss = (f, s, nf, ns) => ({ soll: minusV(s, f), ok: `${setz(s[0], f[0], "−")} = ${zahl(s[0] - f[0])} und ${setz(s[1], f[1], "−")} = ${zahl(s[1] - f[1])}. Also ${probe(minusV(s, f))}.`,
  fehler: [[f[0] - s[0], f[1] - s[1], `Du hast Fuß minus Spitze gerechnet. Die Spitze ist ${ns}, der Fuß ist ${nf}.`], [s[0] + f[0], s[1] + f[1], "Du hast zusammengezählt. Rechne Spitze minus Fuß. Achte dabei auf zwei Minus hintereinander."], [...s, `Das sind die Zahlen von ${ns}. Zieh noch die Zahlen von ${nf} ab.`]], sonst: `Spitze minus Fuß: ${ns} minus ${nf}, erst x, dann y.`, einzeln: [0, 1].map(i => `Rechne noch einmal: ${setz(s[i], f[i], "−")}.`),
  hilfen: [`Der Fuß ist ${nf}, die Spitze ist ${ns}. Setz ein: ${sp(setz(s[0], f[0], "−"), setz(s[1], f[1], "−"))}`, `Das ist ${sp(...minusV(s, f))}`] });
const AUFGABEN = {
  vec() { const v = vektor(), a = punkt(4), b = plus(a, v); if (!b[0] || !b[1]) return AUFGABEN.vec(); const S = spitzeMinusFuss(a, b, "A", "B");
    return { text: `${nw(pt("A", a))} und ${nw(pt("B", b))}. Gesucht ist der Vektor ${vk("AB")}.`, bild: bildZwei(a, b, ["A", "B"]), schritte: [{ art: "zahl", minus: true, kopf: "Schritt 1 von 2", frage: "Wie heißt die obere Zahl vom Vektor?", soll: v[0], ok: "", fehler: [[-v[0], "Du hast Fuß minus Spitze gerechnet. Die Spitze ist B."], [a[0] + b[0], "Du hast zusammengezählt. Achte auf die Vorzeichen."], [v[1], "Das ist die untere Zahl. Oben steht x, also die erste Zahl der Punkte."]], sonst: `Die Spitze ist B, der Fuß ist A. Rechne ${setz(b[0], a[0], "−")}.`, hilfen: [`Rechne x der Spitze minus x vom Fuß: ${setz(b[0], a[0], "−")}.`, `Das ist ${zahl(v[0])}.`] }, { art: "spalte", kopf: "Schritt 2 von 2", vor: vk("AB"), frage: "Wie heißt der ganze Vektor?", ...S }] }; },
  fuss() { const v = vektor(), a = punkt(5), b = plus(a, v); if (!b[0] || !b[1]) return AUFGABEN.fuss(); const bild = (t = null) => { const G = ausschnitt([a, b]), { add, P, H } = netz(svgU, { ...G, karo: t === null ? 0 : 1, zahlen: false }); if (t !== null) pfeilV(add, P(...a), P(...b), { u: weich(t, 200, 1000), f: LI }); punktN(add, P(...b), pt("B", b), [0, v[1] > 0 ? -1 : 1], TX, 30, H); if (t !== null) punktN(add, P(...a), pt("A", a), [0, v[1] > 0 ? 1 : -1], LI, 30, H); };
    return { text: `${nw(`${vk("AB")} = ${sp(...v)}`)} Die Spitze ist ${nw(pt("B", b))}.`, bild, schritte: [{ art: "punkt", vor: "A", frage: "Rückwärts: Wo liegt der Fuß A?", soll: a, ok: `${setz(b[0], v[0], "−")} = ${zahl(a[0])} und ${setz(b[1], v[1], "−")} = ${zahl(a[1])}. Spitze minus Vektor ist Fuß.`, fehler: [[...plus(b, v), "Du hast den Vektor angehängt. B ist aber schon die Spitze. Geh rückwärts."], [-a[0], -a[1], "Du hast Vektor minus Spitze gerechnet. Nimm Spitze minus Vektor."]], sonst: "B ist die Spitze. Geh den Vektor rückwärts: Spitze minus Vektor.", hilfen: [`Rückwärts heißt: ${probe([-v[0], -v[1]])}.`, `Rechne ${setz(b[0], v[0], "−")} und ${setz(b[1], v[1], "−")}.`, pt("A", a)] }] }; },
  spitze() { const v = vektor(), a = punkt(5), b = plus(a, v); if (!b[0] || !b[1]) return AUFGABEN.spitze(); const bild = (t = null) => { const G = ausschnitt([a, b]), { add, P, H } = netz(svgU, { ...G, karo: t === null ? 0 : 1, zahlen: false }); if (t !== null) pfeilV(add, P(...a), P(...b), { u: weich(t, 200, 1000), f: LI }); punktN(add, P(...a), pt("P", a), [0, v[1] > 0 ? 1 : -1], TX, 30, H); if (t !== null) punktN(add, P(...b), pt("Q", b), [0, v[1] > 0 ? -1 : 1], LI, 30, H); };
    return { text: `${nw(`${vk("PQ")} = ${sp(...v)}`)} Der Fuß ist ${nw(pt("P", a))}.`, bild, schritte: [{ art: "punkt", vor: "Q", frage: "Wo liegt die Spitze Q?", soll: b, ok: `${setz(a[0], v[0], "+")} = ${zahl(b[0])} und ${setz(a[1], v[1], "+")} = ${zahl(b[1])}. Fuß plus Vektor ist Spitze.`, fehler: [[...minusV(a, v), "Du hast den Vektor abgezogen. P ist der Fuß, also Fuß plus Vektor."], [a[0] + v[1], a[1] + v[0], "Du hast im Vektor oben und unten vertauscht. Oben steht x."], [...v, "Starte bei P, nicht im Nullpunkt."]], sonst: "P ist der Fuß. Häng den Vektor an: Fuß plus Vektor.", hilfen: [`Geh von P aus ${probe(v)}.`, `Rechne ${setz(a[0], v[0], "+")} und ${setz(a[1], v[1], "+")}.`, pt("Q", b)] }] }; },
  fremd() { const v = vektor(), f = punkt(4), s = plus(f, v), [n1, n2] = wuerfel([["E", "K"], ["K", "T"], ["L", "R"], ["P", "Q"], ["D", "G"]]); if (!s[0] || !s[1]) return AUFGABEN.fremd();
    return { text: `${nw(pt(n1, s))} und ${nw(pt(n2, f))}. Gesucht ist der Vektor ${vk(n2 + n1)}. Achte auf die Reihenfolge der Buchstaben.`, bild: bildZwei(s, f, [n1, n2], true), schritte: [{ art: "spalte", vor: vk(n2 + n1), frage: `Berechne den Vektor ${vk(n2 + n1)}.`, ...spitzeMinusFuss(f, s, n2, n1) }] }; },
  kette() { let l, s; do { l = [vektor(5), vektor(5), ...(Math.random() < .5 ? [vektor(4)] : [])]; s = l.reduce(plus); } while (!s[0] || !s[1] || Math.abs(s[0]) === Math.abs(s[1]) || l.some((v, i) => i && (Math.abs(det(v, l[i - 1])) < 5 || Math.abs(det(v, l[i - 1])) < .5 * Math.hypot(...v) * Math.hypot(...l[i - 1])))); const Q = [[0, 0]]; l.forEach(v => Q.push(plus(Q.at(-1), v))); const F = [GR, LI, OR], K = ["ta", "tb", "t1"], betrag = l.reduce((a, v) => [a[0] + Math.abs(v[0]), a[1] + Math.abs(v[1])], [0, 0]);
    return { text: l.map((v, i) => nw(`${vk("abc"[i], K[i])} = ${sp(...v)}`)).join("&ensp;"), bild: (t = null) => { const { add, P } = netz(svgU, { ...ausschnitt(Q, 1, false), achsen: false, karo: t === null ? 0 : 1 }); l.forEach((v, i) => { const p = i ? l[i - 1] : l[1]; pfeilV(add, P(...Q[i]), P(...Q[i + 1]), { f: F[i], name: "abc"[i], seite: det(v, p) > 0 ? (i ? 1 : 1) : -1, op: t === null ? 1 : .55 }); }); if (t !== null) pfeilV(add, P(...Q[0]), P(...Q.at(-1)), { f: TX, u: weich(t, 200, 1100) }); punktN(add, P(...Q[0]), null); },
      schritte: [{ art: "spalte", frage: `Die Vektoren hängen aneinander. Welcher eine Vektor führt vom Anfang bis zum Ende?`, soll: s, ok: `Oben: ${l.map((v, i) => i ? kl(v[0]) : zahl(v[0])).join(" + ")} = ${zahl(s[0])}. Unten: ${l.map((v, i) => i ? kl(v[1]) : zahl(v[1])).join(" + ")} = ${zahl(s[1])}.`, fehler: [[...betrag, "Achte auf die Minuszeichen. Sie heißen links und unten."], [-s[0], -s[1], "Das ist der Rückweg, vom Ende zum Anfang."], ...(l[2] ? [[...plus(l[0], l[1]), "Der dritte Vektor fehlt noch."]] : [[...minusV(l[0], l[1]), "Du hast abgezogen. Zähl zusammen."]])], sonst: "Zähl alle oberen Zahlen zusammen, dann alle unteren.", hilfen: [`Oben: ${l.map((v, i) => i ? kl(v[0]) : zahl(v[0])).join(" + ")} = ${zahl(s[0])}.`, `Unten: ${l.map((v, i) => i ? kl(v[1]) : zahl(v[1])).join(" + ")} = ${zahl(s[1])}.`, sp(...s)] }] }; },
  gegen() { const v = vektor(); return { text: nw(`${vk("AB")} = ${sp(...v)}`), bild: (t = null) => { const { add, P } = netz(svgU, { ...ausschnitt([[0, 0], v], 1, false), achsen: false, karo: 1 }), A = P(0, 0), B = P(...v); pfeilV(add, A, B, { op: t === null ? 1 : .35 }); if (t !== null) pfeilV(add, B, A, { f: LI, u: weich(t, 200, 1100) }); punktN(add, A, "A", [-v[0], v[1]], TX, 34); punktN(add, B, "B", [v[0], -v[1]], TX, 34); },
    schritte: [{ art: "spalte", vor: vk("BA"), frage: "Welcher Vektor führt von B zurück nach A?", soll: [-v[0], -v[1]], ok: "Der Gegenvektor: Beide Vorzeichen drehen sich um.", fehler: [[...v, "Das ist der Hinweg von A nach B. Gesucht ist der Rückweg."]], sonst: "Zurück geht es gleich weit, aber in die andere Richtung.", hilfen: [`Hin: ${probe(v)}.`, `Zurück: ${probe([-v[0], -v[1]])}.`, sp(-v[0], -v[1])] }] }; },
  vier() { let a, b, c, d; do { a = punkt(4); const v = vektor(6), w = vektor(6); b = plus(a, v); c = plus(b, w); d = plus(a, w); if (Math.abs(det(v, w)) < 13 || Math.abs(det(v, w)) < .5 * Math.hypot(...v) * Math.hypot(...w)) a = null; } while (!a || [b, c, d].some(q => !q[0] || !q[1] || Math.max(Math.abs(q[0]), Math.abs(q[1])) > 7)); const bc = minusV(c, b), Q = [a, b, c, d];
    return { text: `ABCD ist ein Parallelogramm mit ${nw(pt("A", a))}, ${nw(pt("B", b))} und ${nw(pt("C", c))}.`, bild: (t = null) => { const { add, P, H } = netz(svgU, { ...ausschnitt(Q, 3), karo: t === null ? 0 : 1, zahlen: false }), p = Q.map(q => P(...q)), s = { stroke: TX, "stroke-width": 5 }; if (t !== null) { pfeilV(add, p[1], p[2], {}); pfeilV(add, p[0], p[3], { u: weich(t, 400, 1000) }); if (t > 1400) add(linie(p[2], p[3], s)); } add(linie(p[0], p[1], s)); if (t === null) add(linie(p[1], p[2], s)); Q.slice(0, t > 1400 ? 4 : 3).forEach((q, i) => punktN(add, p[i], pt("ABCD"[i], q), wegVon(q, Q), i === 3 ? LI : TX, 28, H)); },
      schritte: [{ art: "punkt", vor: "D", frage: "Wo liegt die vierte Ecke D?", soll: d, ok: `Der Vektor von B nach C ist ${sp(...bc)}. An A angehängt: ${nw(pt("D", d))}.`, fehler: [[...minusV(plus(a, b), c), "Du hast den Vektor von B nach C abgezogen. Häng ihn an A an."], [...minusV(plus(b, c), a), "Dieses Viereck hat eine andere Reihenfolge. D liegt gegenüber von B, neben A und C."], [...bc, "Das ist der Vektor von B nach C. Häng ihn noch an A an."], [...plus(c, bc), "Du hast den Vektor an C angehängt. Häng ihn an A an."]], sonst: "Der Vektor von A nach D ist derselbe wie der von B nach C.", hilfen: ["Rechne zuerst den Vektor von B nach C: Spitze minus Fuß.", `Das ist ${sp(...bc)}. Häng ihn an A an.`, `${setz(a[0], bc[0], "+")} und ${setz(a[1], bc[1], "+")}: ${pt("D", d)}`] }] }; },
  mitte() { const m = [zw(-3, 3), zw(-3, 3)], h = vektor(5), a = minusV(m, h), b = plus(m, h); if (a.includes(0) || b.includes(0) || (!m[0] && !m[1])) return AUFGABEN.mitte();
    return { text: `${nw(pt("A", a))} und ${nw(pt("B", b))}`, bild: (t = null) => { const { add, P, H } = netz(svgU, { ...ausschnitt([a, b]), karo: t === null ? 0 : 1, zahlen: false }), A = P(...a), B = P(...b), M = P(...m); add(linie(A, B, { stroke: TX, "stroke-width": 5 })); if (t !== null) { pfeilV(add, A, M, { u: weich(t, 200, 800) }); pfeilV(add, M, B, { f: LI, u: weich(t, 1100, 800) }); } [a, b].forEach((q, i) => punktN(add, P(...q), pt("AB"[i], q), [0, i ? -h[1] : h[1]], TX, 30, H)); if (t !== null) punktN(add, M, pt("M", m), [h[0] * h[1] > 0 ? 1 : 1, h[0] * h[1] > 0 ? .8 : -.8], LI, 30, H); },
      schritte: [{ art: "punkt", vor: "M", frage: "Wo liegt der Mittelpunkt M der Strecke von A nach B?", soll: m, ok: `(${zahl(a[0])} + ${kl(b[0])}) : 2 = ${zahl(m[0])} und (${zahl(a[1])} + ${kl(b[1])}) : 2 = ${zahl(m[1])}.`, fehler: [[a[0] + b[0], a[1] + b[1], "Das ist die Summe. Teile noch beide Zahlen durch 2."], [...h, "Das ist der halbe Weg von A nach B. Zähl zusammen, statt abzuziehen."], [-h[0], -h[1], "Du hast abgezogen. Für die Mitte zählst du beide x zusammen, dann beide y."], [2 * h[0], 2 * h[1], "Das ist der Vektor von A nach B. Gesucht ist der Punkt in der Mitte."]], sonst: "Zähl beide x zusammen und teile durch 2. Mach dasselbe mit y.", hilfen: [`x: ${setz(a[0], b[0], "+")} = ${zahl(a[0] + b[0])}, geteilt durch 2.`, `y: ${setz(a[1], b[1], "+")} = ${zahl(a[1] + b[1])}, geteilt durch 2.`, pt("M", m)] }] }; },
  laenge() { const [p, q, l] = wuerfel([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), um = Math.random() < .5, v = [(um ? q : p) * wuerfel([-1, 1]), (um ? p : q) * wuerfel([-1, 1])]; if (["-5,12", "4,3", "8,-6"].includes(v.join())) return AUFGABEN.laenge(); const [x, y] = v.map(Math.abs);
    return { text: nw(`${vk("v")} = ${sp(...v)}`), bild: (t = null) => { const G = ausschnitt([[0, 0], v], 3, false), { add, P } = netz(svgU, { ...G, achsen: false, karo: 0 }), A = P(0, 0), B = P(...v); if (t !== null) { wege(add, P, [0, 0], v, 2, false); txt(add, [(A[0] + B[0]) / 2, A[1] + (v[1] > 0 ? 28 : -26)], x, OR, 32); txt(add, [B[0] + (v[0] > 0 ? 16 : -16), (A[1] + B[1]) / 2], y, BL, 32, v[0] > 0 ? "start" : "end"); } pfeilV(add, A, B, { f: LI }); const e = [v[1], v[0]], w = Math.hypot(...e), s = v[0] * v[1] > 0 ? -1 : -1, n = [s * Math.sign(v[0]) * Math.abs(v[1]) / w, -Math.sign(v[1]) * Math.abs(v[0]) / w]; txt(add, [(A[0] + B[0]) / 2 + n[0] * 24, (A[1] + B[1]) / 2 + n[1] * 32], t === null ? "?" : l + " LE", LI, 36, n[0] > .3 ? "start" : n[0] < -.3 ? "end" : "middle"); },
      schritte: [{ art: "zahl", einheit: "LE", frage: "Wie lang ist dieser Vektor?", soll: l, tol: .04, ok: `${x}² + ${y}² = ${x * x} + ${y * y} = ${l * l}, und √${l * l} = ${l}.`, fehler: [[x + y, "Das wäre der Umweg: erst zur Seite, dann hoch oder runter. Der Pfeil ist die Abkürzung."], [l * l, `${l * l} ist die Länge mal sich selbst. Zieh noch die Wurzel.`], [Math.abs(x - y), "Nimm die Quadrate der beiden Zahlen."], [v[0] + v[1], "Nimm die Quadrate der beiden Zahlen."], [rund(Math.sqrt(Math.abs(x * x - y * y)), 1), "Du hast die Quadrate voneinander abgezogen. Auch eine Minuszahl hat ein positives Quadrat."]], sonst: "Quadrat von oben plus Quadrat von unten, dann die Wurzel.", hilfen: [`${x}² = ${x * x} und ${y}² = ${y * y}. Das Minus fällt beim Quadrat weg.`, `Zusammen ${l * l}.`, `${l} · ${l} = ${l * l}, also ${l} LE.`] }] }; },
  para() { let a, b; do { a = [zw(3, 7), ohne0(-3, 3)]; b = [ohne0(-3, 4), zw(3, 6)]; } while (det(a, b) < 12 || a[0] === a[1] || b[0] === b[1] || Math.abs(det(a, b)) < .5 * Math.hypot(...a) * Math.hypot(...b) || a[0] * b[1] === 20); const F = det(a, b), l = a[0] * b[1], r = a[1] * b[0];
    return { text: `${nw(`${vk("a", "ta")} = ${sp(...a)}`)}&ensp;${nw(`${vk("b", "tb")} = ${sp(...b)}`)}`, bild: (t = null) => flaeche2(svgU, ausschnitt([[0, 0], a, b, plus(a, b)], 1, false), a, b, { t, text: t === null ? "?" : F + " FE" }), schritte: [flaechenFrage("Wie groß ist das Parallelogramm aus diesen beiden Vektoren?", F, a, b, false)] }; },
  drei() { let a, u, v; do { a = punkt(3); u = [zw(4, 7), ohne0(-2, 3)]; v = [ohne0(-2, 4), zw(4, 7)]; } while (det(u, v) < 20 || det(u, v) % 2 || Math.abs(det(u, v)) < .75 * Math.hypot(...u) * Math.hypot(...v) || [plus(a, u), plus(a, v)].some(q => q.includes(0))); const Q = [a, plus(a, u), plus(a, v)], F = det(u, v) / 2;
    const f = flaechenFrage("Wie groß ist das Dreieck ABC?", F, u, v, true); f.hilfen.unshift(`Die Vektoren von A aus: ${vk("AB")} = ${sp(...u)} und ${vk("AC")} = ${sp(...v)}`);
    return { text: `${nw(pt("A", Q[0]))}, ${nw(pt("B", Q[1]))}, ${nw(pt("C", Q[2]))}`, bild: (t = null) => dreieck(svgU, ausschnitt(t === null ? Q : [...Q, plus(Q[1], v)], 3), Q, { karo: t === null ? 0 : 1, vek: t === null ? 0 : 2, text: t === null ? "?" : F + " FE", halb: t === null ? 0 : weich(t, 300, 1400) || .0001, R: { A: [0, 1], C: [0, -1] } }), schritte: [f] }; }
};
function flaechenFrage(frage, F, a, b, halb) { const l = a[0] * b[1], r = a[1] * b[0], g = l - r;
  return { art: "zahl", minus: true, einheit: "FE", frage, soll: F, ok: `${halb ? `${vk("AB")} = ${sp(...a)}, ${vk("AC")} = ${sp(...b)}. ` : ""}Über Kreuz: ${a[0]} · ${kl(b[1])} − ${kl(a[1])} · ${kl(b[0])} = ${zahl(l)} − ${kl(r)} = ${g}.${halb ? ` Die Hälfte davon ist ${F}.` : ""}`,
    fehler: [[-F, "Eine Fläche ist nie negativ. Lass das Minus weg."], ...(halb ? [[g, `${g} FE hat das ganze Parallelogramm. Das Dreieck ist die Hälfte.`], [(l + r) / 2, "Zwischen den beiden Malaufgaben steht Minus. Achte auch auf zwei Minus hintereinander."]] : [[g / 2, "Du hast halbiert. Gesucht ist das ganze Parallelogramm."]]), [l + r, "Zwischen den beiden Malaufgaben steht Minus. Achte auch auf zwei Minus hintereinander."], [l, "Das ist nur der erste Teil. Zieh noch links unten mal rechts oben ab."], [a[0] * b[0] - a[1] * b[1], "Rechne über Kreuz: links oben mal rechts unten, minus links unten mal rechts oben."]], sonst: halb ? "Rechne zuerst die Vektoren von A nach B und von A nach C. Dann über Kreuz, dann die Hälfte." : "Über Kreuz: links oben mal rechts unten, minus links unten mal rechts oben.",
    hilfen: [`Links oben mal rechts unten: ${a[0]} · ${kl(b[1])} = ${zahl(l)}.`, `Links unten mal rechts oben: ${kl(a[1])} · ${kl(b[0])} = ${zahl(r)}.`, `${zahl(l)} − ${kl(r)} = ${g}.${halb ? ` Die Hälfte: ${F}.` : ""}`] }; }
let topf = [], nrU = 0, offenU = null, richtigU = 0;
function ueben(art) {
  if (!art) { if (nrU < 2) art = ["vec", "fuss"][nrU]; else { if (!topf.length) topf = ["spitze", "kette", "vier", "mitte", "laenge", "para", "drei", "fremd", "gegen"].sort(() => Math.random() - .5); art = topf.pop(); } } nrU++;
  const z = $("a-ueben"); let A; for (let i = 0; i < 30; i++) { A = AUFGABEN[art](); A.bild(1e5); const eng = zuEng(svgU); A.bild(); if (!eng && !zuEng(svgU)) break; } // zu enge Beschriftung: andere Zahlen
   $("ueb-gegeben").innerHTML = A.text; $("ueb-neu").classList.remove("haupt"); svgU.closest(".rahmen").classList.remove("klebt"); svgU.closest(".rahmen").querySelector(".ecke")?.remove(); laeufe.delete(svgU);
  svgU.setAttribute("aria-label", $("ueb-gegeben").innerHTML.replace(/<span class="(?:spalte|vek[^"]*)" role="img" aria-label="([^"]*)">.*?<\/span>/g, "$1 ").replace(/<[^>]+>|&ensp;/g, " ") || "Aufgabe"); A.bild();
  const los = i => { const s = A.schritte[i], letzter = i === A.schritte.length - 1; offenU = s;
    stelle(z, { ...s, fehler: sauber(s.fehler, s.soll), offen: true, dann: (v, stufe) => {
      if (!letzter) { const vor = `<strong>Richtig, oben steht ${zahl(s.soll)}.</strong> `; los(i + 1); z.querySelector(".aufgabe>p").insertAdjacentHTML("afterbegin", vor); z.querySelector("input").value = zahl(s.soll); z.querySelectorAll("input")[1]?.focus({ preventScroll: true }); A.geholfen = stufe >= s.hilfen.length; return; }
      bewegung(svgU, 2700, A.bild, 93);
      if (stufe >= s.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtigU} von 3 Aufgaben richtig.`; return; }
      richtigU++; $("ueb-stand").textContent = richtigU >= 3 ? `${richtigU} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtigU} von 3 Aufgaben richtig.`; if (richtigU >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } }); };
  los(0);
}
$("ueb-neu").onclick = () => { ueben(); svgU.scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(() => ueben());
/* für tools/pruefen.mjs: gibt die erste Zahl zurück und trägt die zweite gleich ein */
window.pruefLoesung = () => { const f = $("a-ueben").querySelectorAll("input"), s = [].concat(offenU.soll); if (f[1]) f[1].value = zahl(s[1]); return s[0]; };

/* ---------- 8 Erwisch ihn und Ende ---------- */
const EN = { x: [-7, 7], y: [-5, 4] }, EA = [-6, -1], EB = [-1, 2], EC = [1, -1], ES = [6, 2], ET = [-4, -4];
function endkarte(svg, { teil = 1, t = null } = {}) {
  const { add, P, H } = netz(svg, { ...EN, zahlen: false, grund: "#dcebc4", linien: "#5f7a42" }), T = P(...ET), S = P(...ES), s = .62;
  add(el("ellipse", { cx: T[0], cy: T[1], rx: 92, ry: 32, fill: "#4a9ad0" }));
  if (teil === 2 || t !== null) pfeilV(add, P(...EA), P(...EB), { op: t === null ? 1 : .5 });
  baum(add, ...P(...EA), .4); { const [x, y] = P(...EB); const g = add(el("g", { transform: `translate(${x} ${y})` })); g.innerHTML = '<path d="M-20-20V-52M20-20V-52" stroke="#7a4b2a" stroke-width="5"/><path d="M-30-48L0-68L30-48Z" fill="#8f3f22"/><path d="M-26-22H26V2H-26Z" fill="#a9a49a" stroke="#5c5850" stroke-width="2.5"/><ellipse cy="-22" rx="26" ry="7" fill="#3f6f8f" stroke="#5c5850" stroke-width="2.5"/>'; }
  { const [x, y] = P(...EC); const g = add(el("g", { transform: `translate(${x} ${y})` })); g.innerHTML = '<path d="M-26-16H26M-26-32H26" stroke="#a5672f" stroke-width="8" stroke-linecap="round"/><path d="M-19-32V2M19-32V2" stroke="#5c3f20" stroke-width="5"/>'; }
  for (const q of [EA, EB, EC]) add(el("circle", { cx: P(...q)[0], cy: P(...q)[1], r: 7, fill: "#24221f" }));
  txt(add, [10, P(...EA)[1] + 28], "Baum A(−6|−1)", TX, 28, "start"); txt(add, [P(...EB)[0] - 36, P(...EB)[1] - 30], "Brunnen B(−1|2)", TX, 28, "end"); txt(add, [P(...EC)[0] - 26, P(...EC)[1] + 28], "Bank C(1|−1)", TX, 28, "start");
  const imTeich = (h = "verlegen") => { const id = `teich-${svg.id}`, c = el("clipPath", { id }); c.append(el("rect", { x: 0, y: 0, width: 720, height: T[1] + 8 })); add(c); const g = add(el("g", { "clip-path": `url(#${id})` })); figurP(e => (g.append(e), e), h, T[0], T[1] + 36, s); };
  if (t === null) return void imTeich();
  const u = weich(t, 300, 1500), C = P(...EC), A = P(...EA), d = misch([0, 0], [C[0] - A[0], C[1] - A[1]], u), g = weich(t, 2100, 2600), G = 52, grab = t > 4800 && t < 6300, k = weich(t, 6300, 900);
  pfeilV(add, [A[0] + d[0], A[1] + d[1]], [P(...EB)[0] + d[0], P(...EB)[1] + d[1]], { f: LI }); if (t > 4800) loch(add, ...S, weich(t, 4800, 1300), .9); if (k) kiste(add, ...S, k, .85, "S. 5"); if (u === 1) txt(add, [S[0] + 8, S[1] + 32], "T(6|2)", LI, 28);
  if (g === 0) imTeich(); else { const x = T[0] + (S[0] - G - T[0]) * g, y = T[1] + (S[1] - T[1]) * g; figurP(add, g < 1 ? ["steht", { schritt: t / 83 }] : grab ? GRAEBT(t) : k ? "stolz" : "steht", x, y, s, true); if (grab) spaten(add, x, y, t, true, s); }
}
endkarte($("b-erw1"));
erwisch([["Vom Baum zum Brunnen: Der Fuß ist A(−6|−1), die Spitze ist B(−1|2).", "Diese Zeile stimmt. Er geht vom Baum zum Brunnen, also ist der Baum der Fuß."], ["Der Vektor vom Baum zum Brunnen ist Fuß minus Spitze: −6 − (−1) = −5 und −1 − 2 = −3.", null], ["Also muss ich 5 nach links und 3 nach unten.", "Die Richtung ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."], ["Von der Bank aus: 1 − 5 = −4 und −1 − 3 = −4. Der Schatz liegt bei (−4|−4).", "Der Ort ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]].map(([a, b]) => [fest(a), b]),
  { richtig: { 2: "Der Vektor vom Baum zum Brunnen ist Spitze minus Fuß: −1 − (−6) = 5 und 2 − (−1) = 3.", 3: "Also muss ich 5 nach rechts und 3 nach oben.", 4: "" }, tipp: "Wie heißt die Regel für den Vektor zwischen zwei Punkten?", ok: "Richtig ist Spitze minus Fuß. Er hat es umgedreht. So ist er genau in die falsche Richtung gegangen, in den Teich." });
schritte("a-ende", [{ art: "spalte", vor: vk("AB"), bild: () => endkarte($("b-ende")), frage: "Baum A(−6|−1), Brunnen B(−1|2): Welcher Vektor führt vom Baum zum Brunnen?", soll: [5, 3], ok: "−1 − (−6) = 5 und 2 − (−1) = 3.", fehler: [[-5, -3, "So hat der Professor gerechnet: Fuß minus Spitze. Dreh es um."], [-7, 1, "Achte auf zwei Minus hintereinander: −1 − (−6) heißt −1 + 6."]], sonst: "Spitze minus Fuß: B minus A.", hilfen: [`Setz ein, B minus A: ${sp("−1 − (−6)", "2 − (−1)")}`, `Das ist ${sp(5, 3)}`] },
  { art: "punkt", vor: "T", bild: () => endkarte($("b-ende"), { teil: 2 }), frage: `Der Schatz liegt von der Bank ${nw("C(1|−1)")} aus ${sp(5, 3)} weiter. Wo ist T?`, soll: [6, 2], ok: "1 + 5 = 6 und −1 + 3 = 2.", fehler: [[-4, -4, "Dort steht der Professor im Teich. C ist der Fuß: Fuß plus Vektor."], [4, 4, "Du hast 3 und 5 im Vektor vertauscht. Oben steht x."], [6, 4, "Die erste Zahl stimmt. Bei der zweiten: −1 + 3."], [5, 3, "Das ist der Vektor. Häng ihn an C an."]], sonst: "C ist der Fuß. Rechne Fuß plus Vektor.", hilfen: ["Fuß plus Vektor: 1 + 5 und −1 + 3.", "T(6|2)"], dann: () => { $("ende-titel").textContent = "Geschafft. Der Schatz ist gefunden."; $("ende-rest").hidden = false; $("ende-text").hidden = true; $("blase-ende").textContent = "„Seite 5. Die hatte ich vor 31 Jahren gut versteckt.“"; fertigMit($("ende")); spiel("b-ende", 7300, t => endkarte($("b-ende"), { t }), 64); } }]);
$("kurz").innerHTML = ["Oben steht x: rechts +, links −. Unten steht y: oben +, unten −.", "Vektor zwischen zwei Punkten: Spitze minus Fuß.", "Fehlt die Spitze: Fuß plus Vektor. Fehlt der Fuß: Spitze minus Vektor.", "Aneinanderhängen: oben mit oben, unten mit unten zusammenzählen.", "Länge: beide Zahlen quadrieren, zusammenzählen, Wurzel ziehen.", "Fläche: über Kreuz rechnen. Beim Dreieck danach halbieren."].map(z => `<li>${z}</li>`).join("");

/* Der Professor schaut als Gast herein: zweimal nach einer richtigen Antwort, einmal nach „Hilf mir“ */
nachAntwort("a-schieben", { gesicht: "verlegen", satz: "„Da war vorhin noch eine Tür.“" });
nachHilfe("a-para2", { seite: "links" });
nachAntwort("a-boot", { gesicht: "stolz", satz: "„Ich bin damals über Eck gerudert. 14 km.“" });
starten();

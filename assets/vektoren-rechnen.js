"use strict";
/* Lektion Mit Vektoren rechnen: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Schreibweise, Netz und Eingabe wie in vektoren.js. x orange, y blau, erster Pfeil grün, zweiter Pfeil und Gesuchtes lila. */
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
const ARTEN = { tipp: tippen, wahl }, stelle = (ziel, t) => { ziel.t = t; (ARTEN[t.art] || eingabe)(ziel, t); };
/* Mehrere Schritte untereinander: basis-1, basis-2 … Fehlt ein Kasten, entsteht er in #basis. bild(): zeigt, was dieser Schritt fragt.
   Wer gleich das Endergebnis eintippt, springt zum letzten Schritt. */
function schritte(basis, liste, { dann, name = "Schritt" } = {}) {
  const letzter = liste.length - 1, kasten = i => $(`${basis}-${i + 1}`) || $(basis).appendChild(el2(`${basis}-${i + 1}`));
  liste.forEach((_, i) => { kasten(i).hidden = i > 0; });
  const los = (i, wert) => { const s = liste[i], ziel = kasten(i); s.bild?.();
    if (i && s.klebt !== false) (s.svg || ziel.closest(".seite").querySelector(".rahmen svg[role=img]")).closest(".rahmen").classList.add("klebt");
    stelle(ziel, { ...s, kopf: s.kopf ?? `${name} ${i + 1} von ${liste.length}`, offen: i < letzter, dann: (...a) => { s.dann?.(...a); if (i < letzter) { los(i + 1); inSicht(kasten(i + 1)); kasten(i + 1).querySelector("input")?.focus({ preventScroll: true }); } else dann?.(...a); },
      sprung: i < letzter && s.springt !== false && !ARTEN[liste[letzter].art] ? (n, art) => { const z = liste[letzter], e = [].concat(z.soll); if ((art === "zahl") !== (z.art === "zahl") || e.some((v, k) => !nahe(n[k], v, z.tol ?? .006))) return false;
        ziel.innerHTML = '<p class="antwort ok">Du bist schon beim letzten Schritt.</p>'; los(letzter, n); return true; } : null });
    if (wert) { const f = ziel.querySelectorAll("input"); wert.forEach((v, k) => { f[k].value = zahl(v); }); f[0].form.requestSubmit(); } };
  los(0);
}
const el2 = id => { const d = document.createElement("div"); d.id = id; return d; };
/* Wiederholknopf: links ist die Stelle in Prozent der Bildbreite */
const spiel = (id, ms, bild, links = 7) => bewegung($(id), ms, bild, links);

/* ---------- Der Professor und seine Sachen ---------- */
const figurP = (add, h, x, y, s = .75, re = false) => { const g = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) scale(${re ? -s : s} ${s})` })); g.innerHTML = profBild(h); return g; };

/* ---------- Helfer für diese Lektion ---------- */
const OD = '<span class="od" role="img" aria-label="Skalarprodukt mit"></span>';
document.querySelectorAll("[data-od]").forEach(e => { e.outerHTML = OD; });
const RAD = Math.PI / 180, skal = (a, b) => a[0] * b[0] + a[1] * b[1], lang = v => Math.hypot(...v), richtung = v => Math.atan2(v[1], v[0]) / RAD;
/* Winkel zwischen zwei Vektoren, 0 bis 180 */
const zwischenW = (a, b) => Math.acos(Math.min(1, Math.max(-1, skal(a, b) / lang(a) / lang(b)))) / RAD;
const VA = vk("a", "ta"), VB = vk("b", "tb");
/* So steht die Rechnung im Text: 3 · (−2) + 1 · 5 */
const skText = (a, b) => `${zahl(a[0])} · ${kl(b[0])} + ${kl(a[1])} · ${kl(b[1])}`;
/* Winkelbogen bei O (Bildpunkte) von der Richtung w0 bis w1 in Grad, gegen die Uhr. Bei genau 90° ein Quadrat. */
function bogen(add, O, w0, w1, { r = 58, f = TX, text = null, px = 32, fuell = true, ab = 0 } = {}) {
  const p = (w, l) => [O[0] + Math.cos(w * RAD) * l, O[1] - Math.sin(w * RAD) * l], d = w1 - w0, s = { fill: fuell ? f : "none", "fill-opacity": .14, stroke: f, "stroke-width": 4 }; if (Math.abs(d) < .5) return;
  if (Math.abs(d - 90) < .01) { const q = r * .72; add(el("polygon", { points: punkte([O, p(w0, q), p((w0 + w1) / 2, q * Math.SQRT2), p(w1, q)]), ...s })); }
  else add(el("path", { d: `M${O}L${p(w0, r)}A${r} ${r} 0 ${d > 180 ? 1 : 0} 0 ${p(w1, r)}Z`, ...s }));
  if (text) txt(add, p((w0 + w1) / 2, r + ab + 22 + String(text).length * (3 + 6 * Math.abs(Math.cos((w0 + w1) / 2 * RAD)))), text, f, px);
}
/* Kleinerer Winkel zwischen a und b als Anfang und Ende gegen die Uhr */
const vonBis = (a, b) => { let u = richtung(a), v = richtung(b), d = (v - u + 360) % 360; if (d > 180) { u = v; d = 360 - d; } return [u, u + d]; };
/* Rechnung im Bild: zwei Produkte in Farbe, Mitte bei x */
function rechnungB(add, x, y, a, b, e, px = 34, gleich = "=") {
  const T = [[`${zahl(a[0])} · ${kl(b[0])}`, OR], [" + ", TX], [`${kl(a[1])} · ${kl(b[1])}`, BL], [` ${gleich} `, TX], [zahl(e), LI]], t = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "middle" }); t.style.fontSize = px + "px"; t.style.fontWeight = 700;
  for (const [s, f] of T) { const q = el("tspan", {}, s.replace(/ /g, "\u00a0")); q.style.fill = f; t.append(q); } return add(t);
}
/* Zahlenstrahl, auf dem das Skalarprodukt mitläuft */
function strahl(add, y, wert, max, x0 = 60, x1 = 660) {
  const X = v => (x0 + x1) / 2 + v / max * (x1 - x0) / 2; add(linie([x0 - 14, y], [x1 + 14, y], { stroke: TX, "stroke-width": 3 }));
  for (const v of [-max, 0, max]) { add(linie([X(v), y - 11], [X(v), y + 11], { stroke: TX, "stroke-width": v ? 3 : 6 })); txt(add, [X(v), y + 31], zahl(v), TX, 26); }
  add(el("circle", { cx: X(wert), cy: y, r: 13, fill: LI, stroke: "var(--papier)", "stroke-width": 3 }));
}
/* Regler: Pfeil drehen oder x einstellen. bild(w) zeichnet. pruef(w): true oder ein Hinweis. svg: dort darf man auch ziehen, ausPunkt rechnet den Bildpunkt um. */
function regler(ziel, t) {
  const o = rahmenBau(ziel, t, `<div class="stell"><button type="button" aria-label="weniger">−</button><input type="range" min="${t.min}" max="${t.max}" step="${t.schritt}" value="${t.start}" aria-label="${t.name}"><button type="button" aria-label="mehr">+</button></div><p class="eingabe">${KNOEPFE.replace("<button class", '<button type="button" class')}</p>`);
  const f = o.box.querySelector("input"), [m, p] = o.box.querySelectorAll(".stell button"); let bewegt = false; const zieh = () => { bewegt = true; t.bild(+f.value); };
  const setze = w => { f.value = w; zieh(); }; f.oninput = zieh; m.onclick = () => setze(+f.value - t.schritt); p.onclick = () => setze(+f.value + t.schritt); t.bild(t.start);
  const s = t.svg; s.classList.add("drehen"); let zug = false; const hin = e => { if (o.zu) return; setze(t.ausPunkt(new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()))); };
  s.onpointerdown = e => { zug = true; s.setPointerCapture?.(e.pointerId); hin(e); }; s.onpointermove = e => { if (zug) hin(e); }; s.onpointerup = s.onpointercancel = () => { zug = false; };
  o.box.querySelector(".haupt").onclick = () => { if (o.zu) return; if (!bewegt) return o.zeig(`<p>${t.erst}</p>`); const r = t.pruef(+f.value); if (r !== true) return o.falsch(r); s.classList.remove("drehen"); s.onpointerdown = s.onpointermove = null; t.fest?.(+f.value); o.gut(t.ok); };
  ziel.setze = setze;
}
ARTEN.regler = regler;

/* ---------- Der Drachen ---------- */
const DM = 44;
/* Bauplan. y: Höhe der Spitze über K. ky: Lage von K im Bild. t: winkel, dreieck und Maße nach Bedarf */
function bauplan(svg, { y = 5, ky = 300, mass = false, frage = true, winkel = null, prof = "verlegen", gesucht = false, wert = null } = {}) {
  svg.setAttribute("viewBox", "0 0 720 545"); svg.replaceChildren(); const add = e => (svg.append(e), e), kx = 230, P = (a, b) => [kx + a * DM, ky - b * DM], K = P(0, 0), S = P(-2, y), R = P(3, 1), Li = P(-3, -1), q = 5.385 / Math.hypot(2, y), E = P(2 * q, -y * q);
  add(el("rect", { width: 720, height: 545, fill: "#e9dcc6" })); add(el("rect", { x: 8, y: 8, width: 488, height: 529, fill: "#fffdf4", stroke: "#b9a679", "stroke-width": 3 }));
  let d = ""; for (let i = -5; i <= 6; i++) d += `M${P(i, 0)[0]} 10V535`; for (let j = -8; j <= 8; j++) { const q = P(0, j)[1]; if (q > 12 && q < 533) d += `M10 ${q}H494`; } add(el("path", { d, stroke: "#8a98a6", "stroke-width": 1.5, opacity: .5 }));
  if (!gesucht) add(el("polygon", { points: punkte([S, R, E, Li]), fill: "#e88f98", opacity: .34 }));
  const holz = { stroke: "#a9763f", "stroke-width": 12, "stroke-linecap": "round", opacity: .55 }; add(linie(Li, R, holz)); if (!gesucht) add(linie(S, E, holz));
  
  if (winkel) bogen(add, K, richtung([3, 1]), richtung([-2, y]), { r: 62, f: TX, text: winkel });
  pfeilV(add, K, R, { name: "a", seite: 1 }); if (!gesucht) pfeilV(add, K, S, { f: LI, name: "b", seite: -1 });
  else { const F = P(-2, 0), st = { stroke: BL, "stroke-width": 5, "stroke-dasharray": "10 9" }; add(linie(K, F, { stroke: OR, "stroke-width": 7 })); add(linie([F[0], 530], [F[0], 14], st)); txt(add, [F[0] + 10, F[1] - 54], "2 nach", OR, 26, "start"); txt(add, [F[0] + 10, F[1] - 24], "links", OR, 26, "start"); txt(add, [F[0] - 14, P(0, 1)[1]], "y = ?", BL, 34, "end"); }
  if (mass) { wege(add, P, [0, 0], [3, 1], 2, false); wege(add, P, [0, 0], [-2, y], 2, false); }
  punktN(add, K, "K", [.25, 1], TX, 32); if (frage) txt(add, [K[0] + 46, K[1] - 62], "?", LI, 44);
  if (wert !== null) { txt(add, [610, 44], "Skalarprodukt", TX, 27); txt(add, [610, 88], zahl(wert, 0), LI, 44); }
  if (prof) { figurP(add, prof, 610, 500, 1.3); }
}
/* Wiese: Drachen an der Stelle d mit Drehung, Schnur bis zur Hand */
function wiese(svg, { p = [470, 478], h = "steht", s = 1.05, d = [200, 130], dreh = 0, hand = [-22, -50] }) {
  svg.setAttribute("viewBox", "0 0 720 545"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: 545, fill: "#cdeafc" })); add(el("path", { d: "M0 440Q220 415 430 440T720 434V545H0Z", fill: "#8cc36c" })); add(el("path", { d: "M70 90q18-26 44-12q24-22 46 4q30 0 24 26H66q-14-10 4-18ZM560 60q14-20 34-9q19-17 36 3q24 0 19 20h-92q-11-8 3-14Z", fill: "#fff", opacity: .85 }));
  const H = [p[0] + hand[0] * s, p[1] + hand[1] * s]; add(el("path", { d: `M${H}Q${(H[0] + d[0]) / 2} ${(H[1] + d[1]) / 2 + 24} ${d}`, fill: "none", stroke: "#8a1660", "stroke-width": 2.5 }));
  const vorn = d[1] > p[1] - 60, drachen = () => { const g = add(el("g", { transform: `translate(${d}) rotate(${dreh}) scale(.95)` })); g.innerHTML = '<path d="M-4-52L32-6L6 58L-32 6Z" fill="#e88f98" stroke="#7a4b2a" stroke-width="3"/><path d="M-32 6L32-6M-4-52L6 58" stroke="#7a4b2a" stroke-width="4"/><path d="M6 58q14 14 2 26t4 26" fill="none" stroke="#c22a22" stroke-width="4"/>'; };
  if (!vorn) drachen(); figurP(add, h, p[0], p[1], s); if (vorn) drachen();
}
/* ---------- Film: Drei Drachen ----------
   Drehbuch: entwurf/drehbuecher/vektoren-rechnen.md. Gezeichnet in 390 × 295 Punkten, unten bleiben rund 40 für die Knöpfe frei.
   Winkel zwischen den Stäben: erster 60°, zweiter 74°, gekaufter 90°, dritter wie in der Aufgabe: a = (3|1), b = (−2|5). Ob der dritte stimmt, verrät der Film nicht. */
const drachenBild = (() => {
  const R = "#3b2c21", D = "#24221f", LP = "#8a1660", BS = "#1259a8", E = 250, W2 = Math.PI / 180;
  Object.assign(PROFFIGUR.GESICHT, (() => { const r = PROFFIGUR.PF.rand, st = PROFFIGUR.strich, a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${r}" stroke-width="1.1"/>`;
    return { nachoben: a(-9.8) + a(3.8) + '<circle cx="-10.6" cy="-119.2" r="2"/><circle cx="3" cy="-119.2" r="2"/>' + st("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4", "#8f8779", 2.6) + st("M-6-98H1.6", r, 1.7) }; })());
  const G = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, F = (d, fill, a = {}) => el("path", { d, fill, ...a }), Z = (d, st = R, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const K = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), T = (x, y, t, gr, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  const kreis = (x, y, r, von, bis) => { const P = w => [x + r * Math.cos(w * W2), y - r * Math.sin(w * W2)].map(v => v.toFixed(1)).join(" "); return `M${P(von)}A${r} ${r} 0 0 0 ${P(bis)}`; }; // Winkel wie im Heft, gegen den Uhrzeigersinn
  const pfeil = (x1, x2, y, f = D) => G({}, Z(`M${x1} ${y}H${x2 - 5}`, f, 4), F(`M${x2 + 5} ${y}l-11-7.5v15z`, f));
  const rechterW = (x, y, r, quer = 0, f = LP, w = 3) => G({}, Z(kreis(x, y, r, quer, quer + 90), f, w), el("circle", { cx: x + r * .55 * Math.cos((quer + 45) * W2), cy: y - r * .55 * Math.sin((quer + 45) * W2), r: w * .8, fill: f }));
  const DREI = { quer: Math.atan2(1, 3) / W2, winkel: (Math.atan2(5, -2) - Math.atan2(1, 3)) / W2, farbe: "#e88f98" }, EINS = { winkel: 60, farbe: "#f0a43a" }, ZWEI = { winkel: 74, farbe: "#8fcdb0" }, BLAU = { winkel: 90, farbe: "#6fb1e8" };
  /* x, y: Kreuz der Stäbe. quer: Richtung vom rechten Ende des Querstabs. luecke: 0 bis 1, zeigt gestrichelt den rechten Winkel und rot, wie viel fehlt (nie beim dritten) */
  function drachen({ x, y, m = 7, quer = 0, winkel, farbe, schwanz = true, staebe = false, dicke = .5, luecke = 0 }) {
    const P = (l, w) => [x + m * l * Math.cos(w * W2), y - m * l * Math.sin(w * W2)], q = Math.sqrt(10), s = Math.sqrt(29), re = P(q, quer), li = P(q, quer + 180), sp = P(s, quer + winkel), un = P(s, quer + winkel + 180), g = G({});
    if (schwanz) g.append(Z(`M${un}q${m} ${m} 0 ${m * 2}t0 ${m * 2}t0 ${m * 1.6}`, "#c22a22", Math.max(1.6, m * .3)));
    if (!staebe) g.append(el("polygon", { points: punkte([sp, re, un, li]), fill: farbe, stroke: "#7a4b2a", "stroke-width": Math.max(1.4, m * .2), "stroke-linejoin": "round" }));
    const holz = { stroke: "#7a4b2a", "stroke-width": m * dicke }; g.append(linie(li, re, holz), linie(sp, un, holz), el("circle", { cx: x, cy: y, r: m * .32, fill: "#c9ccd4", stroke: R }));
    if (luecke) { const e = P(s * 1.12, quer + 90); g.append(G({ opacity: luecke }, F(kreis(x, y, m * s * .92, quer + winkel, quer + 90).replace("M", `M${x} ${y}L`) + "Z", "#e2453b", { opacity: .75 }), linie([x, y], e, { stroke: "#fff", "stroke-width": 5 }), linie([x, y], e, { stroke: D, "stroke-width": 2.8, "stroke-dasharray": "6 5" }), rechterW(x, y, m * 2, quer, D, 2))); }
    return g;
  }
  function prof({ x, y = E, gr = 150, h = "steht", gesicht, hand, dreh = 0 }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG[h] }; if (gesicht) o.gesicht = gesicht;
    if (hand) { const dx = (hand[0] - x) / m + 10, dy = (hand[1] - y) / m + 86, w = Math.atan2(-dx, dy) / W2, l = Math.hypot(dx, dy) / 44, k = Math.acos(Math.min(1, l)) / W2; o.arm = [w - k, w + k, Math.max(1, l)]; }
    const g = G({ class: "prof-figur", transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
  }
  /* „Sieht so aus“: er selbst beim Peilen */
  const augenmass = (x, y, m = 1) => { const s = el("svg", { x: x - 33 * m, y: y - 27 * m, width: 66 * m, height: 54 * m, viewBox: "-64 -158 104 85" }); s.append(prof({ x: 0, y: 0, gr: 160, h: "peilt" })); return s; };
  /* n: wie viele Lagen Schnur schon um ihn liegen, von den Schuhen bis zum Kinn sind es LAGEN. ab der wievielten zwei Farben */
  const LAGEN = 19, lageY = n => -5 - n * 4.6;
  function schnur({ x, y = E, gr = 150, n, zwei = 99, dreh = 0 }) {
    const g = G({ transform: `translate(${x} ${y}) rotate(${dreh}) scale(${gr / 160})` }), breit = i => 14 + 8 * Math.sin(Math.min(1, i / (LAGEN - 2)) * Math.PI * .72); if (n > 1) { let l = "", r = ""; for (let i = 0; i < n; i++) { l += `L${-breit(i)} ${lageY(i)}`; r = `L${breit(i)} ${lageY(i)}` + r; } g.append(F("M" + l.slice(1) + r + "Z", "#fff", { opacity: .93 })); }
    for (let i = 0; i < n; i++) { const b = breit(i), u = Math.min(1, n - i), h = i % 2 ? 3.4 : -2.4; g.append(Z(`M${-b} ${lageY(i)}Q0 ${lageY(i) + 7} ${-b + 2 * b * u} ${lageY(i) + h * u}`, i >= zwei && i % 2 ? BS : LP, 2.5)); } return g;
  }
  /* zeigt: ein Arm nach oben. um: Blick zur anderen Seite. kopf: Gesicht seitlich verschoben, −1 bis 1, zum Kopfschütteln */
  function kind({ x, y = E, gr = 92, hemd = "#2f9c57", haar = "#2b211b", zeigt = false, um = false, mund = "froh", kopf = 0 }) {
    const m = gr / 102, k = kopf * 5, g = G({ transform: `translate(${x} ${y}) scale(${um ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: R, "stroke-width": 1.6 }, Z("M-7 0V-34M7 0V-34", "#2f4870", 9), F("M-14-36Q-14-68 0-70Q14-68 14-36Z", hemd), Z(`M-11-60L-24-42M11-60L${zeigt ? "34-86" : "24-42"}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }), F("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", haar));
    for (const q of [-5, 5]) g.append(el("circle", { cx: q + k, cy: -83, r: 1.7, fill: "#1d1a19", stroke: "none" })); g.append(Z({ froh: "M-5-75.5Q0-72 5-75.5", ernst: "M-4-75H5", offen: "M-2-75.5a2.2 2.4 0 1 0 4 0z" }[mund], R, 1.6, { transform: `translate(${k} 0)` })); return g;
  }
  const HAT = { hemd: "#e8730c", haar: "#6d431a" };
  function blase({ x, y, b, h, kopf, op = 1 }, ...inhalt) { const g = G({ opacity: op }); gedankenblase(e => g.append(G({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...inhalt); return g; }
  const siehtSoAus = (x, y) => [augenmass(x, y), pfeil(x + 40, x + 52, y), Z(`M${x + 68} ${y - 19}V${y + 16}H${x + 102}`, "#7a4b2a", 6), rechterW(x + 68, y + 16, 21)];
  const buehne = (svg, innen) => { svg.setAttribute("viewBox", "0 0 720 545"); svg.replaceChildren(); const g = G({ transform: `scale(${720 / 390})` }); svg.append(g); const add = e => (g.append(e), e); add(K(0, 0, 390, 296, innen ? "#f6efe2" : "#cdeafc")); add(K(0, 222, 390, 74, innen ? "#d9c3a0" : "#8cc36c")); return add; };
  return {
    LAGEN,
    wunsch(svg, op, t = 0) { // Das Kind will auch einen
      const add = buehne(svg), y = 52 + 3 * Math.sin(t / 380); add(Z(`M50 184Q40 134 56 ${y + 26}`, "#625d55", 1.6)); add(drachen({ x: 56, y, ...BLAU })); add(kind({ x: 32, gr: 74, ...HAT, zeigt: true })); add(kind({ x: 132, um: true, zeigt: true }));
      add(prof({ x: 324, gr: 146, gesicht: "nachoben" })); add(blase({ x: 128, y: 4, b: 196, h: 118, kopf: [300, 128], op }, drachen({ x: 204, y: 63, m: 7.4, winkel: 90, staebe: true, schwanz: false }), rechterW(204, 63, 17), T(264, 62, "?", 46, LP)));
    },
    peilen(svg, op, nickt = 0) { // Der erste Drachen auf der Staffelei
      const add = buehne(svg, true); add(Z("M40 250L92 30L144 250M52 200H132", "#a5793f", 6)); add(K(20, 26, 150, 170, "#fff", { stroke: "#8a5a32", "stroke-width": 4 })); add(drachen({ x: 96, y: 110, m: 13.5, ...EINS, schwanz: false }));
      add(Z("M277 142L96 110", LP, 2, { "stroke-dasharray": "6 5" })); add(kind({ x: 356, gr: 84, um: true })); add(prof({ x: 288, h: "peilt", dreh: -nickt })); add(blase({ x: 178, y: 2, b: 196, h: 86, kopf: [290, 110], op }, ...siehtSoAus(238, 45)));
    },
    /* flug: [{ x, y, m, neig, vorn }] für einen oder zwei Drachen, n: Lagen Schnur */
    kreisen(svg, { flug, n = 0, zwei = 99, luecke = 1, bahn = null, wackel = 0, gesicht = "erschrocken", mund = "offen" }) {
      const add = buehne(svg), X = 190, fertig = n >= LAGEN - .5, knoten = [X, E + lageY(Math.min(n, LAGEN - 1)) * 150 / 160]; if (bahn) add(el("ellipse", { cx: X, cy: bahn[2], rx: bahn[0], ry: bahn[1], fill: "none", stroke: LP, "stroke-width": 2.5, "stroke-dasharray": "9 7", opacity: .55 }));
      const teil = f => { add(Z(`M${n ? knoten : [X - 20, E - 76]}Q${(X + f.x) / 2} ${(knoten[1] + f.y) / 2 + 14} ${f.x} ${f.y}`, f.nr ? BS : LP, 1.9)); add(drachen({ x: f.x, y: f.y, m: f.m, quer: f.neig, ...(f.nr ? ZWEI : EINS), luecke })); };
      add(kind({ x: 356, gr: 86, um: true, mund })); flug.filter(f => !f.vorn).forEach(teil);
      add(prof({ x: X, gesicht: fertig ? "nachoben" : gesicht, dreh: wackel, ...(n ? {} : { hand: [X - 20, E - 76] }) })); if (n) add(schnur({ x: X, n, zwei, dreh: wackel })); flug.filter(f => f.vorn).forEach(teil);
    },
    dritter(svg, op, zug, kopf) { // Das Kind zieht den Drachen zu sich
      const add = buehne(svg), dx = 34 * zug, kx = 128 - dx, dy = 178 - dx, PX = 272 - 8 * zug, H = [PX - 52, 172]; add(blase({ x: 4, y: 2, b: 134, h: 108, kopf: [kx - 2, 134], op }, el("ellipse", { cx: 72, cy: 54, rx: 38, ry: 28, fill: "none", stroke: LP, "stroke-width": 2.5, "stroke-dasharray": "6 5" }), drachen({ x: 42, y: 44, m: 3.8, quer: 14, ...EINS, schwanz: false }), prof({ x: 78, y: 88, gr: 58 }), schnur({ x: 78, y: 88, gr: 58, n: 19 })));
      add(kind({ x: kx, gr: 110, mund: "ernst", kopf })); add(drachen({ x: dy, y: 174, m: 11.5, ...DREI, quer: 90 - DREI.winkel, schwanz: false })); const a = `M${kx + 13} 194L${dy - 4} 206M${kx - 9} 198Q${kx + 6} 224 ${dy - 8} 217`; add(Z(a, R, 10)); add(Z(a, "#f2c6a0", 7));
      if (kopf !== 0) add(Z(`M${kx - 22} 150q-6 9 0 18M${kx + 22} 150q6 9 0 18`, D, 2.4));
      add(prof({ x: PX, gr: 158, hand: H })); add(blase({ x: 178, y: 2, b: 196, h: 84, kopf: [PX + 2, 98], op }, ...siehtSoAus(238, 44)));
    },
    papier(svg, op = 1) { // Schlussbild: a = (3|1), b = (−2|5) auf dem Gitter
      const add = buehne(svg, true), m = 21, X = 134, Y = 132; add(K(8, 8, 258, 238, "#fffdf4", { stroke: "#b9a679", "stroke-width": 2 })); let d = ""; for (let i = -5; i <= 6; i++) d += `M${X + i * m} 9V245`; for (let j = -5; j <= 5; j++) d += `M9 ${Y + j * m}H265`; add(Z(d, "#8a98a6", 1, { opacity: .8 }));
      add(el("polygon", { points: punkte([[X + 3 * m, Y - m], [X - 2 * m, Y - 5 * m], [X - 3 * m, Y + m], [X + 2 * m, Y + 5 * m]]), fill: DREI.farbe, opacity: .38 })); add(drachen({ x: X, y: Y, m, ...DREI, staebe: true, schwanz: false, dicke: .38 }));
      add(G({ opacity: op }, Z(kreis(X, Y, 40, DREI.quer, DREI.quer + DREI.winkel), LP, 4), K(166, 44, 88, 42, "#fffdf4", { rx: 8 }), T(210, 66, "90°?", 36, LP))); add(prof({ x: 330, gesicht: "nachoben" }));
    }
  };
})();
async function szeneDrachen(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true;
  ziel.innerHTML = '<svg class="hell" role="img" aria-label="Ein Kind möchte einen Drachen, der ruhig fliegt. Professor Daumen fragt sich, ob die Stäbe im rechten Winkel stehen, und peilt sie nur mit dem Daumen an. Seine ersten zwei Drachen sind schief. Sie fliegen im Kreis und wickeln ihn in ihre Schnüre, bis nur noch sein Gesicht herausschaut. Den dritten Drachen lässt das Kind nicht los. Auf Kästchenpapier steht am Winkel zwischen den Stäben: 90 Grad, Fragezeichen."></svg>'; const svg = ziel.firstChild, B = drachenBild;
  if (ruhig) { B.papier(svg); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); }), auf = u => weich(u, 0, .12), mix = (a, b, u) => a + (b - a) * u;
  await lauf(2700, (u, t) => B.wunsch(svg, auf(u), t)); if (alt()) return;
  await lauf(2200, u => B.peilen(svg, auf(u), 5 * Math.sin(Math.PI * weich(u, .5, .15)) + 5 * Math.sin(Math.PI * weich(u, .7, .15)))); if (alt()) return;
  /* Ein Umlauf ist 2π. w wächst immer schneller, bei sin w > 0 ist der Drachen vor ihm. */
  const START = { x: 72, y: 78, m: 11, neig: 12 }, auto = (w, rx, ry, cy, m) => ({ x: 190 + rx * Math.cos(w), y: cy + ry * Math.sin(w), m, neig: 12 + 16 * Math.sin(w), vorn: Math.sin(w) > 0 }), misch2 = (a, b, u) => ({ ...b, x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), m: mix(a.m, b.m, u), neig: mix(a.neig, b.neig, u) }), W0 = Math.PI * 1.12;
  await lauf(900, (u, t) => B.kreisen(svg, { flug: [{ ...START, y: 78 + 3 * Math.sin(t / 160) }], luecke: weich(u, .15, .3), gesicht: "stolz", mund: "froh" })); if (alt()) return;
  const A = 2 * Math.PI * 2, wA = u => W0 - A * u * (.45 + .55 * u);
  await lauf(2300, u => B.kreisen(svg, { flug: [misch2(START, auto(wA(u), 128, 62, 104, 8.4), weich(u, 0, .14))], n: 6 * weich(u, .1, .9) , bahn: [128, 62, 104], wackel: 3 * Math.sin(u * 16) })); if (alt()) return;
  const NEU = { x: 312, y: 84, m: 11, neig: -8, nr: 1 }, ALT = { ...START, x: 72 };
  const ende = auto(W0 - A, 128, 62, 104, 8.4); await lauf(900, u => B.kreisen(svg, { flug: [misch2(ende, ALT, weich(u, 0, .4)), { ...NEU, y: mix(-60, 84, weich(u, 0, .4)) }], n: 6, luecke: 1, gesicht: "freundlich", mund: "ernst" })); if (alt()) return;
  await lauf(3300, u => { const w = 2 * Math.PI * 7 * u * u * (.35 + .65 * u), r = 128 - 46 * u, h = 62 - 18 * u, a = auto(W0 - w, r, h, 104 + 26 * u, 8.4 - 1.4 * u), b = { ...auto(W0 + Math.PI - w, r, h, 104 + 26 * u, 8.4 - 1.4 * u), nr: 1 }, v = weich(u, 0, .12); B.kreisen(svg, { flug: [misch2(ALT, a, v), misch2(NEU, b, v)], n: 6 + (B.LAGEN - 6) * weich(u, .08, .88) ** 1.15, zwei: 6, bahn: [r, h, 104 + 26 * u], wackel: (3 + 4 * u) * Math.sin(u * u * 44), luecke: 1 }); }); if (alt()) return;
  await lauf(1000, (u, t) => { const s = 5 * Math.exp(-t / 300) * Math.sin(t / 60), f = weich(u, 0, .4); B.kreisen(svg, { flug: [{ x: 108 - 20 * f, y: 118 + 60 * f, m: 7, neig: 12 + 30 * f }, { x: 272 + 20 * f, y: 118 + 60 * f, m: 7, neig: -8 - 30 * f, nr: 1 }], n: B.LAGEN, zwei: 6, wackel: s, luecke: 0 }); }); if (alt()) return;
  await lauf(2400, (u, t) => B.dritter(svg, auf(u), weich(u, .22, .2), u > .42 ? Math.sin((t - 1008) / 95) : 0)); if (alt()) return;
  await lauf(1700, u => B.papier(svg, auf(u))); if (!alt()) fertig();
}

schritte("a-drachen", [{ art: "wahl", quer: true, springt: false, frage: "Siehst du im Bild, ob die zwei Stäbe senkrecht stehen?", antworten: [["Ja", false, "Der Professor war sich auch sicher. Könntest du 90° von 92° unterscheiden?"], ["Nein", false, "Kann sein. Aber könntest du 90° von 92° unterscheiden?"], ["Sieht man nicht sicher", true, "Es ist nah an 90°. Ob es genau 90° sind, kann das Auge nicht entscheiden."]], dann: () => { $("drachen-zahlen").hidden = false; } }, { art: "spalte", klebt: false, vor: VB, frage: "Stab b geht von K bis zur Spitze vom Drachen. Welcher Vektor ist das?", soll: [-2, 5], ok: "2 nach links, 5 nach oben. Mit diesen Zahlen findest du gleich heraus, ob die Stäbe senkrecht stehen.",
  fehler: [[2, 5, "Die untere Zahl stimmt. Der Pfeil geht nach links, also gehört oben ein Minus hin."], [3, 1, "Das ist Stab a, der grüne Pfeil. Gefragt ist der lila Pfeil."], [2, -5, "Das ist der Weg von der Spitze zu K. Starte bei K."]], sonst: "Starte bei K. Zähl zuerst die Kästchen nach links, dann die nach oben.", hilfen: ["Starte bei K und geh zur Spitze vom lila Pfeil.", "Es sind 2 Kästchen nach links. Links heißt Minus: oben steht −2.", "Dann sind es 5 Kästchen nach oben: " + sp(-2, 5)], bild: null, dann: () => bauplan($("b-drachen"), { mass: true }) }]);
bauplan($("b-drachen"));
beimZeigen["drachen-1"] = einmal(filmBuehne($("drachen-1"), szeneDrachen));

/* ---------- Pfeil drehen, die Zahl läuft mit ---------- */
const DG = { x: [-6, 6], y: [-3.2, 5.2] }, DL = 5;
/* a liegt fest, b ist 5 lang und um w Grad weiter gedreht. was: "rechnung" oder "wert" oder "teil" (geteilt durch 25) */
function drehBild(svg, a, w, { grad = false, was = "rechnung", f = null } = {}) {
  const m = 664 / 12, rand = 28, R = was === "rechnung", H0 = 8.4 * m + 40 + (R ? 108 : 0), O = [360, 20 + 5.2 * m]; svg.setAttribute("viewBox", `0 0 720 ${Math.round(H0 + 132)}`); svg.replaceChildren(); const add = e => (svg.append(e), e), P = (x, y) => [O[0] + x * m, O[1] - y * m];
  let d = ""; for (let i = -6; i <= 6; i++) d += `M${P(i, 5.2)}L${P(i, -3.2)}`; for (let i = -3; i <= 5; i++) d += `M${P(-6, i)}L${P(6, i)}`; add(el("path", { d, stroke: LE, "stroke-width": 1.5, opacity: .42, fill: "none" }));
  const wa = richtung(a), wb = (wa + w) * RAD, b = w === 90 ? [-a[1], a[0]] : [rund(DL * Math.cos(wb), 1), rund(DL * Math.sin(wb), 1)], genau = DL * DL * Math.cos(w * RAD), v = w === 90 ? 0 : rund(genau, 1), rel = (x, n) => Math.abs(x - rund(x, n)) < 1e-6 ? "=" : "≈", relB = w === 90 || rel(DL * Math.cos(wb), 1) + rel(DL * Math.sin(wb), 1) === "==" ? "=" : "≈";
  bogen(add, O, wa, wa + w, { r: 62, text: grad && w >= 32 ? zahl(w, 0) + "°" : null });
  pfeilV(add, O, P(...a), { name: w > 25 ? "a" : null, seite: 1 }); pfeilV(add, O, P(DL * Math.cos(wb), DL * Math.sin(wb)), { f: LI, name: w > 25 ? "b" : null, seite: -1 }); add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX }));
  const y = H0 + 18; if (R) { const ys = H0 - 56; vname(add, [150, ys], "a", GR, 34); txt(add, [188, ys], "=", TX, 34); spalteB(add, [250, ys], ...a, 34); vname(add, [420, ys], "b", LI, 34); txt(add, [458, ys], relB, TX, 34); spalteB(add, [540, ys], ...b, 34); }
  if (R) rechnungB(add, 360, y, a, b, v, 36, relB === "=" ? rel(genau, 1) : "≈"); else if (was === "wert") txt(add, [360, y], `Skalarprodukt ${rel(genau, 1)} ${zahl(v)}`, LI, 34); else txt(add, [360, y], `Skalarprodukt : 25 ${rel(Math.cos(w * RAD), 2)} ${zahl(Math.cos(w * RAD))}`, LI, 34);
  if (was === "teil") strahl(add, H0 + 72, Math.cos(w * RAD), 1); else strahl(add, H0 + 72, v, 25);
}
const ausDreh = a => q => { const w = (Math.atan2(20 + 5.2 * 664 / 12 - q.y, q.x - 360) / RAD - richtung(a) + 720) % 360; return Math.round(w > 270 ? 0 : Math.min(w, 180)); };
const drehAufgabe = (id, a, start, mehr, opt = {}) => ({ art: "regler", svg: $(id), min: 0, max: 180, schritt: 1, start, name: "Winkel zwischen den Pfeilen in Grad", bild: (w = start) => drehBild($(id), a, w, opt), ausPunkt: ausDreh(a), erst: "Dreh zuerst den lila Pfeil. Zieh ihn im Bild oder nimm den Regler.", klebt: true, ...mehr });
const DA1 = [4, 3], DA2 = [4, -3], fastRecht = w => Math.abs(w - 90) <= 4 ? true : w < 90 ? "Der Winkel ist noch zu klein. Dreh b weiter von a weg." : "Der Winkel ist zu groß. Dreh b wieder näher an a.";
const hierher = "Stell dir die Ecke von einem Blatt Papier vor. Eine Kante liegt am grünen Pfeil.";
schritte("a-dreh", [drehAufgabe("b-dreh", DA1, 30, { kopf: "Teil 1 von 2", frage: "Dreh den lila Pfeil b, bis er senkrecht auf dem grünen Pfeil a steht. Schau dabei auf die Zahl.", pruef: fastRecht, fest: () => drehBild($("b-dreh"), DA1, 90), ok: "Bei genau 90° steht da 0. Das probieren wir gleich mit einem anderen Pfeil a.", hilfen: [hierher, "Der Pfeil b muss nach links oben zeigen.", "Dreh, bis b von der Mitte aus 3 Kästchen nach links und 4 nach oben geht."], dann: () => {} }),
  drehAufgabe("b-dreh", DA2, 150, { kopf: "Teil 2 von 2", frage: "Jetzt liegt a anders. Dreh b wieder, bis er senkrecht auf a steht. Welche Zahl kommt diesmal heraus?", pruef: fastRecht, fest: () => drehBild($("b-dreh"), DA2, 90), ok: "Wieder 0. Vor 90° ist die Zahl größer als 0, danach kleiner. Genau beim rechten Winkel geht sie durch die 0.", hilfen: [hierher, "Der Pfeil b muss nach rechts oben zeigen.", "Dreh, bis b von der Mitte aus 3 Kästchen nach rechts und 4 nach oben geht."],
    dann: () => { $("merke-dreh").hidden = false; spiel("b-dreh", 5200, t => { const s = Math.round(90 - 70 * Math.sin(weich(t, 300, 4600) * 2 * Math.PI)); drehBild($("b-dreh"), DA2, t >= 5000 ? 90 : s); }, 93); } })]);

/* Warum 0: Vierteldrehung */
const WG = { x: [-5, 5], y: [-1, 7], achsen: false }, WA = [3, 2];
function warumBild(teil, t = null) {
  const k = netz($("b-warum"), WG), { add, P, m } = k, O = P(0, 0), u = teil === 0 ? 0 : t === null || teil === 3 ? 1 : weich(t, 200, 1500), z = teil === 3 ? 1 + (t === null ? 1 : weich(t, 200, 1100)) : 1;
  const D = ([x, y], w) => { const c = Math.cos(w * 90 * RAD), s = Math.sin(w * 90 * RAD); return P(x * c - y * s, x * s + y * c); };
  if (u === 1) bogen(add, O, richtung(WA), richtung(WA) + 90, { r: 52 });
  const weg = w => { const E = D([3, 0], w), S = D(WA, w), s = { "stroke-width": 7, "stroke-linecap": "butt" }; add(linie(O, E, { ...s, stroke: OR })); add(linie(E, S, { ...s, stroke: BL })); return [E, S]; };
  weg(0); pfeilV(add, O, D(WA, 0), { name: "a", seite: -1 }); txt(add, [P(1.5, 0)[0], P(0, 0)[1] + 28], 3, OR, 32); txt(add, [P(3, 0)[0] + 24, P(0, 1)[1]], 2, BL, 32);
  if (u) { if (teil < 3) { weg(u); if (u === 1) { txt(add, [P(0, 0)[0] + 24, P(0, 2)[1] - 12], 3, OR, 32); txt(add, [P(-1, 0)[0], P(0, 3)[1] - 26], 2, BL, 32); } } pfeilV(add, O, D(WA.map(q => q * z), u), { f: LI, name: u === 1 ? "b" : null, seite: -1 }); }
  if (teil && u === 1) spalteB(add, P(-3.9, teil === 3 ? 3.4 : 5.6), -2 * (teil === 3 && z === 2 ? 2 : 1), 3 * (teil === 3 && z === 2 ? 2 : 1)); spalteB(add, P(4.2, 3.4), 3, 2);
  punktN(add, O, "O", [-.6, 1], TX, 32); return { ...k, ...WG };
}
schritte("a-warum", [{ art: "tipp", tasten: true, frage: "Tipp auf die Stelle, an der die Pfeilspitze nach der Vierteldrehung liegt.", soll: [-2, 3], start: [3, 2], karte: () => warumBild(0), ok: "Aus 3 nach rechts wird 3 nach oben. Aus 2 nach oben wird 2 nach links.", fehler: [[-3, 2, "Das ist das Spiegelbild. Beim Drehen wird aus „3 nach rechts“ ein „3 nach oben“."], [2, 3, "Die 3 nach oben stimmt. Der blaue Weg nach oben dreht sich aber nach links."]], sonst: "Dreh die beiden Wege einzeln. Wohin zeigt der orange Weg nach einer Vierteldrehung nach links?", hilfen: ["Der orange Weg zeigt nach rechts. Nach der Vierteldrehung zeigt er nach oben: 3 Kästchen.", "Der blaue Weg zeigt nach oben. Nach der Vierteldrehung zeigt er nach links: 2 Kästchen.", "Von O aus: 2 nach links und 3 nach oben."] },
  { art: "zahl", minus: true, bild: () => spiel("b-warum", 1900, t => warumBild(1, t), 7), frage: `${VA} = ${sp(3, 2)} und der gedrehte Pfeil ${VB} = ${sp(-2, 3)}: Rechne oben mal oben plus unten mal unten.`, soll: 0, ok: "3 · (−2) + 2 · 3 = −6 + 6 = 0. Beide Teile sind gleich groß, einer mit Minus.", fehler: [[12, "3 · (−2) ist −6, nicht 6."], [13, "Du hast über Kreuz gerechnet. Nimm oben mal oben und unten mal unten."], [-12, "Rechne 2 · 3 noch einmal. Das ist +6."], [6, "Das ist nur der untere Teil. Zähl 3 · (−2) dazu."], [-6, "Das ist nur der obere Teil. Zähl 2 · 3 dazu."]], sonst: "Oben: 3 · (−2). Unten: 2 · 3. Zähl beides zusammen.", hilfen: ["Oben mal oben: 3 · (−2) = −6.", "Unten mal unten: 2 · 3 = 6.", "−6 + 6 = 0"] },
  { art: "zahl", minus: true, bild: () => warumBild(3), frage: `Jetzt ist b doppelt so lang: ${sp(-4, 6)}. Was kommt mit ${VA} = ${sp(3, 2)} heraus?`, soll: 0, ok: "3 · (−4) + 2 · 6 = −12 + 12 = 0. Die Länge ist egal, es zählt nur der Winkel.", fehler: [[24, "3 · (−4) ist −12, nicht 12."], [26, "Du hast über Kreuz gerechnet. Nimm oben mal oben und unten mal unten."], [12, "Das ist nur der untere Teil. Zähl 3 · (−4) dazu."], [-12, "Das ist nur der obere Teil. Zähl 2 · 6 dazu."]], sonst: "Oben: 3 · (−4). Unten: 2 · 6. Zähl beides zusammen.", hilfen: ["3 · (−4) = −12 und 2 · 6 = 12.", "−12 + 12 = 0"], dann: () => { $("merke-warum").hidden = false; spiel("b-warum", 1600, t => warumBild(3, t), 7); } }]);

/* Zwei Spalten nebeneinander, u: so weit sind die Linien gezogen. art: "gerade" oder "kreuz" */
function spaltenBild(svg, a, b, art = null, u = 1, zeilen = [], xy = false) {
  svg.setAttribute("viewBox", "0 0 720 250"); svg.replaceChildren(); const add = e => (svg.append(e), e), X = [170, 370], Y = [104, 176], L = (A, B, f) => add(linie(A, misch(A, B, u), { stroke: f, "stroke-width": 5 }));
  if (art === "gerade") { L([X[0] + 46, Y[0]], [X[1] - 46, Y[0]], OR); L([X[0] + 46, Y[1]], [X[1] - 46, Y[1]], BL); }
  if (art === "kreuz") { L([X[0] + 46, Y[0]], [X[1] - 46, Y[1]], TX); L([X[0] + 46, Y[1]], [X[1] - 46, Y[0]], TX); }
  vname(add, [X[0], 40], "a", GR, 38); vname(add, [X[1], 40], "b", LI, 38);
  [[X[0], a], [X[1], b]].forEach(([x, v]) => { txt(add, [x, Y[0]], zahl(v[0]), OR, 44); txt(add, [x, Y[1]], zahl(v[1]), BL, 44); add(el("path", { d: `M${x - 34} 72q-20 68 0 136M${x + 34} 72q20 68 0 136`, fill: "none", stroke: TX, "stroke-width": 4 })); });
  if (xy) { txt(add, [96, Y[0]], "x", OR, 34); txt(add, [96, Y[1]], "y", BL, 34); }
  zeilen.forEach(([t, f], i) => txt(add, [450, [Y[0], Y[1], 232][i]], t, f, 34, "start"));
}
$("satz-sp").innerHTML = zeileF(VA, OD, VB, "=", '<span class="t1">x<sub>a</sub> · x<sub>b</sub></span>', "+", '<span class="t3">y<sub>a</sub> · y<sub>b</sub></span>');
schritte("a-name", [{ art: "wahl", springt: false, quer: true, bild: () => spaltenBild($("b-name"), [2, 5], [3, 1], null, 1, [], true), frage: `Was ist ${nw(`${VA} ${OD} ${VB}`)}?`, antworten: [[sp(6, 5), false, "2 · 3 = 6 und 5 · 1 = 5 stimmen. Aber zähl sie noch zusammen: Das Skalarprodukt ist eine einzige Zahl."], ["11", true, "2 · 3 + 5 · 1 = 6 + 5 = 11. Eine Zahl, kein Vektor."], [sp(5, 6), false, "Hier hast du die Vektoren zusammengezählt. Beim Skalarprodukt wird malgenommen."], ["−13", false, "Hier ist über Kreuz gerechnet: 2 · 1 − 5 · 3. Nimm oben mal oben und unten mal unten."]] },
  { art: "zahl", minus: true, bild: () => spaltenBild($("b-name"), [3, -4], [2, 5], null, 1, [], true), frage: `Rechne ${sp(3, -4)} ${OD} ${sp(2, 5)} aus.`, soll: -14, ok: "3 · 2 + (−4) · 5 = 6 − 20 = −14. Ein Skalarprodukt darf negativ sein.", fehler: [[26, "Unten steht −4. (−4) · 5 ist −20."], [14, "6 − 20 ist kleiner als 0. Achte auf das Vorzeichen."], [23, "Du hast über Kreuz gerechnet. Nimm oben mal oben und unten mal unten."], [7, "Du hast über Kreuz gerechnet. Nimm oben mal oben und unten mal unten."], [-26, "Oben: 3 · 2 ist +6. Das kommt dazu, es wird nicht abgezogen."], [6, "Du hast alles zusammengezählt. Oben mal oben, unten mal unten, dann zusammenzählen."]], sonst: "Oben mal oben: 3 · 2. Unten mal unten: (−4) · 5. Zähl beides zusammen.", hilfen: ["Oben mal oben: 3 · 2 = 6.", "Unten mal unten: (−4) · 5 = −20.", "6 + (−20) = 6 − 20 = −14"], dann: () => spiel("b-name", 2600, t => spaltenBild($("b-name"), [3, -4], [2, 5], "gerade", weich(t, 200, 900), t > 1200 ? [["3 · 2 = 6", OR], ["(−4) · 5 = −20", BL], ...(t > 2000 ? [["6 − 20 = −14", LI]] : [])] : [], true), 7) }], { name: "Aufgabe" });

const KA = [6, 4], KB = [-2, 3];
schritte("a-kreuz", [{ art: "wahl", springt: false, bild: () => spaltenBild($("b-kreuz"), KA, KB), frage: `Du willst wissen, ob diese beiden Vektoren senkrecht stehen. Welche Rechnung hilft?`, antworten: [[nw("6 · 3 − 4 · (−2)"), false, "Das ist über Kreuz. So bekommst du die Fläche vom Parallelogramm, nicht den Winkel."], [nw("6 · (−2) + 4 · 3"), true, "Oben mal oben plus unten mal unten: das Skalarprodukt."], [nw("6 · (−2) − 4 · 3"), false, "Oben mal oben und unten mal unten stimmt. Dazwischen steht aber ein Plus."], [nw("6 · 4 + (−2) · 3"), false, "Hier sind die Zahlen vom selben Vektor malgenommen. Nimm eine Zahl von a und eine von b."]] },
  { art: "zahl", minus: true, bild: () => spaltenBild($("b-kreuz"), KA, KB, "gerade"), frage: "Rechne 6 · (−2) + 4 · 3 aus.", soll: 0, ok: "−12 + 12 = 0. Die beiden Vektoren stehen senkrecht.", fehler: [[24, "6 · (−2) ist −12, nicht 12."], [-24, "4 · 3 ist +12. Zähl es dazu."], [26, "Du hast über Kreuz gerechnet."]], sonst: "6 · (−2) und 4 · 3 ausrechnen, dann zusammenzählen.", hilfen: ["6 · (−2) = −12 und 4 · 3 = 12.", "−12 + 12 = 0"], dann: () => { $("merke-kreuz").hidden = false; spiel("b-kreuz", 4200, t => { const k = t > 2100 && t < 4000; spaltenBild($("b-kreuz"), KA, KB, k ? "kreuz" : "gerade", k ? weich(t, 2100, 700) : t < 2100 ? weich(t, 200, 700) : 1, k ? [["Fläche", TX]] : [["Winkel", LI]]); }, 7); } }]);

/* Welche stehen senkrecht auf a? */
const TA = [4, -2], TV = [[1, 2], [-2, 4], [-2, -4], [1, 3]];
function testBild(t = null) {
  const { add, P } = netz($("b-test"), { x: [-4, 6], y: [-4.4, 4.4].map(Math.round), achsen: false }), O = P(0, 0); pfeilV(add, O, P(...TA), { name: "a", seite: 1 });
  if (t !== null) TV.forEach((v, i) => { const u = weich(t, 300 + i * 700, 600), gut = !skal(TA, v); pfeilV(add, O, P(...v), { f: gut ? LI : TX, op: gut ? 1 : .45, u, w: gut ? 9 : 6 }); if (u === 1) { const e = P(...v), l = lang(v); const M = [e[0] + v[0] / l * 24 + (i === 3 ? 6 : i === 0 ? 18 : 0), e[1] - v[1] / l * 24 * (Math.abs(v[1]) > 3 ? -1.2 : 1) * (i === 0 ? 0 : 1) + (i === 1 ? 6 : 0)], N = Math.abs(v[1]) > 3 ? [e[0] - 38, e[1] + (v[1] > 0 ? 10 : -10)] : M; add(el("circle", { cx: N[0], cy: N[1], r: 19, fill: "var(--papier)", stroke: gut ? LI : TX, "stroke-width": 3 })); txt(add, [N[0], N[1] + 1], "ABCD"[i], gut ? LI : TX, 26); } });
  if (t > 3300) bogen(add, O, richtung(TA), richtung(TA) + 90, { r: 46 }); add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX }));
}
testBild();
{ const ziel = $("a-test"), an = new Set(), o = rahmenBau(ziel, { frage: "Tipp alle Vektoren an, die senkrecht auf a stehen. Rechne jedes Mal das Skalarprodukt aus.", hilfen: [`Vektor A: ${skText(TA, TV[0])} = 0. Vektor B: ${skText(TA, TV[1])} = −16.`, `Vektor C: ${skText(TA, TV[2])} = 0. Vektor D: ${skText(TA, TV[3])} = −2.`, "Senkrecht stehen die mit 0: Vektor A und Vektor C."], dann: () => spiel("b-test", 3700, testBild, 7) }, `<div class="auswahl quer">${TV.map((v, i) => `<button type="button" data-n="${i}" aria-pressed="false">${"ABCD"[i]}: ${sp(...v)}</button>`).join("")}</div><p class="eingabe">${KNOEPFE.replace("<button class", '<button type="button" class')}</p>`);
  o.box.querySelectorAll("[data-n]").forEach(b => { b.onclick = () => { if (o.zu) return; const n = +b.dataset.n, ja = !an.has(n); ja ? an.add(n) : an.delete(n); b.classList.toggle("an", ja); b.setAttribute("aria-pressed", ja); }; });
  o.box.querySelector(".haupt").onclick = () => { if (o.zu) return; if (!an.size) return o.zeig("<p>Tipp zuerst einen Vektor an.</p>"); const f = [1, 3].find(n => an.has(n));
    if (f) return o.falsch(f === 1 ? "Vektor B hat die gleichen Zahlen wie a, aber 4 · (−2) + (−2) · 4 ist −16, nicht 0." : "Bei Vektor D kommt 4 · 1 + (−2) · 3 = −2 heraus. Das ist knapp daneben. Senkrecht ist es nur bei genau 0."); if (an.size < 2) return o.falsch(`Vektor ${"ABCD"[[...an][0]]} stimmt. Es gibt noch einen.`); o.gut("Beide Skalarprodukte sind 0. Vektor A und Vektor C zeigen in entgegengesetzte Richtungen, und beide stehen senkrecht auf a."); }; }

const stabBild = (t = null) => { const w = t !== null && t > 500; bauplan($("b-stab"), { prof: t !== null && t > 900 ? "erschrickt" : "verlegen", frage: t === null, winkel: w ? "93°" : null }); };
schritte("a-stab", [{ art: "zahl", minus: true, springt: false, bild: () => stabBild(), frage: `Rechne das Skalarprodukt ${nw(`${VA} ${OD} ${VB}`)} aus.`, soll: -1, ok: "3 · (−2) + 1 · 5 = −6 + 5 = −1.", fehler: [[11, "3 · (−2) ist −6, nicht 6."], [17, "Du hast über Kreuz gerechnet. Das wäre die Fläche. Nimm oben mal oben plus unten mal unten."], [1, "−6 + 5 liegt noch unter 0."], [-11, "Zwischen den beiden Teilen steht Plus: −6 + 5."], [13, "Du hast über Kreuz gerechnet. Nimm oben mal oben plus unten mal unten."]], sonst: "Oben mal oben: 3 · (−2). Unten mal unten: 1 · 5. Zähl beides zusammen.", hilfen: ["Oben mal oben: 3 · (−2) = −6.", "Unten mal unten: 1 · 5 = 5.", "−6 + 5 = −1"] },
  { art: "wahl", quer: true, bild: () => stabBild(), frage: "Das Skalarprodukt ist −1. Stehen die Stäbe senkrecht?", antworten: [["Ja", false, "−1 ist zwar nah an 0. Senkrecht ist es aber nur bei genau 0."], ["Nein", true, "Senkrecht wäre es nur bei genau 0. Der Winkel ist etwa 93°. Auch dieser Drachen würde im Kreis fliegen. Am Ende reparierst du ihn."]], dann: () => spiel("b-stab", 1500, stabBild, 80) }]);

/* ---------- Spitz oder stumpf ---------- */
const VG = [3, 4], vorzOpt = { grad: true };

schritte("a-vorz", [drehAufgabe("b-vorz", DA1, 90, { min: 5, max: 175, frage: "Dreh b, bis das Skalarprodukt größer als 0 ist.", pruef: w => skalW(w) > 0 ? true : w === 90 ? "Jetzt ist es genau 0. Dreh b zur einen oder zur anderen Seite." : "Jetzt ist die Zahl kleiner als 0. Dreh b in die andere Richtung.", ok: "Der Winkel ist kleiner als 90°. So ein Winkel heißt spitz.", hilfen: ["Die Zahl unten soll kein Minus haben und nicht 0 sein.", "Dreh b näher an a heran."] }, vorzOpt),
  drehAufgabe("b-vorz", DA1, 90, { min: 5, max: 175, frage: "Dreh b, bis das Skalarprodukt kleiner als 0 ist.", pruef: w => skalW(w) < 0 ? true : w === 90 ? "Jetzt ist es genau 0. Dreh b zur einen oder zur anderen Seite." : "Jetzt ist die Zahl größer als 0. Dreh b in die andere Richtung.", ok: "Der Winkel ist größer als 90°. So ein Winkel heißt stumpf.", hilfen: ["Vor der Zahl unten soll ein Minus stehen.", "Dreh b weiter von a weg."], dann: () => { $("merke-vorz").hidden = false; } }, vorzOpt),
  { art: "wahl", quer: true, svg: $("b-vorz"), bild: () => paarBild($("b-vorz"), [5, -2], [3, 4], { frage: "verdeckt" }), frage: `Ohne Bild: ${VA} = ${sp(5, -2)} und ${VB} = ${sp(3, 4)}. Wie ist der Winkel dazwischen?`, antworten: [["spitz", true, "5 · 3 + (−2) · 4 = 15 − 8 = 7. Das ist größer als 0, also spitz."], ["rechter Winkel", false, "Dann müsste das Skalarprodukt genau 0 sein. Rechne 5 · 3 + (−2) · 4."], ["stumpf", false, "Dann müsste das Skalarprodukt kleiner als 0 sein. Rechne 5 · 3 + (−2) · 4."]], hilfen: ["Rechne das Skalarprodukt: 5 · 3 + (−2) · 4.", "15 − 8 = 7. Das ist größer als 0.", "Größer als 0 heißt spitz."], dann: () => spiel("b-vorz", 2300, t => paarBild($("b-vorz"), [5, -2], [3, 4], { u: weich(t, 200, 900), winkel: t > 1300 ? "" : null }), 7) }]);
function skalW(w) { return w === 90 ? 0 : Math.cos(w * RAD); }
/* Zwei Pfeile von einem Punkt aus, ohne Zahlen. winkel: Text am Bogen, "" nur Bogen. frage "verdeckt": noch keine Pfeile */
function paarBild(svg, a, b, { u = 1, winkel = null, frage = null, G = null, karo = 1 } = {}) {
  G = G || ausschnitt([[0, 0], a, b], 1, false); const { add, P, H } = netz(svg, { ...G, karo, achsen: false }), O = P(0, 0), [w0, w1] = vonBis(a, b), s = det(a, b) > 0 ? 1 : -1, m = Math.min(lang(a), lang(b)) * (P(1, 0)[0] - P(0, 0)[0]);
  if (frage === "verdeckt") { txt(add, [360, H / 2], "?", LI, 70); return; }
  if (winkel !== null && u === 1) bogen(add, O, w0, w1, { r: Math.min(w1 - w0 < 55 ? 92 : 62, m * .5), text: winkel, px: 34 });
  pfeilV(add, O, P(...a), { u, name: "a", seite: s }); pfeilV(add, O, P(...b), { u, f: LI, name: "b", seite: -s }); add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX }));
}

const EA = [-3, 1], EB = [3, -2], EC = [4, 4], EG = { x: [-5, 7], y: [-3, 5] };
function eckeBild({ vek = false, t = null } = {}) {
  const { add, P } = netz($("b-ecke"), { ...EG, karo: vek || t !== null ? 1 : 0, zahlen: false }), [A, B, C] = [EA, EB, EC].map(q => P(...q)); add(el("polygon", { points: punkte([A, B, C]), fill: TX, "fill-opacity": .06, stroke: TX, "stroke-width": 5, "stroke-linejoin": "round" }));
  const [w0, w1] = vonBis([-6, 3], [1, 6]); bogen(add, B, w0, w1, { r: 66, text: t === null ? "?" : "spitz", ab: t === null ? 0 : 40 }); if (vek || t !== null) { pfeilV(add, B, A, { u: t === null ? 1 : weich(t, 200, 800) }); pfeilV(add, B, C, { f: LI, u: t === null ? 1 : weich(t, 900, 800) }); }
  punktN(add, A, "A(−3|1)", [0, -1]); punktN(add, B, "B(3|−2)", [1, .8]); punktN(add, C, "C(4|4)", [.2, -1]);
}
schritte("a-ecke", [{ art: "wahl", springt: false, quer: true, bild: () => eckeBild(), frage: "Welche zwei Vektoren nimmst du für den Winkel bei B?", antworten: [[`${vk("AB")} und ${vk("BC")}`, false, "Der erste Vektor fängt bei A an, der zweite bei B. Dann misst du den Winkel außen neben dem Dreieck. Beide müssen bei B anfangen."], [`${vk("BA")} und ${vk("BC")}`, true, "Beide fangen bei B an, genau dort, wo der Winkel liegt."], [`${vk("AB")} und ${vk("AC")}`, false, "Beide fangen bei A an. Damit bekommst du den Winkel bei A."]] },
  { art: "zahl", minus: true, springt: false, bild: () => eckeBild({ vek: true }), frage: `${vk("BA")} = ${sp(-6, 3)} und ${vk("BC")} = ${sp(1, 6)}. Wie groß ist das Skalarprodukt?`, soll: 12, ok: "(−6) · 1 + 3 · 6 = −6 + 18 = 12.", fehler: [[24, "(−6) · 1 ist −6, nicht 6."], [-39, "Du hast über Kreuz gerechnet. Nimm oben mal oben plus unten mal unten."], [-12, "−6 + 18 ist größer als 0."], [-24, "Zwischen den beiden Teilen steht Plus: −6 + 18."]], sonst: "Oben mal oben: (−6) · 1. Unten mal unten: 3 · 6. Zähl beides zusammen.", hilfen: ["(−6) · 1 = −6 und 3 · 6 = 18.", "−6 + 18 = 12"] },
  { art: "wahl", quer: true, bild: () => eckeBild({ vek: true }), frage: "Das Skalarprodukt ist 12. Wie ist der Winkel bei B?", antworten: [["spitz", true, "12 ist größer als 0. Mit AB statt BA wäre −12 herausgekommen. Dann hättest du fälschlich „stumpf“ gesagt."], ["rechter Winkel", false, "Dann müsste genau 0 herauskommen."], ["stumpf", false, "Dann müsste eine Zahl kleiner als 0 herauskommen."]], dann: () => spiel("b-ecke", 2000, t => eckeBild({ t }), 7) }]);

/* ---------- Winkel ausrechnen ---------- */
$("satz-cos").innerHTML = $("satz-cos2").innerHTML = zeileF("cos φ", "=", bruch(`${VA}${OD}${VB}`, `|${VA}| · |${VB}|`));
/* Derselbe Winkel, b einmal 2 und einmal 5 lang */
function cosPaar() {
  const svg = $("b-cos"), m = 52; svg.setAttribute("viewBox", "0 0 720 418"); svg.replaceChildren(); const add = e => (svg.append(e), e), wb = (richtung(DA1) + 60) * RAD;
  [[24, 2], [384, 5]].forEach(([x0, l]) => { const O = [x0 + 1.2 * m, 20 + 5.2 * m], P = (x, y) => [O[0] + x * m, O[1] - y * m]; let d = ""; for (let i = -1; i <= 4; i++) d += `M${P(i, 5.2)}L${P(i, -.4)}`; for (let i = 0; i <= 5; i++) d += `M${P(-1.2, i)}L${P(4.8, i)}`; add(el("path", { d, stroke: LE, "stroke-width": 1.5, opacity: .42, fill: "none" }));
    bogen(add, O, richtung(DA1), richtung(DA1) + 60, { r: 56, text: "60°" }); pfeilV(add, O, P(...DA1), { name: "a", seite: 1 }); pfeilV(add, O, P(l * Math.cos(wb), l * Math.sin(wb)), { f: LI, name: "b", seite: -1, weg: 28 }); add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX }));
    txt(add, [x0 + 3 * m, 342], `b ist ${l} LE lang`, TX, 29); txt(add, [x0 + 3 * m, 386], `Skalarprodukt = ${zahl(l * 2.5)}`, LI, 29); });
}
schritte("a-cos", [{ art: "zahl", minus: false, springt: false, bild: cosPaar, frage: "Nimm das rechte Bild: Das Skalarprodukt ist 12,5. Teile es durch beide Längen, also durch 5 · 5.", soll: .5, ok: "12,5 : 25 = 0,5. Links kommt dasselbe heraus: 5 : (5 · 2) = 0,5. Gleicher Winkel, gleiche Zahl.", fehler: [[2.5, "Du hast nur durch eine Länge geteilt. Teile durch 5 · 5 = 25."], [2, "Andersherum: 12,5 geteilt durch 25."], [1.25, "Durch beide Längen heißt: durch 5 · 5 = 25, nicht durch 5 + 5."]], sonst: "Rechne 12,5 : 25.", hilfen: ["5 · 5 = 25.", "12,5 : 25: Das ist die Hälfte von 1.", "12,5 : 25 = 0,5"] },
  { art: "wahl", quer: true, bild: () => drehBild($("b-cos"), DA1, 60, { grad: true, was: "teil" }), frage: "Welche Taste am Taschenrechner macht aus 60° die Zahl 0,5?", antworten: [["sin", false, "sin 60° ist ungefähr 0,87."], ["cos", true, "cos 60° = 0,5. Das klappt bei jedem Winkel: Skalarprodukt geteilt durch beide Längen ist der Kosinus."], ["tan", false, "tan 60° ist ungefähr 1,73."]], dann: () => { $("merke-cos").hidden = false; spiel("b-cos", 5600, t => { const w = Math.round(t < 2000 ? 60 - 60 * weich(t, 300, 1500) : t < 5000 ? 180 * weich(t, 2000, 2700) : 180 - 120 * weich(t, 5000, 600)); drehBild($("b-cos"), DA1, w, { grad: true, was: "teil" }); }, 93); } }]);

const winkelBild = (svg, a, b, text, G) => paarBild(svg, a, b, { winkel: text, G, karo: 1 });
winkelBild($("b-hw"), [3, 4], [12, 5], "φ", { x: [-1, 13], y: [-1, 6] });
const wurzel = t => `√<span class="ol">${t}</span>`;
$("heft-winkel").innerHTML = heftSchritte([["Rechne das Skalarprodukt: oben mal oben plus unten mal unten.", zeileF(VA, OD, VB, "=", "3 · 12 + 4 · 5", "=", "56")], ["Rechne beide Längen mit Pythagoras. Vergiss die Wurzel nicht.", `${zeileF("|", VA, "|", "=", wurzel("3² + 4²"), "=", "5")}${zeileF("|", VB, "|", "=", wurzel("12² + 5²"), "=", "13")}`], ["Setz in die Formel ein: Skalarprodukt durch beide Längen.", zeileF("cos φ", "=", bruch("56", "5 · 13"), "=", bruch("56", "65"))], ["Du kennst den Kosinus und suchst den Winkel. Dafür ist die Taste cos⁻¹ da, meist SHIFT und cos. Oben im Display muss D oder DEG stehen: Das heißt Grad.", "φ = cos⁻¹(56 : 65) ≈ 30,5°"], ["Prüf am Skalarprodukt: 56 ist größer als 0, also muss der Winkel spitz sein. 30,5° passt.", "✓"]]);
/* Fehlerliste für einen gesuchten Winkel w (Grad) */
const winkelFehler = w => [[180 - w, w > 90 ? "Das Minus vom Skalarprodukt fehlt. Der Winkel muss stumpf sein." : "Prüf das Vorzeichen: Das Skalarprodukt ist größer als 0, also ist der Winkel spitz."], [w * RAD, "Dein Taschenrechner steht auf RAD. Stell ihn auf Grad um: Im Display muss D oder DEG stehen."], [w / .9, "Dein Taschenrechner steht auf GRA. Stell ihn auf Grad um: Im Display muss D oder DEG stehen."], [rund(Math.cos(w * RAD), 3), "Das ist cos φ. Drück noch cos⁻¹, dann bekommst du den Winkel."], [Math.abs(90 - w), "Du hast sin⁻¹ genommen. Hier brauchst du cos⁻¹."]];
const GW = { x: [-5, 9], y: [-4, 13] };
const winB = (text, G = { x: [-8, 14], y: [-4, 13] }) => winkelBild($("b-win"), [4, -3], [5, 12], text, G);
schritte("a-win", [{ art: "zahl", minus: true, springt: false, bild: () => winB("φ"), frage: `Rechne zuerst das Skalarprodukt ${nw(`${VA} ${OD} ${VB}`)}.`, soll: -16, ok: "4 · 5 + (−3) · 12 = 20 − 36 = −16. Kleiner als 0: Der Winkel wird stumpf.", fehler: [[56, "Unten steht −3. (−3) · 12 ist −36."], [16, "20 − 36 ist kleiner als 0."], [63, "Du hast über Kreuz gerechnet. Nimm oben mal oben plus unten mal unten."], [33, "Du hast über Kreuz gerechnet. Nimm oben mal oben plus unten mal unten."]], sonst: "4 · 5 und (−3) · 12, dann zusammenzählen.", hilfen: ["4 · 5 = 20 und (−3) · 12 = −36.", "20 − 36 = −16"] },
  { art: "zahl", springt: false, einheit: "LE", bild: () => winB("φ"), frage: `Pfeil a ist ${wurzel("4² + (−3)²")} = 5 LE lang. Wie lang ist Pfeil b?`, soll: 13, ok: "√(5² + 12²) = √169 = 13.", fehler: [[169, "169 ist die Länge mal sich selbst. Zieh noch die Wurzel."], [17, "Das ist 5 + 12, der Umweg. Rechne mit Pythagoras."], [10.9, "Zähl die Quadrate zusammen: 25 + 144."]], sonst: "Beide Zahlen quadrieren, zusammenzählen, Wurzel ziehen.", hilfen: ["5² = 25 und 12² = 144.", "25 + 144 = 169 und √169 = 13."] },
  { art: "zahl", einheit: "°", tol: .15, bild: () => winB("φ"), frage: `Setz ein: ${zeileF("cos φ", "=", bruch("−16", "5 · 13"))} Wie groß ist φ? Runde auf eine Stelle nach dem Komma.`, soll: zwischenW([4, -3], [5, 12]), ok: "φ = cos⁻¹(−16 : 65) ≈ 104,3°. Stumpf, das passt zum Minus.", fehler: [...winkelFehler(zwischenW([4, -3], [5, 12])), [Math.acos(-16 / 5) || -1, "Teile durch beide Längen."]], sonst: "Tipp ein: cos⁻¹(−16 : 65). Die Klammern sind wichtig.", hilfen: ["5 · 13 = 65, also cos φ = −16 : 65.", "Tipp ein: SHIFT, cos, dann (−16 : 65).", "φ ≈ 104,3°"], dann: () => winB("104,3°") }]);

const NP = [-2, -1], NQ = [4, 1], NR = [1, 5];
function namenBild({ vek = false, text = "φ" } = {}) {
  const { add, P } = netz($("b-namen"), { x: [-5, 7], y: [-2, 6], karo: 0, zahlen: false }), [p, q, r] = [NP, NQ, NR].map(z => P(...z)); add(el("polygon", { points: punkte([p, q, r]), fill: TX, "fill-opacity": .06, stroke: TX, "stroke-width": 5, "stroke-linejoin": "round" }));
  if (vek) { const [w0, w1] = vonBis([-3, 4], [-6, -2]); bogen(add, q, w0, w1, { r: 62, text }); pfeilV(add, q, r, { name: "a", seite: 1 }); pfeilV(add, q, p, { f: LI, name: "b", seite: -1 }); }
  punktN(add, p, "P(−2|−1)", [-.2, 1]); punktN(add, q, "Q(4|1)", [.5, 1]); punktN(add, r, "R(1|5)", [1, -.3]);
}
const nw0 = zwischenW([-3, 4], [-6, -2]);
schritte("a-namen", [{ art: "wahl", springt: false, quer: true, bild: () => namenBild(), frage: "Gesucht ist ∢RQP. An welcher Ecke liegt dieser Winkel?", antworten: [["P", false, "P steht außen. Die Ecke mit dem Winkel steht in der Mitte."], ["Q", true, "Q steht in der Mitte. Also brauchst du die Vektoren von Q nach R und von Q nach P."], ["R", false, "R steht außen. Die Ecke mit dem Winkel steht in der Mitte."]], dann: () => { $("merke-namen").hidden = false; } },
  { art: "zahl", minus: true, springt: false, bild: () => namenBild({ vek: true }), frage: `${VA} = ${vk("QR")} = ${sp(-3, 4)} und ${VB} = ${vk("QP")} = ${sp(-6, -2)}. Wie groß ist das Skalarprodukt?`, soll: 10, ok: "(−3) · (−6) + 4 · (−2) = 18 − 8 = 10.", fehler: [[-26, "(−3) · (−6): Minus mal Minus ist Plus, also +18."], [26, "4 · (−2) ist −8."], [30, "Du hast über Kreuz gerechnet. Nimm oben mal oben plus unten mal unten."], [-10, "18 − 8 ist größer als 0."]], sonst: "(−3) · (−6) und 4 · (−2), dann zusammenzählen.", hilfen: ["(−3) · (−6) = 18 und 4 · (−2) = −8.", "18 − 8 = 10"] },
  { art: "zahl", einheit: "°", tol: .2, bild: () => namenBild({ vek: true }), frage: `Die Seite QR ist 5 LE lang, die Seite QP ist ${wurzel("40")} ≈ 6,32 LE lang. Das Skalarprodukt ist 10. Wie groß ist der Winkel bei Q?`, soll: nw0, ok: "cos φ = 10 : (5 · 6,32), also φ ≈ 71,6°.", fehler: [...winkelFehler(nw0), [rund(Math.acos(10 / 200) / RAD, 1), "Unter die 40 gehört die Wurzel. Teile durch 5 · √40."]], sonst: "Teile 10 durch beide Längen, dann cos⁻¹. Setz die Längen in eine Klammer: 10 : (5 · 6,32).", hilfen: [`${zeileF("cos φ", "=", bruch("10", "5 · 6,32"), "≈", "0,316")}`, "φ = cos⁻¹(0,316)", "φ ≈ 71,6°"], dann: () => namenBild({ vek: true, text: "71,6°" }) }]);

/* ---------- x gesucht ---------- */
{ const { add, P } = netz($("b-hx"), { x: [-4, 9], y: [-7, 3], achsen: false }), O = P(0, 0); add(linie(P(-4, -6), P(9, -6), { stroke: LI, "stroke-width": 3, "stroke-dasharray": "9 8" })); bogen(add, O, richtung([3, -6]), richtung([4, 2]), { r: 52 }); pfeilV(add, O, P(4, 2), { name: "a", seite: -1 }); pfeilV(add, O, P(3, -6), { f: LI, name: "b", seite: 1 }); add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX })); wege(add, P, [0, 0], [4, 2], 2, false); txt(add, [P(2, 0)[0], O[1] + 27], 4, OR, 30); txt(add, [P(4, 0)[0] + 22, P(0, 1)[1]], 2, BL, 30); const s = { "stroke-width": 7, "stroke-linecap": "butt" }; add(linie(O, P(0, -6), { ...s, stroke: BL })); add(linie(P(0, -6), P(3, -6), { ...s, stroke: OR })); txt(add, [O[0] - 34, P(0, -3)[1]], "−6", BL, 30); txt(add, [P(1.5, 0)[0], P(0, -6)[1] + 28], "x", OR, 32); }
$("heft-x").innerHTML = heftSchritte([[`${VA} = ${sp(4, 2)} und ${VB} = ${sp("x", -6)} sollen senkrecht stehen. Dann muss das Skalarprodukt 0 sein. Schreib es mit x auf.`, "4 · x + 2 · (−6) = 0"], ["Rechne aus, was geht.", "4x − 12 = 0"], ["Jetzt ist es eine Gleichung mit x. Nimm auf beiden Seiten der Gleichung 12 dazu. Teile dann durch 4.", "4x = 12<br>x = 3"], ["Probe: Setz 3 für x ein.", "4 · 3 + 2 · (−6) = 0 ✓"]]);
$("sp-y").outerHTML = sp(10, "y"); $("sp-y2").outerHTML = sp(-2, "y");
function xBild(t = null) {
  const { add, P } = netz($("b-x"), { x: [-4, 12], y: [-1, 7], achsen: false }), O = P(0, 0), y = t === null ? null : 5 * weich(t, 300, 1700); add(linie(P(10, -1), P(10, 7), { stroke: LI, "stroke-width": 4, "stroke-dasharray": "9 8" })); const fertig = t !== null && t >= 2000;
  if (fertig) bogen(add, O, richtung([10, 5]), richtung([-3, 6]) , { r: 52 }); pfeilV(add, O, P(-3, 6), { name: "a", seite: -1 });
  if (y === null) { txt(add, [P(10, 0)[0] - 26, P(0, 3)[1]], "?", LI, 44); add(linie(O, P(10, 0), { stroke: OR, "stroke-width": 7 })); txt(add, [P(5, 0)[0], O[1] - 26], "10 nach rechts", OR, 30); } else pfeilV(add, O, P(10, y), { f: LI, name: "b", seite: 1 });
  if (y !== null) { add(linie(P(10, 0), P(10, y), { stroke: BL, "stroke-width": 7 })); txt(add, [P(10, 0)[0] + 18, P(0, 2)[1]], `y = ${zahl(fertig ? 5 : y, 1)}`, BL, 28, "start"); } add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX }));
}
schritte("a-x", [{ art: "wahl", springt: false, svg: $("b-x"), bild: () => xBild(), frage: "Die beiden Pfeile sollen senkrecht stehen. Welche Gleichung passt?", antworten: [["(−3) · 10 + 6 · y = 0", true, "Oben mal oben plus unten mal unten soll 0 sein."], ["(−3) · y + 6 · 10 = 0", false, "Hier ist über Kreuz malgenommen. Oben gehört zu oben, unten zu unten."], ["(−3) · 10 + 6 · y = 90", false, "90° ist der Winkel. Das Skalarprodukt ist beim rechten Winkel 0."]] },
  { art: "zahl", minus: true, svg: $("b-x"), vor: "y", bild: () => xBild(), frage: "Löse die Gleichung (−3) · 10 + 6 · y = 0.", soll: 5, ok: "−30 + 6y = 0, also 6y = 30 und y = 5.", fehler: [[-5, "Aus −30 + 6y = 0 wird 6y = +30. Achte auf das Vorzeichen."], [30, "6y ist 30. Teile noch durch 6."], [20, "Du hast über Kreuz gerechnet: Oben gehört zu oben, unten zu unten."], [.2, "Andersherum: 30 geteilt durch 6."], [-.2, "Rechne 30 : 6."]], sonst: "Rechne (−3) · 10 aus. Bring die Zahl auf die andere Seite der Gleichung, dann teile durch 6.", hilfen: ["(−3) · 10 = −30, also −30 + 6y = 0.", "Auf beiden Seiten der Gleichung 30 dazu: 6y = 30.", "Teile durch 6: y = 5."], dann: () => spiel("b-x", 2300, xBild, 45) }]);

/* Dreieck mit wanderndem C. o: { A, B, hoehe(x), G, linie: [x0, x1] } */
function cnBild(svg, o, x, { rechnung = true, text = false, R = {} } = {}) {
  const k = netz(svg, { ...o.G, karo: 1, zahlen: o.zahlen ?? true }), { add, P, H } = k, C = [x, o.hoehe(x)], [A, B, c] = [o.A, o.B, C].map(q => P(...q)), ab = [o.B[0] - o.A[0], o.B[1] - o.A[1]], ac = [C[0] - o.A[0], C[1] - o.A[1]], v = rund(skal(ab, ac), 2);
  add(linie(P(o.G.x[0], o.hoehe(o.G.x[0])), P(o.G.x[1], o.hoehe(o.G.x[1])), { stroke: LE, "stroke-width": 4, "stroke-dasharray": "10 8" })); if (o.name) txt(add, o.name(P), "g", LE, 32);
  add(el("polygon", { points: punkte([A, B, c]), fill: TX, "fill-opacity": .06, stroke: TX, "stroke-width": 4, "stroke-linejoin": "round" })); const [w0, w1] = vonBis(ab, ac); bogen(add, A, w0, w1, { r: 48, f: v === 0 ? GR : TX }); pfeilV(add, A, B, { w: 7 }); pfeilV(add, A, c, { f: LI, w: 7 });
  punktN(add, A, "A", [-.5, 1], TX, 32); punktN(add, B, "B", R.B || [.7, .7], TX, 32); punktN(add, c, text ? `C(${zahl(x)}|${zahl(C[1])})` : "C", [0, -1], LI, 32);
  if (rechnung) { svg.setAttribute("viewBox", `0 0 720 ${H + 74}`); rechnungB(add, 360, H + 34, ab, ac, v, 34); } return k;
}
const C1 = { A: [-2, -2], B: [4, 1], hoehe: () => 4, G: { x: [-7, 7], y: [-3, 6] } }, m1 = (720 - 56) / 14;
stelle($("a-cn1"), { art: "regler", svg: $("b-cn1"), min: -6, max: 6, schritt: .5, start: 2, name: "x von Punkt C", bild: x => cnBild($("b-cn1"), C1, x), ausPunkt: q => Math.round(((q.x - 28) / m1 - 7) * 2) / 2, erst: "Verschieb zuerst C. Zieh im Bild oder nimm den Regler.", frage: `Schieb C, bis der Winkel bei A genau 90° ist. Im Bild steht unter dem Dreieck das Skalarprodukt ${nw(`${vk("AB")} ${OD} ${vk("AC")}`)}.`, pruef: x => x === -5 ? true : x > -5 ? "Das Skalarprodukt ist noch größer als 0. Der Winkel ist spitz. Schieb C weiter nach links." : "Das Skalarprodukt ist kleiner als 0. Der Winkel ist stumpf. Schieb C wieder nach rechts.", ok: "Bei x = −5 ist das Skalarprodukt 0. Ohne Bild geht es mit einer Gleichung. Die kommt auf der nächsten Seite.", hilfen: ["Achte auf die Zahl hinter dem Gleichheitszeichen. Sie soll 0 werden.", "Schieb C nach links, bis dort 0 steht.", "Es passt bei x = −5."],
  dann: () => spiel("b-cn1", 4200, t => cnBild($("b-cn1"), C1, t >= 4000 ? -5 : rund(-5 + 8 * Math.sin(weich(t, 300, 3600) * Math.PI) ** 2, 1), { text: t >= 4000 }), 93) });

const C2 = { A: [-3, -2], B: [3, 0], hoehe: x => .5 * x + 3, G: { x: [-7, 7], y: [-3, 6] }, zahlen: false, name: P => [P(5.6, 0)[0], P(0, 5.8)[1] + 62] };
const c2 = (x, o = {}) => cnBild($("b-cn2"), C2, x, { rechnung: false, R: { B: [.7, .8] }, ...o });
schritte("a-cn2", [{ art: "wahl", springt: false, bild: () => c2(2), frage: `Welcher Vektor führt von A nach C, also ${vk("AC")}?`, antworten: [[sp("x − 3", "0,5x + 1"), false, "A ist (−3|−2). x − (−3) heißt x + 3, und 3 − (−2) heißt 3 + 2."], [sp("x + 3", "0,5x + 5"), true, "x − (−3) = x + 3 und 0,5x + 3 − (−2) = 0,5x + 5."], [sp("x + 3", "0,5x + 1"), false, "Oben stimmt. Unten: 0,5x + 3 − (−2). Zwei Minus hintereinander werden Plus."]], hilfen: ["Spitze minus Fuß: C ist die Spitze, A ist der Fuß. Rechne C minus A.", "Oben: x − (−3) = x + 3.", "Unten: 0,5x + 3 − (−2) = 0,5x + 5."] },
  { art: "zahl", springt: false, bild: () => c2(2), frage: `${vk("AB")} = ${sp(6, 2)}. Rechter Winkel heißt: ${nw("6 · (x + 3) + 2 · (0,5x + 5) = 0.")} Fass zusammen: ${nw("7x + ? = 0.")} Welche Zahl steht beim Fragezeichen?`, soll: 28, ok: "6x + 18 + x + 10 = 7x + 28.", fehler: [[8, "Nimm auch die zweite Zahl in der Klammer mal: 6 · 3 und 2 · 5."], [18, "Das ist nur die erste Klammer. Es fehlt noch 2 · 5."], [23, "Bei der zweiten Klammer: 2 · 5 = 10."], [21, "Bei der ersten Klammer: 6 · 3 = 18. "], [10, "Das ist nur die zweite Klammer. Es fehlt noch 6 · 3."]], sonst: "Löse beide Klammern auf und zähl die Zahlen ohne x zusammen.", hilfen: ["6 · (x + 3) = 6x + 18.", "2 · (0,5x + 5) = x + 10.", "18 + 10 = 28"] },
  { art: "zahl", minus: true, vor: "x", bild: () => c2(2), frage: "Löse 7x + 28 = 0.", soll: -4, ok: "7x = −28, also x = −4. Der Punkt ist C(−4|1), denn 0,5 · (−4) + 3 = 1.", fehler: [[4, "Aus 7x + 28 = 0 wird 7x = −28. Achte auf das Vorzeichen."], [-28, "7x ist −28. Teile noch durch 7."], [28, "Bring die 28 auf die andere Seite der Gleichung, dann teile durch 7."], [-.25, "Andersherum: −28 geteilt durch 7."]], sonst: "Bring die 28 auf die andere Seite der Gleichung. Dann teile durch 7.", hilfen: ["Auf beiden Seiten der Gleichung 28 weg: 7x = −28.", "Teile durch 7: x = −4."], dann: () => spiel("b-cn2", 3000, t => c2(t >= 2800 ? -4 : rund(2 - 6 * weich(t, 300, 2400), 2), { rechnung: true, text: t >= 2800 }), 93) }]);

/* Steigungen */
const SG = { x: [-6, 6], y: [-3, 5] };
function steigBild(teil, t = null) {
  const { add, P } = netz($("b-steig"), { ...SG, zahlen: false }), g = x => .5 * x + 1, u = teil === 0 ? 0 : t === null ? 1 : weich(t, 200, 1500), S = [0, 1], gr = { "stroke-width": 5 };
  add(linie(P(-6, g(-6)), P(6, g(6)), { ...gr, stroke: GR })); txt(add, [P(5, 0)[0], P(0, g(5))[1] - 28], "p", GR, 34); const dreh = (v, w) => { const c = Math.cos(w * 90 * RAD), s = Math.sin(w * 90 * RAD); return P(S[0] + v[0] * c - v[1] * s, S[1] + v[0] * s + v[1] * c); };
  if (!teil) { const O = P(...S), r = 150, q = w => [O[0] + Math.cos(w * RAD) * r, O[1] - Math.sin(w * RAD) * r], [a, b] = [q(34), q(66)], e = [-Math.sin(66 * RAD), -Math.cos(66 * RAD)], n = [-e[1], e[0]]; add(el("path", { d: `M${a}A${r} ${r} 0 0 0 ${b}`, fill: "none", stroke: LI, "stroke-width": 4, "stroke-dasharray": "9 8" })); add(el("polygon", { points: punkte([[b[0] + e[0] * 20, b[1] + e[1] * 20], [b[0] + n[0] * 9, b[1] + n[1] * 9], [b[0] - n[0] * 9, b[1] - n[1] * 9]]), fill: LI })); txt(add, [q(66)[0] + 40, q(66)[1] - 22], "h?", LI, 34); }
  if (u === 1) { add(linie(P(-2, 5), P(2, -3), { ...gr, stroke: LI })); txt(add, [P(2, 0)[0] + 24, P(0, -2.4)[1]], "h", LI, 34); bogen(add, P(...S), richtung([2, 1]), richtung([2, 1]) + 90, { r: 42 }); }
  for (const w of u ? [0, u] : [0]) { const E = dreh([2, 0], w), Z = dreh([2, 1], w), s = { "stroke-width": 7, "stroke-linecap": "butt" }; add(linie(P(...S), E, { ...s, stroke: OR })); add(linie(E, Z, { ...s, stroke: BL })); pfeilV(add, P(...S), Z, { f: w ? LI : GR, w: 7 }); }
  txt(add, [P(1.1, 0)[0], P(0, 1)[1] + 25], 2, OR, 30); txt(add, [P(2, 0)[0] + 20, P(0, 1.5)[1]], 1, BL, 30); if (u === 1) { txt(add, [P(0, 0)[0] + 20, P(0, 2.45)[1]], 2, OR, 30); txt(add, [P(-.5, 0)[0], P(0, 3)[1] - 24], 1, BL, 30); }
}
function steig4(t = null) {
  const { add, P } = netz($("b-steig"), { ...SG, zahlen: false }), O = P(0, 0), w = t === null ? 0 : weich(t, 300, 1500), L = 5.4; add(linie(P(-.75, -3), P(1.25, 5), { stroke: GR, "stroke-width": 5 })); txt(add, [P(1.25, 0)[0] + 20, P(0, 4)[1]], "Steigung 4", GR, 32, "start");
  if (w) { const a = (Math.atan(4) / RAD + 90 * w) * RAD, d = [Math.cos(a), Math.sin(a)]; const l = Math.min(L, 2.9 / Math.abs(d[1])); add(linie(P(-d[0] * l, -d[1] * l), P(d[0] * l, d[1] * l), { stroke: LI, "stroke-width": 5 })); if (w === 1) { bogen(add, O, Math.atan(4) / RAD, Math.atan(4) / RAD + 90, { r: 42 }); txt(add, [P(-3.4, 0)[0], P(0, 1)[1] - 34], "−0,25", LI, 32); } }
}
schritte("a-steig", [{ art: "spalte", springt: false, bild: () => steigBild(0), frage: `Dreh zuerst den Vektor von p, dann hast du die Richtung von h: ${sp(2, 1)}, eine Vierteldrehung nach links. Welcher Vektor entsteht?`, soll: [-1, 2], ok: "Zahlen tauschen, ein Vorzeichen ändern. Aus 2 nach rechts wird 2 nach oben, aus 1 nach oben wird 1 nach links.", fehler: [[1, 2, "Getauscht hast du richtig. Ein Vorzeichen muss sich noch ändern: 1 nach oben wird zu 1 nach links."], [1, -2, "Dieser Pfeil steht auch senkrecht, aber er ist nach rechts gedreht. Gefragt ist nach links."], [-2, 1, "Das ist das Spiegelbild. Tausch die beiden Zahlen."], [-2, -1, "Das ist eine halbe Drehung. Gefragt ist eine Vierteldrehung."]], sonst: "Der orange Weg zeigt danach nach oben, der blaue nach links.", hilfen: ["2 nach rechts wird zu 2 nach oben. Das kommt nach unten in den Vektor.", "1 nach oben wird zu 1 nach links, also −1: " + sp(-1, 2)] },
  { art: "zahl", minus: true, springt: false, bild: () => spiel("b-steig", 1900, t => steigBild(1, t), 7), frage: `Die Gerade h hat die Richtung ${sp(-1, 2)}. Welche Steigung hat h?`, soll: -2, ok: "Steigung ist Höhe durch Breite: 2 : (−1) = −2.", fehler: [[2, "h fällt nach rechts. Also ist die Steigung negativ."], [-.5, "Andersherum: Höhe durch Breite, also 2 : (−1)."], [.5, "Das ist die Steigung von p."]], sonst: "Steigung ist Höhe durch Breite: untere Zahl durch obere Zahl.", hilfen: ["Steigung: untere Zahl geteilt durch obere Zahl.", "2 : (−1) = −2"] },
  { art: "zahl", minus: true, springt: false, bild: () => steigBild(1), frage: "p hat die Steigung ½, h hat die Steigung −2. Nimm beide mal. Was kommt heraus?", soll: -1, ok: "½ · (−2) = −1. Das ist bei senkrechten Geraden immer so, denn Tauschen macht aus ½ den Kehrwert 2, und dazu kommt ein Minus.", fehler: [[1, "Plus mal Minus ist Minus."], [-1.5, "Du hast zusammengezählt. Nimm mal."]], sonst: "Die Hälfte von −2.", hilfen: ["½ mal −2 ist die Hälfte von −2.", "Das ist −1."], dann: () => { $("merke-steig").hidden = false; } },
  { art: "zahl", minus: true, bild: () => { $("b-steig").closest(".rahmen").querySelector(".ecke")?.remove(); steig4(); }, frage: "Eine andere Gerade hat die Steigung 4. Welche Steigung hat eine Gerade, die senkrecht darauf steht?", soll: -.25, ok: "4 · (−0,25) = −1. Als Bruch: −¼.", fehler: [[.25, "Das Produkt soll −1 sein, nicht 1. Es fehlt ein Minus."], [-4, "4 · (−4) ist −16. Das Produkt soll −1 sein."], [4, "Dann wären die Geraden parallel."], [-5, "Du hast 4 + ? = −1 gerechnet. Hier wird malgenommen: 4 · ? = −1."]], sonst: "4 mal welche Zahl ist −1?", hilfen: ["4 · m₂ = −1", "Teile durch 4: m₂ = −1 : 4 = −0,25."], dann: () => spiel("b-steig", 2100, steig4, 7) }]);

/* ---------- Länger und kürzer ---------- */
const MG = { x: [-7, 13], y: [-3, 5], achsen: false };
function malBild(teil, t = null) {
  const { add, P } = netz($("b-mal"), MG), O = P(0, 0); if (teil === 1 && t !== null) { [1, 2, 3].forEach(i => pfeilV(add, P(3 * i, i), P(3 * i + 3, i + 1), { u: weich(t, i * 600 - 400, 550), f: LI })); if (t > 2100) txt(add, [P(6, 0)[0] + 34, P(0, 2)[1] + 40], "4-mal a", LI, 32); }
  if (teil === 2 && t !== null) { const w = weich(t, 200, 1100) * 180 * RAD, z = 1 + weich(t, 1500, 800), c = Math.cos(w), s = Math.sin(w); pfeilV(add, O, P((3 * c - s) * z, (3 * s + c) * z), { f: LI }); if (t > 2300) txt(add, [P(-3, 0)[0] - 30, P(0, -1)[1] - 40], "−2-mal a", LI, 32); }
  pfeilV(add, O, P(3, 1), { name: "a", seite: -1 }); add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX }));
}
schritte("a-mal", [{ art: "spalte", springt: false, vor: nw(`4 · ${VA}`), bild: () => malBild(1), frage: `Leg den Stab ${VA} = ${sp(3, 1)} 4-mal hintereinander. Welcher Vektor ist das?`, soll: [12, 4], ok: "4 · 3 = 12 nach rechts und 4 · 1 = 4 nach oben.", fehler: [[7, 5, "Du hast 4 dazugezählt. Der Stab wird 4-mal hintereinandergelegt."], [12, 1, "Oben stimmt. Auch der Weg nach oben kommt 4-mal vor."], [3, 4, "Unten stimmt. Auch der Weg nach rechts kommt 4-mal vor."]], sonst: "Viermal 3 nach rechts und viermal 1 nach oben.", hilfen: ["Nach rechts: 3 + 3 + 3 + 3.", "Nach oben: 1 + 1 + 1 + 1.", sp(12, 4)] },
  { art: "spalte", vor: nw(`(−2) · ${VA}`), bild: () => spiel("b-mal", 2300, t => malBild(1, t), 7), frage: `Und mit einem Minus davor? Nimm bei ${VA} = ${sp(3, 1)} beide Zahlen mal −2.`, soll: [-6, -2], ok: "Der Pfeil ist doppelt so lang und zeigt in die andere Richtung.", fehler: [[6, 2, "Das ist 2 · a. Plus mal Minus ist Minus."], [-6, 2, "Oben stimmt. Unten: 1 · (−2) = −2."], [-6, 1, "Oben stimmt. Nimm auch die untere Zahl mal −2."], [1, -1, "Du hast 2 abgezogen. Nimm mal −2."]], sonst: "Oben: 3 · (−2). Unten: 1 · (−2).", hilfen: ["3 · (−2) = −6", "1 · (−2) = −2: " + sp(-6, -2)], dann: () => { $("merke-mal").hidden = false; spiel("b-mal", 2500, t => malBild(2, t), 93); } }]);

const TG = { x: [-9, 9], y: [-5, 7] };
function teilBild(teil, t = null) {
  const { add, P } = netz($("b-teil"), { ...TG, karo: t === null ? 0 : 1, zahlen: false }), A = P(-6, -3), B = P(6, 5); add(linie(A, B, { stroke: "#a9763f", "stroke-width": 14, opacity: .5 })); if (teil && t === null) pfeilV(add, A, B, { f: GR });
  if (t !== null) { [0, 1, 2, 3].forEach(i => pfeilV(add, P(-6 + 3 * i, -3 + 2 * i), P(-3 + 3 * i, -1 + 2 * i), { f: i ? TX : LI, u: weich(t, 200 + i * 500, 450), op: i ? .6 : 1 })); if (t > 2200) punktN(add, P(-3, -1), "T(−3|−1)", [-1, -.4], LI); }
  punktN(add, A, "A(−6|−3)", [.1, 1]); punktN(add, B, "B(6|5)", [.1, -1]);
}
schritte("a-teil", [{ art: "spalte", vor: vk("AB"), springt: false, bild: () => teilBild(0), frage: "Rechne zuerst den ganzen Weg von A nach B.", soll: [12, 8], ok: "6 − (−6) = 12 und 5 − (−3) = 8.", fehler: [[0, 2, "Zwei Minus hintereinander werden Plus: 6 − (−6) heißt 6 + 6."], [-12, -8, "Du hast Fuß minus Spitze gerechnet. Die Spitze ist B."]], sonst: "Spitze minus Fuß: B minus A.", hilfen: [`Setz ein: ${sp("6 − (−6)", "5 − (−3)")}`, `Das ist ${sp(12, 8)}`] },
  { art: "spalte", springt: false, vor: nw(`¼ · ${vk("AB")}`), bild: () => teilBild(1), frage: `Der ganze Weg ist ${sp(12, 8)}. Nimm davon ein Viertel.`, soll: [3, 2], ok: "Beide Zahlen durch 4: 12 : 4 = 3 und 8 : 4 = 2.", fehler: [[48, 32, "Das ist 4-mal so lang. Ein Viertel heißt: durch 4."], [8, 4, "Du hast 4 abgezogen. Ein Viertel heißt: durch 4 teilen."]], sonst: "Teile beide Zahlen durch 4.", hilfen: ["12 : 4 = 3", "8 : 4 = 2: " + sp(3, 2)] },
  { art: "punkt", vor: "T", bild: () => teilBild(1), frage: `Von A(−6|−3) aus gehst du ${sp(3, 2)}. Wo liegt das Loch T?`, soll: [-3, -1], ok: "−6 + 3 = −3 und −3 + 2 = −1. Fuß plus Vektor ist Spitze.", fehler: [[3, 2, "Das ist der Vektor. Häng ihn an A an."], [3, 3, "Du bist von B aus rückwärts gegangen. Das Loch kommt näher an A."], [-9, -5, "Du hast den Vektor abgezogen. A ist der Fuß: Fuß plus Vektor."], [9, 7, "Du hast den Vektor an B angehängt. Starte bei A."]], sonst: "Häng den Vektor an A an: −6 + 3 und −3 + 2.", hilfen: ["−6 + 3 = −3", "−3 + 2 = −1, also T(−3|−1)"], dann: () => spiel("b-teil", 2500, t => teilBild(2, t), 7) }]);

const RG = { x: [-7, 6], y: [-5, 4] }, RZ = [-5, -3], RE = { A: [-1, -2], B: [-2, 0], C: [-4, -1] };
function streckBild(teil, t = null) {
  const { add, P } = netz($("b-streck"), { ...RG, karo: 1, zahlen: false }), z = P(...RZ), E = Object.entries(RE), bei = (q, k) => P(RZ[0] + (q[0] - RZ[0]) * k, RZ[1] + (q[1] - RZ[1]) * k), k = t === null ? 1 : 1 + weich(t, 300, 2000);
  if (t !== null) { E.forEach(([, q]) => add(linie(z, bei(q, k), { stroke: LE, "stroke-width": 3, "stroke-dasharray": "7 7" }))); add(el("polygon", { points: punkte(E.map(([, q]) => bei(q, k))), fill: LI, "fill-opacity": .15, stroke: LI, "stroke-width": 5, "stroke-linejoin": "round" })); }
  add(el("polygon", { points: punkte(E.map(([, q]) => P(...q))), fill: GR, "fill-opacity": .2, stroke: GR, "stroke-width": 5, "stroke-linejoin": "round" })); if (teil && t === null) pfeilV(add, z, P(...RE.A), { f: TX, w: 6 });
  punktN(add, z, "Z", [-.3, 1], TX, 32); const Ri = { A: [.6, 1], B: [.6, -1], C: [-.7, -1] }; E.forEach(([n, q]) => { punktN(add, P(...q), n, Ri[n], TX, 32); if (t !== null && k === 2) punktN(add, bei(q, 2), n + "′", Ri[n], LI, 32); });
}
schritte("a-streck", [{ art: "spalte", vor: vk("ZA"), bild: () => streckBild(0), frage: "Z(−5|−3) und A(−1|−2): Welcher Vektor führt von Z nach A?", soll: [4, 1], ok: "−1 − (−5) = 4 und −2 − (−3) = 1.", fehler: [[-4, -1, "Du hast Fuß minus Spitze gerechnet. Die Spitze ist A."], [-6, -5, "Zwei Minus hintereinander werden Plus: −1 − (−5) heißt −1 + 5."]], sonst: "Spitze minus Fuß: A minus Z.", hilfen: [`Setz ein: ${sp("−1 − (−5)", "−2 − (−3)")}`, `Das ist ${sp(4, 1)}`] },
  { art: "punkt", vor: "A′", bild: () => streckBild(1), frage: `Von Z(−5|−3) aus geht es jetzt doppelt so weit wie ${vk("ZA")} = ${sp(4, 1)}. Wo liegt A′?`, soll: [3, -1], ok: `2 · ${sp(4, 1)} = ${sp(8, 2)}. An Z angehängt: −5 + 8 = 3 und −3 + 2 = −1.`, fehler: [[8, 2, "Das ist der Vektor von Z nach A′. Häng ihn noch an Z an."], [-2, -4, "Du hast die Zahlen von A mal 2 genommen. Das passt nur, wenn Z im Nullpunkt liegt. Miss immer von Z aus."], [7, 0, "Du hast bei A angefangen. Starte bei Z."], [-1, -2, "Das ist noch A. Nimm den Vektor vorher mal 2."]], sonst: "Nimm den Vektor mal 2 und häng ihn an Z an.", hilfen: [`2 · ${sp(4, 1)} = ${sp(8, 2)}`, "Fuß Z plus Vektor: −5 + 8 und −3 + 2.", "A′(3|−1)"], dann: () => spiel("b-streck", 2600, t => streckBild(2, t), 93) }]);

/* ---------- Üben ---------- */
const zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ohne0 = (a, b) => { let n; do n = zw(a, b); while (!n); return n; };
function det(a, b) { return a[0] * b[1] - a[1] * b[0]; } const plus = (a, b) => [a[0] + b[0], a[1] + b[1]], minusV = (a, b) => [a[0] - b[0], a[1] - b[1]], malV = (k, v) => [k * v[0], k * v[1]];
const vektor = (r = 6) => { let v; do v = [ohne0(-r, r), ohne0(-r, r)]; while (Math.abs(v[0]) === Math.abs(v[1]) || lang(v) < 3); return v; };
/* Ausschnitt so wählen, dass alles hineinpasst und das Bild nicht zu hoch wird */
function ausschnitt(Q, rand = 2, null0 = true) {
  const X = [...Q.map(q => q[0]), ...(null0 ? [0] : [])], Y = [...Q.map(q => q[1]), ...(null0 ? [0] : [])], y = [Math.floor(Math.min(...Y)) - 1, Math.ceil(Math.max(...Y)) + 1]; let x = [Math.floor(Math.min(...X)) - rand, Math.ceil(Math.max(...X)) + rand];
  while (x[1] - x[0] < (y[1] - y[0]) * 1.25) { x[0]--; if (x[1] - x[0] < (y[1] - y[0]) * 1.25) x[1]++; } return { x, y };
}
const setz = (f, g, o) => `${zahl(f)} ${o} ${kl(g)}`;
const sauber = (l, soll, tol = .006) => { const s = [].concat(soll), k = z => z.slice(0, -1).join(); return l.filter((z, i) => !s.every((v, j) => nahe(z[j], v, tol)) && !l.slice(0, i).some(w => k(w) === k(z))); };
const svgU = $("b-ueben"), gegeben = (a, b) => `${nw(`${VA} = ${sp(...a)}`)}&ensp;${nw(`${VB} = ${sp(...b)}`)}`;
/* Paar, bei dem Skalarprodukt und Kreuzprodukt verschieden sind und der Winkel gut zu zeichnen ist */
const paar2 = (r = 6, w = [35, 150]) => { let a, b, s, f; do { a = vektor(r); b = vektor(r); s = skal(a, b); f = zwischenW(a, b); } while (!s || f < w[0] || f > w[1] || Math.abs(f - 90) < 3 || Math.abs(s) === Math.abs(det(a, b)) || Math.abs(s) === Math.abs(a[0] * b[1] + a[1] * b[0]) || Math.min(lang(a), lang(b)) < .45 * Math.max(lang(a), lang(b))); return [a, b]; };
const skFehler = (a, b) => { const s = skal(a, b), u = a[0] * b[0], v = a[1] * b[1]; return [[det(a, b), "Du hast über Kreuz gerechnet. Das wäre die Fläche. Nimm oben mal oben plus unten mal unten."], [-det(a, b), "Du hast über Kreuz gerechnet. Nimm oben mal oben plus unten mal unten."], [a[0] * b[1] + a[1] * b[0], "Du hast über Kreuz malgenommen. Oben gehört zu oben, unten zu unten."], [-s, "Die Zahl stimmt, das Vorzeichen nicht."], [Math.abs(u) + Math.abs(v), "Achte auf die Minuszeichen in den Vektoren."], [u - v, "Zwischen den beiden Teilen steht Plus."], [u, "Das ist nur der obere Teil. Zähl unten mal unten dazu."], [v, "Das ist nur der untere Teil. Zähl oben mal oben dazu."]]; };
const skHilfen = (a, b) => [`Oben mal oben: ${setz(a[0], b[0], "·")} = ${zahl(a[0] * b[0])}.`, `Unten mal unten: ${setz(a[1], b[1], "·")} = ${zahl(a[1] * b[1])}.`, `${setz(a[0] * b[0], a[1] * b[1], "+")} = ${zahl(skal(a, b))}`];
const artW = s => s > 0 ? "Größer als 0, also ist der Winkel spitz." : s < 0 ? "Kleiner als 0, also ist der Winkel stumpf." : "Genau 0, also stehen die Vektoren senkrecht.";
const skSchritt = (a, b, frage) => ({ art: "zahl", minus: true, frage, soll: skal(a, b), ok: `${skText(a, b)} = ${zahl(skal(a, b))}. ${artW(skal(a, b))}`, fehler: skFehler(a, b), sonst: "Oben mal oben plus unten mal unten.", hilfen: skHilfen(a, b) });
const grad = w => zahl(w, 1) + "°";
const winkelSchritt = (a, b, frage) => { const w = zwischenW(a, b), s = skal(a, b), q = v => v[0] ** 2 + v[1] ** 2, L = v => { const r = Math.sqrt(q(v)); return `√${q(v)}${Number.isInteger(r) ? " = " + r : " ≈ " + zahl(r)}`; };
  return { art: "zahl", einheit: "°", tol: .3, frage: frage + " Runde auf eine Stelle nach dem Komma.", soll: w, ok: `cos φ = ${zahl(s)} : (√${q(a)} · √${q(b)}), also φ ≈ ${grad(w)}.`, fehler: [...winkelFehler(w), [Math.acos(s / q(a) / q(b)) / RAD, "Bei den Längen fehlt die Wurzel."]], sonst: "Skalarprodukt durch beide Längen, dann cos⁻¹. Setz die beiden Längen zusammen in eine Klammer.", hilfen: [`Die Längen: ${nw(L(a))} und ${nw(L(b))}.`, `cos φ = ${zahl(s)} : (√${q(a)} · √${q(b)}) ≈ ${zahl(s / lang(a) / lang(b), 3)}`, `cos⁻¹ davon: φ ≈ ${grad(w)}`] }; };
const AUFGABEN = {
  skalar() { const [a, b] = paar2(), s = skal(a, b), u = a[0] * b[0]; return { text: gegeben(a, b), bild: (t = null) => paarBild(svgU, a, b, { winkel: t === null ? null : "" }), schritte: [
    { art: "zahl", minus: true, kopf: "Schritt 1 von 2", frage: "Rechne für das Skalarprodukt zuerst oben mal oben.", soll: u, ende: s, ok: "", fehler: [[-u, "Prüf das Vorzeichen."], [a[1] * b[1], "Das ist unten mal unten. Fang oben an."], [a[0] * b[1], "Nimm die beiden oberen Zahlen."], [a[0] + b[0], "Du hast zusammengezählt. Nimm mal."]], sonst: `Oben stehen ${zahl(a[0])} und ${zahl(b[0])}. Nimm sie mal.`, hilfen: [`Rechne ${setz(a[0], b[0], "·")}.`, `Das ist ${zahl(u)}.`] },
    { ...skSchritt(a, b, `Oben mal oben ist ${zahl(u)}. Wie groß ist das ganze Skalarprodukt ${nw(`${VA} ${OD} ${VB}`)}?`), kopf: "Schritt 2 von 2" }] }; },
  fehlt() { let a, x, r; do { a = vektor(6); x = ohne0(-7, 7); r = -a[0] * x / a[1]; } while (!Number.isInteger(r) || Math.abs(r) > 8 || !r || Math.abs(x) === Math.abs(r) || Math.abs(x) < 2 || Math.abs(a[0]) < 2); const b = [x, r], k = a[1] * r;
    return { text: `${nw(`${VA} = ${sp(...a)}`)}&ensp;${nw(`${VB} = ${sp("x", r)}`)}`, bild: (t = null) => { const G = ausschnitt([[0, 0], a, b, [-x, r]], 1, false); if (t !== null) return paarBild(svgU, a, b, { winkel: "", G, u: weich(t, 200, 900) }); const { add, P } = netz(svgU, { ...G, achsen: false }), O = P(0, 0); add(linie(P(G.x[0], r), P(G.x[1], r), { stroke: LI, "stroke-width": 4, "stroke-dasharray": "9 8" })); pfeilV(add, O, P(...a), { name: "a", seite: 1 }); add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX })); },
      schritte: [{ art: "zahl", minus: true, vor: "x", frage: "Rückwärts: Die beiden Vektoren sollen senkrecht stehen. Die Spitze von b liegt auf der gestrichelten Linie. Wie groß ist x?", soll: x, ok: `${zahl(a[0])} · x + ${kl(a[1])} · ${kl(r)} = 0. Probe: ${skText(a, b)} = 0.`, fehler: [[-x, "Die Zahl stimmt, das Vorzeichen nicht. Rechne die Probe: Das Skalarprodukt muss 0 sein."], [-k, `${zahl(a[0])}x ist ${zahl(-k)}. Teile noch durch ${zahl(a[0])}.`], [k, `Bring ${zahl(k)} auf die andere Seite der Gleichung. Teile dann durch ${zahl(a[0])}.`], [rund(a[0] * r / a[1], 2), "Das ist über Kreuz gerechnet. Oben gehört zu oben, unten zu unten."]], sonst: "Senkrecht heißt: Das Skalarprodukt ist 0. Schreib es mit x auf und löse die Gleichung.", hilfen: [`Skalarprodukt gleich 0: ${zahl(a[0])} · x + ${kl(a[1])} · ${kl(r)} = 0`, `${zahl(a[0])}x ${k < 0 ? "−" : "+"} ${zahl(Math.abs(k))} = 0, also ${zahl(a[0])}x = ${zahl(-k)}.`, `Teile durch ${zahl(a[0])}: x = ${zahl(x)}.`] }] }; },
  winkel() { const [a, b] = paar2(7); return { text: gegeben(a, b), bild: (t = null) => paarBild(svgU, a, b, { winkel: t === null ? "φ" : grad(zwischenW(a, b)) }), schritte: [{ ...skSchritt(a, b, "Wie groß ist das Skalarprodukt?"), kopf: "Schritt 1 von 2" }, { ...winkelSchritt(a, b, `Das Skalarprodukt ist ${zahl(skal(a, b))}. Wie groß ist der Winkel φ?`), kopf: "Schritt 2 von 2" }] }; },
  ecke() { let p, q, r, a, b; const [n1, n2, n3] = wuerfel([["D", "E", "F"], ["K", "L", "M"], ["R", "S", "T"]]); do { [a, b] = paar2(7, [35, 125]); q = [ohne0(-3, 3), ohne0(-3, 3)]; p = plus(q, a); r = plus(q, b); } while ([...p, ...r].some(v => !v || Math.abs(v) > 7)); const Q = [p, q, r], w = zwischenW(a, b);
    return { text: `Dreieck ${n1 + n2 + n3} mit ${nw(pt(n1, p))}, ${nw(pt(n2, q))} und ${nw(pt(n3, r))}. Es geht um den Winkel bei ${n2}.`, bild: (t = null) => { const { add, P, H } = netz(svgU, { ...ausschnitt(Q, 3), karo: t === null ? 0 : 1, zahlen: false }), V = Q.map(z => P(...z)), M = [0, 1].map(i => (p[i] + q[i] + r[i]) / 3); add(el("polygon", { points: punkte(V), fill: TX, "fill-opacity": .06, stroke: TX, "stroke-width": 5, "stroke-linejoin": "round" })); const [w0, w1] = vonBis(a, b); bogen(add, V[1], w0, w1, { r: 48, text: t === null ? "φ" : null }); if (t !== null) { pfeilV(add, V[1], V[0], {}); pfeilV(add, V[1], V[2], { f: LI }); } Q.forEach((z, i) => punktN(add, V[i], pt([n1, n2, n3][i], z), [z[0] - M[0], M[1] - z[1]], TX, 28, H)); },
      schritte: [{ ...skSchritt(a, b, `Berechne die Vektoren ${vk(n2 + n1)} und ${vk(n2 + n3)}. Wie groß ist ihr Skalarprodukt?`), kopf: "Schritt 1 von 2", ok: "", fehler: [[-skal(a, b), "Fangen beide Vektoren bei " + n2 + " an? Sonst dreht sich das Vorzeichen um."], ...skFehler(a, b)], sonst: `Beide Vektoren fangen bei ${n2} an. Rechne jedes Mal Spitze minus Fuß.`, hilfen: [`${vk(n2 + n1)} = ${sp(...a)} und ${vk(n2 + n3)} = ${sp(...b)}`, ...skHilfen(a, b)] }, { ...winkelSchritt(a, b, `${vk(n2 + n1)} = ${sp(...a)}, ${vk(n2 + n3)} = ${sp(...b)}, Skalarprodukt ${zahl(skal(a, b))}. Wie groß ist der Winkel bei ${n2}?`), kopf: "Schritt 2 von 2" }] }; },
  mal() { let v, k; do { v = vektor(4); k = wuerfel([-3, -2, -1.5, .5, 2, 3]); } while (malV(k, v).some(q => !Number.isInteger(q)) || v.join() === "3,1" || malV(k, v).join() === [v[0] + k, v[1] + k].join()); const z = malV(k, v), f = k === .5 ? "½" : kl(k);
    return { text: nw(`${VA} = ${sp(...v)}`), bild: (t = null) => { const { add, P } = netz(svgU, { ...ausschnitt([[0, 0], v, z, malV(-1, v)], 1, false), achsen: false }), O = P(0, 0); const neu = () => t !== null && pfeilV(add, O, P(...z), { f: LI, u: weich(t, 200, 1000), w: 10 }); if (k !== .5) neu(); pfeilV(add, O, P(...v), { name: "a", seite: -1 }); if (k === .5) neu(); add(el("circle", { cx: O[0], cy: O[1], r: 8, fill: TX })); },
      schritte: [{ art: "spalte", frage: `Berechne ${nw(`${f} · ${VA}`)}.`, soll: z, ok: `Beide Zahlen mal ${f}. ${k < 0 ? "Das Minus dreht den Pfeil um." : "Die Richtung bleibt gleich."}`, fehler: [[-z[0], -z[1], k < 0 ? "Das Minus fehlt. Es dreht beide Vorzeichen um." : "Prüf die Vorzeichen."], [v[0] + k, v[1] + k, "Du hast dazugezählt. Nimm beide Zahlen mal."], [z[0], v[1], "Oben stimmt. Nimm auch die untere Zahl mal."]], sonst: "Nimm die obere und die untere Zahl mal.", hilfen: [`Oben: ${setz(v[0], k, "·")} = ${zahl(z[0])}.`, `Unten: ${setz(v[1], k, "·")} = ${zahl(z[1])}: ${sp(...z)}`] }] }; },
  teil() { let a, v, n; do { n = wuerfel([3, 4]); a = [ohne0(-6, 2), ohne0(-5, 3)]; v = malV(n, [ohne0(-2, 3), ohne0(-2, 2)]); } while (Math.abs(v[0]) === Math.abs(v[1]) || plus(a, v).some(q => !q || Math.abs(q) > 8) || plus(a, malV(1 / n, v)).includes(0) || a.concat(v).join() === "-6,-3,12,8"); const b = plus(a, v), t0 = malV(1 / n, v), T = plus(a, t0), wort = n === 3 ? "einem Drittel" : "einem Viertel";
    return { text: `${nw(pt("A", a))} und ${nw(pt("B", b))}. Der Punkt T liegt von A aus nach ${wort} vom Weg nach B.`, bild: (t = null) => { const { add, P, H } = netz(svgU, { ...ausschnitt([a, b], 3), karo: t === null ? 0 : 1, zahlen: false }), A = P(...a), B = P(...b); add(linie(A, B, { stroke: TX, "stroke-width": 5 })); if (t !== null) { for (let i = 0; i < n; i++) pfeilV(add, P(a[0] + t0[0] * i, a[1] + t0[1] * i), P(a[0] + t0[0] * (i + 1), a[1] + t0[1] * (i + 1)), { f: i ? TX : LI, op: i ? .55 : 1, u: weich(t, 200 + i * 450, 400) }); } [a, b].forEach((q, i) => punktN(add, P(...q), pt("AB"[i], q), [0, i ? -v[1] : v[1]], TX, 30, H)); if (t !== null) punktN(add, P(...T), "T", [1, v[0] * v[1] > 0 ? .8 : -.8], LI, 32, H); },
      schritte: [{ art: "punkt", vor: "T", frage: "Wo liegt T?", soll: T, ok: `${vk("AB")} = ${sp(...v)}, davon der ${n}. Teil ist ${sp(...t0)}. An A angehängt: ${nw(pt("T", T))}.`, fehler: [[...t0, "Das ist der Vektor von A nach T. Häng ihn noch an A an."], [...minusV(b, t0), "Du bist von B aus gegangen. T liegt näher an A."], [...minusV(a, t0), "Du hast den Vektor abgezogen. Rechne Fuß plus Vektor."], [...plus(b, t0), "Du hast den Vektor an B angehängt. Starte bei A."]], sonst: `Rechne den Vektor von A nach B, teile ihn durch ${n} und häng ihn an A an.`, hilfen: [`${vk("AB")} = ${sp(...v)}`, `Geteilt durch ${n}: ${sp(...t0)}`, `An A angehängt: ${pt("T", T)}`] }] }; },
  streck() { let z, a, v, k, s; do { k = wuerfel([2, 3, -1, -2]); z = [ohne0(-5, 4), ohne0(-3, 3)]; v = [ohne0(-3, 3), ohne0(-3, 3)]; a = plus(z, v); s = plus(z, malV(k, v)); } while (lang(v) < 2 || [...a, ...s].some(q => !q || Math.abs(q) > 8) || Math.abs(v[0]) === Math.abs(v[1])); const kv = malV(k, v);
    return { text: `${nw(pt("Z", z))} und ${nw(pt("A", a))}. Zentrische Streckung mit dem Zentrum Z und ${nw(`k = ${zahl(k)}`)}.${k < 0 ? " Das Minus heißt: A′ liegt auf der anderen Seite von Z." : ""}`, bild: (t = null) => { const { add, P, H } = netz(svgU, { ...ausschnitt([z, a, s, plus(z, malV(-k, v))], 2), karo: t === null ? 0 : 1, zahlen: false }), Zp = P(...z), r = v[1] > 0 ? 1 : -1; if (t !== null) pfeilV(add, Zp, P(...s), { f: LI, u: weich(t, 200, 1100), w: 6 }); pfeilV(add, Zp, P(...a), { w: 8 }); punktN(add, Zp, "Z", [-v[1], -v[0]], TX, 32, H); punktN(add, P(...a), "A", [-v[1], -v[0]], TX, 32, H); if (t !== null) punktN(add, P(...s), "A′", [-v[1], -v[0]], LI, 32, H); },
      schritte: [{ art: "punkt", vor: "A′", frage: "Wo landet A?", soll: s, ok: `${vk("ZA")} = ${sp(...v)}, mal ${kl(k)} ist ${sp(...kv)}. An Z angehängt: ${nw(pt("A′", s))}.`, fehler: [[...malV(k, a), "Du hast die Zahlen von A malgenommen. Das passt nur, wenn Z im Nullpunkt liegt. Miss von Z aus."], [...kv, "Das ist der Vektor von Z nach A′. Häng ihn noch an Z an."], [...plus(a, kv), "Du hast bei A angefangen. Starte bei Z."], [...minusV(z, kv), k < 0 ? "Das Minus bei k fehlt. A′ liegt auf der anderen Seite von Z." : "Die Richtung ist falsch herum. Prüf den Vektor von Z nach A."]], sonst: "Rechne den Vektor von Z nach A, nimm ihn mal k und häng ihn an Z an.", hilfen: [`${vk("ZA")} = ${sp(...v)}`, `Mal ${kl(k)}: ${sp(...kv)}`, `An Z angehängt: ${pt("A′", s)}`] }] }; },
  steig() { const m = wuerfel([2, -2, 4, -4, 5, -5, .5, -.5, .25, -.25, .2, -.2, 2.5, -2.5, .4, -.4]), n = rund(-1 / m, 3), v = Math.abs(m) < 1 ? (Math.abs(m) === .4 ? [5, 5 * m] : [1 / Math.abs(m), Math.sign(m)]) : (Math.abs(m) === 2.5 ? [2, 2 * m] : [1, m]);
    return { text: `Die Gerade g hat die Steigung ${nw(`m₁ = ${zahl(m)}`)}. Die Gerade h steht senkrecht auf g.`, bild: (t = null) => { const { add, P } = netz(svgU, { x: [-7, 7], y: [-5, 5], achsen: false }), O = P(0, 0), G = w => { const l = Math.min(7 / Math.abs(w[0]), 5 / Math.abs(w[1])); return [P(-w[0] * l, -w[1] * l), P(w[0] * l, w[1] * l)]; }, nah = (w, s, f) => { const l = Math.min(5.8 / Math.abs(w[0]), 4.1 / Math.abs(w[1])), c = lang(w); txt(add, [O[0] + w[0] * l * 47.4 + w[1] / c * 28, O[1] - w[1] * l * 47.4 + w[0] / c * 28], s, f, 34); }; add(linie(...G(v), { stroke: GR, "stroke-width": 6 })); nah(v, "g", GR); if (t !== null) { const u = weich(t, 200, 1200) * 90 * RAD, w = [v[0] * Math.cos(u) - v[1] * Math.sin(u), v[0] * Math.sin(u) + v[1] * Math.cos(u)]; add(linie(...G(w), { stroke: LI, "stroke-width": 6 })); if (t > 1400) { bogen(add, O, richtung(v), richtung(v) + 90, { r: 50 }); nah([-v[1], v[0]], "h", LI); } } },
      schritte: [{ art: "zahl", minus: true, tol: .011, frage: "Welche Steigung m₂ hat h?", soll: n, ok: `${setz(m, n, "·")} = −1.`, fehler: [[-n, "Das Produkt der Steigungen muss −1 sein, nicht 1. Prüf das Vorzeichen."], [m, "Dann wären die Geraden parallel."], [-m, "Das ist nur das andere Vorzeichen. Das Produkt soll −1 sein."]], sonst: `${zahl(m)} mal welche Zahl ist −1?`, hilfen: [`${zahl(m)} · m₂ = −1`, `Teile durch ${zahl(m)}: m₂ = −1 : ${kl(m)} = ${zahl(n)}`] }] }; },
  wandern() { let a, ab, c, x; do { a = [ohne0(-5, 1), ohne0(-4, 1)]; ab = [zw(3, 7), ohne0(-2, 3)]; c = a[1] + zw(3, 6) * (ab[1] < 0 ? 1 : 1); x = a[0] - ab[1] * (c - a[1]) / ab[0]; } while (!Number.isInteger(x) || !x || Math.abs(x) > 7 || !c || plus(a, ab).some(q => !q) || Math.abs(ab[0]) === Math.abs(ab[1]) || x === a[0]); const b = plus(a, ab), h = c - a[1], k = ab[1] * h, r = -k - 0, g = -ab[0] * a[0] + k, O = { A: a, B: b, hoehe: () => c, zahlen: false, G: ausschnitt([a, b, [x, c], [-x, c], [x + 3, c]], 1) };
    const start = x + (ab[1] > 0 ? 4 : 4);
    return { text: `${nw(pt("A", a))}, ${nw(pt("B", b))} und ${nw(`C(x|${zahl(c)})`)}. C wandert auf der gestrichelten Linie.`, bild: (t = null) => cnBild(svgU, O, t === null ? start : t >= 1600 ? x : start + (x - start) * weich(t, 200, 1300), { rechnung: false, text: false }),
      schritte: [{ art: "zahl", minus: true, vor: "x", frage: "Für welches x ist der Winkel bei A genau 90°?", soll: x, ok: `${vk("AB")} = ${sp(...ab)} und ${vk("AC")} = ${sp(`x ${a[0] < 0 ? "+" : "−"} ${Math.abs(a[0])}`, h)}. Das Skalarprodukt ist 0 bei x = ${zahl(x)}.`, fehler: [[-x, "Die Zahl stimmt, das Vorzeichen nicht."], [x - a[0], `Das ist x ${a[0] < 0 ? "+" : "−"} ${Math.abs(a[0])}, also die obere Zahl von AC. Gesucht ist x.`], [x - 2 * a[0], "Achte auf das Vorzeichen in der Klammer: x minus die erste Zahl von A."]], sonst: "Rechne die Vektoren von A nach B und von A nach C, den zweiten mit x. Setz ihr Skalarprodukt gleich 0.", hilfen: [`${vk("AB")} = ${sp(...ab)} und ${vk("AC")} = ${sp(`x ${a[0] < 0 ? "+" : "−"} ${Math.abs(a[0])}`, h)}`, `${ab[0]} · (x ${a[0] < 0 ? "+" : "−"} ${Math.abs(a[0])}) + ${kl(ab[1])} · ${h} = 0`, `${ab[0]}x ${g < 0 ? "−" : "+"} ${Math.abs(g)} = 0`, `x = ${zahl(x)}`] }] }; }
};
let topf = [], nrU = 0, offenU = null, richtigU = 0;
function ueben(art) {
  if (!art) { if (nrU < 2) art = ["skalar", "fehlt"][nrU]; else { if (!topf.length) topf = ["winkel", "ecke", "mal", "teil", "streck", "steig", "wandern"].sort(() => Math.random() - .5); art = topf.pop(); } } nrU++;
  const z = $("a-ueben"); let A; for (let i = 0; i < 40; i++) { A = AUFGABEN[art](); A.bild(1e5); const eng = zuEng(svgU); A.bild(); if (!eng && !zuEng(svgU)) break; } // zu enge Beschriftung: andere Zahlen
  $("ueb-gegeben").innerHTML = fest(A.text); $("ueb-neu").classList.remove("haupt"); svgU.closest(".rahmen").classList.remove("klebt"); svgU.closest(".rahmen").querySelector(".ecke")?.remove(); laeufe.delete(svgU);
  svgU.setAttribute("aria-label", $("ueb-gegeben").innerHTML.replace(/<span class="(?:spalte|vek[^"]*)" role="img" aria-label="([^"]*)">.*?<\/span>/g, "$1 ").replace(/<[^>]+>|&ensp;/g, " ") || "Aufgabe"); A.bild();
  const los = (i, wert = null) => { const s = A.schritte[i], letzter = i === A.schritte.length - 1, E = A.schritte.at(-1); offenU = s;
    stelle(z, { ...s, fehler: sauber(s.fehler, s.soll, s.tol), offen: true, sprung: letzter ? null : n => { if (!nahe(n[0], E.soll, E.tol ?? .006)) return false; los(A.schritte.length - 1, n[0]); return true; }, dann: (v, stufe) => {
      if (!letzter) { A.geholfen = stufe >= s.hilfen.length; los(i + 1); z.querySelector(".aufgabe>p").insertAdjacentHTML("afterbegin", "<strong>Richtig.</strong> "); z.querySelector("input").focus({ preventScroll: true }); return; }
      bewegung(svgU, 2700, A.bild, 93);
      if (stufe >= s.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtigU} von 3 Aufgaben richtig.`; return; }
      richtigU++; $("ueb-stand").textContent = richtigU >= 3 ? `${richtigU} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtigU} von 3 Aufgaben richtig.`; if (richtigU >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
    if (wert !== null) { z.querySelector("input").value = zahl(wert); z.querySelector("form").requestSubmit(); } };
  los(0);
}
$("ueb-neu").onclick = () => { ueben(); svgU.scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(() => ueben());
/* für tools/pruefen.mjs: gibt die erste Zahl zurück und trägt die zweite gleich ein */
window.pruefLoesung = () => { const f = $("a-ueben").querySelectorAll("input"), s = [].concat(offenU.soll); if (f[1]) f[1].value = zahl(s[1]); return s[0]; };

/* ---------- Erwisch ihn und Ende ---------- */
bauplan($("b-erw"), { y: -6, ky: 252, frage: false, prof: "ruecken" });
erwisch([["Vom Punkt K aus: a geht 3 nach rechts und 1 nach oben. b geht 2 nach links, die Höhe ist y.", "Diese Zeile stimmt. So sind die beiden Stäbe gemeint."], ["Senkrecht heißt: Das Skalarprodukt ist 0.", "Diese Zeile stimmt. Beim rechten Winkel ist das Skalarprodukt 0."], ["3 · (−2) + 1 · y = 0", "Diese Zeile stimmt. Oben mal oben plus unten mal unten."], ["6 + y = 0", null], ["y = −6. Die Spitze kommt 6 Kästchen unter K.", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]].map(([a, b]) => [fest(a), b]),
  { tipp: "Rechne jede Malaufgabe nach. Achte auf die Vorzeichen.", ok: "3 · (−2) ist −6, nicht 6. Das Minus ist verschwunden. Darum zeigt die Spitze vom Drachen jetzt nach unten." });
const ENDE = $("b-ende");
stelle($("a-ende"), { art: "zahl", minus: true, vor: "y", frage: "Wie groß muss y sein, damit die Stäbe senkrecht stehen?", soll: 6, ok: `3 · (−2) + 1 · y = 0, also ${nw("−6 + y = 0")} und y = 6. Die Spitze kommt nur 1 Kästchen höher.`, fehler: [[-6, "So hat der Professor gerechnet. 3 · (−2) ist −6. Dann steht da −6 + y = 0."], [5, "Das ist die alte Höhe. Damit kam −1 heraus, nicht 0."], [-.67, "Du hast über Kreuz gerechnet. Oben gehört zu oben, unten zu unten."], [1, "So viel kommt die Spitze höher. Gefragt ist die ganze Höhe über K."]], sonst: "Setz das Skalarprodukt gleich 0: 3 · (−2) + 1 · y = 0.", hilfen: ["Skalarprodukt gleich 0: 3 · (−2) + 1 · y = 0", "3 · (−2) = −6, also −6 + y = 0.", "y = 6"],
  dann: () => { $("ende-titel").textContent = "Geschafft. Die Stäbe stehen senkrecht."; $("ende-rest").hidden = false; $("ende-text").hidden = true; $("blase-ende").textContent = "„Er fliegt geradeaus. Ich leider auch.“"; fertigMit($("ende"));
    spiel("b-ende", 7600, t => { const y = 5 + weich(t, 500, 1300); if (t < 3200) return bauplan(ENDE, { y, frage: false, prof: "steht", wert: y - 6, winkel: t > 1900 ? "90°" : null });
      const u = weich(t, 4600, 2600), s = t / 300; wiese(ENDE, { p: [500 - 60 * u, 478 - 110 * u], h: u > .02 ? ["haengt", { arm: [140, 150, 1.4], arm2: [150, 146, 1.6] }] : "stolz", hand: u > .02 ? [-46, -122] : [-22, -50], d: [250 - 90 * u + 4 * Math.sin(s), 170 - 60 * u + 5 * Math.sin(s * .8)], dreh: -14 + 2 * Math.sin(s) }); }, 7); } });
bauplan(ENDE, { gesucht: true, frage: false });
$("kurz").innerHTML = [`Skalarprodukt: oben mal oben plus unten mal unten. Das ergibt eine Zahl.`, "Genau 0: senkrecht. Größer als 0: spitz. Kleiner als 0: stumpf.", "Beide Vektoren fangen an der Ecke an, an der der Winkel liegt.", "Winkel: Skalarprodukt durch beide Längen, dann cos⁻¹.", "Fehlt eine Zahl: Skalarprodukt gleich 0 setzen und die Gleichung lösen.", "Zahl mal Vektor: beide Zahlen malnehmen. Ein Minus dreht den Pfeil um."].map(z => `<li>${z}</li>`).join("");

/* Der Professor schaut als Gast herein */
nachAntwort("a-stab", { gesicht: "verlegen", satz: "„Drei Grad daneben. Mein Daumen ist breiter.“" });
nachHilfe("a-win", { seite: "links" });
nachAntwort("a-mal", { gesicht: "stolz", satz: "„Viermal so lang. Dann passt er nicht mehr durch die Tür.“" });
starten();

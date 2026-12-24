"use strict";
/* Lektion Schrägbilder: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Raum: [X, Y, Z] = nach rechts, nach oben, nach hinten. Breite blau, Höhe orange, Tiefe lila, gesuchte Strecke und Hilfsdreieck grün.
   Was verdeckt ist, wird gerechnet (koerper), nicht von Hand eingetragen. */
const BREIT = "var(--gross)", HOCH = "var(--klein)", TIEF = "var(--z)", GRUEN = "var(--gut)", TINTE = "var(--text)", GR = Math.PI / 180, NB = "\u00a0";
const mittel = (P, Q, t = .5) => [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t], plusV = (P, n, d) => [P[0] + n[0] * d, P[1] + n[1] * d];
const einsV = (P, Q) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l]; };
const cm = n => zahl(n) + NB + "cm";

/* ---------- Zeichenblatt und Körper ---------- */
/* Leeres Bild mit fester Größe. text: Schrift ohne Umweg */
function bild(svg, h, b = 720) {
  svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); const add = e => (svg.append(e), e);
  return { svg, add, text: (p, t, kl = "", an = "middle") => add(schrift(p, t, kl, an)), strich: (a, b, f = TINTE, w = 5, mehr = {}) => add(linie(a, b, { stroke: f, "stroke-width": w, ...mehr })) };
}
const HINTEN = { "stroke-dasharray": "11 10", "stroke-linecap": "butt" };
/* Schrägbild: q = Verzerrungsmaßstab, w = Winkel ω */
const schraeg = (x, y, m, q = .5, w = 45) => ([X, Y, Z]) => [x + (X + Z * q * Math.cos(w * GR)) * m, y - (Y + Z * q * Math.sin(w * GR)) * m];
/* Echter Blick: um die Senkrechte gedreht, dann von oben geneigt */
const blick = (x, y, m, dreh, neig) => { const c = Math.cos(dreh * GR), s = Math.sin(dreh * GR), cn = Math.cos(neig * GR), sn = Math.sin(neig * GR); return ([X, Y, Z]) => [x + (X * c + Z * s) * m, y - (Y * cn + (Z * c - X * s) * sn) * m]; };
const quader = (a, b, h) => ({ e: { A: [0, 0, 0], B: [a, 0, 0], C: [a, 0, b], D: [0, 0, b], E: [0, h, 0], F: [a, h, 0], G: [a, h, b], H: [0, h, b] }, f: ["ABCD", "EFGH", "ABFE", "BCGF", "CDHG", "DAEH"] });
const PYR = ["ABCD", "ABS", "BCS", "CDS", "DAS"];
const pyramide = (a, b, h) => ({ e: { A: [0, 0, 0], B: [a, 0, 0], C: [a, 0, b], D: [0, 0, b], S: [a / 2, h, b / 2], M: [a / 2, 0, b / 2], N: [a, 0, b / 2] }, f: PYR });
const raute = (ac, bd, h) => ({ e: { A: [0, 0, 0], B: [ac / 2, 0, -bd / 2], C: [ac, 0, 0], D: [ac / 2, 0, bd / 2], S: [ac / 2, h, 0], M: [ac / 2, 0, 0] }, f: PYR });
const saeule = (a, b, h) => ({ e: { A: [0, 0, 0], B: [a, 0, 0], C: [a * .2, 0, b], D: [0, h, 0], E: [a, h, 0], F: [a * .2, h, b] }, f: ["ABC", "DEF", "ABED", "BCFE", "CADF"] });
/* Welche Flächen sieht man? Jede Fläche wird von außen gesehen gegen den Umlauf geprüft. Eine Kante ist verdeckt, wenn beide Nachbarflächen verdeckt sind. */
function sicht(P, K) {
  const E = K.e, namen = [...new Set(K.f.join(""))], M = [0, 1, 2].map(i => namen.reduce((s, n) => s + E[n][i], 0) / namen.length), vis = {}, kanten = new Map();
  for (const f of K.f) {
    const [a, b, c] = [...f].map(n => E[n]), u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const aussen = n.reduce((s, w, i) => s + w * (a[i] - M[i]), 0) > 0, p = [...f].map(k => P(E[k])); let fl = 0; p.forEach((s, i) => { const t = p[(i + 1) % p.length]; fl += s[0] * t[1] - t[0] * s[1]; });
    vis[f] = (aussen ? fl : -fl) > 1; [...f].forEach((k, i) => { const s = [k, f[(i + 1) % f.length]].sort().join(""); kanten.set(s, kanten.get(s) || vis[f]); });
  }
  return { vis, kanten };
}
/* Körper zeichnen. fuell: { Fläche: Farbe } oder eine Farbe. farbe: { AB: Farbe }. hinten: "strich", "weg" oder "voll". ecken: Namen anschreiben, { D: [dx, dy] } verschiebt. Gibt die Bildpunkte zurück. */
function koerper(B, P, K, { fuell = BREIT, deck = .1, farbe = {}, hinten = "strich", ecken = null, dick = 5 } = {}) {
  const { vis, kanten } = sicht(P, K), p = {}; for (const n in K.e) p[n] = P(K.e[n]);
  for (const f of K.f) if (vis[f]) { const c = typeof fuell === "string" ? fuell : fuell[f]; if (c) B.add(el("polygon", { points: punkte([...f].map(n => p[n])), fill: c, opacity: deck })); }
  for (const vorn of [false, true]) for (const [k, v] of kanten) if (v === vorn) { if (!v && hinten === "weg") continue; const e = B.strich(p[k[0]], p[k[1]], farbe[k] || TINTE, v || hinten === "voll" ? dick : 3.5, v || hinten === "voll" ? {} : HINTEN); e.dataset.kante = k; }
  if (ecken) namenAn(B, p, [...new Set(K.f.join(""))], ecken);
  return p;
}
function namenAn(B, p, namen, extra = {}) {
  const M = namen.reduce((s, n) => [s[0] + p[n][0] / namen.length, s[1] + p[n][1] / namen.length], [0, 0]);
  for (const n of namen) { if (extra[n] === null) continue; const d = extra[n]; B.text(d ? [p[n][0] + d[0], p[n][1] + d[1]] : plusV(p[n], einsV(M, p[n]), 27), n); }
}
const QECK = { A: [-20, 18], B: [6, 30], C: [28, 2], D: [24, -20], E: [-24, 2], F: [-22, 24], G: [26, -10], H: [-14, -24] }, PECK = { A: [-20, 18], B: [8, 30], C: [28, 2], D: [34, -18], S: [0, -26] };
/* Maß neben die Strecke XY schreiben, auf der Seite weg von „weg“ */
function mass(B, X, Y, weg, t, kl = "", ab = 16) {
  const u = einsV(X, Y), M = mittel(X, Y); let n = [-u[1], u[0]]; if ((M[0] - weg[0]) * n[0] + (M[1] - weg[1]) * n[1] < 0) n = [-n[0], -n[1]];
  const seit = Math.abs(n[0]) > .35, z = seit ? [M[0] + n[0] * ab, M[1] + n[1] * (ab + 4)] : plusV(M, n, ab + 18); return B.text(z, t, kl, seit ? (n[0] > 0 ? "start" : "end") : "middle");
}
const rechtw = (B, V, X, Y, r = 24) => { const u = einsV(V, X), v = einsV(V, Y); B.add(el("path", { d: `M${plusV(V, u, r)}L${plusV(plusV(V, u, r), v, r)}L${plusV(V, v, r)}`, fill: "none", stroke: TINTE, "stroke-width": 3 })); };
function winkelAn(B, V, X, Y, t, kl, farbe, r = 46, weg = 80) {
  const u = einsV(V, X), v = einsV(V, Y), A = plusV(V, u, r), Z = plusV(V, v, r), l = Math.hypot(u[0] + v[0], u[1] + v[1]);
  B.add(el("path", { d: `M${A}A${r} ${r} 0 0 ${u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0} ${Z}`, fill: "none", stroke: farbe, "stroke-width": 5 })); if (t) B.text([V[0] + (u[0] + v[0]) / l * weg, V[1] + (u[1] + v[1]) / l * weg], t, kl);
}
/* Ein Vieleck wandert von seiner Lage im Schrägbild in seine wahre Form */
const wandert = (B, von, nach, u, farbe = GRUEN, deck = .3) => B.add(el("polygon", { points: punkte(von.map((p, i) => misch(p, nach[i], u))), fill: farbe, "fill-opacity": deck, stroke: farbe, "stroke-width": 5, "stroke-linejoin": "round" }));

/* ---------- Aufgaben in Schritten und Fragen hintereinander (wie in hoehensatz.js) ---------- */
function schritte(basis, liste, { offen = false, dann } = {}) {
  const letzter = liste.length - 1, feld = i => $(`${basis}-${i + 1}`);
  const los = i => {
    const s = liste[i], ziel = feld(i); s.bild?.(); if (i) ziel.closest(".seite").querySelector(".rahmen").classList.add("klebt");
    aufgabe(ziel, { ...s, frage: `<span class="schritt">Schritt ${i + 1} von ${liste.length}</span>${s.frage}`, offen: offen || i < letzter, dann: () => {
      s.dann?.(); if (i < letzter) { los(i + 1); inSicht(feld(i + 1)); feld(i + 1).querySelector("input").focus({ preventScroll: true }); } else dann?.(); } });
    if (i < letzter) ziel.addEventListener("submit", e => {
      const z = liste[letzter], n = lies(ziel.querySelector("input").value); if (ziel.querySelector(".geloest") || !(nahe(n, z.wert, z.tol ?? .05) || nahe(n, z.auch ?? z.wert, .06)) || nahe(n, s.wert, s.tol ?? .05)) return;
      e.preventDefault(); e.stopPropagation(); ziel.innerHTML = `<p class="antwort ok">Du bist schon weiter. ${zahl(n)}${z.einheit === "°" ? "" : NB}${z.einheit} gehört zum letzten Schritt.${nahe(n, z.wert, .001) ? "" : ` Gerundet sind es ${zahl(z.wert)}${z.einheit === "°" ? "" : NB}${z.einheit}.`}</p>`;
      los(letzter); const f = feld(letzter).querySelector("form"); f.querySelector("input").value = zahl(z.wert); f.requestSubmit();
    }, true);
  };
  los(0);
}
function weiterKnopf(id, name, los) { const aus = $(id).querySelector(".antwort"), w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = name; w.onclick = () => { w.remove(); los(); }; aus.append(w); inSicht(aus); }
function fragen(id, liste, { offen = false, dann } = {}) {
  const ziel = $(id), los = i => {
    const f = liste[i]; f.bild?.();
    ziel.innerHTML = `<div class="aufgabe"><p>${f.kopf ? `<span class="schritt">${f.kopf}</span>` : ""}${f.frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    for (const [t, stimmt, rueck] of f.antworten) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return;
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`;
        if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; f.dann?.();
          if (i < liste.length - 1) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = "Nächste Frage"; w.onclick = () => { los(i + 1); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); }; aus.append(w); }
          else { if (!offen) geloest(ziel, aus); dann?.(); } }
        inSicht(aus); }; }
  };
  los(0);
}

/* ---------- Punkte auf Kästchenpapier setzen ---------- */
/* liste: [{ frage, von, ziel: [Spalte, Zeile], linien: [[von, bis, verdeckt]], name, fehler(dc, dr, c, r), hilfen, gut }]. grund(B, G): was schon dasteht. ende(B, G, u): was nach dem letzten Punkt dazukommt.
   Tippen rastet auf der nächsten Kästchenecke ein. Mit Tastatur: Pfeiltasten bewegen den Kreis, Enter setzt den Punkt. */
function punkteSetzen(id, svg, { sp, ze, e = 62, liste, grund, ende, ok, wort = "Punkt" }) {
  const ziel = $(id), x0 = (720 - sp * e) / 2, H = ze * e + 48, G = (c, r) => [x0 + c * e, 24 + (ze - r) * e], rahmen = svg.closest(".rahmen");
  let i = 0, falsch = null, zeiger = null, versuche = 0, stufe = 0, lauf = 0;
  rahmen.classList.add("klebt"); svg.classList.add("tippen"); svg.tabIndex = 0; svg.setAttribute("role", "application"); const name = svg.getAttribute("aria-label"); svg.setAttribute("aria-label", name + " Mit den Pfeiltasten bewegst du einen Kreis, mit Enter setzt du den Punkt.");
  ziel.innerHTML = `<div class="aufgabe"><p></p><p><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></p><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, frage = box.firstChild, hi = box.querySelector(".hilfe"), aus = box.querySelector(".antwort");
  const punkt = (B, z, f, r = 10) => B.add(el("circle", { cx: z[0], cy: z[1], r, fill: f }));
  const male = (u = 1, v = 1) => { const B = bild(svg, H), s = liste[i];
    let d = ""; for (let c = 0; c <= sp; c++) d += `M${G(c, 0)}L${G(c, ze)}`; for (let r = 0; r <= ze; r++) d += `M${G(0, r)}L${G(sp, r)}`; B.add(el("path", { d, stroke: "var(--schatten)", "stroke-width": 1.5, opacity: .55, fill: "none" }));
    grund(B, G); if (i === liste.length) ende?.(B, G, v);
    liste.slice(0, i).forEach((l, n) => { for (const [a, b, h] of l.linien || []) B.strich(G(...a), n === i - 1 ? misch(G(...a), G(...b), u) : G(...b), l.farbe || TINTE, h ? 3.5 : 5, h ? HINTEN : {}); if (n < i - 1 || u === 1) punkt(B, G(...l.ziel), TINTE, 7); if (l.name) B.text([G(...l.ziel)[0] + (l.dx ?? 22), G(...l.ziel)[1] + (l.dy ?? 24)], l.name); });
    if (s) { if (s.von) { punkt(B, G(...s.von), TIEF, 12); } if (stufe >= s.hilfen.length) B.add(el("circle", { cx: G(...s.ziel)[0], cy: G(...s.ziel)[1], r: 20, fill: "none", stroke: GRUEN, "stroke-width": 5 }));
      if (falsch) { const [x, y] = G(...falsch); B.add(el("path", { d: `M${x - 12} ${y - 12}l24 24m0-24l-24 24`, stroke: "var(--z)", "stroke-width": 6, "stroke-linecap": "round" })); }
      if (zeiger && document.activeElement === svg) B.add(el("circle", { cx: G(...zeiger)[0], cy: G(...zeiger)[1], r: 16, fill: "none", stroke: BREIT, "stroke-width": 5 })); } };
  const spiele = (ms, f) => { const nr = ++lauf; if (ruhig) return f(1); const t0 = performance.now(); (function s(t) { if (nr !== lauf) return; const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); if (u < 1) requestAnimationFrame(s); })(t0); };
  const stelle = () => { versuche = stufe = 0; falsch = null; hi.hidden = false; hi.lastChild.textContent = "Hilf mir"; frage.innerHTML = `<span class="schritt">${wort} ${i + 1} von ${liste.length}</span>${liste[i].frage}`; };
  const hilf = () => { const s = liste[i]; stufe = Math.min(stufe + 1, s.hilfen.length); hi.hidden = stufe === s.hilfen.length; hi.lastChild.textContent = "Noch ein Schritt"; return s.hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("") + (stufe === s.hilfen.length ? "<p>Der grüne Kreis im Bild zeigt die Stelle. Tipp sie an.</p>" : ""); };
  hi.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = hilf(); male(); inSicht(aus); };
  const setze = (c, r) => { const s = liste[i]; if (!s) return; const [zc, zr] = s.ziel;
    if (c === zc && r === zr) { i++; const fertig = i === liste.length; aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Richtig.</strong> ${fertig ? ok : s.gut || ""}</p>`; falsch = null;
      if (!fertig) { stelle(); spiele(450, u => male(u)); } else { hi.parentNode.hidden = true; frage.innerHTML = "Alle Punkte sitzen."; box.classList.add("geloest"); svg.classList.remove("tippen"); svg.removeAttribute("tabindex"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", name + " Die Zeichnung ist jetzt fertig."); spiele(1500, u => male(Math.min(u * 3, 1), weich(u, .35, .65))); geloest(ziel, aus); inSicht(aus); }
      return; }
    falsch = [c, r]; versuche++; const von = s.von || [0, 0], t = (c === von[0] && r === von[1] && "Hier fängt die Strecke an. Wo endet sie?") || s.fehler?.(c - von[0], r - von[1], c, r) || s.sonst; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${t}</p>` + (versuche >= 2 ? hilf() : ""); male(); inSicht(aus); };
  svg.onclick = ev => { const r = svg.getBoundingClientRect(), k = 720 / r.width, c = Math.round(((ev.clientX - r.left) * k - x0) / e), z = Math.round(ze - ((ev.clientY - r.top) * k - 24) / e); if (c >= 0 && c <= sp && z >= 0 && z <= ze) setze(c, z); };
  svg.onkeydown = ev => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key]; if (!liste[i]) return; zeiger ??= [...(liste[i].von || [1, 1])];
    if (d) { ev.preventDefault(); zeiger = [Math.min(sp, Math.max(0, zeiger[0] + d[0])), Math.min(ze, Math.max(0, zeiger[1] + d[1]))]; male(); } else if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); setze(...zeiger); } };
  svg.onfocus = svg.onblur = () => liste[i] && male(1);
  svg.punkte = () => liste.map(s => s.ziel); // für die eigenen Prüfskripte
  stelle(); male();
}
/* Typische Irrwege bei „halb so viele Kästchen schräg nach rechts oben“ */
const nachHinten = (voll, dc, dr) => dc === voll && dr === voll ? `Das sind ${voll} Kästchen, so viele wie in echt. Dann sieht der Körper viel zu lang aus. Nimm die Hälfte.` : dc > 0 && dr === 0 ? "So geht es nur zur Seite. Nach hinten heißt hier: schräg nach rechts oben." : dc === 0 && dr > 0 ? "So geht es nur nach oben. Nach hinten heißt hier: schräg nach rechts oben." : dc > 0 && dc === dr ? `Die Richtung stimmt. Zähl die Kästchen: In echt sind es ${voll}, davon die Hälfte.` : dc > 0 && dr > 0 ? "Geh genau durch die Ecken der Kästchen: immer eins nach rechts und eins nach oben." : "Nach hinten heißt hier: schräg nach rechts oben.";
const hintenHilfe = voll => [`${voll} Kästchen sind es in echt. Die Hälfte davon sind ${voll / 2}.`, `Geh vom lila Punkt aus ${voll / 2}-mal schräg: jedes Mal eins nach rechts und eins nach oben.`];

/* ---------- Heft: Schritt zeichnen, dann Kontrollbild aufdecken ---------- */
/* stufen: [{ tu, sieh, linien: [[X, Y, Art]], texte(B, p) }]. Art: "" sichtbar, "h" verdeckt, "a" Achse, "d" Hilfslinie. Neues ist blau. */
function heftBild(svg, { p, h, karo = 0, stufen }, n) {
  const B = bild(svg, h); if (karo) { let d = ""; for (let x = p.O[0] % karo; x <= 720; x += karo) d += `M${x} 0V${h}`; for (let y = p.O[1] % karo; y <= h; y += karo) d += `M0 ${y}H720`; B.add(el("path", { d, stroke: "var(--schatten)", "stroke-width": 1.5, opacity: .5, fill: "none" })); }
  stufen.slice(0, n).forEach((s, i) => { for (const [X, Y, a] of s.linien) B.strich(p[X], p[Y], i === n - 1 && n < stufen.length ? BREIT : TINTE, a === "a" || a === "d" ? 2.5 : a ? 4 : 6, a === "a" ? { "stroke-dasharray": "22 7 4 7" } : a === "d" ? { "stroke-dasharray": "5 7" } : a ? HINTEN : {}); s.texte?.(B, p, n); });
}
function heftAuftrag(id, svg, o, start, ok) {
  const ziel = $(id), n = o.stufen.length; let i = 0; start();
  ziel.innerHTML = `<div class="aufgabe"><p>Zeichne in dein Heft.</p><ol class="heft heftweg"></ol><p><button type="button" class="haupt"></button></p><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, ol = box.querySelector("ol"), b = box.querySelector("button"), aus = box.querySelector(".antwort");
  const neu = () => { const li = document.createElement("li"); li.innerHTML = `<span>${o.stufen[i].tu}</span>`; ol.append(li); b.textContent = `Schritt ${i + 1} gezeichnet: Kontrollbild zeigen`; };
  b.onclick = () => { svg.closest(".rahmen").classList.add("klebt"); const li = ol.lastChild; li.className = "fertig"; li.insertAdjacentHTML("beforeend", `<small>${o.stufen[i].sieh}</small>`); i++; heftBild(svg, o, i); svg.setAttribute("aria-label", `Kontrollbild nach Schritt ${i}. ${o.stufen[i - 1].sieh}`);
    if (i < n) { neu(); inSicht(b); } else { b.parentNode.hidden = true; box.classList.add("geloest"); aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Fertig.</strong> ${ok}</p>`; geloest(ziel, aus); inSicht(aus); } };
  neu();
}
/* Echte Längen als Balken, bevor gezeichnet wird */
function laengen(svg, liste, m) { const B = bild(svg, 40 + liste.length * 96); B.text([24, 26], "Echte Längen", "", "start"); liste.forEach(([t, l, f, kl], i) => { const y = 122 + i * 92; B.strich([28, y], [28 + l * m, y], f, 7); for (const x of [28, 28 + l * m]) B.strich([x, y - 12], [x, y + 12], f, 4); B.text([28, y - 32], t, kl, "start"); }); }

/* ---------- Der Hocker: Plan, Ding, Professor ---------- */
const HOCK = { x: 455, y: 372, m: 74 };
/* ding: "brett" oder "wuerfel". k: wie viel Tiefe man sieht (0 = genau von vorn, 0,5 = Schrägbild). kipp: 0 steht, 1 liegt hinten am Boden. plan: 0 bis 1 gezeichnet, schraegplan: Plan als Schrägbild */
function hockerszene(svg, { ding = null, k = 0, kipp = 0, plan = 1, schraegplan = false, prof = null, frage = "" }) {
  const B = bild(svg, 430), { x, y, m } = HOCK, fest = (a, s) => ({ fill: a, ...s });
  B.add(el("rect", fest("#e9dfcf", { width: 720, height: 320 }))); B.add(el("rect", fest("#c79a68", { y: 320, width: 720, height: 110 }))); B.add(el("rect", fest("#8f6a43", { y: 316, width: 720, height: 7 })));
  // Plan an der Wand
  B.add(el("rect", { x: 26, y: 34, width: 250, height: 246, fill: "#fff", stroke: "#8f6a43", "stroke-width": 7 })); let d = ""; for (let i = 1; i < 10; i++) d += `M${26 + i * 25} 38V276M30 ${34 + i * 24.6}H272`; B.add(el("path", { d, stroke: "#dfe8f1", "stroke-width": 1.5 }));
  const s = 118, a = schraegplan ? [62, 232] : [84, 216], Pl = schraeg(a[0], a[1], s, .5, 45), stift = { stroke: "#24221f", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" };
  if (schraegplan) { const K = quader(1, 1, 1), { kanten } = sicht(Pl, K); for (const [n, v] of kanten) B.add(linie(Pl(K.e[n[0]]), Pl(K.e[n[1]]), { ...stift, ...(v ? {} : { "stroke-width": 3, "stroke-dasharray": "8 7" }) })); }
  else if (plan > 0) B.add(el("rect", { x: a[0], y: a[1] - s, width: s, height: s, ...stift, pathLength: 100, "stroke-dasharray": `${100 * plan} 200` }));
  const wort = (p, t) => { const e = B.text(p, t); e.style.fill = "#24221f"; e.style.stroke = "#fff"; }; if (plan === 1) wort([a[0] + s / 2, a[1] + 32], "40" + NB + "cm"); if (frage) { const e = [a[0] + s, a[1] - s]; B.add(linie(e, [e[0] + 34, e[1] - 34], { ...stift, "stroke-width": 4, "stroke-dasharray": "8 7", "stroke-linecap": "butt" })); wort([e[0] + 52, e[1] - 40], frage); } // die Kante nach hinten fehlt
  if (ding) { const t = ding === "brett" ? .09 : 1, w = kipp * Math.PI / 2, P = schraeg(x, y, m, k, 45), K = quader(1, t, 1); // kippt um die untere hintere Kante
    for (const n in K.e) { const [X, Y, Z] = K.e[n], dz = Z - t; K.e[n] = [X, Y * Math.cos(w) - dz * Math.sin(w), t + Y * Math.sin(w) + dz * Math.cos(w)]; } if (ding === "wuerfel") for (const n in K.e) K.e[n] = quader(1, 1, 1).e[n];
    const { vis } = sicht(P, K), T = { ABFE: "#d9a765", EFGH: "#edc78e", BCGF: "#b98445", ABCD: "#b98445", CDHG: "#b98445", DAEH: "#b98445" }; const p = {}; for (const n in K.e) p[n] = P(K.e[n]);
    for (const f of K.f) if (vis[f]) B.add(el("polygon", { points: punkte([...f].map(n => p[n])), fill: T[f], stroke: "#5b3d1d", "stroke-width": 3.5, "stroke-linejoin": "round" })); }
  if (prof) { const g = B.add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof[1]} ${prof[2]}) scale(1.36)` })); g.innerHTML = profBild(prof[0]); }
}
const AUFHOCKER = ["sitzt", { bein1: [80, 4, 0], bein2: [74, -4, 0], koerper: "translate(0 37)", gesicht: "stolz", arm: [20, 10], arm2: [-20, 0] }], AMBODEN = ["sitzt", { gesicht: "erschrocken" }], OBEN = HOCK.y - HOCK.m + 6;
/* Denkblase: Würfel aus Holz, Pfeil, leeres Blatt mit „?“. Am Schluss: Wo geht die Kante nach hinten hin? */
const holzWuerfel = (g, x, y, m) => { const K = quader(1, 1, 1), P = blick(x, y, m, 32, 24), T = { ABFE: "#d9a765", EFGH: "#edc78e", BCGF: "#b98445", DAEH: "#b98445" }; for (const n in K.e) K.e[n] = K.e[n].map(w => w - .5); const { vis } = sicht(P, K);
  for (const f of K.f) if (vis[f]) g.append(el("polygon", { points: punkte([...f].map(n => P(K.e[n]))), fill: T[f], stroke: "#5b3d1d", "stroke-width": 4, "stroke-linejoin": "round" })); };
const planBlatt = (g, x, y, b, h) => { let d = ""; for (let i = 25; i < b; i += 25) d += `M${x + i} ${y}V${y + h}`; for (let i = 25; i < h; i += 25) d += `M${x} ${y + i}H${x + b}`; g.append(el("path", { d, stroke: "#cbd8e4", "stroke-width": 1.5 }), el("rect", { x, y, width: b, height: h, fill: "none", stroke: "#8f6a43", "stroke-width": 6 })); };
const VORN = { fill: "none", "stroke-width": 6, "stroke-linejoin": "round" };
const wieZeichnen = g => { holzWuerfel(g, 208, -98, 92); denkPfeil(g, [312, -98], [398, -98]); planBlatt(g, 436, -174, 150, 150); denkText(g, 511, -96, "?", 110, DENKFRAGE); };
const genauVorn = g => { holzWuerfel(g, 208, -98, 92); denkPfeil(g, [312, -98], [398, -98]); planBlatt(g, 436, -174, 150, 150); g.append(el("rect", { x: 466, y: -144, width: 90, height: 90, ...VORN, stroke: "#b84a00" })); }; // sein Denkfehler: nur die vordere Fläche
const kanteFehlt = g => { planBlatt(g, 412, -168, 200, 200); g.append(el("rect", { x: 440, y: -88, width: 92, height: 92, ...VORN, stroke: "#24221f" })); for (const [x, y] of [[440, -88], [532, -88], [532, 4]]) g.append(el("path", { d: `M${x} ${y}l36 -36`, stroke: DENKFRAGE, "stroke-width": 5, "stroke-dasharray": "9 7" })); denkText(g, 586, -124, "?", 76, DENKFRAGE); };
async function szeneBrett(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen steht vor einem leeren Plan. In seiner Denkblase ist ein Würfel aus Holz, daneben ein leeres Blatt mit Fragezeichen: Wie zeichnet man das? Dann denkt er nur an ein Quadrat. Er zeichnet das Quadrat auf den Plan und baut danach einen Hocker. Von vorn sieht er richtig aus. Er setzt sich darauf. Der Hocker ist nur ein dünnes Brett, es kippt um, und er sitzt am Boden. In der Denkblase ist jetzt das Quadrat, von drei Ecken geht eine gestrichelte Linie weg, daneben ein Fragezeichen."></svg>';
  const svg = ziel.firstChild, X = HOCK.x + HOCK.m / 2, letzt = "„Auf dem Plan war es ein Würfel.“", ende = { ding: "brett", k: .5, kipp: 1, prof: [AMBODEN, X + 135, 404], frage: "?" };
  const bild = o => { hockerszene(svg, o); denkRaum(svg, 220, "#e9dfcf"); }, frage = () => denkBlase(svg, { x: 330, y: -206, b: 366, h: 276, kopf: [622, 236] }, kanteFehlt);
  if (ruhig) { bild(ende); frage(); sag(letzt); return fertig(); }
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  bild({ plan: 0, prof: [["steht", { arm: [40, 150] }], 340, 384] }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { x: 60, y: -210, b: 630, h: 226, kopf: [352, 162] }, wieZeichnen, genauVorn); if (alt()) return;
  sag("„Ich zeichne ihn genau von vorn.“"); await zeit(1000, u => bild({ plan: u * .999, prof: [["steht", { arm: [96 + 14 * Math.sin(u * 14), 92 + 20 * Math.cos(u * 14)] }], 340, 384] })); if (alt()) return;
  sag("„Gebaut. Genau wie auf dem Plan.“"); bild({ ding: "brett", prof: ["stolz", 340, 384] }); await warte(800); if (alt()) return;
  await zeit(450, (u, t) => bild({ ding: "brett", prof: [["steht", { schritt: t / 90 }], 340 + u * 60, 384] })); if (alt()) return;
  await zeit(400, u => bild({ ding: "brett", prof: [AUFHOCKER, 400 + u * (X - 400), 384 + (OBEN - 384) * u - 50 * Math.sin(u * Math.PI)] })); if (alt()) return;
  await warte(250); if (alt()) return;
  await zeit(900, u => bild({ ding: "brett", k: .5 * weich(u, 0, 1), prof: [["sitzt", { ...AUFHOCKER[1], gesicht: u > .6 ? "erschrocken" : "stolz" }], X, OBEN] })); if (alt()) return; await warte(250); if (alt()) return;
  await zeit(550, u => bild({ ding: "brett", k: .5, kipp: u * u, prof: [AMBODEN, X + 135 * u, OBEN + (404 - OBEN) * u * u] })); if (alt()) return;
  bild(ende); sag(letzt); await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}
function szeneHocker() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Der Plan an der Wand ist jetzt ein Schrägbild. Der Professor sitzt auf einem richtigen Würfel aus Holz." }));
  hockerszene(svg, { ding: "wuerfel", k: .5, schraegplan: true, prof: [AUFHOCKER, HOCK.x + HOCK.m * .62, OBEN - 6] });
  $("blase-ende").textContent = "„Auf dem Plan ist er schief. In echt steht er gerade.“"; $("blase-ende").hidden = false;
}

/* ---------- 1 Der Hocker ---------- */
$("dreher").oninput = () => {
  const v = +$("dreher").value / 100, dreh = 32 * weich(v, 0, .55), neig = 24 * weich(v, .4, .5), K = quader(1, 1, 1), B = bild($("d1"), 420); for (const n in K.e) K.e[n] = K.e[n].map(w => w - .5);
  koerper(B, blick(360, 210, 230, dreh, neig), K, { fuell: { ABFE: BREIT, EFGH: HOCH, BCGF: TIEF }, deck: .3, hinten: "weg", dick: 6 });
  const n = neig > 9 ? 3 : dreh > 7 ? 2 : 1, t = $("dreher-text"); t.classList.toggle("gut", n === 3); $("dreher").setAttribute("aria-valuetext", n === 1 ? "eine Fläche" : n + " Flächen");
  t.textContent = n === 1 ? "Du siehst 1 Fläche. Das könnte auch ein Brett sein." : n === 2 ? "Du siehst 2 Flächen gut: vorn und rechts. Dreh weiter." : "Jetzt siehst du 3 Flächen: vorn, rechts und oben. So erkennt man einen Würfel."; if (n === 3) fertigMit($("hocker-1"));
};
$("dreher").oninput();
beimZeigen["hocker-1"] = einmal(filmBuehne($("hocker-1"), szeneBrett));

/* ---------- 2 Der Trick ---------- */
/* Die obere und die rechte Fläche lösen sich und werden zu dem Quadrat, das sie in echt sind. */
function flaechenbild(t) {
  const B = bild($("t1"), 430), u = weich(t, 200, 700), m = 280 - 105 * u, x = 150 - 105 * u, y = 408 - 90 * u, K = quader(1, 1, 1), P = schraeg(x, y, m), p = koerper(B, P, K, { fuell: { ABFE: BREIT, EFGH: HOCH, BCGF: TIEF }, deck: .3, hinten: "weg" });
  const M = f => mittel(p[f[0]], p[f[2]]); B.text(M("ABFE"), "1", "t-gross"); B.text(M("EFGH"), "2", "t-klein"); B.text(M("BCGF"), "3", "t-z");
  for (const [f, ab, oben, c, kl, n] of [["EFGH", 1100, 212, HOCH, "t-klein", "2"], ["BCGF", 2700, 418, TIEF, "t-z", "3"]]) { const v = weich(t, ab, 1300); if (t <= ab) continue; const s = m, X = 440, nach = [[X, oben], [X + s, oben], [X + s, oben - s], [X, oben - s]]; wandert(B, [...f].map(n => p[n]), nach, v, c); if (v === 1) { B.text([X + s / 2, oben - s / 2 - 18], n, kl); B.text([X + s / 2, oben - s / 2 + 20], "in echt", kl); } }
}
flaechenbild(0);
fragen("a-t1", [{ frage: "Welche Fläche ist auch auf dem Papier ein Quadrat?", dann: () => bewegung($("t1"), 4200, flaechenbild), antworten: [
  ["Fläche 1, vorn", true, "Vorn bleibt alles, wie es ist: alle Kanten gleich lang, alle Ecken rechtwinklig. Fläche 2 und 3 sind auf dem Papier schief. In echt sind sie auch Quadrate."],
  ["Fläche 2, oben", false, "Schau auf ihre Ecken: Die eine ist spitz, die nächste stumpf. Ein Quadrat hat lauter rechte Winkel."],
  ["Fläche 3, rechts", false, "Schau auf ihre Kanten: Zwei sind lang, zwei sind kurz. Beim Quadrat sind alle vier gleich lang."]] }]);

$("tiefe").oninput = () => {
  const k = +$("tiefe").value / 100, B = bild($("t2"), 480), K = quader(1, 1, 1), z = { BC: TIEF, FG: TIEF, EH: TIEF }, gut = k > .33 && k < .76, t = $("tiefe-text"); koerper(B, schraeg(130, 450, 230, k), K, { hinten: "weg", farbe: z, dick: 6 });
  $("tiefe").setAttribute("aria-valuetext", k <= .33 ? "kurz" : gut ? "ungefähr halb so lang wie vorn" : "lang");
  t.innerHTML = gut ? '<div class="merke"><p>Nach hinten: schräg und nur halb so lang.</p></div><p>So sieht es aus wie ein Würfel. Die lila Kanten sind in echt so lang wie die anderen. Auf dem Papier zeichnet man sie meistens halb so lang.</p>' : `<p class="meldung">${k >= .9 ? "So lang wie in echt: Das sieht aus wie eine lange Kiste." : k > .5 ? "Das sieht noch zu lang aus." : "Das sieht aus wie ein dickes Brett."}</p>`;
  if (gut) fertigMit($("trick-2"));
};
$("tiefe").oninput();

/* ---------- 3 Zeichnen ---------- */
const VIER = [[2, 1], [6, 1], [6, 5], [2, 5]], VH = VIER.map(([c, r]) => [c + 2, r + 2]);
const vierVorn = (B, G) => B.add(el("polygon", { points: punkte(VIER.map(p => G(...p))), fill: BREIT, "fill-opacity": .16, stroke: TINTE, "stroke-width": 5, "stroke-linejoin": "round" }));
const WH = (n, wo, gut) => ({ von: VIER[n], ziel: VH[n], linien: [[VIER[n], VH[n]]], farbe: TIEF, frage: `Die Kante beginnt am lila Punkt ${wo}. Tipp an, wo sie hinten endet.`, fehler: (dc, dr) => nachHinten(4, dc, dr), hilfen: hintenHilfe(4), gut });
punkteSetzen("a-z1", $("z1"), { sp: 11, ze: 8, wort: "Kante", grund: vierVorn, liste: [WH(1, "vorn rechts unten", "4 Kästchen in echt, also 2 Kästchen schräg."), WH(2, "vorn rechts oben", "Die Kanten nach hinten laufen alle parallel."), WH(3, "vorn links oben", "Eine fehlt noch: Man sieht sie am Holzwürfel nicht, aber es gibt sie."), WH(0, "vorn links unten")],
  ok: "Jetzt verbindest du die vier Punkte hinten. Das gibt noch einmal das Quadrat von vorn, nur verschoben.", ende: (B, G, v) => VH.forEach((p, n) => { if (v > n / 4) B.strich(G(...p), misch(G(...p), G(...VH[(n + 1) % 4]), Math.min(v * 4 - n, 1))); }) });

/* Verdeckte Kanten antippen: die nächste Kante zählt. Tastatur: links und rechts wählt, Enter markiert. */
(() => {
  const svg = $("z2"), K = quader(1, 1, 1), P = schraeg(170, 430, 270), S = sicht(P, K), alle = [...S.kanten.keys()], da = new Set(), ziel = $("a-z2"); let wahl = -1, falsch = null, daneben = 0;
  const FL = { ABFE: "zur vorderen", EFGH: "zur oberen", BCGF: "zur rechten" }, name = svg.getAttribute("aria-label");
  const male = () => { const B = bild(svg, 460), p = koerper(B, P, K, { hinten: "voll", fuell: { ABFE: BREIT }, deck: .2 }); for (const e of svg.querySelectorAll("[data-kante]")) { const k = e.dataset.kante; if (da.has(k)) { e.setAttribute("stroke-dasharray", "11 10"); e.setAttribute("stroke-linecap", "butt"); e.setAttribute("stroke-width", 4); } if (k === falsch) { e.setAttribute("stroke", TIEF); e.setAttribute("stroke-width", 9); } if (k === alle[wahl] && document.activeElement === svg) { e.setAttribute("stroke", BREIT); e.setAttribute("stroke-width", 10); } } return p; };
  svg.classList.add("tippen"); svg.tabIndex = 0; svg.setAttribute("role", "application"); svg.setAttribute("aria-label", name + " Mit den Pfeiltasten wählst du eine Kante, mit Enter markierst du sie."); svg.closest(".rahmen").classList.add("klebt");
  ziel.innerHTML = `<div class="aufgabe"><p>Tipp die 3 Kanten an, die man am Holzwürfel nicht sieht.</p><p><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></p><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), hi = box.querySelector(".hilfe"), HILF = "Alle 3 verdeckten Kanten treffen sich in einer Ecke. Sie liegt hinten links unten, im Bild innen im blauen Quadrat.";
  hi.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${HILF}</p>`; hi.parentNode.hidden = true; inSicht(aus); };
  const nimm = k => { if (da.size === 3) return; falsch = null;
    if (S.kanten.get(k)) { falsch = k; daneben++; const f = K.f.find(f => S.vis[f] && f.includes(k[0]) && f.includes(k[1])); aus.className = "antwort hinweis"; aus.innerHTML = `<p>Diese Kante siehst du. Sie gehört ${FL[f]} Fläche.${daneben > 1 ? " " + HILF : ""}</p>`; }
    else { da.add(k); aus.className = "antwort ok"; aus.innerHTML = da.size < 3 ? `<p><strong>Richtig.</strong> ${da.size} von 3.</p>` : "<p><strong>Richtig.</strong> Diese 3 Kanten liegen hinten und unten. Man zeichnet sie gestrichelt, nicht weg: So sieht man, dass der Körper dort weitergeht.</p>"; if (da.size === 3) { hi.parentNode.hidden = true; box.classList.add("geloest"); svg.removeAttribute("tabindex"); svg.classList.remove("tippen"); geloest(ziel, aus); } }
    male(); inSicht(aus); };
  svg.onclick = ev => { const r = svg.getBoundingClientRect(), z = [(ev.clientX - r.left) * 720 / r.width, (ev.clientY - r.top) * 720 / r.width], weit = k => { const [a, b] = [...k].map(n => P(K.e[n])), l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.min(Math.max(((z[0] - a[0]) * (b[0] - a[0]) + (z[1] - a[1]) * (b[1] - a[1])) / l, 0), 1), q = mittel(a, b, t); return Math.hypot(q[0] - z[0], q[1] - z[1]); }; const k = alle.filter(k => !da.has(k)).sort((a, b) => weit(a) - weit(b))[0]; if (weit(k) < 42) nimm(k); };
  svg.onkeydown = ev => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (d) { ev.preventDefault(); wahl = (wahl + d + 12) % 12; male(); } else if (ev.key === "Enter" && wahl >= 0) { ev.preventDefault(); nimm(alle[wahl]); } };
  svg.onfocus = svg.onblur = () => male(); svg.mitten = () => alle.filter(k => !S.kanten.get(k)).map(k => mittel(...[...k].map(n => P(K.e[n])), .4)); male();
})();

{
  const Q = { A: [2, 1], B: [7, 1], C: [9, 3], D: [4, 3], E: [2, 4], F: [7, 4], G: [9, 6], H: [4, 6] };
  const gerade = (von, n, wort, zahl, dx, dy) => ({ von: Q[von], fehler: (c, r) => dx && c === 0 || dy && r === 0 && c ? `${n} liegt ${wort} von ${von}.`.replace("über von", "über") : (dx ? r : c) === 0 ? `Zähl die Kästchen: Es sind ${zahl}.` : `${n} liegt genau ${wort} von ${von}.`.replace("über von", "über"), hilfen: [`Geh vom lila Punkt aus ${zahl} Kästchen nach ${dx ? "rechts" : "oben"}.`] });
  const hinter = (von, n) => ({ von: Q[von], fehler: (dc, dr) => nachHinten(4, dc, dr), hilfen: hintenHilfe(4) });
  const S = (n, o) => ({ ...o, name: n, ziel: Q[n] });
  punkteSetzen("a-z3", $("z3"), { sp: 11, ze: 7, wort: "Ecke", grund: (B, G) => { B.add(el("circle", { cx: G(...Q.A)[0], cy: G(...Q.A)[1], r: 7, fill: TINTE })); B.text([G(...Q.A)[0] - 24, G(...Q.A)[1] + 24], "A"); },
    liste: [S("B", { ...gerade("A", "B", "rechts", 5, 1, 0), frage: "B liegt rechts von A. Tipp B an.", linien: [[Q.A, Q.B]], dx: 6, dy: 32 }), S("F", { ...gerade("B", "F", "über", 3, 0, 1), frage: "F liegt über B. Tipp F an.", linien: [[Q.B, Q.F]], dx: -24, dy: 26 }), S("E", { ...gerade("A", "E", "über", 3, 0, 1), frage: "E liegt über A. Tipp E an.", linien: [[Q.A, Q.E], [Q.E, Q.F]], dx: -26, dy: 0, gut: "Die vordere Fläche ist fertig." }),
      S("C", { ...hinter("B"), frage: "C liegt hinter B. Tipp C an.", linien: [[Q.B, Q.C]], dx: 28, dy: 4, gut: "4 tief in echt, also 2 Kästchen schräg." }), S("G", { ...hinter("F"), frage: "G liegt hinter F. Tipp G an.", linien: [[Q.F, Q.G], [Q.C, Q.G]], dx: 28, dy: -6 }), S("H", { ...hinter("E"), frage: "H liegt hinter E. Tipp H an.", linien: [[Q.E, Q.H], [Q.H, Q.G]], dx: -18, dy: -24 }), S("D", { ...hinter("A"), frage: "D liegt hinter A. Tipp D an.", linien: [[Q.A, Q.D, 1], [Q.D, Q.C, 1], [Q.D, Q.H, 1]], dx: 26, dy: -24 })],
    ok: "Das ist der Quader. Bei D treffen sich die drei verdeckten Kanten, darum sind sie gestrichelt." });
}

{
  const e = 33, O = [96, 446], P = (X, Y, Z) => [O[0] + (X * 2 + Z) * e, O[1] - (Y * 2 + Z) * e], p = { O, A: P(0, 0, 0), B: P(6, 0, 0), C: P(6, 0, 4), D: P(0, 0, 4), E: P(0, 4, 0), F: P(6, 4, 0), G: P(6, 4, 4), H: P(0, 4, 4) };
  heftAuftrag("a-z4", $("z4"), { p, h: 495, karo: e, stufen: [
    { tu: "Zeichne die vordere Fläche: ein Rechteck, 6&nbsp;cm breit und 4&nbsp;cm hoch.", sieh: "Vergleiche: 12&nbsp;Kästchen breit, 8&nbsp;Kästchen hoch.", linien: [["A", "B"], ["B", "F"], ["F", "E"], ["E", "A"]] },
    { tu: "Zeichne von drei Ecken die Kanten nach hinten: links oben, rechts oben, rechts unten.", sieh: "Vergleiche: 4&nbsp;cm sind 8&nbsp;Kästchen, also 4&nbsp;Kästchen schräg wie im Bild. Hast du 2&nbsp;cm schräg gemessen? Auch richtig, deine Kanten sind dann etwas kürzer. Alle drei laufen parallel.", linien: [["B", "C"], ["F", "G"], ["E", "H"]] },
    { tu: "Verbinde die drei Enden.", sieh: "Vergleiche: Die obere Linie ist wieder 12&nbsp;Kästchen lang, die rechte 8.", linien: [["H", "G"], ["G", "C"]] },
    { tu: "Jetzt fehlen die drei verdeckten Kanten. Zeichne sie gestrichelt.", sieh: "Vergleiche: Sie treffen sich in einer Ecke im Inneren.", linien: [["A", "D", "h"], ["D", "C", "h"], ["D", "H", "h"]] }] },
    () => laengen($("z4"), [["Breite 6" + NB + "cm", 6, BREIT, "t-gross"], ["Höhe 4" + NB + "cm", 4, HOCH, "t-klein"], ["Tiefe 4" + NB + "cm", 4, TIEF, "t-z"]], 80), "Prüf zum Schluss: 9 Kanten durchgezogen, 3 gestrichelt, zusammen 12.");
}

/* ---------- 4 q und ω ---------- */
function regelbild(t, text) {
  const B = bild($("q1"), 470), K = quader(6, 7, 4), P = schraeg(70, 392, 54), p = koerper(B, P, K, { farbe: { AB: BREIT, BC: TIEF } }), v = weich(t, 500, 1700), a = [30, p.A[1]], z = [640, p.A[1]];
  B.strich(a, z, BREIT, 2.5, { "stroke-dasharray": "22 7 4 7" }); B.text([20, 442], "Schrägbildachse", "t-gross", "start"); namenAn(B, p, ["A", "B", "C"], { A: [-22, -20], B: [-4, 30], C: [26, -4] });
  winkelAn(B, p.B, z, p.C, "", "", TIEF, 60); B.text([p.B[0] + 76, p.B[1] - 26], "ω = 45°", "t-z", "start");
  if (t > 0) { const voll = [p.B[0] + (p.C[0] - p.B[0]) * 2, p.B[1] + (p.C[1] - p.B[1]) * 2]; if (v < 1) B.strich(p.B, misch(voll, p.C, v), TIEF, 9); }
  B.text([(p.B[0] + p.C[0]) / 2 + 26, (p.B[1] + p.C[1]) / 2], v === 1 || t === 0 ? text : "echt 7" + NB + "cm", "t-z", "start");
}
regelbild(0, "echt 7" + NB + "cm");
aufgabe($("a-q1"), { frage: "BC ist in echt 7&nbsp;cm lang und geht genau nach hinten. Es gilt q = 0,5. Wie lang zeichnest du BC?", einheit: "cm", wert: 3.5, tol: .01, ok: "7&nbsp;·&nbsp;0,5 = 3,5. Aus 7&nbsp;cm in echt werden 3,5&nbsp;cm auf dem Papier.", dann: () => bewegung($("q1"), 2600, t => regelbild(t + .01, "Bild 3,5" + NB + "cm")),
  fehler: [{ wert: 7, text: "So lang ist BC in echt. BC geht aber nach hinten. Nimm die Länge mal q." }, { wert: 14, text: "Du hast durch 0,5 geteilt. Nach hinten wird die Strecke auf dem Papier kürzer: mal 0,5." }, { wert: 45, text: "45° ist die Richtung. Gesucht ist die Länge." }], sonst: "Nimm die echte Länge mal q: 7&nbsp;·&nbsp;0,5.", hilfen: ["BC geht nach hinten. Also musst du die echte Länge mit q malnehmen.", "Mal 0,5 ist dasselbe wie die Hälfte. Die Hälfte von 7 ist 3,5."] });

function qbild(b, q, oben, unten) { const B = bild($("q2"), 400), K = quader(5, b, 3), P = schraeg(90, 356, 56, q), p = koerper(B, P, K, { farbe: { BC: TIEF } }); namenAn(B, p, ["A", "B", "C"], { A: [-20, 18], B: [6, 30], C: [28, -4] }); const M = mittel(p.B, p.C, .35); B.text([M[0] + 28, M[1] + 2], oben, "t-z", "start"); B.text([M[0] + 28, M[1] + 40], unten, "t-z", "start"); }
qbild(5, .6, "im Bild 3" + NB + "cm", "echt 5" + NB + "cm");
aufgabe($("a-q2-1"), { frage: "BC geht genau nach hinten: im Bild 3&nbsp;cm, in echt 5&nbsp;cm. Wie groß ist q?", einheit: "", wert: .6, tol: .004, offen: true, ok: "3&nbsp;:&nbsp;5 = 0,6. Probe: 5&nbsp;·&nbsp;0,6 = 3.", fehler: [{ wert: 1.67, tol: .01, text: "Du hast 5 : 3 gerechnet. Andersherum: 3 = q&nbsp;·&nbsp;5. Im Bild ist BC kürzer, also ist q hier kleiner als 1." }, { wert: 2, text: "Du hast abgezogen. q ist eine Zahl zum Malnehmen: 3 = q&nbsp;·&nbsp;5." }, { wert: .5, text: "q ist oft 0,5, hier aber nicht: 5&nbsp;·&nbsp;0,5 wären 2,5&nbsp;cm." }, { wert: 15, text: "Du hast 3 mal 5 gerechnet. Gesucht ist die Zahl dazwischen: 3 = q&nbsp;·&nbsp;5." }], sonst: "Länge im Bild = q&nbsp;·&nbsp;echte Länge, also 3 = q&nbsp;·&nbsp;5.", hilfen: ["Setz ein: 3 = q&nbsp;·&nbsp;5. Welche Zahl mal 5 ergibt 3?", "Mal 5 machst du mit geteilt durch 5 rückgängig: q = 3&nbsp;:&nbsp;5.", "3&nbsp;:&nbsp;5 = 0,6."],
  dann: () => weiterKnopf("a-q2-1", "Jetzt rückwärts", () => { $("q2").setAttribute("aria-label", "Schrägbild von einem anderen Quader. BC ist im Bild 4 Zentimeter lang, q ist 0,5. Gesucht ist die echte Länge."); $("q2").closest(".seite").querySelector("h2").textContent = "Wie lang ist BC in echt?"; $("q2-text").textContent = "Ein anderer Quader, diesmal mit q = 0,5. BC geht wieder genau nach hinten."; qbild(8, .5, "im Bild 4" + NB + "cm", "echt: ?");
    aufgabe($("a-q2-2"), { frage: "Im Bild ist BC 4&nbsp;cm lang, q = 0,5. Wie lang ist BC in echt?", einheit: "cm", wert: 8, ok: "4&nbsp;:&nbsp;0,5 = 8. Probe: 8&nbsp;·&nbsp;0,5 = 4.", dann: () => qbild(8, .5, "im Bild 4" + NB + "cm", "echt 8" + NB + "cm"), fehler: [{ wert: 2, text: "Du hast 4&nbsp;·&nbsp;0,5 gerechnet. Die 4&nbsp;cm sind aber schon das Bild. In echt ist BC länger." }, { wert: 4, text: "4&nbsp;cm misst du im Bild. In echt ist BC länger." }], sonst: "Setz ein: 4 = 0,5&nbsp;·&nbsp;echte Länge.", hilfen: ["Setz ein: 4 = 0,5&nbsp;·&nbsp;echte Länge.", "Mal 0,5 machst du mit geteilt durch 0,5 rückgängig: 4&nbsp;:&nbsp;0,5.", "Im Bild ist es die Hälfte, in echt also das Doppelte: 2&nbsp;·&nbsp;4 = 8."] }); inSicht($("a-q2-2")); }) });

function echtbild(t, winkel) { const B = bild($("q3"), 468), K = quader(6, 5, 3.5), p = koerper(B, schraeg(90, 413, 68), K, { ecken: QECK });
  if (winkel) winkelAn(B, p.B, p.A, p.C, "?", "t-h", GRUEN, 50, 84);
  if (t) for (const e of $("q3").querySelectorAll("[data-kante]")) if (["AB", "CD", "EF", "GH", "AE", "BF", "CG", "DH"].includes(e.dataset.kante)) { e.setAttribute("stroke", BREIT); blinkt(e, t, 300); blinkt(e, t, 1500); } }
fragen("a-q3", [{ kopf: "Frage 1 von 2", bild: () => echtbild(0), frage: "Welche dieser Kanten ist im Bild genauso lang wie in echt?", dann: () => bewegung($("q3"), 2500, t => echtbild(t + .01)), antworten: [
  ["BC", false, "BC geht nach hinten. Im Bild ist BC nur halb so lang wie in echt."], ["FG", false, "FG geht nach hinten. Im Bild ist FG nur halb so lang wie in echt."], ["CG", true, "CG steht zwar hinten, geht aber senkrecht nach oben. Die blauen Kanten sind alle so lang wie in echt. Nur die vier Kanten nach hinten sind verkürzt."]] },
  { kopf: "Frage 2 von 2", bild: () => { laeufe.set($("q3"), 0); $("q3").closest(".rahmen").querySelector(".ecke")?.remove(); echtbild(0, true); $("regel-3").querySelector("h2").textContent = "Welcher Winkel ist in echt bei B?"; }, frage: "Wie groß ist am echten Quader der Winkel bei B, zwischen AB und BC?", dann: () => { $("q3-merke").hidden = false; }, antworten: [
    ["90°", true, "Der Boden ist in echt ein Rechteck, also sind alle Ecken rechtwinklig. Im Bild misst du bei B 135°. Rechte Winkel sehen im Schrägbild oft schief aus."], ["135°", false, "135° misst du im Bild. Gefragt ist der echte Quader. Welche Form hat sein Boden?"], ["45°", false, "45° ist der Winkel zwischen BC und der Schrägbildachse, im Bild. Gefragt ist der echte Quader. Welche Form hat sein Boden?"]] }]);

/* ---------- 5 Andere Körper ---------- */
function dreiKoerper(namen) { const B = bild($("k1"), namen ? 370 : 310); [[quader(4, 3, 3), 20, 1, "Quader"], [pyramide(4, 3.4, 4.4), 275, 2, "Pyramide"], [saeule(4, 4, 3.4), 520, 3, "Prisma"]].forEach(([K, x, n, t]) => { koerper(B, schraeg(x, 235, 35), K, { fuell: [BREIT, HOCH, TIEF][n - 1], deck: .22, dick: 4.5 }); B.text([x + 78, 275], n); if (namen) { B.text([x + 78, 318], t, ["t-gross", "t-klein", "t-z"][n - 1]); if (n === 1) B.text([x + 6, 352], "auch ein Prisma", "t-gross", "start"); } }); }
dreiKoerper(false);
fragen("a-k1", [{ frage: "Welche Körper sind Prismen?", dann: () => dreiKoerper(true), antworten: [
  ["nur Körper 3", false, "Körper 3 ist ein Prisma, unten und oben ist das gleiche Dreieck. Schau dir auch Körper 1 an: Welche Flächen liegen sich da gegenüber?"], ["Körper 1 und 3", true, "Körper 3 hat unten und oben das gleiche Dreieck. Körper 1 hat unten und oben das gleiche Rechteck. Ein Quader ist also auch ein Prisma. Körper 2 hat oben eine Spitze, das ist eine Pyramide."], ["Körper 2 und 3", false, "Körper 2 läuft oben in einer Spitze zusammen. Beim Prisma gibt es zwei gleiche Flächen, die sich gegenüberliegen."]] }]);

const NETZE = [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, -1]], [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [2, 1]]];
{ const B = bild($("n1"), 230), e = 50; let x = 26; NETZE.forEach((n, i) => { const b = i ? 4 : 3, y = i === 1 ? 86 : i ? 86 : 86; n.forEach(([c, r]) => B.add(el("rect", { x: x + c * e, y: y - r * e, width: e, height: e, fill: BREIT, "fill-opacity": .16, stroke: TINTE, "stroke-width": 4 }))); B.text([x + b * e / 2, 212], i + 1); x += b * e + 60; }); }
/* Netz falten: jede Fläche dreht sich um die Kante, mit der sie an ihrer Nachbarfläche hängt. Fläche: Ecke O, Richtungen U und V, nach innen N */
function falten(t) {
  const B = bild($("n1"), 470), w = weich(t, 1100, 2600) * Math.PI / 2, kipp = weich(t, 300, 1500), c = Math.cos(w), s = Math.sin(w), netz = NETZE[1], P = blick(305 + 25 * kipp, 270 + 60 * kipp, 105 + 45 * kipp, -20 * kipp, 90 - 62 * kipp), mal = (a, x, b = [0, 0, 0], y = 0) => a.map((v, i) => v * x + b[i] * y), plus = (a, b) => a.map((v, i) => v + b[i]);
  const start = { O: [-.5, 0, -.5], U: [1, 0, 0], V: [0, 0, 1], N: [0, 1, 0] }, da = new Map([["1,0", start]]), offen = [[1, 0]];
  while (offen.length) { const [x, y] = offen.shift(), f = da.get(`${x},${y}`); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (da.has(k) || !netz.some(n => n.join() === k)) continue; let g;
    if (dx) { const U = mal(f.U, c, f.N, dx * s); g = { U, V: f.V, N: mal(f.N, c, f.U, -dx * s), O: dx > 0 ? plus(f.O, f.U) : plus(f.O, mal(U, -1)) }; } else { const V = mal(f.V, c, f.N, dy * s); g = { U: f.U, V, N: mal(f.N, c, f.V, -dy * s), O: dy > 0 ? plus(f.O, f.V) : plus(f.O, mal(V, -1)) }; } da.set(k, g); offen.push([x + dx, y + dy]); } }
  for (const f of da.values()) B.add(el("polygon", { points: punkte([f.O, plus(f.O, f.U), plus(plus(f.O, f.U), f.V), plus(f.O, f.V)].map(P)), fill: BREIT, "fill-opacity": .16, stroke: TINTE, "stroke-width": 5, "stroke-linejoin": "round" }));
}
fragen("a-n1", [{ frage: "Aus welchem Netz wird ein geschlossener Würfel?", dann: () => bewegung($("n1"), 4000, falten), antworten: [
  ["Netz 1", false, "In der Mitte stoßen vier Quadrate an einem Punkt zusammen. So kannst du sie nicht hochklappen, ohne zu schneiden."], ["Netz 2", true, "Die Reihe aus vier Quadraten läuft einmal rund um den Würfel. Von den beiden übrigen wird eins der Deckel und eins der Boden."], ["Netz 3", false, "Die Reihe läuft einmal rundherum. Die beiden übrigen Quadrate sind aber auf derselben Seite. Sie liegen dann übereinander, und unten ist ein Loch."]] }]);

{
  const V = [[1, 1], [7, 1], [4, 6]], H = V.map(([c, r]) => [c + 2, r + 2]), N = "DEF", Z = (n, wo, linien, o) => ({ von: V[n], ziel: H[n], linien, frage: `Die Kante beginnt am lila Punkt ${wo}. Tipp an, wo sie hinten endet.`, fehler: (dc, dr) => nachHinten(4, dc, dr), hilfen: hintenHilfe(4), ...o });
  punkteSetzen("a-p1", $("p1"), { sp: 11, ze: 9, wort: "Kante", grund: (B, G) => B.add(el("polygon", { points: punkte(V.map(p => G(...p))), fill: HOCH, "fill-opacity": .18, stroke: TINTE, "stroke-width": 5, "stroke-linejoin": "round" })),
    liste: [Z(1, "rechts unten", [[V[1], H[1]]], { gut: "4 Kästchen in echt, also 2 Kästchen schräg." }), Z(2, "oben", [[V[2], H[2]], [H[1], H[2]]], { gut: "Das hintere Dreieck ist genauso groß wie das vordere." }), Z(0, "links unten", [[V[0], H[0], 1], [H[0], H[1], 1], [H[0], H[2], 1]])], ok: "Das Zelt steht. Die drei Kanten bei der Ecke hinten links sind verdeckt." });
}

{
  const A = [1, 1], C = [9, 3], D = [3, 3], Bb = [7, 1], M = [5, 2], S = [5, 7];
  punkteSetzen("a-y1", $("y1"), { sp: 11, ze: 8, grund: (B, G) => { B.add(el("polygon", { points: punkte([A, Bb, C, D].map(p => G(...p))), fill: BREIT, opacity: .13 })); B.strich(G(...A), G(...Bb)); B.strich(G(...Bb), G(...C)); B.strich(G(...A), G(...D), TINTE, 3.5, HINTEN); B.strich(G(...D), G(...C), TINTE, 3.5, HINTEN); namenAn(B, { A: G(...A), B: G(...Bb), C: G(...C), D: G(...D) }, ["A", "B", "C", "D"], { A: [-22, 18], B: [8, 30], C: [28, 2], D: [34, -20] }); },
    liste: [{ ziel: M, name: "M", dx: 0, dy: 34, linien: [[A, C, 1], [Bb, D, 1]], frage: "Wo ist die Mitte M vom Boden? Tipp sie an.", gut: "Dort schneiden sich die Diagonalen AC und BD. So findest du die Mitte auch ohne Kästchen.", fehler: (a, b, c, r) => c === 4 && r === 1 ? "Das ist die Mitte der Kante AB. Gesucht ist die Mitte vom ganzen Boden." : c === 4 && r === 2 ? "Fast. Der Boden ist nach rechts verschoben gezeichnet. Verbinde A mit C und B mit D." : r > 3 ? "M liegt auf dem Boden, im Rechteck ABCD." : null, sonst: "Verbinde in Gedanken A mit C und B mit D. Wo treffen sich die Linien?", hilfen: ["Zeichne in Gedanken zwei Linien: von A nach C und von B nach D.", "M ist der Punkt, in dem sich die Linien schneiden."] },
      { ziel: S, von: M, name: "S", dx: 0, dy: -20, farbe: HOCH, linien: [[M, S]], frage: "Die Spitze S liegt 5&nbsp;Kästchen über M. Tipp S an.", fehler: (dc, dr, c, r) => dc ? "Die Spitze ist genau über M. Geh nur nach oben, nicht zur Seite." : r === 6 ? "Du hast 5 Kästchen ab der Kante AB gezählt. Die Höhe beginnt aber bei M." : "Zähl ab M 5 Kästchen nach oben. Nach oben ist alles so lang wie in echt.", hilfen: ["Nach oben ist alles so lang wie in echt. Nichts wird halbiert.", "Geh vom lila Punkt aus 5 Kästchen nach oben."] }],
    ok: "Die Höhe MS steht senkrecht und ist so lang wie in echt. Jetzt verbindest du S mit allen vier Ecken. Die Kante DS liegt hinten, also gestrichelt.", ende: (B, G, v) => [[A], [Bb], [C], [D, 1]].forEach(([p, h], n) => { if (v > n / 4) B.strich(G(...S), misch(G(...S), G(...p), Math.min(v * 4 - n, 1)), TINTE, h ? 3.5 : 5, h ? HINTEN : {}); }) });
}

{
  const m = 66, P = schraeg(80, 432, m), K = pyramide(7, 4, 5), p = { O: [80, 432], X: [36, 432], Y: [690, 432] }; for (const n in K.e) p[n] = P(K.e[n]);
  heftAuftrag("a-y2", $("y2"), { p, h: 480, stufen: [
    { tu: "Zeichne waagrecht die Schrägbildachse. Miss darauf AB = 7&nbsp;cm ab.", sieh: "Vergleiche: AB liegt auf der Achse und ist so lang wie in echt.", linien: [["X", "Y", "a"], ["A", "B"]], texte: (B, p) => namenAn(B, p, ["A", "B"], { A: [-10, 28], B: [4, 28] }) },
    { tu: "BC und AD gehen nach hinten. Miss bei A und bei B den Winkel 45° ab. Wie lang zeichnest du sie bei q = 0,5?", sieh: "Vergleiche: 4&nbsp;·&nbsp;0,5 = 2, also 2&nbsp;cm lang. AD ist verdeckt, darum gestrichelt.", linien: [["B", "C"], ["A", "D", "h"]], texte: (B, p, n) => { namenAn(B, p, ["C", "D"], { C: [28, 0], D: [34, -18] }); if (n === 2) winkelAn(B, p.B, p.Y, p.C, "45°", "t-gross", BREIT, 44, 84); } },
    { tu: "Verbinde C und D.", sieh: "Vergleiche: CD ist so lang wie AB, 7&nbsp;cm. CD ist auch verdeckt.", linien: [["C", "D", "h"]] },
    { tu: "Zeichne dünn die Diagonalen AC und BD. Ihr Schnittpunkt ist M.", sieh: "Vergleiche: M liegt in der Mitte vom Boden, nicht über der Mitte von AB.", linien: [["A", "C", "d"], ["B", "D", "d"]], texte: (B, p) => B.text([p.M[0], p.M[1] + 28], "M") },
    { tu: "Zeichne von M aus die Höhe: senkrecht nach oben, 5&nbsp;cm.", sieh: "Vergleiche: Die Höhe beginnt bei M und wird nicht verkürzt.", linien: [["M", "S", "d"]], texte: (B, p) => B.text([p.S[0], p.S[1] - 24], "S") },
    { tu: "Verbinde S mit A, B, C und D.", sieh: "Vergleiche: SA, SB und SC sind durchgezogen, SD ist gestrichelt.", linien: [["S", "A"], ["S", "B"], ["S", "C"], ["S", "D", "h"]] }] },
    () => laengen($("y2"), [["AB = 7" + NB + "cm", 7, BREIT, "t-gross"], ["BC = 4" + NB + "cm", 4, TIEF, "t-z"], ["Höhe MS = 5" + NB + "cm", 5, HOCH, "t-klein"]], 80), "Drei Fehler kosten oft Punkte: BC in voller Länge gezeichnet, die Höhe nicht bei M begonnen, verdeckte Kanten vergessen. Schau dein Bild darauf durch.");
}

/* Raute von oben (u = 0) kippt ins Schrägbild (u = 1) */
function rautenbild(t, text = "") {
  const m = 66, B = bild($("y3"), 500), u = weich(t, 400, 1800), M = [350, 248], r = misch([0, 3], [1.5 * Math.cos(60 * GR), 1.5 * Math.sin(60 * GR)], u), p = { A: [M[0] - 4 * m, M[1]], C: [M[0] + 4 * m, M[1]], B: [M[0] - r[0] * m, M[1] + r[1] * m], D: [M[0] + r[0] * m, M[1] - r[1] * m], M };
  B.strich([24, M[1]], [696, M[1]], BREIT, 2.5, { "stroke-dasharray": "22 7 4 7" }); B.add(el("polygon", { points: punkte([p.A, p.B, p.C, p.D]), fill: BREIT, "fill-opacity": .12, stroke: TINTE, "stroke-width": 5, "stroke-linejoin": "round" })); B.strich(p.A, p.C, BREIT, 4); B.strich(p.B, p.D, TIEF, 5);
  namenAn(B, p, ["A", "B", "C", "D", "M"], { A: [-16, -26], C: [16, -26], B: [0, 30], D: [0, -26], M: [-24, -24] }); if (!u) { rechtw(B, M, p.C, p.B, 22); B.text([706, 30], "von oben", "", "end"); mass(B, M, p.D, p.A, "3" + NB + "cm", "t-z"); mass(B, M, p.B, p.A, "3" + NB + "cm", "t-z"); B.text([706, 476], "BM im Schrägbild: ?", "t-z", "end"); } else if (u === 1) { B.text([706, 30], "im Schrägbild", "", "end"); winkelAn(B, M, p.C, p.D, "60°", "t-z", TIEF, 42, 80); B.text([p.B[0] + 40, p.B[1] + 34], text, "t-z", "start"); }
}
rautenbild(0);
aufgabe($("a-y3-1"), { frage: "BM ist in echt 3&nbsp;cm lang, die Hälfte von BD. BM geht genau nach vorn. Wie lang zeichnest du BM im Schrägbild?", einheit: "cm", wert: 1.5, tol: .01, offen: true, ok: "3&nbsp;·&nbsp;0,5 = 1,5. Auch nach vorn gilt: schräg und mal q. Genauso lang wird MD nach hinten.", fehler: [{ wert: 3, text: "3&nbsp;cm sind es in echt. BM liegt nicht auf der Achse, also nimmst du mal q." }, { wert: 6, text: "6&nbsp;cm ist die ganze Diagonale BD in echt. Gesucht ist BM im Schrägbild." }], sonst: "Nimm die echte Länge von BM mal q.", hilfen: ["BM ist in echt 3&nbsp;cm lang und q = 0,5.", "3&nbsp;·&nbsp;0,5 = 1,5."],
  dann: () => { bewegung($("y3"), 2600, t => rautenbild(t + .01, "BM = 1,5" + NB + "cm")); weiterKnopf("a-y3-1", "Ganze Pyramide ins Heft zeichnen", rauteHeft); } });
function rauteHeft() {
  laeufe.set($("y3"), 0); $("y3").closest(".rahmen").querySelector(".ecke")?.remove(); const m = 64, P = schraeg(94, 440, m, .5, 60), K = raute(8, 6, 6), p = { O: [94, 440], X: [40, 440], Y: [680, 440] }; for (const n in K.e) p[n] = P(K.e[n]);
  heftAuftrag("a-y3-2", $("y3"), { p, h: 575, stufen: [
    { tu: "Der Boden ist die Raute, die Höhe MS ist 6&nbsp;cm. Zeichne die Achse und darauf AC = 8&nbsp;cm. Markier die Mitte M.", sieh: "Vergleiche: AC liegt auf der Achse. Von A bis M sind es 4&nbsp;cm.", linien: [["X", "Y", "a"], ["A", "C", "d"]], texte: (B, p) => namenAn(B, p, ["A", "C", "M"], { A: [-14, 28], C: [14, 28], M: [22, 26] }) },
    { tu: "Miss bei M 60° ab. Zeichne nach hinten MD und nach vorn MB.", sieh: "Vergleiche: MD und MB sind je 1,5&nbsp;cm lang, zusammen eine gerade Linie.", linien: [["B", "D", "d"]], texte: (B, p) => namenAn(B, p, ["B", "D"], { B: [0, 30], D: [30, -14] }) },
    { tu: "Verbinde die vier Ecken zur Grundfläche. Was liegt hinten?", sieh: "Vergleiche: AB und BC liegen vorn. AD und DC liegen hinten, also gestrichelt.", linien: [["A", "B"], ["B", "C"], ["A", "D", "h"], ["D", "C", "h"]] },
    { tu: "Zeichne von M aus die Höhe: senkrecht nach oben, 6&nbsp;cm.", sieh: "Vergleiche: S liegt genau über M.", linien: [["M", "S", "d"]], texte: (B, p) => B.text([p.S[0], p.S[1] - 24], "S") },
    { tu: "Verbinde S mit allen vier Ecken.", sieh: "Vergleiche: SA, SB und SC sind durchgezogen, SD ist gestrichelt.", linien: [["S", "A"], ["S", "B"], ["S", "C"], ["S", "D", "h"]] }] },
    () => { rautenbild(9999, "BM = 1,5" + NB + "cm"); }, "Die Schritte sind immer gleich: Achse, Boden, Mitte M, Höhe, Spitze verbinden."); inSicht($("a-y3-2").querySelector("button"));
}

/* ---------- 6 Rechnen: Hilfsdreieck aus dem Körper lösen ---------- */
/* o: K, m, x, y, q, w, h0 (Bildhöhe ohne einzelnes Dreieck), h1 (mit). masse(B, p). drei: Ecken vom Hilfsdreieck. linien: [[X, Y, Farbe, gestrichelt]]. mehr(B, p): Winkel und so weiter.
   flach: { o: [x, y], z: { Ecke: [cm rechts, cm hoch] }, recht: Ecke, ecken: { … }, masse(B, f) }. los: null = kein einzelnes Dreieck, sonst 0 bis 1 */
function hilfsbild(svg, o, los = null) {
  const B = bild(svg, los === null ? o.h0 : o.h1), P = schraeg(o.x, o.y, o.m, o.q, o.w), seiten3 = [...o.drei || ""].map((n, i, a) => n + a[(i + 1) % 3]), p = koerper(B, P, o.K, { ecken: o.ecken, dick: 4.5, farbe: Object.fromEntries(seiten3.map(k => [[...k].sort().join(""), GRUEN])) }), kante = k => o.K.f.some(f => (f + f[0]).includes(k) || (f + f[0]).includes(k[1] + k[0])); // Körperkanten im Dreieck färbt koerper: Verdecktes bleibt gestrichelt
  if (o.drei) B.add(el("polygon", { points: punkte([...o.drei].map(n => p[n])), fill: GRUEN, "fill-opacity": .28 })); for (const k of seiten3) if (!kante(k)) B.strich(p[k[0]], p[k[1]], GRUEN, 4);
  for (const [X, Y, f, h] of o.linien || []) B.strich(p[X], p[Y], f, 5, h ? HINTEN : {}); for (const n of o.innen || []) B.text([p[n[0]][0] + n[1], p[n[0]][1] + n[2]], n[0]); o.masse?.(B, p); o.mehr?.(B, p);
  if (los !== null) { const F = o.flach, f = {}; for (const n in F.z) f[n] = [F.o[0] + F.z[n][0] * o.m, F.o[1] - F.z[n][1] * o.m]; wandert(B, [...o.drei].map(n => p[n]), [...o.drei].map(n => f[n]), los); if (los === 1) { const an = [...o.drei].filter(n => n !== F.recht); rechtw(B, f[F.recht], f[an[0]], f[an[1]], 22); namenAn(B, f, [...o.drei], F.ecken); F.masse(B, f); } }
  return p;
}
/* Das Dreieck kommt heraus und legt sich flach hin */
const herauslegen = (svg, o, ab = 500, ms = 1900) => bewegung(svg, ab + ms + 100, t => hilfsbild(svg, o, weich(t, ab, ms)));

/* 6.1 Bodendiagonale */
const bodenO = (t = "?", s = "BD") => ({ K: quader(8, 6, 5), m: 40, x: 120, y: 330, h0: 384, h1: 684, ecken: QECK, drei: "ABD", masse: (B, p) => { mass(B, p.A, p.B, p.E, "echt 8" + NB + "cm", "t-gross"); mass(B, p.B, p.C, p.E, "echt 6" + NB + "cm", "t-z"); }, flach: { o: [180, 634], z: { A: [0, 0], B: [8, 0], D: [0, 6] }, recht: "A", ecken: { A: [-22, 18], B: [24, 10], D: [-22, -8] }, masse: (B, f) => { mass(B, f.A, f.B, f.D, "8" + NB + "cm", "t-gross"); mass(B, f.A, f.D, f.B, "6" + NB + "cm", "t-z"); mass(B, f.B, f.D, f.A, `${s} = ${t}`, "t-h"); } } });
hilfsbild($("r1"), bodenO());
fragen("a-r1-0", [{ frage: "Bei welcher Ecke hat das Dreieck ABD in echt seinen rechten Winkel?", dann: () => herauslegen($("r1"), bodenO("?", "BD²")), antworten: [
  ["bei A", true, "Der Boden ist ein Rechteck, also ist bei A ein rechter Winkel. Im Bild sieht er schief aus. Darum zeichnen wir das Dreieck einzeln, in seiner echten Form."], ["bei B", false, "Bei B hat der ganze Boden einen rechten Winkel. BD teilt ihn aber. Im Dreieck ABD ist bei B nur ein Teil davon."], ["bei D", false, "Bei D hat der ganze Boden einen rechten Winkel. BD teilt ihn aber. Im Dreieck ABD ist bei D nur ein Teil davon."]] }],
  { offen: true, dann: () => schritte("a-r1", [{ frage: "Wie groß ist BD²?", einheit: "cm²", wert: 100, ok: "8² + 6² = 64 + 36 = 100. Das ist noch nicht die Länge.", dann: () => hilfsbild($("r1"), bodenO(), 1), fehler: [{ wert: 14, text: "Du hast 8 + 6 gerechnet. Bei Pythagoras rechnest du mit den Quadraten: 8² + 6²." }, { wert: 28, text: "Du hast 8² − 6² gerechnet. BD ist hier die längste Seite, also plus." }], sonst: "BD liegt gegenüber vom rechten Winkel. BD² = 8² + 6².", hilfen: ["Im Dreieck ABD ist bei A der rechte Winkel. BD liegt gegenüber und ist die längste Seite.", "Pythagoras: BD² = AB² + AD² = 8² + 6².", "64 + 36 = 100."] },
    { frage: "Wie lang ist BD in echt?", einheit: "cm", wert: 10, ok: "√100 = 10. Im Bild misst du für BD nur gut 6&nbsp;cm. Darum rechnen wir und messen nicht.", dann: () => hilfsbild($("r1"), bodenO("10" + NB + "cm"), 1), fehler: [{ wert: 50, text: "Du hast halbiert. Gesucht ist die Wurzel: Welche Zahl mal sich selbst ergibt 100?" }, { wert: 100, text: "100 ist BD². Welche Zahl mal sich selbst ergibt 100?" }, { wert: 6.2, tol: .11, text: "So lang ist BD im Bild. Gesucht ist die echte Länge." }], sonst: "Welche Zahl mal sich selbst ergibt 100?", hilfen: ["BD² = 100. Zieh die Wurzel.", "√100 = 10, denn 10&nbsp;·&nbsp;10 = 100."] }]) });

/* 6.2 Raumdiagonale in zwei Dreiecken */
const RAUM = { K: quader(12, 9, 8), m: 29, x: 120, y: 384, h0: 438, h1: 720, ecken: { ...QECK, D: [-14, -22] }, masse: (B, p) => { mass(B, p.A, p.B, p.E, "12" + NB + "cm", "t-gross"); mass(B, p.B, p.C, p.E, "9" + NB + "cm", "t-z"); mass(B, p.C, p.G, p.E, "8" + NB + "cm", "t-klein"); } };
const raumA = t => ({ ...RAUM, drei: "ABC", mehr: (B, p) => B.strich(p.A, p.G, GRUEN, 3, { "stroke-dasharray": "3 9" }), h1: 750, flach: { o: [170, 700], z: { A: [0, 0], B: [12, 0], C: [12, 9] }, recht: "B", ecken: { A: [-24, 10], B: [22, 16], C: [22, -8] }, masse: (B, f) => { mass(B, f.A, f.B, f.C, "12" + NB + "cm", "t-gross"); mass(B, f.B, f.C, f.A, "9" + NB + "cm", "t-z"); mass(B, f.A, f.C, f.B, "AC = " + t, "t-h"); } } });
const raumB = t => ({ ...RAUM, drei: "ACG", h1: 722, flach: { o: [130, 672], z: { A: [0, 0], C: [15, 0], G: [15, 8] }, recht: "C", ecken: { A: [-24, 10], C: [22, 16], G: [22, -8] }, masse: (B, f) => { mass(B, f.A, f.C, f.G, "15" + NB + "cm", "t-h"); mass(B, f.C, f.G, f.A, "8" + NB + "cm", "t-klein"); mass(B, f.A, f.G, f.C, "AG = " + t, "t-h"); } } });
hilfsbild($("r2"), raumA("?"), 1);
schritte("a-r2", [{ frage: "Erst das Dreieck ABC auf dem Boden. Bei B ist ein rechter Winkel. Wie lang ist AC?", einheit: "cm", wert: 15, ok: "12² + 9² = 144 + 81 = 225 und √225 = 15.", dann: () => herauslegen($("r2"), raumB("?")), fehler: [{ wert: 21, text: "Du hast 12 + 9 gerechnet. Das ist der Weg außen herum über B. Rechne mit den Quadraten." }, { wert: 225, text: "Das ist AC². Zieh noch die Wurzel." }, { wert: 7.94, tol: .06, text: "Du hast die Quadrate abgezogen. AC liegt gegenüber vom rechten Winkel, also plus." }], sonst: "Pythagoras im Dreieck ABC: AC² = 12² + 9².", hilfen: ["AC liegt gegenüber vom rechten Winkel bei B.", "AC² = 12² + 9² = 144 + 81 = 225.", "√225 = 15."] },
  { frage: "Jetzt das Dreieck ACG. CG steht senkrecht auf dem Boden, also ist bei C ein rechter Winkel. Wie lang ist AG?", einheit: "cm", wert: 17, ok: "15² + 8² = 225 + 64 = 289 und √289 = 17.", dann: () => hilfsbild($("r2"), raumB("17" + NB + "cm"), 1), fehler: [{ wert: 23, text: "Du hast 15 + 8 gerechnet. Rechne mit den Quadraten." }, { wert: 289, text: "Das ist AG². Zieh noch die Wurzel." }, { wert: 14.42, tol: .06, text: "Du hast mit 12 gerechnet. Unten im Dreieck ACG liegt AC, nicht AB." }, { wert: 12.69, tol: .06, text: "Du hast die Quadrate abgezogen. AG liegt gegenüber vom rechten Winkel, also plus." }], sonst: "Pythagoras im Dreieck ACG: AG² = 15² + 8².", hilfen: ["AG liegt gegenüber vom rechten Winkel bei C. Die anderen Seiten sind AC = 15&nbsp;cm und CG = 8&nbsp;cm.", "AG² = 15² + 8² = 225 + 64 = 289.", "√289 = 17."] }],
  { offen: true, dann: () => fragen("a-r2-3", [{ frage: "Der Stift ist 16&nbsp;cm lang und ganz dünn. Passt er in die Schachtel?", antworten: [["Ja, aber nur schräg von A nach G", true, "AG ist 17&nbsp;cm lang, also reicht der Platz. Flach auf dem Boden passt er nicht: AC ist nur 15&nbsp;cm lang."], ["Ja, er kann flach auf dem Boden liegen", false, "Der längste Platz auf dem Boden ist AC mit 15&nbsp;cm. Der Stift ist 16&nbsp;cm lang."], ["Nein", false, "Vergleiche 16&nbsp;cm mit der Raumdiagonale AG."]].map(([t, ...r]) => [t, ...r]) }]) });

/* 6.3 Höhe, Seitenhöhe, Seitenkante */
const spitzO = (stand, mn = "?", ns = "?") => ({ K: pyramide(10, 10, 12), m: 25, x: 50, y: 408, h0: 460, h1: 460, ecken: PECK, innen: [["M", -22, 22], ["N", 26, 8]], drei: stand ? "MNS" : null, linien: stand === 0 ? [["M", "S", HOCH], ["N", "S", GRUEN], ["C", "S", TIEF]] : stand === 1 ? [["M", "S", HOCH]] : [], mehr: (B, p) => { B.strich(p.A, p.C, TINTE, 2, { "stroke-dasharray": "4 7" }); B.strich(p.B, p.D, TINTE, 2, { "stroke-dasharray": "4 7" }); mass(B, p.A, p.B, p.S, "10" + NB + "cm", "t-gross"); },
  flach: { o: [500, 380], z: { M: [0, 0], N: [5, 0], S: [0, 12] }, recht: "M", ecken: { M: [-20, 20], N: [24, 12], S: [-4, -24] }, masse: (B, f) => { mass(B, f.M, f.N, f.S, mn, "t-gross"); mass(B, f.M, f.S, f.N, "12" + NB + "cm", "t-klein"); mass(B, f.N, f.S, f.M, ns, "t-h", 12); } } });
hilfsbild($("r3"), spitzO(0));
fragen("a-r3-0", [{ kopf: "Frage 1 von 2", frage: "Welche Strecke ist die Höhe der Pyramide?", antworten: [
  ["SM", true, "Die Höhe SM geht innen gerade nach unten zur Mitte."], ["SN", false, "SN liegt auf der schrägen Fläche BCS und ist geneigt. Gesucht ist die Strecke, die senkrecht auf dem Boden steht."], ["SC", false, "SC läuft schräg nach außen zur Ecke. Gesucht ist die Strecke, die senkrecht auf dem Boden steht."]] },
  { kopf: "Frage 2 von 2", frage: "Und wie heißen die beiden anderen?", dann: () => herauslegen($("r3"), spitzO(1, "?", "")), antworten: [
    ["SN ist die Seitenhöhe, SC die Seitenkante", true, "SN liegt mitten auf der Seitenfläche BCS. In SC treffen sich zwei Seitenflächen. Für SN zeichnen wir jetzt das Dreieck MNS einzeln."], ["SN ist die Seitenkante, SC die Seitenhöhe", false, "Andersherum: SC geht zur Ecke, dort treffen sich zwei Seitenflächen. SN liegt mitten auf einer Seitenfläche."]] }],
  { offen: true, dann: () => schritte("a-r3", [{ frage: "Der Boden ist ein Quadrat mit 10&nbsp;cm langen Seiten. Wie lang ist MN?", einheit: "cm", wert: 5, ok: "M ist die Mitte vom Boden. Bis zum Rand ist es die Hälfte von 10&nbsp;cm.", dann: () => hilfsbild($("r3"), spitzO(1, "5" + NB + "cm"), 1), fehler: [{ wert: 10, text: "10&nbsp;cm ist der Boden von einem Rand zum anderen. M liegt in der Mitte." }], sonst: "M ist die Mitte vom Boden. Wie weit ist es von dort bis zum Rand?", hilfen: ["Von einem Rand zum anderen sind es 10&nbsp;cm. MN geht nur von der Mitte bis zum Rand.", "10&nbsp;:&nbsp;2 = 5."] },
    { frage: "S liegt genau über M, die Höhe MS ist 12&nbsp;cm lang. Wie lang ist die Seitenhöhe NS?", einheit: "cm", wert: 13, ok: "5² + 12² = 25 + 144 = 169 und √169 = 13. Die Seitenhöhe ist länger als die Höhe, weil sie schräg liegt.", dann: () => hilfsbild($("r3"), spitzO(1, "5" + NB + "cm", "13" + NB + "cm"), 1), fehler: [{ wert: 15.62, tol: .06, text: "Du hast mit 10 gerechnet. Im Dreieck MNS ist die untere Seite MN, also 5&nbsp;cm." }, { wert: 17, text: "Du hast 5 + 12 gerechnet. Rechne mit den Quadraten." }, { wert: 169, text: "Das ist NS². Zieh noch die Wurzel." }, { wert: 13.93, tol: .06, text: "Das ist die Seitenkante CS. Gesucht ist NS, bis zur Mitte von BC." }, { wert: 10.91, tol: .06, text: "Du hast die Quadrate abgezogen. NS liegt gegenüber vom rechten Winkel bei M, also plus." }, { wert: 12, text: "12&nbsp;cm ist die Höhe MS. NS liegt schräg." }], sonst: "Pythagoras im Dreieck MNS: NS² = 5² + 12².", hilfen: ["Bei M ist der rechte Winkel. NS liegt gegenüber.", "NS² = 5² + 12² = 25 + 144 = 169.", "√169 = 13."] }]) });

/* 6.4 Neigungswinkel */
const neigO = (mc = "MC = ?", w = "?") => ({ K: pyramide(8, 6, 9), m: 33, x: 50, y: 388, h0: 440, h1: 440, ecken: PECK, innen: [["M", 20, 15]], drei: "MCS", linien: [["M", "S", HOCH]], mehr: (B, p) => { B.strich(p.A, p.C, TINTE, 2, { "stroke-dasharray": "4 7" }); winkelAn(B, p.C, p.M, p.S, "", "", GRUEN, 34); B.text([14, 26], "AC = 10" + NB + "cm", "", "start"); },
  flach: { o: [440, 360], z: { M: [0, 0], C: [5, 0], S: [0, 9] }, recht: "M", ecken: { M: [-20, 20], C: [24, 12], S: [-4, -24] }, masse: (B, f) => { mass(B, f.M, f.C, f.S, mc, "t-gross"); mass(B, f.M, f.S, f.C, "9" + NB + "cm", "t-klein"); winkelAn(B, f.C, f.M, f.S, w === "?" ? w : "", "t-h", GRUEN, 40, 66); if (w !== "?") B.text([f.C[0] + 6, f.C[1] - 44], w, "t-h", "start"); } } });
hilfsbild($("r4"), neigO(), 1);
schritte("a-r4", [{ frage: "Die Diagonale AC ist in echt 10&nbsp;cm lang. Wie lang ist MC?", einheit: "cm", wert: 5, ok: "M halbiert die Diagonale: 10&nbsp;:&nbsp;2 = 5.", dann: () => herauslegen($("r4"), neigO("5" + NB + "cm")), fehler: [{ wert: 10, text: "10&nbsp;cm ist die ganze Diagonale. MC ist nur ein Teil davon." }], sonst: "M ist die Mitte von AC.", hilfen: ["M ist die Mitte der Diagonale AC.", "10&nbsp;:&nbsp;2 = 5."] },
  { frage: "Die Höhe MS ist 9&nbsp;cm lang. Wie groß ist der Winkel MCS? Runde auf eine Stelle nach dem Komma.", einheit: "°", wert: 60.9, tol: .051, ok: "tan = Gegenkathete&nbsp;:&nbsp;Ankathete = 9&nbsp;:&nbsp;5 = 1,8. Die Taste tan⁻¹ gibt 60,9°.", dann: () => hilfsbild($("r4"), neigO("5" + NB + "cm", "60,9°"), 1), fehler: [{ wert: 61, tol: .01, text: "Fast. Runde auf eine Stelle nach dem Komma." }, { wert: 29.1, tol: .1, text: "Du hast 5&nbsp;:&nbsp;9 gerechnet. Das ist der Winkel oben bei S. Von C aus liegt MS gegenüber: 9&nbsp;:&nbsp;5." }, { wert: 42, tol: .1, text: "Du hast mit der ganzen Diagonale gerechnet. Im Dreieck MCS ist MC nur 5&nbsp;cm lang." }, { wert: 1.8, text: "1,8 ist der Tangens. Mit der Taste tan⁻¹ bekommst du den Winkel." }, { wert: 1.06, tol: .02, text: "Dein Taschenrechner rechnet nicht in Grad. Stell ihn auf D oder DEG." }, { wert: 67.7, tol: .1, text: "Dein Taschenrechner rechnet nicht in Grad. Stell ihn auf D oder DEG." }], sonst: "Von C aus liegt MS gegenüber, und MC liegt an. tan = Gegenkathete&nbsp;:&nbsp;Ankathete.", hilfen: ["Der rechte Winkel ist bei M. Von C aus ist MS = 9&nbsp;cm die Gegenkathete und MC = 5&nbsp;cm die Ankathete.", "tan = 9&nbsp;:&nbsp;5 = 1,8.", "tan⁻¹(1,8) = 60,945…, gerundet 60,9°."] }]);

/* ---------- 7 Üben ---------- */
const TRIPEL = [[4, 3, 5], [12, 5, 13], [15, 8, 17], [12, 16, 20], [9, 12, 15], [8, 15, 17]], RAUMQ = [[6, 3, 2], [7, 4, 4], [4, 4, 7], [6, 6, 7], [7, 6, 6], [5, 10, 10], [12, 3, 4]], QS = [.5, .5, .5, .6, .7], WS = [45, 45, 60], z1 = n => rund(n, 1), PLUS = "Du hast die Längen zusammengezählt. Bei Pythagoras rechnest du mit den Quadraten.", WURZEL = "Das ist das Quadrat. Zieh noch die Wurzel.";
const zz = n => zahl(n), nr2 = a => `${zz(a)}²`, wurz = s => `√${zz(s)} ${Number.isInteger(rund(Math.sqrt(s), 6)) ? "=" : "≈"} ${zz(z1(Math.sqrt(s)))}`;
/* So hoch, dass D und die obere Kante sich im Bild nicht in die Quere kommen */
const hoch = (b, q, w) => Math.ceil(b * q * Math.sin(w * GR) + 1.2 + Math.random());
const ARTEN = {
  bild() { const a = wuerfel([5, 6, 7]), b = wuerfel([6, 8, 10, 9]), q = wuerfel(QS), w = wuerfel(WS), h = hoch(b, q, w); return { K: quader(a, b, h), q, w, gegeben: `AB liegt auf der Schrägbildachse, q = ${zz(q)}, ω = ${w}°.`, bc: "echt " + cm(b), frage: `BC ist in echt ${cm(b)} lang. Wie lang zeichnest du BC?`, wert: b * q, ok: `${zz(b)}${NB}·${NB}${zz(q)} = ${zz(b * q)}.`, hilfen: ["BC geht nach hinten. Also: echte Länge mal q.", `${zz(b)}${NB}·${NB}${zz(q)} = ${zz(b * q)}.`], fehler: [[b, "So lang ist BC in echt. Nach hinten nimmst du die Länge mal q."], [b / q, "Du hast durch q geteilt. Von echt zum Bild rechnest du mal q."], [b / 2, `Hier ist q nicht 0,5, sondern ${zz(q)}.`]], sonst: "Länge im Bild = q · echte Länge." }; },
  echt() { const a = wuerfel([5, 6, 7]), b = wuerfel([5, 6, 7, 9, 10]), q = wuerfel(QS), w = wuerfel(WS), h = hoch(b, q, w); return { K: quader(a, b, h), q, w, gegeben: `AB liegt auf der Schrägbildachse, q = ${zz(q)}, ω = ${w}°.`, bc: "Bild " + cm(rund(b * q)), frage: `BC ist im Bild ${cm(rund(b * q))} lang. Wie lang ist BC in echt?`, wert: b, ok: `${zz(b * q)}${NB}:${NB}${zz(q)} = ${zz(b)}. Probe: ${zz(b)}${NB}·${NB}${zz(q)} = ${zz(b * q)}.`, hilfen: [`Setz ein: ${zz(b * q)} = ${zz(q)}${NB}·${NB}echte Länge.`, `Teile durch ${zz(q)}: ${zz(b * q)}${NB}:${NB}${zz(q)} = ${zz(b)}.`], fehler: [[b * q, "Das ist die Länge im Bild. In echt ist BC länger."], [b * q * q, "Du hast mal q gerechnet. Vom Bild zurück teilst du durch q."], [b * q * 2, `Hier ist q nicht 0,5, sondern ${zz(q)}.`]], sonst: "Länge im Bild = q · echte Länge." }; },
  q() { const a = wuerfel([5, 6, 7]), b = wuerfel([5, 6, 8, 10]), q = wuerfel([.4, .5, .6, .7, .75]), w = wuerfel(WS), h = hoch(b, q, w); return { K: quader(a, b, h), q, w, gegeben: `AB liegt auf der Schrägbildachse, ω = ${w}°.`, bc: "Bild " + cm(rund(b * q)), frage: `BC ist im Bild ${cm(rund(b * q))} lang, in echt ${cm(b)}. Wie groß ist q?`, einheit: "", wert: q, genau: true, ok: `${zz(b * q)}${NB}:${NB}${zz(b)} = ${zz(q)}.`, hilfen: [`Setz ein: ${zz(b * q)} = q${NB}·${NB}${zz(b)}.`, `Teile durch ${zz(b)}: ${zz(b * q)}${NB}:${NB}${zz(b)} = ${zz(q)}.`], fehler: [[1 / q, "Andersherum: Länge im Bild geteilt durch echte Länge."], [b - b * q, "Du hast abgezogen. q ist eine Zahl zum Malnehmen."], [.5, "q ist oft 0,5, hier aber nicht."]], sonst: "Länge im Bild = q · echte Länge." }; },
  wahr() { const a = wuerfel([5, 6, 7]), b = wuerfel([5, 6, 8]), q = wuerfel(QS), w = wuerfel(WS), h = hoch(b, q, w); return { K: quader(a, b, h), q, w, gegeben: `AB liegt auf der Schrägbildachse, q = ${zz(q)}, ω = ${w}°.`, linie: "CG", ae: "echt " + cm(h), frage: `Der Quader ist in echt ${cm(h)} hoch. Wie lang zeichnest du die Kante CG?`, wert: h, ok: `CG steht senkrecht. Darum zeichnest du sie so lang wie in echt: ${cm(h)}.`, hilfen: ["CG steht zwar hinten, geht aber nicht nach hinten. In welche Richtung geht CG?", `Senkrecht nach oben bleibt alles wie in echt, also ${cm(h)}.`], fehler: [[h * q, "Du hast mal q gerechnet. Das gilt nur für Strecken nach hinten. CG geht nach oben."], [h / q, "CG geht nach oben, nicht nach hinten. q brauchst du hier nicht."]], sonst: "In welche Richtung geht CG: nach hinten oder nach oben?" }; },
  boden(gef) { const [a, b] = gef ? wuerfel(TRIPEL.slice(0, 5)) : wuerfel([[7, 4], [9, 5], [8, 7], [10, 6], ...TRIPEL]), h = Math.max(hoch(b, .5, 45), Math.round(a * .55)), ac = Math.random() < .5, n = ac ? "AC" : "BD", s = a * a + b * b, dr = ac ? "ABC" : "ABD", bild = ac ? Math.hypot(a + b * .35355, b * .35355) : Math.hypot(a - b * .35355, b * .35355); return { K: quader(a, b, h), gegeben: "Der Körper ist ein Quader.", ab: cm(a), bc: cm(b), linie: n, drei: dr, gef, quad: s, frage: `Wie lang ist ${n} in echt?`, wert: Math.sqrt(s), ok: `${nr2(a)} + ${nr2(b)} = ${zz(s)} und ${wurz(s)}.`, hilfen: [`Nimm das Dreieck ${dr} auf dem Boden. In echt ist dort bei ${ac ? "B" : "A"} ein rechter Winkel${ac ? "" : `, und AD ist so lang wie BC, also ${cm(b)}`}.`, `${n}² = ${nr2(a)} + ${nr2(b)} = ${zz(a * a)} + ${zz(b * b)} = ${zz(s)}.`, wurz(s) + "."], fehler: [[a + b, PLUS], [s, WURZEL], [Math.sqrt(Math.abs(a * a - b * b)), `Du hast die Quadrate abgezogen. ${n} liegt gegenüber vom rechten Winkel, also plus.`], [bild, `So lang ist ${n} im Bild. Gesucht ist die echte Länge.`]], sonst: `Such auf dem Boden ein Dreieck mit rechtem Winkel, in dem ${n} vorkommt.` }; },
  raum() { const [a, b, h] = wuerfel([...RAUMQ, [8, 5, 6], [9, 6, 5], [7, 5, 4]]), g = a * a + b * b, s = g + h * h; return { K: quader(a, b, h), gegeben: "Der Körper ist ein Quader. AG ist die Raumdiagonale.", ab: cm(a), bc: cm(b), cg: cm(h), linie: "AG", drei: "ACG", frage: "Wie lang ist AG in echt?", wert: Math.sqrt(s), ok: `AC² = ${nr2(a)} + ${nr2(b)} = ${zz(g)}. AG² = ${zz(g)} + ${nr2(h)} = ${zz(s)} und ${wurz(s)}.`, hilfen: ["Zwei Dreiecke nacheinander: erst ABC auf dem Boden, dann ACG. Bei C ist in echt ein rechter Winkel.", `AC² = ${nr2(a)} + ${nr2(b)} = ${zz(g)}. Die Wurzel brauchst du noch nicht.`, `AG² = AC² + CG² = ${zz(g)} + ${zz(h * h)} = ${zz(s)}.`, wurz(s) + "."], fehler: [[Math.sqrt(g), "Das ist AC auf dem Boden. Jetzt kommt noch das Dreieck ACG."], [g, "Das ist AC². Jetzt kommt noch das Dreieck ACG."], [s, WURZEL], [a + b + h, PLUS], [Math.sqrt(a * a + h * h), "Du hast nur AB und die Höhe genommen. Unten im Dreieck ACG liegt AC."]], sonst: "Erst das Dreieck ABC auf dem Boden, dann das Dreieck ACG." }; },
  seitenhoehe() { const [x, h] = wuerfel([[3, 4], [4, 3], [6, 8], [8, 6], [9, 12], [4, 7], [3, 7], [5, 8]]), a = 2 * x, s = x * x + h * h; return { K: pyramide(a, a, h), gegeben: "Der Boden ist ein Quadrat, S liegt genau über seiner Mitte M. N ist die Mitte von BC.", ab: cm(a), ms: cm(h), linie: "NS", drei: "MNS", frage: "Wie lang ist die Seitenhöhe NS in echt?", wert: Math.sqrt(s), ok: `MN = ${zz(a)}${NB}:${NB}2 = ${zz(x)}. ${nr2(x)} + ${nr2(h)} = ${zz(s)} und ${wurz(s)}.`, hilfen: ["Nimm das Dreieck MNS. Bei M ist in echt ein rechter Winkel.", `MN ist die Hälfte vom Boden: ${zz(a)}${NB}:${NB}2 = ${zz(x)}.`, `NS² = ${nr2(x)} + ${nr2(h)} = ${zz(s)}.`, wurz(s) + "."], fehler: [[Math.hypot(a, h), "Du hast mit der ganzen Seite gerechnet. MN ist nur die Hälfte."], [h, "Das ist die Höhe MS. NS liegt schräg."], [x, "Das ist MN. Jetzt fehlt noch Pythagoras im Dreieck MNS."], [s, WURZEL], [x + h, PLUS], [Math.sqrt(2 * x * x + h * h), "Das ist die Seitenkante CS. Gesucht ist NS, bis zur Mitte von BC."]], sonst: "Im Dreieck MNS ist bei M ein rechter Winkel." }; },
  seitenkante() { const [x, h] = wuerfel([[3, 4], [6, 8], [8, 6], [9, 12], [4, 7], [5, 9], [6, 9]]), ac = 2 * x, a = ac * .8, b = ac * .6, s = x * x + h * h; return { K: pyramide(a, b, h), gegeben: `Der Boden ist ein Rechteck, S liegt genau über seiner Mitte M. Die Diagonale AC ist in echt ${cm(ac)} lang.`, ms: cm(h), acl: 1, linie: "CS", drei: "MCS", frage: "Wie lang ist die Seitenkante CS in echt?", wert: Math.sqrt(s), ok: `MC = ${zz(ac)}${NB}:${NB}2 = ${zz(x)}. ${nr2(x)} + ${nr2(h)} = ${zz(s)} und ${wurz(s)}.`, hilfen: ["Nimm das Dreieck MCS. Bei M ist in echt ein rechter Winkel.", `MC ist die halbe Diagonale: ${zz(ac)}${NB}:${NB}2 = ${zz(x)}.`, `CS² = ${nr2(x)} + ${nr2(h)} = ${zz(s)}.`, wurz(s) + "."], fehler: [[Math.hypot(ac, h), "Du hast mit der ganzen Diagonale gerechnet. MC ist nur die Hälfte."], [h, "Das ist die Höhe MS. CS liegt schräg."], [x, "Das ist MC. Jetzt fehlt noch Pythagoras im Dreieck MCS."], [s, WURZEL], [x + h, PLUS]], sonst: "Im Dreieck MCS ist bei M ein rechter Winkel." }; },
  hoehe() { const [x, h, n] = wuerfel([[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [9, 12, 15], [8, 15, 17]]), a = 2 * x; return { K: pyramide(a, a, h), gegeben: "Der Boden ist ein Quadrat, S liegt genau über seiner Mitte M. N ist die Mitte von BC.", ab: cm(a), ns: cm(n), linie: "MS", drei: "MNS", frage: "Wie hoch ist die Pyramide? Rechne MS aus.", wert: h, ok: `MN = ${zz(x)}. ${nr2(n)} − ${nr2(x)} = ${zz(h * h)} und √${zz(h * h)} = ${zz(h)}.`, hilfen: ["Nimm das Dreieck MNS. Bei M ist in echt ein rechter Winkel, NS ist die längste Seite.", `MN ist die Hälfte vom Boden: ${zz(x)}${NB}cm.`, `MS² = ${nr2(n)} − ${nr2(x)} = ${zz(n * n)} − ${zz(x * x)} = ${zz(h * h)}.`, `√${zz(h * h)} = ${zz(h)}.`], fehler: [[n, "Das ist die Seitenhöhe NS. Sie liegt schräg. Gesucht ist MS."], [Math.hypot(n, x), "Du hast die Quadrate zusammengezählt. NS ist aber schon die längste Seite, also minus."], [n - x, "Du hast die Längen abgezogen. Rechne mit den Quadraten."], [h * h, WURZEL], [Math.sqrt(Math.max(n * n - a * a, 0)), "Du hast mit der ganzen Seite gerechnet. MN ist nur die Hälfte."]], sonst: "Im Dreieck MNS ist bei M ein rechter Winkel, NS ist die längste Seite." }; },
  winkel() { const [x, h] = wuerfel([[3, 5], [4, 6], [4, 9], [6, 7], [5, 8], [6, 10], [3, 7]]), ac = 2 * x, v = Math.atan(h / x) / GR; return { K: pyramide(ac * .8, ac * .6, h), gegeben: `Für diese Aufgabe brauchst du den Tangens. Der Boden ist ein Rechteck, S liegt genau über seiner Mitte M. Die Diagonale AC ist in echt ${cm(ac)} lang.`, ms: cm(h), winkel: 1, linie: "CS", drei: "MCS", frage: "Wie groß ist der Winkel MCS in echt?", einheit: "°", wert: v, ok: `MC = ${zz(x)}. tan = ${zz(h)}${NB}:${NB}${zz(x)}, und tan⁻¹ gibt ${zz(z1(v))}°.`, hilfen: ["Nimm das Dreieck MCS. Der rechte Winkel ist bei M, der gesuchte Winkel bei C.", `MC ist die halbe Diagonale: ${zz(x)}${NB}cm. Von C aus ist MS die Gegenkathete und MC die Ankathete.`, `tan = ${zz(h)}${NB}:${NB}${zz(x)}. Die Taste tan⁻¹ gibt ${zz(z1(v))}°.`], fehler: [[90 - v, "Das ist der Winkel oben bei S. Von C aus liegt MS gegenüber."], [Math.atan(h / ac) / GR, "Du hast mit der ganzen Diagonale gerechnet. MC ist nur die Hälfte."], [h / x, "Das ist der Tangens. Mit der Taste tan⁻¹ bekommst du den Winkel."], [v * GR, "Dein Taschenrechner rechnet nicht in Grad. Stell ihn auf D oder DEG."]], sonst: "Im Dreieck MCS ist bei M ein rechter Winkel. Von C aus ist MS die Gegenkathete." }; }
};
/* Übungsbild: Maße an den sichtbaren Kanten, gesuchte Strecke grün mit „?“ */
function uebBild(A, geloestText = null) {
  const q = A.q || .5, w = A.w || 45, z = Object.values(A.K.e), R = schraeg(0, 0, 1, q, w), P0 = z.map(R), br = Math.max(...P0.map(p => p[0])), ho = -Math.min(...P0.map(p => p[1])), m = Math.min(430 / br, 330 / ho), h = ho * m, oben = A.linie || A.winkel ? 44 : 0, B = bild($("s1"), h + 118 + oben), P = schraeg(70, h + 58 + oben, m, q, w), pyr = !!A.K.e.S, steil = A.linie === "AG" && A.K.e.E[1] > A.K.e.B[0]; // AG darf nicht durch D und F laufen
  const p = koerper(B, P, A.K, { dick: 4.5, ecken: pyr ? PECK : { ...QECK, D: steil ? [28, 22] : A.linie === "BD" || A.linie === "AG" || (!pyr && (A.K.e.B[0] - A.K.e.D[2] * q * Math.cos(w * GR)) * m < 120) ? [-16, -24] : QECK.D, F: steil ? [-20, -20] : QECK.F } });
  if (geloestText && A.drei) B.add(el("polygon", { points: punkte([...A.drei].map(n => p[n])), fill: GRUEN, opacity: .28 }));
  if (pyr) { for (const [X, Y] of ["AC", "BD"]) B.strich(p[X], p[Y], TINTE, 2, { "stroke-dasharray": "4 7" }); B.strich(p.M, p.S, HOCH, 4); B.text([p.M[0] - 4, p.M[1] + 27], "M"); if (A.linie === "NS" || A.ns) { B.strich(p.N, p.S, A.ns ? TIEF : GRUEN, 5); B.text([p.N[0] + 26, p.N[1] + 10], "N"); } }
  if (A.linie && !A.winkel) B.strich(p[A.linie[0]], p[A.linie[1]], GRUEN, 7); if (A.winkel) winkelAn(B, p.C, p.M, p.S, "", "", GRUEN, 32); const E = pyr ? p.S : p.E;
  if (A.ab) mass(B, p.A, p.B, E, A.ab, "t-gross"); if (A.bc) mass(B, p.B, p.C, E, A.bc, "t-z"); if (A.cg) mass(B, p.C, p.G, E, A.cg, "t-klein"); if (A.ae) mass(B, p.A, p.E, p.B, "", "");
  const fr = geloestText || "?"; // Maße im Inneren stehen in einer Zeile über dem Körper, damit keine Linie durch sie läuft
  const zeilen = []; if (A.ms) zeilen.push(["MS = " + A.ms, "t-klein"]); if (A.acl || A.winkel) zeilen.push(["AC = " + cm(Math.hypot(A.K.e.B[0], A.K.e.C[2])), ""]); if (A.ns) zeilen.push(["NS = " + A.ns, "t-z"]); if (A.ae) zeilen.push(["AE " + A.ae, "t-klein"]); if (A.linie || A.winkel) zeilen.push([(A.winkel ? "Winkel = " : A.linie + " = ") + fr, "t-h"]);
  let zx = 14; for (const [t, k] of zeilen) { B.text([zx, 26], t, k, "start"); zx += t.length * 17.5 + 34; }
}
const PLAN = ["bild", "boden", "echt"], ALLE = Object.keys(ARTEN);
let richtig = 0, nr = 0, letzte = "", stapel = [], soll = 0, uebZwei = null;
function ueben() {
  if (!stapel.length) stapel = ALLE.map(a => [Math.random(), a]).sort().map(a => a[1]).filter(a => a !== letzte);
  const art = PLAN[nr] || stapel.pop(), leicht = nr < 3; letzte = art; nr++; uebZwei = null;
  let A, v = 0; do { A = ARTEN[art](leicht); uebBild(A, "88,8" + NB + "cm"); } while (zuEng($("s1")) && ++v < 60); // Zahlen neu würfeln, bis keine Beschriftung drängelt
  uebBild(A); $("s1").setAttribute("aria-label", `Schrägbild von ${A.K.e.S ? "einer Pyramide" : "einem Quader"}. ${A.gegeben} ${[["AB", A.ab], ["BC", A.bc], ["CG", A.cg], ["AE", A.ae], ["MS", A.ms], ["NS", A.ns]].filter(x => x[1]).map(x => x.join(" ")).join(", ")}. ${A.frage}`);
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = A.gegeben;
  const einheit = A.einheit ?? "cm", l = A.genau ? A.wert : z1(A.wert), glatt = A.genau || Math.abs(l - A.wert) < 1e-9, fehler = A.fehler.filter(([w], j) => Math.abs(w - A.wert) > (A.genau ? .02 : .15) && !A.fehler.slice(0, j).some(([v]) => Math.abs(v - w) < .11)).map(([wert, text]) => ({ wert, text, tol: A.genau ? .011 : .055 }));
  const lang = () => { soll = l; const hilfen = A.gef ? [`Zieh die Wurzel aus ${zz(A.quad)}.`, wurz(A.quad) + "."] : A.hilfen; aufgabe($("a-ueben"), { offen: true, einheit, wert: l, auch: A.genau ? l : A.wert, tol: A.genau ? .004 : .011, ok: A.ok, hilfen, fehler, frage: (A.gef ? '<span class="schritt">Schritt 2 von 2</span>' : "") + A.frage + (glatt ? "" : " Runde auf eine Stelle nach dem Komma."), sonst: n => Math.abs(n - A.wert) < .11 && !A.genau ? "Fast. Schau noch einmal auf das Runden." : A.sonst,
    dann: (v, stufe) => { uebBild(A, zz(l) + (einheit === "°" ? "°" : NB + einheit));
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } }); };
  if (!A.gef) return lang();
  soll = A.quad; uebZwei = l; const n = A.linie;
  aufgabe($("a-ueben"), { offen: true, einheit: "cm²", wert: A.quad, tol: .01, ok: "", hilfen: A.hilfen.slice(0, 2), fehler: fehler.filter(f => Math.abs(f.wert - A.quad) > .1), frage: `<span class="schritt">Schritt 1 von 2</span>Wie groß ist ${n}² in echt?`, sonst: A.sonst, dann: () => { uebZwei = null; $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${n}² = ${zz(A.quad)}.`; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
/* Geführte Aufgabe: Wer in Schritt 1 gleich die Länge eintippt, liegt nicht falsch. */
$("a-ueben").addEventListener("submit", e => {
  if (uebZwei === null) return; const f = $("a-ueben").querySelector("input"), x = uebZwei; if (!nahe(lies(f.value), x, .011)) return;
  e.preventDefault(); e.stopPropagation(); f.value = zahl(soll); const form = f.closest("form"); setTimeout(() => { form.requestSubmit(); const g = $("a-ueben").querySelector("input"); g.value = zahl(x); g.closest("form").requestSubmit(); });
}, true);
$("ueb-neu").onclick = () => { ueben(); $("s1").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
/* Leiste auf dem Boden vom Hocker, ab B. l: Länge in cm */
const LEISTE = 40 * Math.SQRT2, holzleiste = (B, b, d, l) => B.strich(b, mittel(b, d, l / LEISTE), "#c9883f", 13, { "stroke-linecap": "butt" });
{ const B = bild($("e1"), 470), p = koerper(B, schraeg(150, 415, 66), quader(4, 4, 4), { ecken: { ...QECK, D: [-20, -20] } }); B.strich(p.B, p.D, GRUEN, 7); mass(B, p.A, p.B, p.E, "40" + NB + "cm", "t-gross"); mass(B, p.B, p.C, p.E, "40" + NB + "cm", "t-z"); mass(B, p.C, p.G, p.E, "40" + NB + "cm", "t-klein"); }
erwisch([["Der Hocker ist ein Würfel. Jede Kante ist 40\u00a0cm lang.", "Diese Zeile stimmt. So soll der Hocker werden."], ["Ich zeichne ein Schrägbild mit q = 0,5. Vorn ist im Bild 1\u00a0cm so viel wie 10\u00a0cm in echt.", "Diese Zeile stimmt. Den Hocker darf er kleiner zeichnen, und für die vordere Fläche gilt das überall."], ["Im Bild messe ich für BD 2,9\u00a0cm. Also ist BD in echt 29\u00a0cm lang.", null], ["Ich säge die Leiste auf 29\u00a0cm.", "Zu kurz, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { tipp: "Welche Strecken darf man im Schrägbild messen, und welche nicht?", ok: "BD geht quer über den Boden, nicht in der vorderen Fläche. Solche Längen stimmen im Bild nicht. Du siehst es auch ohne Rechnen: 29\u00a0cm wäre kürzer als eine Kante, und BD geht quer durch das ganze Quadrat." });
const leisteO = (t, l) => ({ K: quader(4, 4, 4), m: 56, x: 170, y: 368, h0: 425, h1: 700, ecken: { ...QECK, D: [-20, -20] }, drei: "ABD", masse: (B, p) => { mass(B, p.A, p.B, p.E, "40" + NB + "cm", "t-gross"); mass(B, p.B, p.C, p.E, "40" + NB + "cm", "t-z"); }, mehr: (B, p) => holzleiste(B, p.B, p.D, l), flach: { o: [220, 655], z: { A: [0, 0], B: [4, 0], D: [0, 4] }, recht: "A", ecken: { A: [-22, 16], B: [24, 10], D: [-22, -4] }, masse: (B, f) => { holzleiste(B, f.B, f.D, l); mass(B, f.A, f.B, f.D, "40" + NB + "cm", "t-gross"); mass(B, f.A, f.D, f.B, "40" + NB + "cm", "t-z"); mass(B, f.B, f.D, f.A, t, "t-h"); } } });
hilfsbild($("e2"), { ...leisteO("", 29), drei: null, mehr: (B, p) => { B.strich(p.B, p.D, GRUEN, 4, { "stroke-dasharray": "3 9" }); holzleiste(B, p.B, p.D, 29); B.text([(p.D[0] + p.B[0]) / 2, p.D[1] - 40], "BD² = ?", "t-h"); } });
schritte("a-e2", [{ frage: "Rechne zuerst BD² mit Pythagoras. Wie groß ist BD²?", einheit: "cm²", wert: 3200, ok: "40² + 40² = 1600 + 1600 = 3200.", dann: () => herauslegen($("e2"), leisteO("BD = ?", 29)), fehler: [{ wert: 80, text: "Du hast 40 + 40 gerechnet. Rechne mit den Quadraten." }, { wert: 1600, text: "Das ist nur 40². Es gibt zwei Katheten: AB und AD." }, { wert: 160, text: "40² heißt 40&nbsp;·&nbsp;40, nicht 40&nbsp;·&nbsp;2." }, { wert: 841, text: "Du hast 29² gerechnet. 29&nbsp;cm ist die falsche Länge vom Professor." }], sonst: "Such auf dem Boden das Dreieck ABD. Bei A ist in echt ein rechter Winkel.", hilfen: ["Nimm das Dreieck ABD auf dem Boden. In echt ist bei A ein rechter Winkel, AB und AD sind je 40&nbsp;cm lang.", "BD² = 40² + 40².", "1600 + 1600 = 3200."] },
  { frage: "Wie lang muss die Leiste sein? Runde auf ganze Zentimeter.", einheit: "cm", wert: 57, auch: LEISTE, tol: .01, ok: "√3200 ≈ 56,6, gerundet 57. Die Leiste ist länger als eine Kante. Das passt, denn sie geht quer durch das ganze Quadrat.", dann: () => bewegung($("e2"), 2200, t => hilfsbild($("e2"), leisteO(t > 1900 ? "BD ≈ 57" + NB + "cm" : "", 29 + (LEISTE - 29) * weich(t, 400, 1500)), 1)), fehler: [{ wert: 56.6, tol: .04, text: "Das stimmt schon fast. Runde noch auf ganze Zentimeter." }, { wert: 56, text: "√3200 = 56,56… Die 5 hinter dem Komma rundet auf." }, { wert: 1600, text: "Du hast halbiert. Gesucht ist die Wurzel aus 3200." }, { wert: 29, text: "Das ist die Länge vom Professor. Sie ist zu kurz." }], sonst: "Zieh die Wurzel aus 3200.", hilfen: ["BD² = 3200. Zieh die Wurzel.", "√3200 = 56,56…, gerundet 57."] }]);
szeneHocker();

/* Der Professor schaut als Gast herein */
nachAntwort("a-z3", { gesicht: "verlegen", satz: "„Ich war bei 4 Kästchen schräg. Es wurde eine Truhe.“" });
nachHilfe("a-r2-2", { seite: "links" });
nachAntwort("a-e2-2", { gesicht: "stolz", satz: "„Die Leiste passt. Das Lineal lege ich weg.“" });
starten();

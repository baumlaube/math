"use strict";
/* Lektion Parallel und senkrecht. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Alle Punkte sind in Zentimetern gerechnet (auf der Matschkarte in Metern), y nach oben. Winkel in Grad, 0 = nach rechts, gegen den Uhrzeiger.
   Farben: gegebene Geraden blau, das Ergebnis grün, der Punkt P lila, wichtige Linien am Geodreieck und Gefragtes orange. */
const RAD = Math.PI / 180, OR = "var(--klein)", BL = "var(--gross)", GR = "var(--gut)", LI = "var(--z)", TX = "var(--text)", LE = "var(--leise)";
const KL = { [OR]: "t-klein", [BL]: "t-gross", [GR]: "t-h", [LI]: "t-z" };
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], minus = (a, b) => [a[0] - b[0], a[1] - b[1]], weite = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mitte = (a, b, u = .5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const rtg = w => [Math.cos(w * RAD), Math.sin(w * RAD)], nrm = w => rtg(w + 90), skalar = (a, b) => a[0] * b[0] + a[1] * b[1];
/* Gerade g = { p: Punkt darauf, w: Richtung }. ab: Abstand mit Vorzeichen (links von g plus), laengs: Stelle auf g, lot: Fußpunkt */
const ab = (q, g) => skalar(minus(q, g.p), nrm(g.w)), laengs = (q, g) => skalar(minus(q, g.p), rtg(g.w)), stelle = (g, s) => plus(g.p, rtg(g.w), s), lot = (q, g) => stelle(g, laengs(q, g));
const cm = (n, e = "cm") => zahl(n) + "\u00a0" + e;

/* ---------- Karte: x0 bis x1 Zentimeter passen in 720 Einheiten ---------- */
function karte(svg, [x0, x1, y0, y1]) {
  const m = 720 / (x1 - x0), h = Math.round((y1 - y0) * m), box = [x0, x1, y0, y1]; svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren();
  const eb = [0, 1, 2, 3, 4].map(() => svg.appendChild(el("g"))); // Flächen, Linien, Werkzeug, Punkte und Text, Greifflächen (bleiben beim Leeren stehen)
  return { m, h, svg, box, P: p => [(p[0] - x0) * m, (y1 - p[1]) * m], auf: (i, e) => (eb[i].append(e), e), leeren: () => eb.slice(0, 4).forEach(g => g.replaceChildren()), griffe: eb[4],
    zurueck: ev => { const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [q.x / m + x0, y1 - q.y / m]; } };
}
/* Karte, auf die alle Punkte passen. rand in Einheiten */
function passend(svg, ps, { rand = 60, hoch = 420 } = {}) {
  const xs = ps.map(p => p[0]), ys = ps.map(p => p[1]), x = [Math.min(...xs), Math.max(...xs)], y = [Math.min(...ys), Math.max(...ys)], m = Math.min((720 - 2 * rand) / (x[1] - x[0]), (hoch - 2 * rand) / (y[1] - y[0])), mx = (x[0] + x[1]) / 2;
  return karte(svg, [mx - 360 / m, mx + 360 / m, y[0] - rand / m, y[1] + rand / m]);
}
const str = (K, a, b, f = TX, n = 5, o = {}) => K.auf(o.eb ?? 1, linie(K.P(a), K.P(b), { stroke: f, "stroke-width": n, ...(o.dash ? { "stroke-dasharray": o.dash } : {}), ...(o.op !== undefined ? { opacity: o.op } : {}) }));
const txt = (K, p, t, f = TX, dx = 0, dy = 0, anker) => { const q = K.P(p); return K.auf(3, schrift([q[0] + dx, q[1] + dy], t, KL[f] || "", anker)); };
/* Text neben einem Punkt, d Einheiten in Richtung w */
const nenn = (K, p, t, w, f = TX, d = 32) => { const u = rtg(w); return txt(K, p, t, f, u[0] * (d + Math.max(0, String(t).length - 1) * 8), -u[1] * d); };
const pkt = (K, p, t, w = 90, f = TX, r = 8) => { const q = K.P(p); const c = K.auf(3, el("circle", { cx: q[0], cy: q[1], r, fill: f })); if (t) nenn(K, p, t, w, f); return c; };
const gerade = (K, g, f = BL, t = "", s = 0, seite = -1, n = 5) => { const e = str(K, stelle(g, -60), stelle(g, 60), f, n); if (t) nenn(K, stelle(g, s), t, g.w + 90 * seite, f, 28); return e; };
const rechter = (K, s, w, f = TX, a = 24, op = 1) => { const r = a / K.m, u = rtg(w), v = nrm(w); K.auf(1, el("polyline", { points: punkte([plus(s, u, r), plus(plus(s, u, r), v, r), plus(s, v, r)].map(K.P)), fill: "none", stroke: f, "stroke-width": 3, opacity: op })); const c = K.P(plus(plus(s, u, r * .5), v, r * .5)); K.auf(1, el("circle", { cx: c[0], cy: c[1], r: 3.5, fill: f, opacity: op })); };
/* Länge mitten auf der Strecke, darunter ein Stück Papier */
const laenge = (K, a, b, t, f = TX, u = .5) => K.auf(3, aufLinie(K.P(mitte(a, b, u)), t, KL[f] || ""));
const flaeche = (K, ps, f, o = {}) => K.auf(0, el("polygon", { points: punkte(ps.map(K.P)), fill: f, ...o }));

/* Geodreieck: Nullpunkt o, lange Kante in Richtung w, der Körper liegt links davon. halb: halbe Kante in cm.
   mittel: Mittellinie. linien: Hilfslinien parallel zur Kante mit Zahl. skala: Zentimeter an der Kante. Gezeichnet wird nur, was die Aufgabe braucht. */
const griffAn = (halb, skala) => skala ? [halb - 2.7, 1.7] : [halb - .95, .42]; // bei Zahlen an der Kante sitzen die Griffe weiter innen
function malGeo(K, { o, w, halb = 4, mittel = false, linien = 0, skala = false, op = 1, griffe = false }) {
  if (op <= 0) return; const u = rtg(w), n = nrm(w), W = (x, y) => K.P(plus(plus(o, u, x), n, y)), g = K.auf(2, el("g", { opacity: op })), F = "var(--kante)", s = (a, b, f, d) => g.append(linie(a, b, { stroke: f, "stroke-width": d }));
  g.append(el("polygon", { points: punkte([W(-halb, 0), W(halb, 0), W(0, halb)]), fill: "#7cc6e2", "fill-opacity": .3, stroke: F, "stroke-width": 3, "stroke-linejoin": "round" })); s(W(-halb, 0), W(halb, 0), F, 6);
  const zahlAuf = (p, t, kl = "") => g.append(schrift(p, t, kl));
  if (mittel) s(W(0, 0), W(0, halb), OR, 5);
  for (let y = 1; y <= linien; y++) { s(W(-(halb - y) * .86, y), W((halb - y) * .86, y), OR, 4); zahlAuf(W(0, y), y, "t-klein"); }
  if (skala) for (let x = -Math.floor(halb - .4); x <= halb - .4; x += .5) { const ganz = x % 1 === 0; s(W(x, 0), W(x, ganz ? .24 : .14), F, ganz ? 3 : 2); if (ganz && halb - Math.abs(x) > .7) zahlAuf(W(x, .24 + 21 / K.m), Math.abs(x)); }
  if (griffe) for (const v of [-1, 1]) { const [gx, gy] = griffAn(halb, skala), c = W(v * gx, gy); g.append(el("circle", { cx: c[0], cy: c[1], r: 17, fill: "#1f6d8c" }), el("path", { d: `M${c[0] - 7} ${c[1] + 5}a8.5 8.5 0 1 1 14 0m-6 1h6v-7`, fill: "none", stroke: "#fff", "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" })); }
}
const malStift = (K, p) => { const q = K.P(p), g = K.auf(2, el("g", { transform: `translate(${q[0]} ${q[1]}) rotate(28)` })); g.append(linie([0, -14], [0, -84], { stroke: "#3b2c21", "stroke-width": 15, "stroke-linecap": "butt" }), linie([0, -16], [0, -82], { stroke: "#f2b91d", "stroke-width": 10, "stroke-linecap": "butt" }), el("path", { d: "M-7-15L0 0L7-15Z", fill: "#e8c79a", stroke: "#3b2c21", "stroke-width": 2 })); };

/* ---------- Rahmen für alle Aufgabenarten: Frage, Werkzeug, Hilfe, Antwort ---------- */
function kasten(id, frage, innen = "") {
  const ziel = $(id); ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  return { ziel, box, aus, q: s => box.querySelector(s), sag: (html, art = "hinweis") => { aus.className = "antwort " + art; aus.innerHTML = html ? `<p>${html}</p>` : ""; if (html) inSicht(aus); },
    gut: (html, offen) => { box.classList.add("geloest"); aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Richtig.</strong> ${html}</p>`; if (!offen) geloest(ziel, aus); inSicht(aus); } };
}
const spaeter = (id, f) => { f(); $(id).hidden = true; }; // schon bauen, aber noch nicht zeigen: So findet tools/pruefen.mjs die Aufgabe
const hilfeKnopf = `<button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>`;
function weiterKnopf(aus, t, los) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt weiter-frage"; w.textContent = t; w.onclick = los; aus.append(w); inSicht(aus); }
/* Mehrere Auswahlfragen hintereinander. liste: [{ frage, antworten: [[Text, stimmt, Rückmeldung]], bild, dann }] */
function fragen(id, liste, { offen = false, dann } = {}) {
  const los = i => {
    const f = liste[i]; f.bild?.(); const k = kasten(id, (liste.length > 1 ? `<span class="schritt">Frage ${i + 1} von ${liste.length}</span>` : "") + f.frage, '<div class="auswahl"></div>');
    for (const [t, stimmt, rueck] of f.antworten) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; k.q(".auswahl").append(b);
      b.onclick = () => { if (k.box.classList.contains("geloest")) return; if (!stimmt) return k.sag(rueck);
        const letzte = i === liste.length - 1; b.style.borderColor = "var(--gut)"; k.ziel.closest(".seite").querySelector(".rahmen").classList.add("klebt"); k.gut(rueck, offen || !letzte); f.dann?.();
        if (letzte) dann?.(); else weiterKnopf(k.aus, "Nächste Frage", () => { los(i + 1); k.ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); }); }; }
  };
  los(0);
}
/* Im Bild antippen. liste: [{ frage, bild: ({ da, falsch, fertig }) => K, ziele: [{ form: K => Element, name, ok, text }], ok, hilfen, dann }]. Alle Ziele mit ok müssen gefunden werden. */
function tippen(id, svg, liste, { offen = false, dann } = {}) {
  const los = i => {
    const f = liste[i], da = new Set(), soll = f.ziele.filter(z => z.ok).length, letzte = i === liste.length - 1; let fertig = false, stufe = 0;
    const k = kasten(id, (liste.length > 1 ? `<span class="schritt">Frage ${i + 1} von ${liste.length}</span>` : "") + f.frage, `<div class="knoepfe">${hilfeKnopf}</div>`), h = k.q(".hilfe");
    const malen = (falsch = -1, fokus = -1) => { const K = f.bild({ da, falsch, fertig }); if (fertig) return;
      f.ziele.forEach((z, n) => { const e = z.form(K); e.classList.add("ziel"); e.setAttribute("role", "button"); e.setAttribute("tabindex", "0"); e.setAttribute("aria-label", z.name + (da.has(n) ? ", gefunden" : "")); K.griffe.append(e);
        e.onclick = () => tipp(n); e.onkeydown = v => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); tipp(n, true); } }; if (n === fokus) e.focus({ preventScroll: true }); }); };
    const schluss = () => { fertig = true; h.parentNode.hidden = true; svg.closest(".rahmen").classList.add("klebt"); malen(); k.gut(f.ok, offen || !letzte); f.dann?.();
      if (letzte) dann?.(); else weiterKnopf(k.aus, "Nächste Frage", () => { los(i + 1); svg.closest(".rahmen").scrollIntoView({ block: "nearest" }); }); };
    function tipp(n, taste) { const z = f.ziele[n]; if (fertig || da.has(n)) return; if (!z.ok) { malen(n, taste ? n : -1); return k.sag(z.text); }
      da.add(n); if (da.size === soll) return schluss(); malen(-1, taste ? n : -1); k.sag(`<strong>Stimmt.</strong> ${z.text || ""} Es fehlt noch ${soll - da.size === 1 ? "1" : soll - da.size}.`, "ok"); }
    h.onclick = () => { if (stufe < f.hilfen.length) { k.sag(f.hilfen[stufe++]); if (stufe === f.hilfen.length) h.lastChild.textContent = "Zeig die Lösung"; return; } f.ziele.forEach((z, n) => z.ok && da.add(n)); schluss(); };
    malen();
  };
  los(0);
}
const dickeLinie = (a, b) => K => linie(K.P(a), K.P(b), { stroke: "#000", "stroke-opacity": 0, "stroke-width": 52, "stroke-linecap": "butt", "pointer-events": "stroke" });
/* Etwas im Bild verschieben, mit Finger oder Regler. bild(v, u) malt, griff(v) ist der Punkt zum Anfassen, wo(p) macht aus einem Punkt im Bild den Wert v.
   pruef(v): null = richtig, sonst Hinweistext. ohne pruef zählt jede Bewegung. */
function ziehen(id, svg, { frage, min, max, step, start, label, wert, bild, griff, wo, knopf, pruef, ok, hilfen = [], loesung, dann, offen = false, beim, kasten: box }) {
  const K = karte(svg, box), k = kasten(id, frage, `<label class="regler"><span class="neben">${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${start}"></label>${knopf ? `<div class="knoepfe"><button type="button" class="haupt">${symbol("check")}${knopf}</button>${hilfen.length ? hilfeKnopf : ""}</div>` : ""}`), r = k.q("input"), h = k.q(".hilfe"), kn = k.q(".haupt");
  let v = start, zu = false, stufe = 0; const c = griff && K.griffe.appendChild(el("circle", { r: 46, fill: "#000", "fill-opacity": 0, class: "fass" }));
  const malen = () => { K.leeren(); bild(K, v); r.setAttribute("aria-valuetext", wert(v)); if (c) { const q = K.P(griff(v)); c.setAttribute("cx", q[0]); c.setAttribute("cy", q[1]); } };
  const setz = n => { if (zu) return; v = Math.min(max, Math.max(min, Math.round(n / step) * step)); r.value = v; malen(); beim?.(v, fertig); };
  function fertig(text = ok, opt = {}) { zu = true; r.closest("label").hidden = true; kn && (kn.parentNode.hidden = true); c?.remove(); svg.closest(".rahmen").classList.add("klebt"); if (loesung !== undefined && !opt.lass) { v = loesung; malen(); } k.gut(text, offen); dann?.(K, v); }
  r.oninput = () => setz(+r.value);
  if (c) { let an = false; svg.addEventListener("pointerdown", e => { if (e.target !== c) return; an = true; try { svg.setPointerCapture(e.pointerId); } catch {} e.preventDefault(); }); svg.addEventListener("pointermove", e => { if (an && !zu) setz(wo(K.zurueck(e))); }); for (const n of ["pointerup", "pointercancel"]) svg.addEventListener(n, () => an = false); }
  if (kn) kn.onclick = () => { const t = pruef(v); t ? k.sag(t) : fertig(); };
  if (h) h.onclick = () => { k.sag(hilfen[stufe++]); if (stufe === hilfen.length) { h.hidden = true; if (loesung !== undefined) { v = loesung; r.value = v; malen(); } } };
  malen(); return { K, k, malen, wertJetzt: () => v };
}

/* ---------- Das Geodreieck zum Drehen und Schieben ----------
   c: { kasten, g, P, start: { o, w }, loes: { o, w }, art: "senk" | "par", abstand, dinge(K), geo: { mittel, linien, skala }, frage, knopf, ok, hilfen, ergebnis(K, u, Z), dann, offen }
   Dicht vor einer passenden Lage rastet es ein: an rechten Winkeln und Parallelen zu g, an P, auf g und auf ganzen Zentimetern. */
function geowerk(id, svg, c) {
  const K = karte(svg, c.kasten), halb = c.halb || 4, g = c.g, R = { o: [...c.start.o], w: c.start.w }; let Z = { ...R }, zu = false, stufe = 0;
  const knopf = (t, n, kl = "") => `<button type="button" class="${kl}" data-tu="${n}" aria-label="${{ l: "nach links drehen", r: "nach rechts drehen", x1: "nach links schieben", x2: "nach rechts schieben", y2: "nach oben schieben", y1: "nach unten schieben" }[n]}">${t}</button>`;
  const k = kasten(id, c.frage, `<p class="neben">Zieh das Geodreieck. Dreh es an den runden Griffen oder mit den Knöpfen.</p><div class="griffe">${knopf("↺", "l", "dreh")}${knopf("↻", "r", "dreh")}${knopf("←", "x1")}${knopf("→", "x2")}${knopf("↑", "y2")}${knopf("↓", "y1")}</div><div class="knoepfe"><button type="button" class="haupt">${symbol("pencil-simple")}${c.knopf || "Strich ziehen"}</button>${hilfeKnopf}</div><p class="nur-vorlesen" role="status"></p>`), h = k.q(".hilfe"), leise = k.q(".nur-vorlesen");
  svg.closest(".rahmen").classList.add("klebt"); svg.setAttribute("tabindex", "0");
  const rel = w => (((w - g.w) % 180) + 180) % 180;
  function fang({ o, w }, nah) {
    const d = (((w - g.w) % 90) + 90) % 90, dev = d > 45 ? d - 90 : d, recht = Math.abs(dev) < 2.01; if (recht) w -= dev;
    if (c.P) { const a = ab(c.P, { p: o, w }); if (Math.abs(a) < nah) o = plus(o, nrm(w), a); }
    if (recht) { const s = ab(o, g), quer = Math.abs(rel(w) - 90) < 1, zielS = quer || c.P ? 0 : Math.round(s); if (Math.abs(s - zielS) < nah && (quer || !c.P || Math.abs(s) < nah)) o = plus(o, nrm(g.w), zielS - s); }
    if (c.messen && recht && weite(o, c.P) < nah * 1.2) o = [...c.P]; // die 0 darf auch an P liegen
    return { o, w };
  }
  const auf = [el("polygon", { fill: "#000", "fill-opacity": 0, class: "fass" }), el("circle", { r: 40, fill: "#000", "fill-opacity": 0, class: "fass" }), el("circle", { r: 40, fill: "#000", "fill-opacity": 0, class: "fass" })]; K.griffe.append(...auf);
  const grund = () => { K.leeren(); gerade(K, g, BL, "g", c.nameBei ?? 4.6, c.nameSeite ?? -1); c.dinge?.(K); if (c.P) pkt(K, c.P, "P", c.messen ? Z.w - 90 : c.nachP ?? 90, LI, 10); };
  const W = (x, y) => K.P(plus(plus(Z.o, rtg(Z.w), x), nrm(Z.w), y));
  const malen = () => { grund(); malGeo(K, { ...Z, halb, ...c.geo, griffe: true }); auf[0].setAttribute("points", punkte([W(-halb, 0), W(halb, 0), W(0, halb)])); [-1, 1].forEach((v, i) => { const [gx, gy] = griffAn(halb, c.geo.skala), q = W(v * gx, gy); auf[i + 1].setAttribute("cx", q[0]); auf[i + 1].setAttribute("cy", q[1]); }); };
  const setz = (o, w, nah = .14) => { const [x0, x1, y0, y1] = K.box; R.o = [Math.min(x1 - .5, Math.max(x0 + .5, o[0])), Math.min(y1 - .5, Math.max(y0 + .5, o[1]))]; R.w = w; Z = fang(R, nah); malen(); };
  const sagWo = () => { const r = rel(Z.w), n = Math.round(Math.min(r, 180 - r)); leise.textContent = `Winkel zwischen g und der langen Kante: ${n} Grad.` + (c.P ? ` P ist ${zahl(Math.abs(ab(c.P, { p: Z.o, w: Z.w })), 1)} Zentimeter von der langen Kante weg.` : ` Die Mitte der langen Kante ist ${zahl(Math.abs(ab(Z.o, g)), 1)} Zentimeter von g weg.`); };
  const tu = n => { if (zu) return; const s = .25; if (n === "l") setz(Z.o, Z.w + 3, .18); if (n === "r") setz(Z.o, Z.w - 3, .18); if (n[0] === "x") setz([Z.o[0] + (n === "x2" ? s : -s), Z.o[1]], Z.w, .18); if (n[0] === "y") setz([Z.o[0], Z.o[1] + (n === "y2" ? s : -s)], Z.w, .18); sagWo(); };
  k.box.querySelectorAll("[data-tu]").forEach(b => { let uhr = null; const halt = () => { clearInterval(uhr); clearTimeout(uhr); uhr = null; }; b.onclick = () => tu(b.dataset.tu); b.oncontextmenu = e => e.preventDefault();
    b.onpointerdown = () => { halt(); uhr = setTimeout(() => uhr = setInterval(() => tu(b.dataset.tu), 60), 350); }; for (const n of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(n, halt); });
  svg.addEventListener("keydown", e => { const n = { ArrowLeft: "x1", ArrowRight: "x2", ArrowUp: "y2", ArrowDown: "y1", l: "l", L: "l", r: "r", R: "r" }[e.key]; if (n && !zu && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); tu(n); } });
  let zug = null; const winkel = (p, o) => Math.atan2(p[1] - o[1], p[0] - o[0]) / RAD;
  svg.addEventListener("pointerdown", e => { const i = auf.indexOf(e.target); if (i < 0 || zu) return; const p = K.zurueck(e); zug = i ? { art: "dreh", w: Z.w, a: winkel(p, Z.o), o: Z.o } : { art: "schieb", o: Z.o, p, w: Z.w }; try { svg.setPointerCapture(e.pointerId); } catch {} });
  svg.addEventListener("pointermove", e => { if (!zug || zu) return; const p = K.zurueck(e); zug.art === "dreh" ? setz(zug.o, zug.w + winkel(p, zug.o) - zug.a) : setz(plus(zug.o, minus(p, zug.p)), zug.w); });
  for (const n of ["pointerup", "pointercancel"]) svg.addEventListener(n, () => { if (zug) sagWo(); zug = null; });
  const linieGenug = q => Math.abs(laengs(q, { p: Z.o, w: Z.w })) <= halb;
  function pruef() {
    const r = rel(Z.w), par = r <= 2.1 || r >= 177.9, quer = Math.abs(r - 90) <= 2.1, dP = c.P ? Math.abs(ab(c.P, { p: Z.o, w: Z.w })) : 0, d = Math.abs(ab(Z.o, g));
    if (c.art === "senk") {
      if (par) return `${c.messen ? "Du misst" : "Der Strich entsteht"} an der langen Kante, nicht an der Mittellinie. Die lange Kante läuft aber gerade genauso wie g. Dreh weiter, bis die orange Mittellinie auf g liegt.`;
      if (!quer) return "Der rechte Winkel fehlt noch. Dreh weiter, bis die orange Mittellinie genau auf g liegt.";
      if (dP > .15) return "Der rechte Winkel stimmt. Aber die lange Kante geht an P vorbei. Schieb das Geodreieck, bis sie P berührt.";
      if (c.messen && Math.abs(ab(Z.o, g)) > .15 && weite(Z.o, c.P) > .15) return "Der rechte Winkel stimmt, und P liegt an der langen Kante. Schieb jetzt noch die 0 auf g, damit du ab 0 zählen kannst.";
      if (!linieGenug(c.P) || !linieGenug(lot(c.P, g))) return "Die Richtung stimmt. Schieb das Geodreieck noch, bis die orange Mittellinie auf g liegt. Sonst reicht die lange Kante nicht von g bis P.";
    } else {
      if (quer) return "Die lange Kante steht jetzt senkrecht auf g. Für eine Parallele muss sie genauso laufen wie g. Dreh weiter, bis die orangen Hilfslinien genauso laufen wie g.";
      if (!par) return "Die lange Kante läuft noch nicht genauso wie g. Dein Strich würde g irgendwo treffen. Dreh, bis die orangen Hilfslinien genauso laufen wie g.";
      if (c.P) { if (dP > .15) return "Die Richtung stimmt. Aber die lange Kante geht an P vorbei. Schieb das Geodreieck, bis sie P berührt. Dreh dabei nicht mehr."; if (!linieGenug(c.P)) return "Die Richtung stimmt. Schieb die lange Kante noch, bis sie P berührt."; }
      else if (d < .15) return "Jetzt liegt die lange Kante genau auf g. Der neue Strich soll 3\u00a0cm daneben liegen. Leg die Hilfslinie mit der 3 auf g.";
      else if (Math.abs(d - c.abstand) > .13) return `Die Richtung stimmt. Aber der Abstand zu g ist ungefähr ${cm(rund(d, 1))}. Welche Hilfslinie muss auf g liegen?`;
    }
    return null;
  }
  function genau() { const r = c.art === "senk" ? 90 : 0; let w = g.w + r; w += Math.round((Z.w - w) / 180) * 180; let o = Z.o; if (c.art === "senk") o = c.messen && weite(Z.o, c.P) < .16 ? [...c.P] : lot(c.P, g); else if (c.P) o = plus(o, nrm(w), ab(c.P, { p: o, w })); else o = plus(lot(o, g), nrm(g.w), c.abstand * Math.sign(ab(o, g))); Z = { o, w }; }
  function fertig() {
    zu = true; genau(); const um = c.okUm && ab(plus(Z.o, nrm(Z.w)), g) * ab(c.P, g) > 0 && Math.abs(ab(plus(Z.o, nrm(Z.w)), g)) > Math.abs(ab(c.P, g)); if (um) Z.w += 180; auf.forEach(e => e.remove()); svg.removeAttribute("tabindex"); k.q(".griffe").hidden = k.q(".knoepfe").hidden = k.q(".neben").hidden = true; const E = { ...Z }, a = plus(E.o, rtg(E.w), -halb + .15), b = plus(E.o, rtg(E.w), halb - .15), vor = c.vonP ? [c.P, lot(c.P, g)] : [a, b];
    k.gut(um ? c.okUm : c.ok, c.offen); bewegung(svg, c.bleibt ? 1500 : 2300, t => { const u = weich(t, 200, 1100), weg = c.bleibt ? 0 : weich(t, 1600, 600); grund(); malGeo(K, { ...E, halb, ...c.geo, op: 1 - .82 * weg }); if (u > 0) str(K, vor[0], mitte(vor[0], vor[1], u), GR, 7, { eb: 2 }); if (u > 0 && u < 1) malStift(K, mitte(vor[0], vor[1], u)); if (u === 1) c.ergebnis?.(K, E, [a, b]); });
    c.dann?.(E);
  }
  k.q(".haupt").onclick = () => { const t = pruef(); t ? k.sag(t) : fertig(); };
  h.onclick = () => { if (zu) return; if (stufe < c.hilfen.length) { k.sag(c.hilfen[stufe++]); if (stufe === c.hilfen.length) h.lastChild.textContent = "Zeig es mir"; return; }
    h.hidden = true; const von = { ...Z }, nach = c.loes; let t0 = null; const s = t => { if (zu) return; t0 ??= t; const u = ruhig ? 1 : weich(t - t0, 0, 1400); R.o = mitte(von.o, nach.o, u); R.w = von.w + (nach.w - von.w) * u; Z = { ...R }; malen(); if (u < 1) requestAnimationFrame(s); }; requestAnimationFrame(s); k.sag(c.gezeigt || "So liegt es richtig. Zieh jetzt den Strich."); };
  malen();
}

/* ---------- 1 Der Matsch: Karte von oben in Metern ----------
   Haustür T, der Straßenrand ist eine schräge Gerade. Senkrecht sind es 8 m, geradeaus nach oben 10 m. Jedes Brett ist 2 m lang. */
const TUER = [0, 0], RAND = { p: [-4.8, 6.4], w: Math.atan2(3, 4) / RAD }, QUER = RAND.w + 90, KARTE = [-12.6, 7.4, -1.9, 12.3];
const wegBis = s => { const f = stelle(RAND, s); return { f, l: weite(TUER, f), w: Math.atan2(f[1], f[0]) / RAD }; };
/* bretter: [[Richtung, wie viele, auch halbe]], prof: [Haltung, Punkt, eingesunken], fahne: Stelle am Straßenrand, schuhe: Punkt */
function matsch(K, { bretter = [], prof = null, fahne = null, weg = null, schuhe = null, mass = false } = {}) {
  const n = nrm(RAND.w), a = stelle(RAND, -40), b = stelle(RAND, 40);
  flaeche(K, [[-20, -9], [20, -9], [20, 20], [-20, 20]], "#8cc36c"); flaeche(K, [a, b, plus(b, n, -40), plus(a, n, -40)], "#b98f61");
  for (const [x, y, r] of [[-9.5, 1.2, 1.1], [-5.6, 2.1, 1.3], [-1.9, 5.2, .9], [3, 3.2, 1.4], [4.9, 7.2, 1.2], [3.4, 9.8, .9], [-8.7, -.8, .9], [5.4, .3, 1]]) { const q = K.P([x, y]); K.auf(0, el("ellipse", { cx: q[0], cy: q[1], rx: r * K.m, ry: r * K.m * .42, fill: "#9c7348" })); }
  flaeche(K, [a, b, plus(b, n, 2.6), plus(a, n, 2.6)], "#8b8f99"); str(K, plus(a, n, 1.3), plus(b, n, 1.3), "#fff", 4, { eb: 0, dash: "26 22" }); str(K, a, b, "#fff", 6, { eb: 0 });
  { const q = K.P([-9.6, 2.8 + 1.65]), e = K.auf(0, schrift(q, "Straße")); e.setAttribute("transform", `rotate(${-RAND.w} ${q[0]} ${q[1]})`); e.style.fill = "#fff"; e.style.stroke = "#5a5e68"; }
  const h = K.P([-.7, 0]), hb = 4.9 * K.m; K.auf(0, el("rect", { x: h[0], y: h[1], width: hb, height: 90, fill: "#c9623a", stroke: "#7a3a20", "stroke-width": 4 })); K.auf(0, linie([h[0], h[1] + 38], [h[0] + hb, h[1] + 38], { stroke: "#7a3a20", "stroke-width": 4 })); K.auf(0, el("rect", { x: K.P([-.5, 0])[0], y: h[1] - 7, width: K.m, height: 16, fill: "#f2dfb4", stroke: "#5c3f20", "stroke-width": 4 }));
  { const e = txt(K, [1.75, 0], "Haustür", TX, 0, 50); e.style.fill = "#fff"; e.style.stroke = "#7a3a20"; }
  const dunkel = (e, f = "#24221f") => { e.style.fill = f; e.style.stroke = "#fff"; return e; };
  if (weg) { str(K, TUER, weg.f, "#8a1660", 6, { dash: weg.fest ? undefined : "12 12" }); }
  for (const [w, wie] of bretter) for (let i = 0; i < wie; i++) { const u = rtg(w), v = nrm(w), s = 2 * i + .06, e = 2 * (i + Math.min(wie - i, 1)) - .06, br = .27; if (e <= s) continue;
    flaeche(K, [plus(plus(TUER, u, s), v, br), plus(plus(TUER, u, e), v, br), plus(plus(TUER, u, e), v, -br), plus(plus(TUER, u, s), v, -br)], "#e2b678", { stroke: "#5c3f20", "stroke-width": 3 }); if (mass && wie - i >= 1) dunkel(txt(K, plus(TUER, u, 2 * i + 1), "2\u00a0m", TX, mass * 48 * Math.abs(v[0]), -mass * 48 * v[1] * Math.sign(v[0] || 1))); }
  if (schuhe) { const q = K.P(schuhe); K.auf(1, el("ellipse", { cx: q[0], cy: q[1] + 6, rx: 40, ry: 11, fill: "#8a6239" })); for (const x of [-17, 13]) K.auf(1, el("path", { d: `M${q[0] + x + 12} ${q[1] + 7}v-26h-12v13q-15 1-16 13z`, fill: "#37312e", stroke: "#fff", "stroke-width": 2.5, "stroke-linejoin": "round" })); }
  if (fahne !== null) { const q = K.P(stelle(RAND, fahne)); K.auf(3, linie(q, [q[0], q[1] - 62], { stroke: "#24221f", "stroke-width": 5 })); K.auf(3, el("path", { d: `M${q[0]} ${q[1] - 62}l42 14l-42 14z`, fill: "#8a1660", stroke: "#fff", "stroke-width": 2 })); K.auf(3, el("circle", { cx: q[0], cy: q[1], r: 9, fill: "#8a1660", stroke: "#fff", "stroke-width": 3 })); }
  if (prof) { const q = K.P(prof[1]), t = prof[2] || 0, g = K.auf(3, el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${q[0]} ${q[1] + t}) scale(.62)` })); g.innerHTML = profBild(prof[0]); if (prof[3]) g.querySelectorAll(".bein1>path:last-child,.bein2>path:last-child").forEach(e => e.remove()); // ohne Schuhe sieht man beide Socken
    if (t) K.auf(3, el("ellipse", { cx: q[0], cy: q[1] + t + 1, rx: 34, ry: 11, fill: "#8a6239" })); }
  return dunkel;
}
/* Denkblase: von der Haustür zur Straße. Welcher Weg ist am kürzesten, wie lang ist er? Alle Wege sehen gleich aus, sonst wäre es verraten */
const WEG_BLASE = { x: 96, y: 0, b: 590, h: 250, kopf: [466, 608], tief: 180 }, WEG_ENDE = { ...WEG_BLASE, kopf: [454, 314], tief: 0 };
const strasseKlein = g => { g.append(linie([206, 154], [374, 28], { stroke: "#8b8f99", "stroke-width": 30 }), linie([206, 154], [374, 28], { stroke: "#fff", "stroke-width": 4, "stroke-dasharray": "16 12" })); };
const tuerKlein = g => g.append(el("rect", { x: 318, y: 208, width: 64, height: 22, fill: "#c9623a", stroke: "#7a3a20", "stroke-width": 4 }));
const wieKurz = g => { strasseKlein(g); for (const p of [[350, 70], [282, 121], [232, 158]]) g.append(linie([350, 204], p, { stroke: "#8a1660", "stroke-width": 7, "stroke-dasharray": "13 9" })); tuerKlein(g); denkText(g, 530, 128, "? m", 92, DENKFRAGE); };
const geradeaus = g => { strasseKlein(g); for (const i of [0, 1, 2, 3]) g.append(el("rect", { x: 341, y: 173 - i * 34, width: 18, height: 32, fill: "#e2b678", stroke: "#5c3f20", "stroke-width": 3 })); tuerKlein(g); denkText(g, 520, 128, "4", 100, "#b84a00"); g.append(el("rect", { x: 566, y: 92, width: 20, height: 68, fill: "#e2b678", stroke: "#5c3f20", "stroke-width": 4 })); }; // sein Denkfehler: geradeaus ist am kürzesten, 4 Bretter reichen
async function szeneMatsch(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; }; blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Eine Karte von oben. Die Straße läuft schräg. In der Denkblase von Professor Daumen gehen mehrere Wege von der Haustür zur Straße, daneben steht ein Fragezeichen und Meter: Wie lang ist der kürzeste? Dann denkt er: geradeaus, mit 4 Brettern. Er legt 4 Bretter gerade nach oben durch den Matsch. Nach dem vierten Brett fehlt noch ein Stück. Er macht einen großen Schritt und bleibt mit den Schuhen im Matsch stecken. In der Denkblase steht wieder die Frage."></svg>';
  const [x0, x1, y0, y1] = KARTE, svg = ziel.firstChild, K = karte(svg, [x0, x1, y0, y1 + 7.6]), bild = o => { K.leeren(); matsch(K, o); }, R = 90, ende = () => bild({ bretter: [[R, 4]], prof: [["erschrickt", {}], [0, 8.75], 16], mass: 1 }), frage = () => denkBlase(svg, WEG_ENDE, wieKurz), schluss = "„Meine Schuhe bleiben wohl hier.“"; // oben mehr Platz für die Blase
  if (ruhig) { ende(); frage(); sag(schluss); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, u * ms); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  bild({ prof: [["steht", { arm: [40, 150] }], [0, .1]] }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, WEG_BLASE, wieKurz, geradeaus); if (alt()) return;
  sag("„Immer der Nase nach. Das ist bestimmt am kürzesten.“");
  for (let i = 0; i < 4; i++) { await lauf(300, u => bild({ bretter: [[R, i + u]], prof: [["steht", { arm: [60, 40], arm2: [40, 40] }], [0, Math.max(2 * i - .3, .1)]] })); if (alt()) return;
    await lauf(330, (u, t) => bild({ bretter: [[R, i + 1]], prof: [["steht", { schritt: t / 55 }], [0, Math.max(2 * i - .3, .1) + (2 * i + 1.7 - Math.max(2 * i - .3, .1)) * u]] })); if (alt()) return; }
  bild({ bretter: [[R, 4]], prof: [["steht", { gesicht: "verlegen" }], [0, 7.7]], mass: 1 }); sag("„Das waren alle vier. Dann eben ein großer Schritt.“"); await warte(1500); if (alt()) return;
  blase.hidden = true; await lauf(350, u => bild({ bretter: [[R, 4]], prof: ["geht", [0, 7.7 + 1.05 * u]], mass: 1 })); if (alt()) return;
  await lauf(600, u => bild({ bretter: [[R, 4]], prof: [["erschrickt", {}], [0, 8.75], 16 * u], mass: 1 })); if (alt()) return;
  ende(); sag(schluss); await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}
let fahne = null;
ziehen("a-d1", $("d1"), { kasten: KARTE, frage: "Zieh die Fahne im Bild oder schieb den Regler.", min: -6, max: 7, step: .1, start: 6.6, label: "Fahne am Straßenrand entlangschieben", wert: v => "Fahne steht am Straßenrand", offen: true,
  bild: (K, v) => { matsch(K, { fahne: v }); }, griff: v => plus(stelle(RAND, v), [0, .9]), wo: p => laengs(plus(p, [0, -.9]), RAND),
  beim: v => { fahne = v; const a = $("a-d1").querySelector(".antwort"); if (!a.textContent) { a.className = "antwort ok"; a.innerHTML = "<p>Deine Fahne steht. Du kannst sie noch verschieben. Am Ende siehst du, ob die 4 Bretter bis dahin reichen.</p>"; geloest($("a-d1"), a); } } });
beimZeigen["matsch-1"] = einmal(filmBuehne($("matsch-1"), szeneMatsch));

/* ---------- 2 Linien ---------- */
/* breit: so viele Zentimeter sind im Bild zu sehen. fett: Nummer der Linie. namen: wie viele Fachnamen schon dastehen */
function linienbild({ breit, namen = 0, falsch = -1 }) {
  const svg = $("l1"), K = karte(svg, [-6, 6, -2.9, 3.1]), m = 12 / breit, X = x => x * m, Y = (r, x) => r + x * m * .07; K.leeren();
  const nah = Math.min(Math.max((breit - 8) / 3, 0), 1);
  [[1.9, -4, 3], [.1, -4.2, 99], [-1.7, -99, 99]].forEach(([r, a, b], i) => { const f = i < namen ? GR : i === falsch ? OR : BL; str(K, [X(a), Y(r, a)], [X(b), Y(r, b)], f, 7);
    if (i === 0) for (const [x, n] of [[a, "A"], [b, "B"]]) pkt(K, [X(x), Y(r, x)], n, 90, f); if (i === 1) pkt(K, [X(a), Y(r, a)], "C", 90, f); if (i === 2 && nah > .5) txt(K, [5.2, Y(r, 5.2 / m)], "g", f, 0, -30);
    if (i < namen) txt(K, [-.6, Y(r, 0)], ["Strecke AB", "Strahl", "Gerade g"][i], GR, 0, i === 1 ? 36 : 36); });
  return K;
}
ziehen("a-l1z", $("l1"), { kasten: [-6, 6, -2.9, 3.1], frage: "Geh mit dem Regler weiter weg.", min: 4, max: 12, step: .1, start: 4, label: "links: nah dran, rechts: weiter weg", wert: v => `${zahl(v)} Zentimeter sind zu sehen`, bild: (K, v) => linienbild({ breit: v }), offen: true,
  beim: (v, fertig) => { if (v < 11.95) return; fertig(); $("a-l1z").hidden = true; $("l1-text").innerHTML = "Jetzt siehst du mehr. An den Punkten A, B und C hört eine Linie auf. Wo kein Punkt ist, läuft sie über den Bildrand hinaus und immer weiter. Die drei Linien haben drei Namen: <b>Strecke</b>, <b>Strahl</b> und <b>Gerade</b>.";
    $("l1").setAttribute("role", "group"); $("l1").setAttribute("aria-label", "Drei Linien. Die oberste beginnt bei A und hört bei B auf. Die mittlere beginnt bei C und läuft rechts aus dem Bild. Die unterste, g, läuft links und rechts aus dem Bild.");
    const Z = (n, s) => [[1.9, -4, 3, "obere Linie"], [.1, -4.2, 6, "mittlere Linie"], [-1.7, -6, 6, "untere Linie"]].map(([r, a, b, nn], i) => ({ name: nn, ok: i === n, text: s[i], form: dickeLinie([a, r + a * .07], [b, r + b * .07]) }));
    tippen("a-l1", $("l1"), [
      { frage: "Welche Linie hört auf beiden Seiten auf? Tipp sie an.", bild: z => linienbild({ breit: 12, namen: z.fertig ? 1 : 0, falsch: z.falsch }), ziele: Z(0, ["", "Bei C hört sie auf. Aber rechts läuft sie weiter, sogar aus dem Bild hinaus. Sie hat nur ein Ende.", "g läuft auf beiden Seiten aus dem Bild. Sie hat kein Ende."]), ok: "Sie beginnt bei A und endet bei B. So eine Linie heißt <b>Strecke</b> AB. Nur eine Strecke kann man messen.", hilfen: ["Such am Anfang und am Ende der Linie einen Punkt."] },
      { frage: "Welche Linie hört nur auf einer Seite auf? Tipp sie an.", bild: z => linienbild({ breit: 12, namen: z.fertig ? 2 : 1, falsch: z.falsch }), ziele: Z(1, ["AB hat zwei Enden: A und B.", "", "g hat gar kein Ende. Sie läuft links und rechts weiter."]), ok: "Sie beginnt bei C und läuft nach rechts immer weiter. So eine Linie heißt <b>Strahl</b>. Manche sagen Halbgerade. Denk an das Licht einer Taschenlampe.", hilfen: ["Eine Linie beginnt bei einem Punkt und läuft auf der anderen Seite aus dem Bild."] },
      { frage: "Welche Linie hört nirgends auf? Tipp sie an.", bild: z => linienbild({ breit: 12, namen: z.fertig ? 3 : 2, falsch: z.falsch }), ziele: Z(2, ["AB hat zwei Enden: A und B.", "Der Strahl hat ein Ende, bei C.", ""]), ok: "Sie läuft auf beiden Seiten immer weiter. So eine Linie heißt <b>Gerade</b>. Geraden bekommen einen kleinen Buchstaben, hier g. Auf Papier siehst du immer nur ein Stück davon.", hilfen: ["Eine Linie läuft links und rechts aus dem Bild."] }]); } });

/* ---------- 3 Senkrecht ---------- */
/* Papier aus vier Teilen rund um den Punkt S. a: 1 = obere Hälfte ist heruntergeklappt. b: 1 = linke Hälfte ist nach rechts geklappt. */
function papierbild(a, b, { spuren = false, winkel = 0 } = {}) {
  const K = karte($("f1"), [-6, 6, -3.9, 3.9]), dreh = 17, um = ([x, y]) => [x * Math.cos(dreh * RAD) - y * Math.sin(dreh * RAD), x * Math.sin(dreh * RAD) + y * Math.cos(dreh * RAD)];
  const T = [[[0, 0], [4.4, 0], [4.1, 1.3], [3.2, 2.1], [1.7, 2.3], [0, 2.9]], [[0, 0], [0, 2.9], [-1.6, 2.4], [-3, 2.5], [-4.3, 1.2], [-4.6, 0]], [[0, 0], [-4.6, 0], [-3.9, -1.5], [-2.4, -2], [-1.2, -2.9], [0, -2.6]], [[0, 0], [0, -2.6], [1.5, -2.9], [3.3, -2.2], [4.3, -1.1], [4.4, 0]]];
  const ky = Math.cos(a * Math.PI), kx = Math.cos(b * Math.PI), teil = (i, sx, sy) => flaeche(K, T[i].map(([x, y]) => um([x * sx, y * sy])), sx * sy < 0 ? "#e9d9b4" : "#f7efd9", { stroke: "#8a7a55", "stroke-width": 3, "stroke-linejoin": "round" });
  if (!a && !b) { flaeche(K, T.flatMap(z => z.slice(1)).map(um), "#f7efd9", { stroke: "#8a7a55", "stroke-width": 3, "stroke-linejoin": "round" }); } else {
  teil(3, 1, 1); if (b <= .5) teil(2, kx, 1); if (b > .5) { teil(0, 1, ky); teil(2, kx, 1); teil(1, kx, ky); } else { teil(0, 1, ky); teil(1, kx, ky); if (b > 0) teil(2, kx, 1), teil(1, kx, ky); } }
  const falte = (p, q, f = "#1259a8") => str(K, um(p), um(q), f, 5, spuren ? { dash: "14 9" } : {}), s = b > .5 ? 0 : 1;
  if (a > .98 || spuren) falte([spuren ? -4.6 : b > .5 ? 0 : -4.6 * Math.max(kx, 0), 0], [4.4, 0]); if (b > .98 || spuren) falte([0, spuren ? 2.9 : 0], [0, -2.6]);
  if (b > .98) rechter(K, [0, 0], dreh - 90, "#b84a00", 38); for (let i = 0; i < winkel; i++) rechter(K, [0, 0], dreh + 90 * i, "#b84a00", 34);
  if (spuren) { const e = pkt(K, [0, 0], "", 0, TX, 8); nenn(K, [0, 0], "S", dreh + 135, TX, winkel ? 66 : 34); e.style.fill = "#24221f"; K.svg.querySelectorAll("text").forEach(t => { t.style.fill = "#24221f"; t.style.stroke = "#f7efd9"; }); }
}
{ papierbild(0, 0); const S = [["Falte das Blatt einmal. Wo, ist egal.", "Einmal falten", t => papierbild(weich(t, 100, 1300), 0), "Die Faltkante ist jetzt eine ganz gerade Linie, auch ohne Lineal."],
    ["Falte noch einmal: Leg die gerade Kante genau auf sich selbst.", "Noch einmal falten", t => papierbild(1, weich(t, 100, 1300)), "An der Spitze ist jetzt ein <b>rechter Winkel</b>. So heißt eine ganz gerade Ecke wie am Heft. Im Bild zeigt ihn ein kleines Eck mit einem Punkt."],
    ["Klapp das Blatt wieder auf.", "Aufklappen", t => { const u = weich(t, 100, 1100), v = weich(t, 1200, 1100); papierbild(1 - v, 1 - u, { spuren: v === 1 }); }, ""]];
  const los = i => { const k = kasten("a-f1z", `<span class="schritt">Schritt ${i + 1} von 4</span>${S[i][0]}`, `<div class="knoepfe"><button type="button" class="haupt">${S[i][1]}</button></div>`);
    k.q(".haupt").onclick = () => { k.q(".knoepfe").hidden = true; bewegung($("f1"), 2400, S[i][2]); if (i < 2) { k.sag(S[i][3], "ok"); weiterKnopf(k.aus, "Weiter falten", () => los(i + 1)); } else { $("a-f1z").hidden = true; $("f1").setAttribute("aria-label", "Das aufgeklappte Blatt. Zwei gerade Faltlinien kreuzen sich im Punkt S."); zahlfrage(); } }; };
  const zahlfrage = () => aufgabe($("a-f1"), { frage: '<span class="schritt">Schritt 4 von 4</span>Die zwei Faltlinien kreuzen sich bei S. Wie viele rechte Winkel liegen rund um S?', einheit: "", wert: 4, tol: 0, ok: "Beim Falten lagen alle vier Ecken genau aufeinander. Also sind sie gleich groß: vier rechte Winkel. Heb die gefaltete Ecke auf, sie ist dein Werkzeug.", dann: () => papierbild(0, 0, { spuren: true, winkel: 4 }),
    fehler: [{ wert: 1, text: "Gefaltet hast du eine Ecke gesehen. Aufgeklappt sind es mehr. Zähl rund um S." }, { wert: 2, text: "Zwei Faltlinien, ja. Gefragt sind die Winkel zwischen ihnen. Zähl rund um S." }, { wert: 3, text: "Fast. Geh einmal ganz um S herum." }], sonst: "Zähl die Ecken rund um den Punkt S.", hilfen: ["Zwischen zwei Faltlinien liegt immer eine Ecke. Geh einmal um S herum.", "Oben rechts, oben links, unten links, unten rechts: Das sind 4."] });
  spaeter("a-f1", zahlfrage); los(0); }

const KREUZ = [{ c: [2.9, 5.6], w: 25, a: 90 }, { c: [9.1, 5.6], w: 0, a: 70 }, { c: [2.9, 1.9], w: 90, a: 63 }, { c: [9.1, 1.9], w: -38, a: 90 }];
const eckForm = w => { const n = 13, r = 1.45; return [[0, 0], ...Array.from({ length: n }, (_, j) => plus([0, 0], rtg(w + 90 * j / (n - 1)), r + (j % 2 && j < n - 1 ? .09 : 0)))]; };
/* Die gefaltete Ecke liegt in der Mitte. Man zieht sie auf eine Kreuzung oder tippt die Kreuzung an. Nah an einer Kreuzung dreht sie sich passend. */
let eckZug = null;
{ const svg = $("k1"), nah = q => KREUZ.findIndex(k => weite(q, k.c) < 1.7);
  svg.addEventListener("pointerdown", e => { const g = e.target.closest?.(".papierecke"); if (!g) return; e.preventDefault(); eckZug = { g, los: eckZug_K.zurueck(e) }; try { svg.setPointerCapture(e.pointerId); } catch {} });
  svg.addEventListener("pointermove", e => { if (!eckZug) return; const q = plus(eckZug.g.ort, minus(eckZug_K.zurueck(e), eckZug.los)), i = nah(q); eckZug.i = i; eckZug.g.stell(i < 0 ? q : KREUZ[i].c, i < 0 ? 0 : KREUZ[i].w); });
  for (const n of ["pointerup", "pointercancel"]) svg.addEventListener(n, () => { const z = eckZug; eckZug = null; if (!z) return; const ziel = n === "pointerup" && z.i >= 0 && svg.querySelector(`.ziel[aria-label^="Kreuzung ${z.i + 1}"]`); if (ziel) ziel.dispatchEvent(new MouseEvent("click")); if (z.g.isConnected) z.g.stell(z.g.ort, z.g.dreh); }); }
let eckZug_K;
function kreuzbild({ da, falsch, fertig }) {
  const K = eckZug_K = karte($("k1"), [0, 12, 0, 7.5]);
  if (!fertig) { const g = el("g", { class: "papierecke fass" }), f = el("polygon", { fill: "#e9d9b4", stroke: "#8a7a55", "stroke-width": 3 }); g.append(f); g.ort = falsch >= 0 ? KREUZ[falsch].c : [5.3, 3.35]; g.dreh = falsch >= 0 ? KREUZ[falsch].w : 0;
    g.stell = (o, w) => f.setAttribute("points", punkte(eckForm(w).map(p => K.P(plus(o, p))))); g.stell(g.ort, g.dreh); K.svg.append(g); if (falsch < 0) { txt(K, [6, 2.55], "deine", TX, 0, 0); txt(K, [6, 1.9], "Ecke", TX, 0, 0); } }
  KREUZ.forEach((k, i) => { if (da.has(i)) flaeche(K, eckForm(k.w).map(p => plus(k.c, p)), "#e9d9b4", { stroke: "#8a7a55", "stroke-width": 3 });
    for (const w of [k.w, k.w + k.a]) str(K, plus(k.c, rtg(w), -1.75), plus(k.c, rtg(w), 1.75), da.has(i) ? GR : BL, 5); if (da.has(i)) rechter(K, k.c, k.w, "#1d6b34"); const e = txt(K, [k.c[0], k.c[1]], i + 1, TX, [-120, -96, -112, -118][i], [-52, -62, -78, 84][i]); });
  return K;
}
tippen("a-k1", $("k1"), [{ frage: "An welchen zwei Kreuzungen passt deine gefaltete Ecke genau? Zieh sie dorthin oder tipp die Kreuzung an.", bild: kreuzbild, ziele: KREUZ.map((k, i) => ({ name: `Kreuzung ${i + 1}`, ok: k.a === 90, text: ["Die gefaltete Ecke passt genau.", "Hier liegt eine Linie zwar waagrecht. Aber die Ecke ist zu groß für den Platz zwischen den Linien.", "Hier geht eine Linie zwar gerade nach oben. Aber die Ecke ist zu groß für den Platz zwischen den Linien.", "Die gefaltete Ecke passt genau."][i], form: K => { const q = K.P(k.c); return el("circle", { cx: q[0], cy: q[1], r: 105, fill: "#000", "fill-opacity": 0 }); } })),
  ok: "Bei 1 und 4 passt die Ecke genau. Beide Kreuzungen liegen schräg im Bild. Das macht nichts: Es zählt nur der Winkel zwischen den zwei Linien.", hilfen: ["Dreh in Gedanken die Ecke von einem Heft. Zwischen welche Linien passt sie genau?", "Bei 2 ist der Platz für die Ecke zu schmal. Welche anderen bleiben?"] }]);

/* Hang: Der Baum wächst lotrecht, das Schild steht senkrecht auf dem Hang. dreh: das ganze Bild drehen */
const HANG = 24;
function hangbild({ da = new Set(), falsch = -1, dreh = 0, winkel = false } = {}) {
  const K = karte($("s1h"), [-6, 6, -3.3, 4.7]), D = p => { const a = dreh * RAD; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; }, g = { p: [0, -.6], w: HANG }, G = p => D(p).map((v, i) => v), auf = s => stelle(g, s), n = nrm(HANG), B = auf(-2.7), S = auf(1.9);
  flaeche(K, [[-20, -20], [20, -20], [20, 20], [-20, 20]], "#cdeafc"); flaeche(K, [auf(-30), auf(30), plus(auf(30), n, -30), plus(auf(-30), n, -30)].map(D), "#8cc36c"); str(K, D(auf(-30)), D(auf(30)), "#3f7a35", 6);
  const O = (x, y) => K.P(D(plus(B, [x, y]))), poly = (ps, f) => K.auf(1, el("polygon", { points: punkte(ps), fill: f }));
  poly([O(-.13, -.1), O(.13, -.1), O(.13, .8), O(-.13, .8)], "#7a4b2a"); for (const [u, s, b] of [[.6, 2, 1.05], [1.35, 2.75, .82], [2.1, 3.5, .58]]) poly([O(-b, u), O(0, s), O(b, u)], "#2f7d46");
  const q = (x, y) => K.P(D(plus(plus(S, rtg(HANG), x), n, y))); str(K, D(S), D(plus(S, n, 3)), "#7a4b2a", 12, { eb: 1 }); poly([q(-1, 1.95), q(1, 1.95), q(1, 3.05), q(-1, 3.05)], "#f2dfb4"); K.auf(1, el("polygon", { points: punkte([q(-1, 1.95), q(1, 1.95), q(1, 3.05), q(-1, 3.05)]), fill: "none", stroke: "#7a4b2a", "stroke-width": 4 }));
  { const c = q(0, 2.5), e = K.auf(3, schrift(c, "Matsch")); e.style.cssText = "fill:#7a4b2a;stroke:none;font-size:30px"; e.setAttribute("transform", `rotate(${-HANG - dreh} ${c[0]} ${c[1]})`); }
  if (winkel) { rechter(K, D(S), HANG + dreh, "#8a1660", 34); }
  if (falsch === 0) { const o = B; str(K, D(plus(o, [0, -.4])), D(plus(o, [0, 3.6])), "#b84a00", 5, { dash: "10 9" }); }
  return K;
}
tippen("a-hang", $("s1h"), [{ frage: "Was bildet mit dem Hang einen rechten Winkel: der Baum oder das Schild? Tipp es an.", bild: z => hangbild(z), hilfen: ["Halte in Gedanken deine gefaltete Ecke an den Hang. Woran liegt die andere Kante an?"], ziele: [
  { name: "Baum", ok: false, text: "Der Baum zeigt gerade nach oben. Aber der Hang ist schräg. Deine gefaltete Ecke passt nicht zwischen Baum und Hang.", form: K => { const B = stelle({ p: [0, -.6], w: HANG }, -2.7), q = K.P(plus(B, [0, 1.8])); return el("rect", { x: q[0] - 70, y: q[1] - 112, width: 140, height: 230, fill: "#000", "fill-opacity": 0 }); } },
  { name: "Schild", ok: true, form: K => { const S = stelle({ p: [0, -.6], w: HANG }, 1.9); return linie(K.P(S), K.P(plus(S, nrm(HANG), 3)), { stroke: "#000", "stroke-opacity": 0, "stroke-width": 120, "stroke-linecap": "butt", "pointer-events": "stroke" }); } }],
  ok: "Das Schild steht <b>senkrecht</b> auf dem Hang. In Mathe gehören dazu immer zwei Linien mit einem rechten Winkel. Viele sagen auch zum Baum „senkrecht“, weil er gerade nach oben zeigt. Das genaue Wort dafür ist <b>lotrecht</b>.",
  dann: () => bewegung($("s1h"), 3600, t => hangbild({ winkel: true, dreh: -HANG * weich(t, 700, 1500) })) }]);

/* Heft: Das Geodreieck wandert in Schritten. lagen: [{ o, w }], strich nach der letzten Lage */
/* messen: statt des Strichs wächst die Strecke von g bis P. ab: so weit rückt das Geodreieck am Ende vom Strich weg */
function heftFilm(id, { box, g, P, lagen, geo, halb = 4, nameBei = 4.6, fertig, nachP = 90, messen = false, ab: rueck = 0 }) {
  const svg = $(id), a0 = 900, d = 1700, ms = a0 + (lagen.length - 1) * d + 1600, Zl = lagen[lagen.length - 1];
  bewegung(svg, ms, t => { const K = karte(svg, box); let i = 0; while (i < lagen.length - 1 && t > a0 + i * d) i++; const u = i ? weich(t, a0 + (i - 1) * d, 1100) : 0, v = lagen[Math.max(i - 1, 0)], n = lagen[i], Z = i ? { o: mitte(v.o, n.o, u), w: v.w + (n.w - v.w) * u } : v, s = weich(t, a0 + (lagen.length - 1) * d, 1200);
    gerade(K, g, BL, "g", nameBei); const p = messen ? lot(P, g) : plus(Zl.o, rtg(Zl.w), -halb + .15), q = messen ? P : plus(Zl.o, rtg(Zl.w), halb - .15); malGeo(K, { ...Z, o: plus(Z.o, nrm(Z.w), rueck * weich(t, ms - 400, 300)), halb, ...geo }); if (s > 0) str(K, p, mitte(p, q, s), GR, 7, { eb: 2 }); if (s > 0 && s < 1 && !messen) malStift(K, mitte(p, q, s)); if (P) pkt(K, P, "P", nachP, LI, 10); if (s === 1) fertig(K, p, q);
    if (t < ms) txt(K, [box[0], box[3]], `Schritt ${s > 0 ? lagen.length : Math.max(i, 1)}`, TX, 200, 30); });
}
{ const g = { p: [6, 3.9], w: 12 }, P = stelle(g, 1.4), start = { o: [4.1, 5], w: 60 };
  const los = () => heftFilm("hs", { box: [0, 12, 0, 8.7], g, P, geo: { mittel: true }, ab: .22, lagen: [start, { o: stelle(g, -1.7), w: g.w - 90 + 180 }, { o: P, w: g.w + 90 }], nachP: -35, fertig: (K, p, q) => { nenn(K, q, "h", 12, GR, 30); rechter(K, P, g.w, GR); } }); beimZeigen["heft-s"] = einmal(los); }
$("heft-1").innerHTML = heftSchritte([["Dreh das Geodreieck. Die orange Mittellinie muss genau auf g liegen.", "Mittellinie auf g"], ["Schieb es an g entlang, bis die lange Kante den Punkt P berührt.", "lange Kante an P"], ["Zieh mit dem Stift einen Strich an der langen Kante. Das ist h. Zeichne das kleine Eck mit dem Punkt dazu: Hier ist ein rechter Winkel. Das Zeichen ⊥ heißt „ist senkrecht zu“.", "h ⊥ g"]]);

/* Das Geodreieck kennenlernen: lange Kante und Mittellinie antippen */
{ const halb = 5, o = [6, 1.2], bild = ({ da, falsch, fertig }, i) => { const K = karte($("g1"), [0, 12, 0, 7]); malGeo(K, { o, w: 0, halb, mittel: i > 0 }); const kante = i > 0 || fertig;
    if (i === 0 && falsch >= 0) str(K, falsch === 1 ? [1, 1.2] : [11, 1.2], [6, 6.2], LI, 8, { eb: 3 });
    if (kante) txt(K, [6, 1.2], "lange Kante", TX, 0, 44).style.fill = "var(--kante)"; if (i > 0 && !fertig) str(K, [6, 1.2], [6, 6.2], OR, 5); if (fertig && i) { rechter(K, o, 0, TX, 30); txt(K, [6, 3], "Mittellinie", OR, 14, 0, "start"); } return K; };
  const S = n => K => linie(...[[[1.6, 1.2], [10.4, 1.2]], [[1, 1.8], [5.4, 6.2]], [[11, 1.8], [6.6, 6.2]]][n].map(K.P), { stroke: "#000", "stroke-opacity": 0, "stroke-width": 60, "stroke-linecap": "butt", "pointer-events": "stroke" });
  tippen("a-geo", $("g1"), [
    { frage: "Tipp die längste Kante an.", bild: z => bild(z, 0), ziele: [{ name: "untere Kante", ok: true, form: S(0) }, { name: "linke Kante", text: "Diese Kante ist kürzer. Links und rechts sind zwei gleich lange. Such die dritte.", form: S(1) }, { name: "rechte Kante", text: "Diese Kante ist kürzer. Links und rechts sind zwei gleich lange. Such die dritte.", form: S(2) }], ok: "Das ist die <b class=\"blau\">lange Kante</b>. An ihr ziehst du später mit dem Stift alle Striche.", hilfen: ["Vergleiche die drei Kanten. Eine liegt unten."] },
    { frage: "Jetzt ist eine Linie dazugekommen: die orange <b class=\"t1\">Mittellinie</b>. Wo steht sie auf der langen Kante? Tipp die Stelle an.", bild: z => bild(z, 1), ziele: [[2.4, "links"], [6, "in der Mitte"], [9.6, "rechts"]].map(([x, n], i) => ({ name: "Stelle " + n, ok: i === 1, text: "Geh an der orangen Linie nach unten. Wo trifft sie die lange Kante?", form: K => { const q = K.P([x, 1.2]); return el("circle", { cx: q[0], cy: q[1], r: 80, fill: "#000", "fill-opacity": 0 }); } })), ok: "Sie trifft die lange Kante genau in der Mitte. Dort ist ein rechter Winkel. Darum hilft dir das Geodreieck beim Zeichnen: Liegt die Mittellinie auf einer Linie, dann steht die lange Kante senkrecht darauf.", hilfen: ["Folge der orangen Linie von oben nach unten."] }]); }

const GEO = { geo: { mittel: true } };
{ const g = { p: [6, 4], w: 33 }, P = stelle(g, -1.2); geowerk("a-z1", $("z1"), { ...GEO, kasten: [0, 12, 0, 8.4], g, P, art: "senk", nachP: -80, nameBei: 5, start: { o: [8.2, 2.3], w: 10 }, loes: { o: P, w: g.w + 90 }, frage: "Der Strich entsteht an der langen Kante. Er soll durch P gehen und senkrecht auf g stehen. Leg das Geodreieck so hin.",
  hilfen: ["Such am Geodreieck die orange Mittellinie. Sie muss auf g liegen.", "Dreh nach links, bis die Mittellinie genauso schräg liegt wie g. Dann schieb sie auf g und an g entlang bis P."], ok: "h ⊥ g. Die Gerade g liegt schräg, also liegt auch h schräg. Der rechte Winkel stimmt trotzdem.", ergebnis: (K, E, [a, b]) => { nenn(K, b[1] > a[1] ? b : a, "h", g.w, GR, 30); rechter(K, P, g.w, GR); } }); }
{ const g = { p: [6, 3.9], w: -21 }, P = plus(stelle(g, .9), nrm(g.w), 2.6); geowerk("a-z2", $("z2"), { ...GEO, kasten: [0, 12, 0, 9], g, P, art: "senk", nachP: 10, nameBei: -5, start: { o: [3.5, 5.2], w: -40 }, loes: { o: lot(P, g), w: g.w + 90 }, frage: "Der Strich entsteht wieder an der langen Kante. Er soll durch P gehen und senkrecht auf g stehen. Leg das Geodreieck so hin.",
  hilfen: ["Es geht genauso wie eben: die orange Mittellinie auf g, die lange Kante an P.", "Dreh zuerst, bis die Mittellinie genauso schräg liegt wie g. Dann schieb das Geodreieck an g entlang, bis die lange Kante P berührt."], ok: "h ⊥ g, und h geht durch P. Der Strich zeigt nicht gerade nach unten, denn g liegt schräg.", ergebnis: (K, E, [a, b]) => { nenn(K, b[1] > a[1] ? b : a, "h", 200, GR, 30); rechter(K, lot(P, g), g.w, GR); } }); }

/* ---------- 4 Abstand ---------- */
{ const g = { p: [6, 2.6], w: 17 }, P = plus(stelle(g, .5), nrm(g.w), 4), F0 = laengs(P, g), box = [0, 12, 0, 8], lg = s => weite(P, stelle(g, s));
  const bild = (K, v, o = {}) => { gerade(K, g, BL, "g", 5); const F = stelle(g, v); if (o.kreis) { const q = K.P(P); K.auf(0, el("circle", { cx: q[0], cy: q[1], r: o.kreis * K.m, fill: LI, "fill-opacity": .13, stroke: LI, "stroke-width": 3 })); } str(K, P, F, o.gut ? GR : OR, 6); pkt(K, P, "P", 90, LI, 10); pkt(K, F, "F", g.w - 90, TX, 11); laenge(K, P, F, cm(rund(lg(v), 1)), o.gut ? GR : OR, .5); if (o.gut) rechter(K, F, g.w, GR); };
  const erg = ziehen("a-w1a", $("w1"), { kasten: box, frage: "Schieb F, bis der Weg von P zu F so kurz wie möglich ist.", min: -5, max: 5, step: .1, start: -4, label: "F auf g verschieben", wert: v => `von P bis F ${cm(rund(lg(v), 1))}`, bild, griff: v => stelle(g, v), wo: p => laengs(p, g), knopf: "Kürzer geht es nicht", loesung: rund(F0, 1), offen: true,
    pruef: v => rund(lg(v), 1) <= 4 ? null : `Von P bis F sind es jetzt ${cm(rund(lg(v), 1))}. Es geht noch kürzer. Schieb F so lange weiter, wie die Zahl kleiner wird.`, hilfen: ["Schieb F langsam nach rechts und schau auf die Zahl. Wird sie wieder größer, warst du zu weit.", "Hier ist der Weg am kürzesten. Tipp jetzt auf „Kürzer geht es nicht“."], ok: "4\u00a0cm. Links und rechts davon wird die Strecke länger.",
    dann: K => fragen("a-w1b", [{ frage: "Schau auf den Punkt F. Welcher Winkel ist dort zwischen der Strecke und der Geraden g?", antworten: [["ein rechter Winkel", true, "Der kürzeste Weg steht senkrecht auf g. <b>Warum?</b> Der Kreis um P wird größer, bis er g zum ersten Mal berührt. Das passiert bei F. Alle anderen Punkte von g liegen weiter weg."], ["kleiner als ein rechter Winkel", false, "Denk an deine gefaltete Ecke. Halte in Gedanken eine Kante an g. Wo liegt die andere?"], ["größer als ein rechter Winkel", false, "Auf der einen Seite von F wäre er größer, auf der anderen kleiner. Schau: Sind beide Seiten bei F gleich?"]], dann: () => bewegung($("w1"), 3200, t => { K.leeren(); bild(K, F0, { gut: true, kreis: 4 * weich(t, 300, 2200) }); }) }]) }); }
{ const w = Math.atan2(2.8, 4.5) / RAD, g = { p: [0, 0], w }, P = plus([0, 0], nrm(w), 4.5), F = [-2.8, 0, 6], T = ["5,3\u00a0cm", "4,5\u00a0cm", "7,5\u00a0cm"], u = [.62, .5, .66];
  // Bei −2,8 + Drehung zeigt die linke Strecke genau nach unten: Das ist die Falle.
  const bild = ({ falsch, fertig }) => { const K = passend($("w2"), [P, ...F.map(s => stelle(g, s)), stelle(g, -4.2), stelle(g, 7.4)], { rand: 60, hoch: 450 }); gerade(K, g, BL, "g", 7.1); F.forEach((s, i) => { const f = fertig && i === 1 ? GR : falsch === i ? OR : TX; str(K, P, stelle(g, s), f, fertig && i === 1 ? 8 : 5); pkt(K, stelle(g, s), "", 0, TX, 7); }); F.forEach((s, i) => (fertig || falsch === i) && laenge(K, P, stelle(g, s), T[i], fertig && i === 1 ? GR : falsch === i ? OR : TX, u[i])); if (fertig) rechter(K, [0, 0], w, GR, 28); pkt(K, P, "P", 90, LI, 10); return K; };
  tippen("a-w2", $("w2"), [{ frage: "Drei Strecken gehen von P zu g. Tipp die Strecke an, die den Abstand zeigt.", bild, hilfen: ["Bei welcher Strecke passt unten an g deine gefaltete Ecke?", "Es ist auch die kürzeste von den drei Strecken. Sie ist in der Mitte."], ok: "Diese Strecke steht senkrecht auf g, und sie ist die kürzeste. Der Abstand ist 4,5\u00a0cm.", ziele: F.map((s, i) => ({ name: ["linke", "mittlere", "rechte"][i] + " Strecke", ok: i === 1, form: K => dickeLinie(mitte(P, stelle(g, s), .3), stelle(g, s))(K), text: ["Diese Strecke geht gerade nach unten. Aber g liegt schräg. Zwischen beiden ist kein rechter Winkel. Sie ist 5,3\u00a0cm lang, und es geht noch kürzer.", "", "Diese Strecke trifft g ganz schräg. Mit 7,5\u00a0cm ist sie die längste von den dreien."][i] })) }]); }
/* Vormachen: 2 cm ablesen */
{ const g = { p: [6, 3.6], w: -12 }, P = plus(stelle(g, .6), nrm(g.w), 2), F = lot(P, g), w = g.w - 90, los = () => heftFilm("hm", { box: [0, 12, 0, 8.4], g, P, geo: { mittel: true, skala: true }, halb: 4.6, messen: true, nachP: 170, nameBei: -5, lagen: [{ o: [7.6, 6.2], w: -150 }, { o: stelle(g, 2.6), w }, { o: F, w }], fertig: K => rechter(K, F, g.w + 90, GR) }); beimZeigen["heft-m"] = einmal(los); }
$("heft-3").innerHTML = heftSchritte([["Dreh das Geodreieck und leg die orange Mittellinie auf g. Dann liegt auch die 0 auf g.", "Mittellinie auf g"], ["Schieb es an g entlang, bis die lange Kante den Punkt P berührt.", "lange Kante an P"], ["Geh an der langen Kante von der 0 bis zu P. Welche Zahl steht bei P? Hier ist es die 2.", "Abstand: 2\u00a0cm"]]);
{ const g = { p: [6, 2.5], w: 24 }, P = plus(stelle(g, .4), nrm(g.w), 3.5), F = lot(P, g); geowerk("a-w3a", $("w3"), { geo: { mittel: true, skala: true }, halb: 5, kasten: [0, 12, 0, 9], g, P, art: "senk", nachP: 60, nameBei: 5, start: { o: [6.2, 7.6], w: 180 }, loes: { o: F, w: g.w + 90 }, bleibt: true, vonP: true, knopf: "So messe ich", messen: true, offen: true, gezeigt: "So liegt es richtig. Tipp jetzt auf „So messe ich“.",
  frage: '<span class="schritt">Schritt 1 von 2</span>Leg das Geodreieck so, dass du den Abstand von P zu g ablesen kannst.', hilfen: ["Der Abstand steht senkrecht auf g. Also gehört die orange Mittellinie auf g.", "Dreh zuerst, bis die Mittellinie genauso schräg liegt wie g. Schieb dann an g entlang, bis die lange Kante P berührt."], ok: "Die lange Kante steht senkrecht auf g und geht durch P. Ein Ende vom kürzesten Weg liegt genau bei der 0.",
  ergebnis: K => rechter(K, F, g.w + 180, GR), dann: E => lesen(weite(E.o, P) < .01) });
  const lesen = anP => { const wo = anP ? "g die lange Kante trifft" : "P liegt"; aufgabe($("a-w3b"), { frage: '<span class="schritt">Schritt 2 von 2</span>Lies ab: Wie groß ist der Abstand von P zu g?', einheit: "cm", wert: 3.5, tol: .1, ok: "Genau zwischen 3 und 4. Der Abstand ist 3,5\u00a0cm. Du hast ihn senkrecht zu g gemessen.", fehler: [{ wert: 3, text: "Es geht noch ein Stück über die 3 hinaus. Schau auf den kleinen Strich." }, { wert: 4, text: "Bis zur 4 geht es nicht ganz. Schau auf den kleinen Strich." }, { wert: 4.5, text: "Zähl von der 0 aus, nicht von der 1." }], sonst: `Fang bei der 0 an. Bei welchem Strich ist die Stelle, wo ${wo}?`, hilfen: [`Geh an der langen Kante von der 0 bis dorthin, wo ${wo}.`, "Die Stelle ist zwischen 3 und 4, genau in der Mitte.", "Das sind 3,5\u00a0cm."] }); }; spaeter("a-w3b", lesen); }

/* ---------- 5 Parallel ---------- */
/* Zwei Geraden, die sich erst 20 cm rechts vom Bild schneiden. weg: 0 = nah, 1 = weit weg */
function treffbild(weg) {
  const k = 1 + 2.9 * weg, xm = 5 + weg * 12.5, svg = $("p1"), K = karte(svg, [xm - 6 * k, xm + 6 * k, 1.5 - 3.4 * k, 1.5 + 3.4 * k]), g = { p: [0, 0], w: 4 }, a = plus(g.p, nrm(4), 3), b = plus(stelle(g, 10), nrm(4), 2), h = { p: a, w: Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD };
  gerade(K, g, BL, "", 0); gerade(K, h, BL, "", 0); for (const [s, l, t] of [[0, 3, "3\u00a0cm"], [10, 2, "2\u00a0cm"]]) { const f = stelle(g, s), o = plus(f, nrm(4), l); str(K, f, o, OR, 4); if (weg < .02) { rechter(K, f, s ? 94 : 4, OR, 18); laenge(K, f, o, t, OR); } }
  nenn(K, stelle(g, 5 * (1 - weg) - 2 * weg), "g", -86, BL, 28); nenn(K, stelle(h, 5 * (1 - weg) - 2 * weg), "h", 90, BL, 28);
  if (weg > .97) { const s = stelle(g, 30), q = K.P(s); K.auf(3, el("circle", { cx: q[0], cy: q[1], r: 24, fill: "none", stroke: LI, "stroke-width": 6 })); txt(K, s, "Hier!", LI, 0, 58); }
}
treffbild(0);
fragen("a-p1", [{ frage: "Links ist h 3\u00a0cm von g entfernt, rechts nur noch 2\u00a0cm. Schneiden sich g und h irgendwo?", antworten: [
  ["Ja, irgendwo rechts vom Bild", true, "h kommt nach rechts immer näher an g. Irgendwann bleibt nichts mehr übrig, dort schneiden sie sich. Dass sie sich im Bild nicht treffen, reicht also nicht."],
  ["Ja, irgendwo links vom Bild", false, "Nach links ist h immer weiter von g weg: erst 2\u00a0cm, dann 3\u00a0cm. Dort laufen sie auseinander."],
  ["Nein, nie", false, "Im Bild treffen sie sich nicht. Aber Geraden laufen außerhalb weiter. Vergleiche links und rechts: Kommt h näher an g?"]], dann: () => bewegung($("p1"), 3600, t => treffbild(weich(t, 400, 2600))) }]);

{ const g = { p: [1, 1.6], w: 7 }, box = [0, 12, 0, 7.2], L0 = 1, R0 = 9, hoch = (s, v) => 3 + (v - 3) * (s - L0) / (R0 - L0);
  const bild = (K, v, o = {}) => { gerade(K, g, BL, "g", 10.2); const H = s => plus(stelle(g, s), nrm(g.w), hoch(s, v)); str(K, plus(stelle(g, -6), nrm(g.w), hoch(-6, v)), plus(stelle(g, 16), nrm(g.w), hoch(16, v)), o.gut ? GR : BL, 5); nenn(K, H(10.2), "h", 97, o.gut ? GR : BL, 28);
    const mass = (s, t, f = OR) => { str(K, stelle(g, s), H(s), f, 5); rechter(K, stelle(g, s), g.w, f, 20); laenge(K, stelle(g, s), H(s), t, f); }; mass(L0, "3\u00a0cm"); mass(R0, cm(rund(hoch(R0, v), 1))); if (o.mitte) mass(5, o.mitte, o.mitte === "?" ? LI : GR); };
  ziehen("a-p2a", $("p2"), { kasten: box, frage: "Dreh h so, dass sich g und h nie treffen.", min: 1, max: 4.6, step: .1, start: 1.4, label: "h drehen", wert: v => `rechts ist h ${cm(rund(v, 1))} von g entfernt`, bild, griff: v => plus(stelle(g, R0), nrm(g.w), v), wo: p => ab(p, g), knopf: "Jetzt treffen sie sich nie", loesung: 3, offen: true,
    pruef: v => Math.abs(v - 3) < .01 ? null : v < 3 ? `Rechts sind es nur ${cm(rund(v, 1))}, links 3\u00a0cm. g und h kommen sich nach rechts immer näher und treffen sich dort.` : `Rechts sind es ${cm(rund(v, 1))}, links nur 3\u00a0cm. g und h kommen sich nach links immer näher und treffen sich dort.`, hilfen: ["Links sind es 3\u00a0cm. Wie viel müssen es rechts sein, damit sie sich nirgends näher kommen?", "Rechts müssen es auch 3\u00a0cm sein. Tipp jetzt auf den Knopf."],
    ok: 'Links und rechts sind es 3\u00a0cm. Solche Geraden heißen <b>parallel</b>. Man schreibt: <b class="ganz">g ∥ h</b>, gelesen „g ist parallel zu h“.', dann: K => { karteP2 = K; neu({ mitte: "?" }); frage(); } });
  let karteP2 = null; const neu = o => { if (!karteP2) return; karteP2.leeren(); bild(karteP2, 3, { gut: true, ...o }); }, frage = () => {
      aufgabe($("a-p2b"), { frage: "g und h sind jetzt parallel. Wie groß ist ihr Abstand in der Mitte, beim Fragezeichen?", einheit: "cm", wert: 3, tol: .01, dann: () => neu({ mitte: "3\u00a0cm" }), ok: "Parallele Geraden haben überall den gleichen Abstand. Darum sagt man einfach: Der Abstand von g und h ist 3\u00a0cm. Er wird immer senkrecht gemessen.", fehler: [{ wert: 6, text: "Du hast beide Abstände zusammengezählt. Gefragt ist nur die Strecke in der Mitte." }, { wert: 1.5, text: "Du hast halbiert. In der Mitte sind g und h aber genauso weit auseinander wie am Rand." }], sonst: "Links sind es 3\u00a0cm, rechts sind es 3\u00a0cm. Und dazwischen?", hilfen: ["Parallele Geraden kommen sich nirgends näher.", "Also sind es auch in der Mitte 3\u00a0cm."] }); }; spaeter("a-p2b", frage); }

{ const g = { p: [6, 2], w: 9 }, o = plus(stelle(g, .2), nrm(g.w), 2), los = () => heftFilm("hp", { box: [0, 12, 0, 7.6], g, geo: { linien: 2 }, nameBei: 4.9, lagen: [{ o: [5.8, 5.4], w: 225 }, { o: plus(o, [-.7, 1.6]), w: g.w + 180 }, { o, w: g.w + 180 }], fertig: (K, p, q) => { const s = stelle(g, 4.4), z = plus(s, nrm(g.w), 2); nenn(K, q[0] < p[0] ? q : p, "h", 100, GR, 28); str(K, s, z, TX, 4); str(K, p, plus(p, minus(p, q), .16), GR, 6); rechter(K, s, g.w + 90, TX, 18); laenge(K, s, z, "2\u00a0cm"); } }); beimZeigen["heft-p"] = einmal(los); }
$("heft-2").innerHTML = heftSchritte([["Dreh das Geodreieck, bis die orangen Hilfslinien genauso laufen wie g.", "gleiche Richtung wie g"], ["Der Abstand soll 2\u00a0cm sein. Leg die Hilfslinie mit der kleinen 2 genau auf g.", "die 2 auf g"], ["Zieh einen Strich an der langen Kante und nenn ihn h. Miss links und rechts nach: Beide Male müssen es 2\u00a0cm sein. Das Zeichen ∥ heißt „ist parallel zu“.", "h ∥ g"]]);

/* Vormachen: Parallele durch P. Der Abstand ist hier 1,5 cm, darum liegt keine Hilfslinie auf g. */
{ const g = { p: [6, 3], w: -10 }, P = plus(stelle(g, 1.2), nrm(g.w), 1.5), o = plus(stelle(g, .2), nrm(g.w), 1.5), los = () => heftFilm("hd", { box: [0, 12, 0, 7.6], g, P, geo: { linien: 2 }, nameBei: 4.9, nachP: 80, lagen: [{ o: [5.4, 6.2], w: 210 }, { o: plus(o, [-.5, 1.4]), w: g.w + 180 }, { o, w: g.w + 180 }], fertig: (K, p, q) => { nenn(K, q[0] < p[0] ? q : p, "h", 80, GR, 28); } }); beimZeigen["heft-d"] = einmal(los); }
$("heft-4").innerHTML = heftSchritte([["Dreh das Geodreieck, bis die orangen Hilfslinien genauso laufen wie g. Auf g liegen müssen sie nicht.", "gleiche Richtung wie g"], ["Jetzt nicht mehr drehen. Schieb nur, bis die lange Kante den Punkt P berührt.", "lange Kante an P"], ["Zieh einen Strich an der langen Kante und nenn ihn h.", "h ∥ g, durch P"]]);

const abstandDazu = (K, g, s, d, t) => { const a = stelle(g, s), b = plus(a, nrm(g.w), d); str(K, a, b, TX, 4); rechter(K, a, g.w + (d > 0 ? 0 : -90), TX, 18); laenge(K, a, b, t); };
{ const g = { p: [6, 4.8], w: -14 }; geowerk("a-z3", $("z3"), { geo: { linien: 3 }, halb: 4.6, kasten: [0, 12, 0, 9.6], g, art: "par", abstand: 3, nameBei: -5.2, start: { o: [7.4, 6.6], w: 205 }, loes: { o: plus(stelle(g, .4), nrm(g.w), 3), w: g.w + 180 }, frage: "Der Strich an der langen Kante soll parallel zu g sein, im Abstand 3\u00a0cm. Leg das Geodreieck so hin. Auf welcher Seite von g, ist egal.",
  hilfen: ["Die Zahlen am Geodreieck sagen, wie weit eine Hilfslinie von der langen Kante weg ist. Du brauchst 3\u00a0cm.", "Dreh zuerst, bis die Hilfslinien genauso schräg liegen wie g. Dann schieb die Linie mit der 3 auf g."], ok: "h ∥ g. Der Abstand ist überall 3\u00a0cm. Auf der anderen Seite von g ginge es genauso.", ergebnis: (K, E, [a, b]) => { const s = Math.sign(ab(E.o, g)); nenn(K, a[0] < b[0] ? a : b, "h", g.w + 90 * s, GR, 28); const u = laengs(E.o, g); abstandDazu(K, g, u + (u > 1 ? -3 : 3), 3 * s, "3\u00a0cm"); } }); }
{ const g = { p: [6, 2.3], w: 19 }, P = plus(stelle(g, -1.6), nrm(g.w), 2); geowerk("a-z4a", $("z4"), { geo: { linien: 3 }, halb: 4.6, kasten: [0, 12, 0, 8.4], g, P, art: "par", nachP: 109, nameBei: 5.2, start: { o: [7.6, 6.2], w: 165 }, loes: { o: plus(stelle(g, -.4), nrm(g.w), 2), w: g.w + 180 }, offen: true, frage: '<span class="schritt">Schritt 1 von 2</span>Der Strich an der langen Kante soll durch P gehen und parallel zu g sein. Leg das Geodreieck so hin.',
  hilfen: ["Erst drehen: Die orangen Hilfslinien müssen genauso laufen wie g. Dann nur noch schieben.", "Schieb die lange Kante an P, ohne zu drehen. Schau, welche Hilfslinie dann auf g liegt."], ok: "h ∥ g, und h geht durch P. Eine Hilfslinie liegt jetzt genau auf g.", okUm: "h ∥ g, und h geht durch P. Zum Ablesen liegt das Geodreieck jetzt auf der anderen Seite von h. So liegt eine Hilfslinie genau auf g.", bleibt: true, ergebnis: (K, E, [a, b]) => nenn(K, a[0] > b[0] ? a : b, "h", g.w + 90, GR, 28), dann: () => lesen() });
  const lesen = () => aufgabe($("a-z4b"), { frage: '<span class="schritt">Schritt 2 von 2</span>Wie groß ist der Abstand von g und h? Schau, welche Hilfslinie auf g liegt.', einheit: "cm", wert: 2, tol: .05, ok: "Die Hilfslinie mit der 2 liegt auf g. Also ist h überall 2\u00a0cm von g weg. Liegt einmal keine Hilfslinie genau auf g, macht das nichts: Sie müssen nur genauso laufen wie g.", fehler: [{ wert: 3, text: "Die Hilfslinie mit der 3 liegt schon hinter g. Welche liegt genau darauf?" }, { wert: 1, text: "Die Hilfslinie mit der 1 liegt zwischen g und h. Welche liegt genau auf g?" }], sonst: "Such die Hilfslinie, die genau auf g liegt. Welche Zahl steht daran?", hilfen: ["Auf einer der orangen Linien liegt genau die blaue Gerade g.", "An dieser Linie steht eine 2. Der Abstand ist 2\u00a0cm."] }); spaeter("a-z4b", lesen); }

/* Täuschung: zwei echte Parallelen, auf jeder viele kurze Striche in verschiedener Richtung */
{ const g = { p: [6, 1.6], w: 0 }, box = [0, 12, 0, 5.6], d = 2.4;
  const bild = (K, v, o = {}) => { const s = o.blass ?? 1; for (const [y, w] of [[0, 32], [d, -32]]) { for (let x = .15; x < 12; x += .62) { const c = [x, 1.6 + y], e = rtg(w); str(K, plus(c, e, -.72), plus(c, e, .72), TX, 5, { op: s }); } str(K, [-1, 1.6 + y], [13, 1.6 + y], o.gut ? GR : BL, 7); }
    if (v !== null) { str(K, [v, 1.6], [v, 1.6 + d], OR, 7); laenge(K, [v, 1.6], [v, 1.6 + d], "2,4\u00a0cm", OR); } };
  const z = ziehen("a-o1z", $("o1"), { kasten: box, frage: "Schieb den orangen Messstrich nach links und nach rechts.", min: .9, max: 11.1, step: .1, start: 6, label: "Messstrich verschieben", wert: v => `Stelle ${zahl(v)}, Abstand 2,4 Zentimeter`, bild, griff: v => [v, 1.6 + d / 2], wo: p => p[0], offen: true });
  fragen("a-auge", [{ frage: "Sind die zwei blauen Linien parallel?", antworten: [["Ja", true, "Überall sind es 2,4\u00a0cm. Die kurzen schrägen Striche täuschen dein Auge. Nimm sie weg, dann siehst du es auch."], ["Nein, nach links kommen sie sich näher", false, "Das sieht vielleicht so aus. Schieb den Messstrich ganz nach links und ganz nach rechts und vergleiche die Zahlen."], ["Nein, nach rechts kommen sie sich näher", false, "Das sieht vielleicht so aus. Schieb den Messstrich ganz nach links und ganz nach rechts und vergleiche die Zahlen."]], dann: () => { $("a-o1z").hidden = true; const K = z.K; K.griffe.replaceChildren(); bewegung($("o1"), 3000, t => { K.leeren(); bild(K, null, { gut: true, blass: 1 - weich(t, 700, 1500) }); }); } }]); }

/* ---------- 6 Figuren ---------- */
/* Sätze mit „stimmt“ und „stimmt nicht“. liste: [Satz, stimmt, richtig, falsch, Strecken zum Hervorheben] */
function saetze(id, frage, liste, bild, ok) {
  const k = kasten(id, frage, `<ul class="saetze">${liste.map(([t]) => `<li><b>${t}</b><span><button type="button">stimmt</button><button type="button">stimmt nicht</button></span></li>`).join("")}</ul><div class="knoepfe">${hilfeKnopf}</div>`), offen = new Set(liste.keys()), h = k.q(".hilfe");
  bild([]); k.ziel.closest(".seite").querySelector(".rahmen").classList.add("klebt");
  k.box.querySelectorAll("li").forEach((li, i) => { const [, wahr, gut, schlecht, zeig] = liste[i]; li.querySelectorAll("button").forEach((b, j) => b.onclick = () => { if (!offen.has(i)) return; bild(zeig); if ((j === 0) !== wahr) return k.sag(schlecht); offen.delete(i); li.classList.add("fertig"); b.classList.add("an"); b.setAttribute("aria-pressed", "true"); if (!offen.size) { h.parentNode.hidden = true; return k.gut(`${gut} ${ok}`); } k.sag(`<strong>Richtig.</strong> ${gut}`, "ok"); }); });
  h.onclick = () => { const i = [...offen][0]; bild(liste[i][4]); k.sag(`Schau auf ${liste[i][0].replace(/[⊥∥]/, "und")}. Im Bild sind diese Seiten orange. ${liste[i][3]}`); };
}
{ const w = 14, u = rtg(w), v = nrm(w), A = [1.5, 1.1], Q = { A, B: plus(A, u, 3.7), C: plus(plus(A, u, 3.7), v, 2.5), D: plus(A, v, 2.5) }, E = [6.6, 1.2], s = rtg(62); Object.assign(Q, { E, F: plus(E, [1, 0], 3.2), G: plus(plus(E, [1, 0], 3.2), s, 2.9), H: plus(E, s, 2.9) });
  const wo = { A: 225, B: 300, C: 45, D: 135, E: 225, F: 300, G: 45, H: 135 }, bild = zeig => { const K = karte($("q1"), [0, 12, 0, 5.4]); for (const f of ["ABCD", "EFGH"]) { flaeche(K, [...f].map(n => Q[n]), BL, { opacity: .12 }); [...f].forEach((n, i) => { const z = f[(i + 1) % 4], an = zeig.includes(n + z) || zeig.includes(z + n); str(K, Q[n], Q[z], an ? OR : TX, an ? 9 : 5); }); } for (const n in Q) nenn(K, Q[n], n, wo[n], TX, 26); };
  saetze("a-q1", "Stimmt das? Entscheide bei jedem Satz.", [
    ["AB ∥ DC", true, "AB und DC liegen sich gegenüber und haben überall den gleichen Abstand.", "AB und DC liegen sich gegenüber. Wird der Abstand zwischen ihnen irgendwo kleiner?", ["AB", "CD"]],
    ["AB ⊥ BC", true, "Bei B ist ein rechter Winkel. Das Rechteck liegt schräg, die Ecke bleibt trotzdem recht.", "Bei B treffen sich beide. Ein Rechteck hat vier rechte Winkel, auch wenn es schräg liegt.", ["AB", "BC"]],
    ["AB ⊥ DC", false, "AB und DC treffen sich gar nicht. Sie sind parallel.", "Senkrecht hieße: Dort ist ein rechter Winkel. AB und DC treffen sich aber nicht.", ["AB", "CD"]],
    ["EF ∥ HG", true, "EF und HG haben überall den gleichen Abstand.", "Vergleiche den Abstand von EF und HG links und rechts.", ["EF", "GH"]],
    ["EF ⊥ FG", false, "Bei F passt keine gefaltete Ecke hinein. Der Winkel ist größer.", "Halte in Gedanken deine gefaltete Ecke bei F an. Passt sie genau?", ["EF", "FG"]],
    ["EH ∥ FG", true, "Auch die schrägen Seiten laufen genau gleich.", "EH und FG sind beide gleich schräg. Können sie sich treffen?", ["EH", "FG"]]], bild,
    'Beim Rechteck und beim Parallelogramm sind die Seiten gegenüber parallel. Beim Rechteck stehen dazu noch alle Nachbarseiten senkrecht aufeinander. Mehr dazu in <a href="../vierecke/">Vierecke</a>.'); }

{ const a = 5.4, h = 2.9, t = [2, 1.5], o = [1.6, 1], Q = { A: o, B: plus(o, [a, 0]), F: plus(o, [a, h]), E: plus(o, [0, h]) }; Object.assign(Q, { D: plus(Q.A, t), C: plus(Q.B, t), G: plus(Q.F, t), H: plus(Q.E, t) });
  const KA = ["AB", "BC", "DC", "AD", "EF", "FG", "HG", "EH", "AE", "BF", "CG", "DH"], hinten = ["DC", "AD", "DH"], wo = { A: 225, B: 300, C: -20, D: 40, E: 170, F: 130, G: 45, H: 135 };
  const bild = ({ da, falsch, fertig }, ziele) => { const K = karte($("q2"), [0, 10.8, 0, 6.4]); flaeche(K, ["A", "B", "F", "E"].map(n => Q[n]), BL, { opacity: .16 }); flaeche(K, ["B", "C", "G", "F"].map(n => Q[n]), BL, { opacity: .28 }); flaeche(K, ["E", "F", "G", "H"].map(n => Q[n]), BL, { opacity: .08 });
    KA.forEach(n => { const i = ziele.findIndex(z => z.k === n), gut = da.has(i); str(K, Q[n[0]], Q[n[1]], n === "AB" ? OR : gut ? GR : i >= 0 && i === falsch ? LI : TX, n === "AB" || gut || (i >= 0 && i === falsch) ? 9 : 5, hinten.includes(n) && !gut ? { dash: "11 11" } : {}); }); for (const n in Q) nenn(K, Q[n], n, wo[n], TX, n === "D" ? 36 : 26); return K; };
  const parK = ["DC", "EF", "HG"], senK = ["AD", "AE", "BC", "BF"], ziel = (gut, text) => KA.filter(k => k !== "AB").map(k => ({ k, name: `Kante ${k}`, ok: gut.includes(k), text: text(k), form: K => linie(K.P(mitte(Q[k[0]], Q[k[1]], .1)), K.P(mitte(Q[k[0]], Q[k[1]], .9)), { stroke: "#000", "stroke-opacity": 0, "stroke-width": 44, "stroke-linecap": "butt", "pointer-events": "stroke" }) }));
  const Z1 = ziel(parK, k => parK.includes(k) ? "" : `${k} läuft in eine andere Richtung als AB. ${senK.includes(k) ? `Die beiden treffen sich bei ${k.includes("A") ? "A" : "B"}.` : "Such Kanten, die genauso laufen wie AB."}`), Z2 = ziel(senK, k => senK.includes(k) ? "" : parK.includes(k) ? `${k} ist parallel zu AB. Die beiden treffen sich nie.` : `${k} berührt AB nicht. Such Kanten, die bei A oder bei B beginnen.`);
  tippen("a-q2", $("q2"), [
    { frage: "Welche Kanten sind parallel zur orangen Kante AB? Tipp alle drei an.", bild: z => bild(z, Z1), ziele: Z1, ok: "AB, DC, EF und HG laufen alle in dieselbe Richtung. DC ist hinten unten, dort sieht man sie nur gestrichelt.", hilfen: ["Such Kanten, die genauso von links nach rechts laufen wie AB.", "Eine ist vorne oben, eine hinten oben, eine hinten unten."] },
    { frage: "Welche Kanten treffen die orange Kante AB im rechten Winkel? Tipp alle vier an.", bild: z => bild(z, Z2), ziele: Z2, ok: 'Bei A beginnen AD und AE, bei B beginnen BC und BF. AD und BC sehen im Bild schräg aus, weil sie nach hinten gehen. An der echten Kiste sind es rechte Winkel. So zeichnet man das: <a href="../schraegbilder/">Schrägbilder</a>.', hilfen: ["Geh zu den Enden der orangen Kante, zu A und zu B. Welche Kanten beginnen dort?", "Bei A beginnt eine Kante nach oben und eine nach hinten. Bei B auch."] }]); }

{ const svg = $("q3"), bilder = [
  K => { const g = { p: [6, 2.8], w: 18 }; for (let s = -6; s < 7; s += 1.15) str(K, plus(stelle(g, s), nrm(g.w), -1.6), plus(stelle(g, s), nrm(g.w), 1.6), "#8a6239", 20); for (const d of [-1, 1]) str(K, plus(stelle(g, -9), nrm(g.w), d), plus(stelle(g, 9), nrm(g.w), d), OR, 10); },
  K => { const g = { p: [4.7, .3], w: 63 }; flaeche(K, [[7.75, 0], [8.4, 0], [8.4, 6], [7.75, 6]], "#c9b48f"); str(K, [0, .25], [12, .25], TX, 5); for (let s = .9; s < 5.8; s += .85) { const f = Math.abs(s - 3.45) < .01; str(K, stelle(g, s), plus(stelle(g, s), nrm(g.w), 1.3), f ? OR : "#8a6239", f ? 11 : 9); } str(K, plus(g.p, nrm(g.w), 1.3), plus(stelle(g, 6.2), nrm(g.w), 1.3), "#8a6239", 11); str(K, g.p, stelle(g, 6.2), OR, 11); },
  K => { const c = [5.6, 2.8], S = [22, -22]; for (const w of S) { str(K, c, plus(c, rtg(w), 4.6), OR, 13); const q = plus(c, rtg(w), -2.4), r = K.P(plus(q, rtg(w), -.7)); str(K, c, q, "#5d6470", 13); K.auf(1, el("ellipse", { cx: r[0], cy: r[1], rx: 48, ry: 31, transform: `rotate(${-w} ${r[0]} ${r[1]})`, fill: "none", stroke: "#d6402b", "stroke-width": 13 })); } pkt(K, c, "", 0, "#24221f", 9); },
  K => { for (let i = 0; i < 5; i++) str(K, [.6, 1.3 + i * .75], [11.4, 1.3 + i * .75], i === 1 || i === 3 ? OR : TX, i === 1 || i === 3 ? 8 : 4); for (const [x, y] of [[2.4, 1.3], [4.6, 2.05], [6.8, 3.175], [9, 2.8]]) { const q = K.P([x, y]); K.auf(3, el("ellipse", { cx: q[0], cy: q[1], rx: 24, ry: 17, fill: TX, transform: `rotate(-20 ${q[0]} ${q[1]})` })); str(K, plus([x, y], [.36, .06]), [x + .36, y + 2.1], TX, 5, { eb: 3 }); } }];
  const was = ["Zwei Schienen, von oben gesehen. Beide sind orange.", "Eine Leiter lehnt schräg an der Wand. Ein langer Holm und eine Sprosse sind orange.", "Eine offene Schere. Die beiden Klingen sind orange.", "Fünf Notenlinien mit Noten. Zwei der Linien sind orange."], A = (r, t) => ["parallel", "senkrecht aufeinander", "keins von beidem"].map((n, i) => [n, i === r, t[i]]), zeig = i => () => { svg.setAttribute("aria-label", was[i]); bilder[i](karte(svg, [0, 12, 0, 5.8])); };
  fragen("a-q3", [
    { bild: zeig(0), frage: "Wie liegen die zwei Schienen zueinander?", antworten: A(0, ["Schienen haben überall den gleichen Abstand. Sonst würde der Zug herausfallen.", "Die Schienen treffen sich nicht. Senkrecht geht nur, wenn sich zwei Linien im rechten Winkel treffen.", "Schau auf den Abstand der Schienen links und rechts. Er bleibt gleich."]) },
    { bild: zeig(1), frage: "Wie liegen die Sprosse und der lange Holm zueinander?", antworten: A(1, ["Die Sprosse stößt an den Holm. Parallele Linien treffen sich nie.", "Die Leiter lehnt schräg. Zwischen Sprosse und Holm ist trotzdem ein rechter Winkel.", "Halte in Gedanken deine gefaltete Ecke zwischen Sprosse und Holm. Sie passt."]) },
    { bild: zeig(2), frage: "Wie liegen die zwei Klingen der Schere zueinander?", antworten: A(2, ["Die Klingen treffen sich an der Schraube. Parallele Linien treffen sich nie.", "Die Klingen treffen sich, aber der Winkel dazwischen ist viel kleiner als ein rechter.", "Sie treffen sich, also sind sie nicht parallel. Der Winkel ist kein rechter, also sind sie nicht senkrecht."]) },
    { bild: zeig(3), frage: "Wie liegen die zwei orangen Notenlinien zueinander?", antworten: A(0, ["Alle fünf Notenlinien sind parallel. Achte zu Hause einmal darauf: Fensterrahmen, Regale, Zebrastreifen. Und im <a href=\"../koordinaten/\">Koordinatensystem</a> stehen die zwei Achsen senkrecht aufeinander.", "Die Notenlinien treffen sich nicht. Senkrecht geht nur, wenn sich zwei Linien im rechten Winkel treffen.", "Schau auf den Abstand links und rechts. Er bleibt gleich."]) }]); }

/* ---------- 7 Üben ---------- */
/* Abstand d, dann schräge Wege [Versatz, Länge]. Alles geht genau auf: d² + Versatz² = Länge² */
const WEGE = { 3: [[4, 5], [2.25, 3.75]], 4: [[3, 5], [4.2, 5.8], [7.5, 8.5]], 4.5: [[2.8, 5.3], [6, 7.5]], 5: [[3.75, 6.25], [12, 13]], 6: [[2.5, 6.5], [4.5, 7.5], [8, 10]], 7: [[2.4, 7.4], [5.25, 8.75]], 8: [[3.9, 8.9], [6, 10], [8.4, 11.6]], 12: [[5, 13], [9, 15]] };
const mische = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]), LAGE = [-32, -20, -12, 14, 23, 35, 148, 160, 200, 215];
function wegbild({ d, wege, e, w }) { // Punkt P, Gerade g, der senkrechte Weg und zwei schräge
  const [a, b] = wege, g = { p: [0, 0], w }, P = plus([0, 0], nrm(w), d), F = [-a[0], 0, b[0]], K = passend($("s1"), [P, ...F.map(s => stelle(g, s)), stelle(g, -a[0] - d * .22), stelle(g, b[0] + d * .3)], { rand: 62, hoch: 460 });
  gerade(K, g, BL, "g", b[0] + d * .24); F.forEach(s => { str(K, P, stelle(g, s), TX, 5); pkt(K, stelle(g, s), "", 0, TX, 7); }); pkt(K, P, "P", w + 90, LI, 10);
  // Beschriftungen dorthin, wo sie von den anderen Strecken und voneinander am weitesten weg sind
  const S = F.map(s => [K.P(P), K.P(stelle(g, s))]), T = [a[1], d, b[1]].map(x => cm(x, e)), U = [.3, .36, .42, .48, .54, .6, .66, .72, .78], luft = (k, q) => Math.hypot(Math.max(Math.abs(q[0] - k[0]) - k[2], 0), Math.max(Math.abs(q[1] - k[1]) - 17, 0));
  const lage = S.map((s, i) => U.map(u => { const k = [...mitte(s[0], s[1], u), T[i].length * 9 + 4]; k.frei = Math.min(...S.filter(z => z !== s).flatMap(z => Array.from({ length: 41 }, (_, n) => luft(k, mitte(z[0], z[1], n / 40)))), 60); return k; }));
  const paar = (p, q) => Math.max(Math.abs(p[0] - q[0]) - p[2] - q[2], Math.abs(p[1] - q[1]) - 34); let best = -1e9, wahl = [4, 4, 4];
  U.forEach((_, i) => U.forEach((_, j) => U.forEach((_, k) => { const [p, q, z] = [lage[0][i], lage[1][j], lage[2][k]], wert = Math.min(p.frei, q.frei, z.frei, paar(p, q), paar(p, z), paar(q, z)) - .5 * (Math.abs(i - 4) + Math.abs(j - 4) + Math.abs(k - 4)); if (wert > best) { best = wert; wahl = [i, j, k]; } })));
  F.forEach((s, i) => laenge(K, P, stelle(g, s), T[i], TX, U[wahl[i]]));
  return K;
}
function streifen({ d, wege, w }) { // zwei Parallelen, dazwischen eine senkrechte und eine schräge Strecke
  const [s, l] = wege[0], links = Math.random() < .5, g = { p: [0, 0], w }, r = 1.25 * d * .5 + 1, H = x => plus(stelle(g, x), nrm(w), d), x0 = links ? 0 : s + r, x1 = links ? r : 0, K = passend($("s1"), [stelle(g, -.7), stelle(g, s + r + 1.2), H(-.7), H(s + r + 1.2)], { rand: 58, hoch: 430 });
  gerade(K, g, BL, "g", s + r + .9); gerade(K, { p: H(0), w }, BL, "h", s + r + .9, 1); str(K, stelle(g, x0), H(x0), TX, 5); str(K, stelle(g, x1), H(x1 + s), TX, 5); laenge(K, stelle(g, x0), H(x0), cm(d)); laenge(K, stelle(g, x1), H(x1 + s), cm(l), TX, .5);
}
function dreibild({ a, b, w, t }) { // drei Parallelen g, h, k. t: [Text an a, an b, am ganzen Abstand]
  const g = { p: [0, 0], w }, z = a + b, br = Math.max(z * 1.5, 8), G = (s, y) => plus(stelle(g, s), nrm(w), y), K = passend($("s1"), [G(0, 0), G(br, 0), G(0, z), G(br, z)], { rand: 52, hoch: 440 }), u = br / 10;
  [["g", 0], ["h", a], ["k", z]].forEach(([n, y]) => { str(K, G(-.2 * u, y), G(br, y), BL, 5); nenn(K, G(br, y), n, w, BL, 26); });
  const mass = (s, y1, y2, n, f) => { if (!n) return; str(K, G(s, y1), G(s, y2), f, 5); rechter(K, G(s, y1), w + 90, f, 16); laenge(K, G(s, y1), G(s, y2), n, f); }; const F = n => n === "?" ? LI : TX; mass(5 * u, 0, a, t[0], F(t[0])); mass(5 * u, a, z, t[1], F(t[1])); mass(1.6 * u, 0, z, t[2], F(t[2]));
}
function messbild({ v, w }) { const g = { p: [0, 0], w }, o = [0, 0], P = plus(o, nrm(w), v), K = passend($("s1"), [plus(o, nrm(w), 5.5), plus(o, nrm(w), -5.5), stelle(g, -5.7), stelle(g, 2.6)], { rand: 24, hoch: 560 }); gerade(K, g, BL, "g", 2.1); malGeo(K, { o, w: w + 90, halb: 5.5, mittel: true, skala: true }); pkt(K, P, "P", w, LI, 10); }
function strichbild({ g, liste }) { const K = karte($("s1"), [0, 12, 0, 7.4]), wo = [[2, 5.6], [6, 5.6], [10, 5.6], [2, 1.9], [6, 1.9], [10, 1.9]]; [["g", g], ...liste].forEach(([n, w], i) => { const c = wo[i], e = rtg(w), l = 1.45; str(K, plus(c, e, -l), plus(c, e, l), n === "g" ? BL : TX, n === "g" ? 8 : 5); const s = ((w % 180) + 180) % 180; nenn(K, c, n, s + 90, n === "g" ? BL : TX, 30); }); }
const zweiSchraege = d => { const l = WEGE[d]; return l.length > 2 ? mische(l).slice(0, 2) : mische(l); };
const ARTEN = {
  weg: gefuehrt => { const d = wuerfel([3, 4, 6, 7, 8]), wege = zweiSchraege(d), w = wuerfel(LAGE); return { key: "weg" + d, bild: () => { const K = wegbild({ d, wege, e: "cm", w }); if (gefuehrt) rechter(K, [0, 0], w, TX); }, aria: `Von P gehen drei Strecken zur Geraden g. Eine steht senkrecht auf g und ist ${zahl(d)} Zentimeter lang. Die schrägen sind ${zahl(wege[0][1])} und ${zahl(wege[1][1])} Zentimeter lang.`, geg: gefuehrt ? "Das Eck mit dem Punkt zeigt den rechten Winkel." : "Drei Strecken gehen von P zu g.", frage: "Wie groß ist der Abstand von P zu g?", einheit: "cm", wert: d,
    ok: `Die Strecke mit ${cm(d)} steht senkrecht auf g. Sie ist die kürzeste.`, fehler: [...wege.map(x => [x[1], "Diese Strecke trifft g schräg. Der Abstand steht senkrecht auf g."]), [d + wege[0][1] + wege[1][1], "Du hast alle Strecken zusammengezählt. Der Abstand ist nur eine davon."]], sonst: "Eine der drei Zahlen im Bild ist der Abstand. Welche Strecke steht senkrecht auf g?", hilfen: ["Der Abstand steht senkrecht auf g. Halte in Gedanken deine gefaltete Ecke an g.", `Es ist die kürzeste Strecke: ${cm(d)}.`] }; },
  streifen: () => { const d = wuerfel([3, 4, 6]), wege = [wuerfel(WEGE[d].slice(0, 2))], w = wuerfel(LAGE); return { key: "str" + d, bild: () => streifen({ d, wege, w }), aria: `Zwei parallele Geraden g und h. Dazwischen liegt eine senkrechte Strecke mit ${zahl(d)} Zentimetern und eine schräge mit ${zahl(wege[0][1])} Zentimetern.`, geg: "g und h sind parallel.", frage: "Wie groß ist der Abstand von g und h?", einheit: "cm", wert: d, ok: `Die Strecke mit ${cm(d)} steht senkrecht auf g und h. Überall ist der Abstand ${cm(d)}.`, fehler: [[wege[0][1], "Diese Strecke liegt schräg zwischen g und h. Der Abstand wird senkrecht gemessen."], [d + wege[0][1], "Du hast beide Strecken zusammengezählt. Nur eine davon ist der Abstand."]], sonst: "Eine der beiden Zahlen im Bild ist der Abstand. Welche Strecke steht senkrecht?", hilfen: ["Der Abstand steht senkrecht auf beiden Geraden.", `Die senkrechte Strecke ist ${cm(d)} lang.`] }; },
  rueck: () => { const a = wuerfel([2, 3, 4, 5]), b = wuerfel([2, 3, 4, 5, 6].filter(x => x !== a)), z = a + b, w = wuerfel([-20, -12, 14, 23, 160, 200]); return { key: "r" + a + b, bild: r => dreibild({ a, b, w, t: [cm(a), r ? cm(b) : "?", cm(z)] }), aria: `Drei parallele Geraden g, h und k. h liegt zwischen g und k. Von g bis h sind es ${a} Zentimeter, von g bis k ${z} Zentimeter. Gesucht ist der Abstand von h und k.`, geg: `g, h und k sind parallel. Von g bis h sind es ${cm(a)}, von g bis k ${cm(z)}.`, frage: "Wie groß ist der Abstand von h und k?", einheit: "cm", wert: b, ok: `Von g bis k sind es ${cm(z)}. Davon gehören ${cm(a)} zum Stück von g bis h. ${z} − ${a} = ${b}.`, fehler: [[z + a, "Du hast zusammengezählt. h liegt zwischen g und k. Das ganze Stück ist schon bekannt."], [z, "Das ist der Abstand von g und k. Gefragt ist nur das Stück von h bis k."], [a, "Das ist der Abstand von g und h. Gefragt ist das andere Stück, von h bis k."], [z / 2, "h liegt nicht in der Mitte. Rechne mit den Zahlen im Bild."]], sonst: "Das Stück von g bis h und das Stück von h bis k ergeben zusammen das ganze Stück.", hilfen: [`Das ganze Stück von g bis k ist ${cm(z)} lang. Ein Teil davon kennst du: ${cm(a)}.`, `${z} − ${a} = ${b}.`] }; },
  summe: () => { const a = wuerfel([2, 3, 4, 5]), b = wuerfel([2, 3, 4, 5, 6].filter(x => x !== a)), z = a + b, w = wuerfel([-20, -12, 14, 23, 160, 200]); return { key: "s" + a + b, bild: r => dreibild({ a, b, w, t: [cm(a), cm(b), r ? cm(z) : "?"] }), aria: `Drei parallele Geraden g, h und k. Von g bis h sind es ${a} Zentimeter, von h bis k ${b} Zentimeter. Gesucht ist der Abstand von g und k.`, geg: "g, h und k sind parallel. h liegt zwischen g und k.", frage: "Wie groß ist der Abstand von g und k?", einheit: "cm", wert: z, ok: `Erst ${cm(a)} von g bis h, dann ${cm(b)} von h bis k. ${a} + ${b} = ${z}.`, fehler: [[a, "Das ist nur das Stück von g bis h. Es geht noch weiter bis k."], [b, "Das ist nur das Stück von h bis k. Fang schon bei g an."], [Math.abs(a - b), "Du hast abgezogen. h liegt zwischen g und k, also kommen beide Stücke zusammen."]], sonst: "Geh in Gedanken senkrecht von g bis k. Welche zwei Stücke liegen auf dem Weg?", hilfen: ["Der Weg von g bis k besteht aus zwei Stücken: von g bis h und von h bis k.", `${a} + ${b} = ${z}.`] }; },
  messen: () => { const v = wuerfel([1.5, 2, 2.5, 3, 4, 4.5]), w = wuerfel([-24, -12, 15, 28]); return { key: "m" + v, bild: () => messbild({ v, w }), aria: `Das Geodreieck liegt mit der Mittellinie auf g. Die 0 liegt auf g, P liegt an der langen Kante bei ${zahl(v)}.`, geg: "Das Geodreieck liegt richtig: Die Mittellinie liegt auf g, die lange Kante geht durch P. Die Zahlen sind Zentimeter.", frage: "Wie groß ist der Abstand von P zu g?", einheit: "cm", wert: v, tol: .1, ok: `Die 0 liegt auf g. P liegt bei ${zahl(v)}. Der Abstand ist ${cm(v)}.`, fehler: [[v + 1, "Zähl von der 0 aus. Die 0 liegt auf g."], [v % 1 ? v + .5 : v + .51, "Schau genau: Zwischen zwei Zahlen ist ein kleiner Strich für die Hälfte."], [v % 1 ? v - .5 : v - .51, "Schau genau: Zwischen zwei Zahlen ist ein kleiner Strich für die Hälfte."]], sonst: "Fang bei der 0 an. Sie liegt auf g. Geh an der langen Kante bis P.", hilfen: ["Geh an der langen Kante von der 0 bis zum Punkt P.", v % 1 ? `P liegt genau zwischen ${v - .5} und ${v + .5}. Das sind ${cm(v)}.` : `P liegt genau bei der ${v}. Das sind ${cm(v)}.`] }; },
  zaehlen: () => { const g = wuerfel([12, 20, -15, 35, 60, 110]), par = Math.random() < .5, p = par ? wuerfel([1, 2, 3]) : wuerfel([1, 2]), s = par ? wuerfel([1, 2].filter(x => x !== p)) : wuerfel([1, 2, 3].filter(x => x !== p && x + p <= 5)), rest = mische([28, 45, 62, 118, 135, 152]), liste = mische([...Array(p).fill(0), ...Array(s).fill(90), ...rest.slice(0, 5 - p - s)]).map((x, i) => ["abcde"[i], g + x]), n = par ? p : s, m = par ? s : p, wahr = liste.filter(x => (x[1] - g) === (par ? 0 : 90)).map(x => x[0]).join(", "); return { key: "z" + par + n + g, bild: () => strichbild({ g, liste }), aria: `Eine blaue Strecke g und fünf Strecken a bis e. Winkel zu g: ${liste.map(x => `${x[0]} ${x[1] - g} Grad`).join(", ")}.`, geg: "Die Strecke g ist blau.", frage: `Wie viele von den Strecken a bis e sind ${par ? "parallel" : "senkrecht"} zu g?`, einheit: "", wert: n, tol: 0, ok: `${par ? "Parallel" : "Senkrecht"} zu g: ${wahr}.`, fehler: [[m, `So viele sind ${par ? "senkrecht" : "parallel"} zu g. Gefragt ist ${par ? "parallel: gleiche Richtung wie g" : "senkrecht: rechter Winkel zu g"}.`], [n + m, "Du hast parallele und senkrechte zusammen gezählt. Gefragt ist nur eine Sorte."]], sonst: par ? "Parallel zu g heißt: genau gleich schräg wie g. Prüf a, b, c, d und e nacheinander." : "Senkrecht zu g heißt: Schiebst du die Strecke auf g, entsteht ein rechter Winkel. Prüf a, b, c, d und e nacheinander.", hilfen: [par ? "Schieb g in Gedanken auf jede Strecke, ohne zu drehen. Passt die Richtung?" : "Schieb g in Gedanken auf jede Strecke, ohne zu drehen. Passt dann deine gefaltete Ecke dazwischen?", `Es sind ${n}: ${wahr}.`] }; },
  bretter: () => { const d = wuerfel([4, 5, 6, 12]), wege = zweiSchraege(d), w = wuerfel(LAGE), n = Math.ceil(d / 2), viele = [...new Set(wege.map(x => Math.ceil(x[1] / 2)))].filter(x => x !== n); return { key: "b" + d, bild: () => wegbild({ d, wege, e: "m", w }), aria: `P ist die Haustür, g ist der Straßenrand. Drei Wege: senkrecht ${zahl(d)} Meter, schräg ${zahl(wege[0][1])} und ${zahl(wege[1][1])} Meter.`, geg: "P ist eine Haustür, g ist der Straßenrand. Dazwischen ist Matsch. Jedes Brett ist 2\u00a0m lang.", frage: "Wie viele Bretter braucht man mindestens von P bis g?", einheit: "Bretter", wert: n, tol: 0, ok: `Der kürzeste Weg ist ${cm(d, "m")} lang. ${d % 2 ? `${n - 1} Bretter sind nur ${2 * n - 2}\u00a0m, also braucht man ${n}.` : `${d} : 2 = ${n}.`}`, fehler: [...viele.map(x => [x, "So viele braucht man auf einem schrägen Weg. Such zuerst den kürzesten Weg."]), [d, "Das sind die Meter. Ein Brett ist aber 2\u00a0m lang."], ...(d % 2 ? [[n - 1, `Mit ${n - 1} Brettern kommt man ${2 * n - 2}\u00a0m weit. Der kürzeste Weg ist länger.`], [d / 2, "Halbe Bretter gibt es hier nicht. Wie viele ganze braucht man?"]] : [])], sonst: "Such zuerst den kürzesten Weg im Bild. Wie viele Stücke mit 2\u00a0m passen hinein?", hilfen: ["Der kürzeste Weg steht senkrecht auf g.", `Er ist ${cm(d, "m")} lang. Jedes Brett schafft 2\u00a0m.`, `Man braucht ${n} Bretter.`] }; }
};
const PLAN = ["weg", "streifen", "rueck"], ALLE = Object.keys(ARTEN); let richtig = 0, nr = 0, letzte = "", stapel = [], soll = 0;
function ueben() {
  if (!stapel.length) stapel = mische(ALLE); const art = PLAN[nr] || stapel.pop(); let A; do A = ARTEN[art](nr === 0); while (A.key === letzte); letzte = A.key; nr++; soll = A.wert;
  A.bild(false); $("s1").setAttribute("aria-label", A.aria); $("ueb-gegeben").textContent = A.geg; $("ueb-neu").classList.remove("haupt");
  const fehler = A.fehler.filter(([w], j) => Math.abs(w - A.wert) > .15 && !A.fehler.slice(0, j).some(([v]) => Math.abs(v - w) < .01)).map(([wert, text]) => ({ wert, text, tol: .011 }));
  aufgabe($("a-ueben"), { offen: true, frage: A.frage, einheit: A.einheit, wert: A.wert, tol: A.tol ?? .01, ok: A.ok, fehler, sonst: A.sonst, hilfen: A.hilfen, dann: (v, stufe) => { A.bild(true);
    if (stufe >= A.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s1").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben); window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
{ const K = karte($("e1"), KARTE); matsch(K, { bretter: [[90, 4]], schuhe: [0, 8.75], mass: 1 }); }
erwisch([["Der Straßenrand ist eine Gerade. Ich suche den kürzesten Weg von der Haustür dorthin.", "Diese Zeile stimmt. Genau das ist die Aufgabe."], ["Der kürzeste Weg steht senkrecht auf dem Straßenrand.", "Diese Zeile stimmt. Das hast du beim Messen auch gesehen."], ["Meine Bretter gehen auf der Karte gerade nach oben. Also stehen sie senkrecht auf dem Straßenrand.", null], ["Darum liegen meine Bretter auf dem kürzesten Weg.", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Ich lege die Bretter im rechten Winkel zum Straßenrand. Auf der Karte liegen sie dann schräg.", 4: "" }, tipp: "Schau im Bild, welcher Winkel zwischen den Brettern und dem Straßenrand wäre.", ok: "Die Straße liegt schräg. Auf der Karte gerade nach oben ist deshalb nicht senkrecht zu ihr. Er hat „senkrecht“ mit „von unten nach oben“ verwechselt." });
{ const lg = v => wegBis(v).l; ziehen("a-e2a", $("e2"), { kasten: KARTE, frage: '<span class="schritt">Schritt 1 von 2</span>Schieb das Ende vom Weg dorthin, wo er am kürzesten ist.', min: -6, max: 7, step: .1, start: 6, label: "Ende vom Weg am Straßenrand verschieben", wert: v => "Weg von der Haustür zum Straßenrand", bild: (K, v) => { const w = wegBis(v); matsch(K, { weg: w, schuhe: [0, 8.75] }); const q = K.P(w.f); K.auf(3, el("circle", { cx: q[0], cy: q[1], r: 17, fill: "#8a1660", stroke: "#fff", "stroke-width": 4 })); }, griff: v => stelle(RAND, v), wo: p => laengs(p, RAND), knopf: "Bretter legen", loesung: 0, offen: true,
  pruef: v => Math.abs(v) < .95 ? null : `Die 4 Bretter reichen hier nicht. ${Math.abs(v) < 2.4 ? "Es fehlt nur noch wenig. " : ""}Welcher Winkel muss zwischen Weg und Straßenrand sein?`, hilfen: ["Der kürzeste Weg steht senkrecht auf dem Straßenrand. Halte in Gedanken deine gefaltete Ecke an die Straße.", "Hier ist der rechte Winkel. Tipp jetzt auf „Bretter legen“."], ok: "Hier ist ein rechter Winkel. Die 4 Bretter reichen genau bis zum Straßenrand.",
  dann: K => { const s = (n, m) => { K.leeren(); matsch(K, { bretter: [[QUER, n]], schuhe: [0, 8.75], mass: m }); rechter(K, wegBis(0).f, RAND.w + 180, "#24221f", 26); }; bewegung($("e2"), 2600, t => s(4 * weich(t, 300, 2000), t >= 2600 ? 1 : 0));
    frage(); } });
  const frage = () => { aufgabe($("a-e2b"), { frage: '<span class="schritt">Schritt 2 von 2</span>4 Bretter liegen hintereinander, jedes ist 2\u00a0m lang. Wie weit ist es auf dem kürzesten Weg von der Haustür zur Straße?', einheit: "m", wert: 8, tol: .01, ok: "4\u00a0·\u00a02 = 8. Auf der Karte gerade nach oben sind es 10\u00a0m, da fehlt genau ein Brett.", fehler: [{ wert: 4, text: "4 ist die Zahl der Bretter. Jedes ist 2\u00a0m lang." }, { wert: 6, text: "Du hast 4 + 2 gerechnet. Es sind viermal 2\u00a0m." }, { wert: 2, text: "Das ist nur ein Brett. Es liegen 4 hintereinander." }, { wert: 10, text: "10\u00a0m wären es auf der Karte gerade nach oben, mit einem fünften Brett. Gefragt ist der kürzeste Weg." }], sonst: "Zähl die Bretter zusammen. Jedes ist 2\u00a0m lang.", hilfen: ["Ein Brett sind 2\u00a0m, zwei Bretter 4\u00a0m, drei Bretter 6\u00a0m.", "4\u00a0·\u00a02 = 8."] }); }; spaeter("a-e2b", frage); }

/* Ende: Er geht in Socken über die Bretter zur Straße */
beimZeigen.ende = () => {
  const z = $("szene-ende"); z.innerHTML = '<svg role="img" aria-label="Die 4 Bretter liegen jetzt senkrecht zum Straßenrand. Professor Daumen ist in Socken an der Straße angekommen, eine Socke rot, eine grün. Seine Schuhe stecken noch im Matsch."></svg>';
  const K = karte(z.firstChild, KARTE), F = wegBis(0).f, b = $("blase-ende"), nr = ++filmLauf, mal = (p, h) => { K.leeren(); matsch(K, { bretter: [[QUER, 4]], schuhe: [0, 8.75], mass: 1, fahne, prof: [h, p, 0, true] }); rechter(K, F, RAND.w + 180, "#24221f", 26); };
  const schluss = () => { mal(plus(F, nrm(RAND.w), .9), "stolz"); b.hidden = false; }; b.textContent = "„Acht Meter. Meine Schuhe hole ich, wenn es trocken ist.“";
  if (fahne !== null) { const l = rund(wegBis(fahne).l, 1); $("ende-fahne").innerHTML = `<b>Und deine Fahne vom Anfang?</b> ` + (l <= 8.05 ? `Sie steht an der richtigen Stelle. Bis dorthin sind es ${cm(l, "m")}, die 4 Bretter reichen.` : `Bis dorthin sind es ungefähr ${cm(l, "m")}. Die 4 Bretter sind zusammen 8\u00a0m lang. Sie reichen nicht ganz.`); }
  if (ruhig || !profAn) return schluss(); b.hidden = true; let t0 = null; requestAnimationFrame(function s(t) { if (nr !== filmLauf || !z.offsetHeight) return; t0 ??= t; const u = Math.min((t - t0) / 3600, 1); if (u === 1) return schluss(); mal(mitte([0, .1], plus(F, nrm(RAND.w), .9), u), ["steht", { schritt: (t - t0) / 90 }]); requestAnimationFrame(s); });
};
/* Der Professor schaut als Gast herein */
nachAntwort("a-hang", { gesicht: "stolz", satz: "„Das Schild steht richtig. Lesen muss man es mit schiefem Kopf.“" });
nachAntwort("a-auge", { seite: "links", gesicht: "verlegen", satz: "„Und ich wollte meine Brille putzen. Ich finde sie nur nicht.“" });
nachAntwort("a-e2b", { gesicht: "verlegen", satz: "„Schräg zu mir, aber senkrecht zur Straße. Aha.“" });
starten();

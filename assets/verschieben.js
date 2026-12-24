"use strict";
/* Lektion Verschieben. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Die Baustelle (Papier, Zirkel, Geodreieck, Schritte) stammt aus drehen.js, dazu kommt „schieb“. Das Feld für zwei Zahlen stammt aus vektoren.js.
   Alle Punkte sind in Kästchen oder Zentimetern gerechnet (y nach oben).
   Farben: blau = vor der Verschiebung, orange = danach, lila = Verschiebungspfeil und Gesuchtes. */
const RAD = Math.PI / 180, OR = "var(--klein)", BL = "var(--gross)", GR = "var(--gut)", LI = "var(--z)", TX = "var(--text)", LE = "var(--leise)";
const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], minus = (a, b) => [a[0] - b[0], a[1] - b[1]], weite = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pol = (m, r, w) => [m[0] + r * Math.cos(w * RAD), m[1] + r * Math.sin(w * RAD)], winkelVon = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD, mitte2 = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
/* Kreis um a mit r und Kreis um b mit s: erst der Punkt links von a→b (oben), dann der rechts (unten). Leer, wenn sie sich nicht schneiden. */
function kreisKreis(a, r, b, s) { const d = weite(a, b), x = (d * d + r * r - s * s) / (2 * d), q = r * r - x * x; if (q < -1e-9) return []; const h = Math.sqrt(Math.max(q, 0)), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; return [h, -h].map(k => [a[0] + u[0] * x - u[1] * k, a[1] + u[1] * x + u[0] * k]); }
/* Strahl von a in Richtung w mit Kreis um m: Abstände von a, die ≥ 0 sind */
function strahlKreis(a, w, m, r) { const u = pol([0, 0], 1, w), d = minus(a, m), b = d[0] * u[0] + d[1] * u[1], q = b * b - d[0] ** 2 - d[1] ** 2 + r * r; return q < 0 ? [] : [-b - Math.sqrt(q), -b + Math.sqrt(q)].filter(t => t > 1e-6).map(t => plus(a, u, t)); }
function geradeGerade(a, w, b, v) { const u = pol([0, 0], 1, w), n = pol([0, 0], 1, v), d = minus(b, a), k = (d[0] * n[1] - d[1] * n[0]) / (u[0] * n[1] - u[1] * n[0]); return plus(a, u, k); }
function lotfuss(p, a, b) { const u = minus(b, a), k = ((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2); return plus(a, u, k); }
const einheiten = t => t.replaceAll("′(", "′\u2060(").replaceAll(" | ", "\u00a0|\u00a0").replace(/(\d) (cm|m|mm|Grad)\b/g, "$1\u00a0$2").replace(/(\S) ([·:=+−<>]) (?=\S)/g, "$1\u00a0$2\u00a0");

/* ---------- Dinge auf dem Papier ---------- */
const St = (a, b, farbe = TX, o = {}) => ({ dick: 4, ...o, k: "strecke", a, b, farbe });
const Pt = (p, name = "", nach = [0, 1], farbe = TX, o = {}) => ({ k: "punkt", p, name, nach, farbe, ...o });
const Bo = (m, r, von, bis, farbe = OR, o = {}) => ({ ...o, k: "bogen", m, r, von, bis, farbe });
const Tx = (p, t, kl = "", o = {}) => ({ k: "text", p, t, kl, ...o });
const Wi = (s, von, bis, t = "", farbe = LI, o = {}) => ({ k: "winkel", s, von, bis, t, farbe, ...o });
const Rw = (s, w, o = {}) => ({ k: "rw", s, w, ...o });
const Fl = (ps, farbe = GR, o = {}) => ({ k: "flaeche", ps, farbe, ...o });
/* ---------- Was in einem Schritt passiert ---------- */
const zirkel = (m, r, von, bis, farbe = OR, o = {}) => ({ k: "zirkel", m, r, von, bis, farbe, ...o }); // hinstellen, dann ziehen
const lineal = (a, b, farbe = GR, o = {}) => ({ k: "lineal", a, b, farbe, seite: 1, halb: 5, ...o }); // Geodreieck als Lineal anlegen, dann zeichnen
const geo = (o, w, x = {}) => ({ k: "geo", o, w, seite: 1, halb: 4, ...x });
const dazu = (...dinge) => ({ k: "dazu", dinge }), weg = { k: "weg" }, leer = { k: "leer" };
const zeigen = (...dinge) => ({ k: "hell", dinge }), eigen = (ms, f) => ({ k: "eigen", ms, f });
const dauer = o => ({ zirkel: 750 + (o.still ? 0 : Math.min(Math.max(Math.abs(o.bis - o.von) * 7, 500), 2000)), lineal: 1500, geo: 900, dazu: 400, weg: 300, leer: 1, hell: 1100, eigen: o.ms })[o.k];

/* Karte: x0 bis x1 Zentimeter passen in 720 Einheiten */
function karte(svg, [x0, x1, y0, y1]) {
  const m = 720 / (x1 - x0), h = Math.round((y1 - y0) * m); svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren();
  const eb = [0, 1, 2, 3, 4].map(() => svg.appendChild(el("g"))); // Flächen, Linien, Punkte und Text, Werkzeug, Tippziele
  return { m, h, svg, P: p => [(p[0] - x0) * m, (y1 - p[1]) * m], zurueck: q => [q[0] / m + x0, y1 - q[1] / m], auf: (i, e) => (eb[i].append(e), e), leeren: () => eb.slice(0, 4).forEach(g => g.replaceChildren()), ziele: eb[4] };
}
const kreisPfad = (K, m, r, von, bis) => { const n = Math.max(2, Math.ceil(Math.abs(bis - von) / 4)); return "M" + Array.from({ length: n + 1 }, (_, i) => K.P(pol(m, r, von + (bis - von) * i / n)).map(v => v.toFixed(1)).join(" ")).join("L"); };
function mal(K, d, u = 1, dicker = 0) {
  if (u <= 0) return; const P = K.P, s = f => ({ fill: "none", stroke: f, "stroke-width": (d.dick || 4) + dicker, "stroke-linecap": "round", "stroke-linejoin": "round", ...(d.dash ? { "stroke-dasharray": d.dash } : {}) });
  if (d.k === "strecke") K.auf(1, linie(P(d.a), P(plus(d.a, minus(d.b, d.a), u)), s(d.farbe)));
  if (d.k === "bogen") K.auf(1, el("path", { d: kreisPfad(K, d.m, d.r, d.von, d.von + (d.bis - d.von) * u), ...s(d.farbe), "stroke-width": (d.dick || 3) + dicker }));
  if (d.k === "flaeche") K.auf(0, el("polygon", { points: punkte(d.ps.map(P)), fill: d.farbe, opacity: (d.stark || .18) * u }));
  if (d.k === "text") { const q = P(d.p), e = K.auf(2, schrift([q[0] + (d.dx || 0), q[1] + (d.dy || 0)], einheiten(d.t), d.kl, d.anker)); e.setAttribute("opacity", u); }
  if (d.k === "punkt") { const q = P(d.p); K.auf(2, el("circle", { cx: q[0], cy: q[1], r: (d.gross || 7) + dicker, fill: d.farbe, opacity: u }));
    if (d.name) { const n = d.nach, l = Math.hypot(...n) || 1, e = K.auf(2, schrift([q[0] + n[0] / l * 41, q[1] - n[1] / l * 41], d.name)); e.style.fill = d.farbe; e.setAttribute("opacity", u); } }
  if (d.k === "winkel") { const r = (d.r || 52) / K.m; K.auf(1, el("path", { d: kreisPfad(K, d.s, r, d.von, d.von + (d.bis - d.von) * u), ...s(d.farbe) }));
    if (d.t) { const a = Math.abs(d.bis - d.von), q = P(pol(d.s, (d.weit || Math.max(r * K.m + 40, 38 / Math.tan(Math.min(a, 120) / 2 * RAD))) / K.m, (d.von + d.bis) / 2)), e = K.auf(2, schrift(q, d.t)); e.style.fill = d.farbe; e.setAttribute("opacity", u); } }
  if (d.k === "rw") { const a = 26 / K.m, p = [pol(d.s, a, d.w), pol(pol(d.s, a, d.w), a, d.w + 90), pol(d.s, a, d.w + 90)].map(P), c = P(pol(pol(d.s, a * .5, d.w), a * .5, d.w + 90)); K.auf(1, el("polyline", { points: punkte(p), ...s(d.farbe || GR), "stroke-width": 3, opacity: u })); K.auf(1, el("circle", { cx: c[0], cy: c[1], r: 3.5, fill: d.farbe || GR, opacity: u })); }
}
/* Zirkel: Nadel in m, Stiftspitze im Abstand r in Richtung w. Er liegt wie auf dem Papier, das Gelenk seitlich (s = 1 links von der Öffnung, −1 rechts). Beide Schenkel sind gleich lang. */
function malZirkel(K, { m, r, w, op = 1, s = 1 }) {
  if (op <= 0) return; const a = K.P(m), b = K.P(pol(m, r, w)), d = weite(a, b), L = Math.max(205, d * .56), h = Math.sqrt(L * L - d * d / 4) * s, n = [-Math.sin(w * RAD), -Math.cos(w * RAD)], g = [(a[0] + b[0]) / 2 + n[0] * h, (a[1] + b[1]) / 2 + n[1] * h], gr = K.auf(3, el("g", { opacity: op, "stroke-linecap": "round" }));
  const auf = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], z = (p, q, f, n) => gr.append(linie(p, q, { stroke: f, "stroke-width": n }));
  z(g, auf(g, a, .86), "#2b3440", 13); z(g, auf(g, a, .86), "#8b98a8", 8); z(auf(g, a, .84), a, "#2b3440", 4);
  z(g, auf(g, b, .62), "#2b3440", 13); z(g, auf(g, b, .62), "#8b98a8", 8); z(auf(g, b, .55), auf(g, b, .88), "#3b2c21", 15); z(auf(g, b, .55), auf(g, b, .88), "#f2b91d", 10); z(auf(g, b, .88), b, "#24221f", 5);
  z(plus(g, n, 34 * s), g, "#2b3440", 11); gr.append(el("circle", { cx: g[0], cy: g[1], r: 15, fill: "#d6402b", stroke: "#2b3440", "stroke-width": 3 }), el("circle", { cx: a[0], cy: a[1], r: 4.5, fill: "#24221f", stroke: "#fff", "stroke-width": 1.5 }));
}
/* Geodreieck: Nullpunkt in o, lange Kante in Richtung w, Körper links davon (seite 1) oder rechts (−1). halb: halbe Kante in cm. Kante und Winkelmarken sind maßstäblich.
   skala: Zahlen alle so viel Grad. linien: Parallelen zur Kante alle 1 cm mit Zahl. */
function malGeo(K, { o, w, seite = 1, halb = 4, op = 1, skala = 0, linien = false, gross = 24, mittel = null, innen = true }) {
  if (op <= 0) return; const u = pol([0, 0], 1, w), n = pol([0, 0], 1, w + 90 * seite), W = (x, y) => K.P([o[0] + u[0] * x + n[0] * y, o[1] + u[1] * x + n[1] * y]), g = K.auf(3, el("g", { opacity: op }));
  const F = "#2a7a9c", str = (a, b, n) => g.append(linie(a, b, { stroke: F, "stroke-width": n })), zahlAuf = (p, t, gr) => { const e = schrift(p, t); e.style.fontSize = gr + "px"; g.append(e); };
  g.append(el("polygon", { points: punkte([W(-halb, 0), W(halb, 0), W(0, halb)]), fill: "#7cc6e2", "fill-opacity": .28, stroke: F, "stroke-width": 3, "stroke-linejoin": "round" })); if (mittel) g.append(linie(W(0, 0), W(0, halb), { stroke: mittel, "stroke-width": 6 })); else str(W(0, 0), W(0, halb), 2);
  for (let x = -Math.floor(halb - .3); x <= halb - .3; x += .5) str(W(x, 0), W(x, x % 1 ? .14 : .26), 2);
  if (linien) for (let y = 1; y < halb * .85; y++) { str(W(-(halb - y) * .8, y), W((halb - y) * .8, y), 2.5); zahlAuf(W(.3, y - .02), y, gross); }
  if (skala) { const R = .7 * halb; for (let a = 0; a <= 180; a += 5) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), l = a % 10 ? .97 : .94; str(W(c * R, s * R), W(c * R * l, s * R * l), a % 10 ? 1.5 : 2.5); }
    for (let a = 0; a <= 180; a += skala) { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), h = a % 180 ? 0 : (gross * .5 + 2) / K.m, r1 = R - 24 / K.m, r2 = r1 - gross * 1.75 / K.m; zahlAuf(W(c * r1, s * r1 + h), a, gross); if (innen) zahlAuf(W(c * r2, s * r2 + h), 180 - a, gross - (skala === 10 ? 6 : 3)); } }
}
const malStift = (K, p, op = 1) => { const q = K.P(p), g = K.auf(3, el("g", { opacity: op, transform: `translate(${q[0]} ${q[1]}) rotate(28)` })); g.append(linie([0, -14], [0, -84], { stroke: "#3b2c21", "stroke-width": 15, "stroke-linecap": "butt" }), linie([0, -16], [0, -82], { stroke: "#f2b91d", "stroke-width": 10, "stroke-linecap": "butt" }), el("path", { d: "M-7-15L0 0L7-15Z", fill: "#e8c79a", stroke: "#3b2c21", "stroke-width": 2 })); };

/* Zeichnet den Zustand: alles aus vorher ist fertig, ops laufen seit t Millisekunden. vorschau: { zirkel, geo, dinge } für Regler */
function zeichne(K, vorher, ops, t, vorschau = {}) {
  K.leeren(); let dinge = [], z = null, g = null, stift = null; const hell = [];
  const winkelMisch = (a, b, u) => a + (((b - a) % 360 + 540) % 360 - 180) * u;
  const tu = (o, t) => {
    if (o.k === "zirkel") { const a = weich(t, 0, 750), b = o.still ? 0 : weich(t, 750, dauer(o) - 750), s = o.s || (Math.cos(o.von * RAD) < -.01 ? -1 : 1), v = z || { m: plus(o.m, [0, .8]), r: o.r, w: o.von, op: 0, s }, da = z ? 1 : a;
      z = a < 1 ? { m: plus(v.m, minus(o.m, v.m), a), r: v.r + (o.r - v.r) * a, w: winkelMisch(v.w, o.von, a), op: da, s: v.s + (s - v.s) * a } : { m: o.m, r: o.r, w: o.von + (o.still ? 0 : (o.bis - o.von) * b), op: 1, s };
      if (!o.still && b > 0) dinge.push([Bo(o.m, o.r, o.von, o.bis, o.farbe, o), b]); if (g) { g = { ...g, op: 1 - a }; if (a === 1) g = null; } stift = null; }
    if (o.k === "geo" || o.k === "lineal") { const zl = o.k === "lineal" ? { o: plus(o.nullpunkt || o.a, pol([0, 0], 4 / K.m, winkelVon(o.a, o.b) + 90 * o.seite)), w: winkelVon(o.a, o.b), seite: o.seite, halb: o.halb, mittel: o.mittel } : o, a = weich(t, 0, o.k === "lineal" ? 650 : 900), alt = g && g.seite === zl.seite && g.halb === zl.halb ? g : null, v = alt || { o: plus(zl.o, [0, -.8]), w: zl.w };
      g = { ...zl, o: plus(v.o, minus(zl.o, v.o), a), w: winkelMisch(v.w, zl.w, a), op: alt ? 1 : a }; if (a === 1) g.w = zl.w; if (z) { z = { ...z, op: 1 - a }; if (a === 1) z = null; }
      if (o.k === "lineal") { const b = weich(t, 650, 850); if (b > 0) { dinge.push([St(o.a, o.b, o.farbe, o), b]); stift = b < 1 ? plus(o.a, minus(o.b, o.a), b) : null; } } }
    if (o.k === "dazu") o.dinge.forEach(d => dinge.push([d, ["strecke", "bogen"].includes(d.k) ? weich(t, 0, 400) : Math.min(t / 300, 1)]));
    if (o.k === "leer") { dinge = []; z = g = null; }
    if (o.k === "weg") { const a = weich(t, 0, 300); for (const x of [z, g]) if (x) x.op = 1 - a; if (a === 1) z = g = null; stift = null; }
    if (o.k === "hell" && t < 1100) o.dinge.forEach(d => hell.push([d, 9 * Math.sin(t / 1100 * 2 * Math.PI) ** 2]));
    if (o.k === "eigen") dinge.push([{ k: "eigen", f: o.f }, Math.min(t / o.ms, 1)]);
  };
  vorher.forEach(o => tu(o, Infinity)); for (const o of ops) { if (t <= 0) break; tu(o, t); t -= dauer(o); }
  for (const d of vorschau.dinge || []) dinge.push([d, 1]);
  dinge.forEach(([d, u]) => d.k === "eigen" ? d.f(K, u) : mal(K, d, u)); hell.forEach(([d, x]) => mal(K, d, 1, x));
  if (vorschau.geo) { g = vorschau.geo; z = null; } if (vorschau.zirkel) { z = vorschau.zirkel; g = null; }
  if (g) { malGeo(K, g); for (const d of g.ueber || []) d.f({ ...K, auf: (i, e) => (K.auf(3, e).setAttribute("opacity", g.op ?? 1), e) }, 1); } if (z) malZirkel(K, z); if (stift) malStift(K, stift);
}

/* ---------- Baustelle: Schritt für Schritt, vor und zurück ----------
   bau(id, svg, { kasten, start, schritte, ok, offen, dann })
   schritt: { text, ops: w => […], danach, tu }. w merkt sich, was eingestellt wurde.
   tu: { art: "tipp", wo: w => [{ p | strecke, name, ok, text }], anzahl, hilfe, sonst }
       { art: "regler", min, max, step, start, label, wert: v => Text, zeig: (v, w) => vorschau, knopf, los: (v, w) => ops, fehl: (v, w) => Text oder null, merk: (v, w) => …, richtig, hilfe }
       { art: "wahl", antworten: [[Text, stimmt, Rückmeldung]] }
       { art: "schieb", ps, ziel: [x, y], namen, fest: () => dinge, x: [von, bis], y: [von, bis], knopf, fehl: v => Text oder null, hilfe }   ganze Figur ziehen oder mit Pfeilknöpfen schieben
       { art: "gitter", x: [von, bis], y: [von, bis], start, ziel, name, koord: true, fehl: p => Text, hilfe }   Gitterpunkt antippen oder mit Pfeilknöpfen anfahren */
function bau(id, svg, { kasten, start = [], schritte, ok, offen = false, dann, ruhigStart = false }) {
  const ziel = $(id), K = karte(svg, kasten), w = {}; let i = 0, geschafft = 0, lauf = 0, treffer = [], fertigAlles = false, hilfen = 0;
  const holen = (x, ...a) => typeof x === "function" ? x(...a) : x || [], opsVon = s => holen(s.ops, w), vorher = (n, mitVor = true) => [dazu(...holen(start, w)), ...schritte.slice(0, n).flatMap(s => [...(s.vor || []), ...opsVon(s)]), ...(mitVor && schritte[n]?.vor || [])]; // vor: was beim Start des Schritts schon da ist
  ziel.hidden = false; svg.closest(".rahmen").classList.add("klebt");
  ziel.innerHTML = `<div class="aufgabe baustelle"><p></p><div class="werk"></div><div class="antwort" role="status"></div><div class="knoepfe"><button type="button" class="zur" aria-label="Einen Schritt zurück" title="Einen Schritt zurück">${symbol("arrow-left")}</button><button type="button" class="noch" aria-label="Diesen Schritt noch mal ansehen" title="Diesen Schritt noch mal ansehen">${symbol("arrow-clockwise")}</button><button type="button" class="vor haupt">${symbol("arrow-right")}Nächster Schritt</button></div><div class="schluss"></div></div>`;
  const q = s => ziel.querySelector(s), kopf = q("p"), werk = q(".werk"), aus = q(".antwort"), zur = q(".zur"), noch = q(".noch"), vor = q(".vor"), schluss = q(".schluss");
  const sag = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html ? `<p>${einheiten(html)}</p>` : ""; if (html) inSicht(aus); };
  const los = (ops, danach = () => {}, basis = vorher(i)) => { const nr = ++lauf, ganz = ops.reduce((s, o) => s + dauer(o), 0); let t0 = null;
    if (ruhig || !svg.getBoundingClientRect().height) { zeichne(K, basis, ops, Infinity); return danach(); }
    zeichne(K, basis, ops, .01); requestAnimationFrame(function s(t) { if (nr !== lauf) return; t0 ??= t; if (!svg.getBoundingClientRect().height) t0 = -1e9; zeichne(K, basis, ops, Math.min(t - t0, ganz) || .01); t - t0 < ganz ? requestAnimationFrame(s) : danach(); }); };
  const zieleWeg = () => { K.ziele.replaceChildren(); svg.classList.remove("tippbar"); svg.onclick = null; };
  const knoepfe = () => { zur.hidden = i === 0; const erledigt = i < geschafft; noch.hidden = !erledigt || !opsVon(schritte[i]).length || ruhig; vor.hidden = !erledigt || i === schritte.length - 1; };
  function geschafftSchritt(text) {
    const s = schritte[i]; geschafft = Math.max(geschafft, i + 1); werk.replaceChildren(); zieleWeg(); knoepfe();
    const satz = text ?? holen(s.danach, w); if (s.tu && !satz?.length && i === schritte.length - 1) return sag("", ""); sag((s.tu ? "<strong>Richtig.</strong> " : "") + (typeof satz === "string" ? satz : ""), s.tu ? "ok" : ""); if (!s.tu && typeof satz === "string" && satz) aus.className = "antwort ok";
  }
  const abspielen = () => { const s = schritte[i]; los(opsVon(s), () => { if (i === schritte.length - 1 && geschafft === schritte.length) ende(); }); };
  function ende() { if (fertigAlles) return; fertigAlles = true; q(".baustelle").classList.add("geloest"); schluss.className = "schluss antwort ok"; schluss.innerHTML = `<p>${einheiten(holen(ok, w))}</p>`; if (!offen) geloest(ziel, schluss); inSicht(schluss); dann && dann(w); }
  function gehe(n) { i = n; hilfen = 0; const s = schritte[i], neu = i >= geschafft; werk.replaceChildren(); zieleWeg(); sag("", "");
    kopf.innerHTML = `${schritte.length > 1 ? `<span class="schritt">Schritt ${i + 1} von ${schritte.length}</span>` : ""}${einheiten(s.text)}`;
    if (!neu) { zeichne(K, vorher(i + 1, false), [], 0); knoepfe(); const d = holen(s.danach, w); if (typeof d === "string" && d) { aus.className = "antwort ok"; aus.innerHTML = `<p>${einheiten(d)}</p>`; } return; }
    if (!s.tu) { geschafft = i + 1; knoepfe(); geschafftSchritt(); return abspielen(); }
    knoepfe(); zeichne(K, vorher(i), [], 0); ART[s.tu.art](s.tu); }
  zur.onclick = () => { lauf++; gehe(i - 1); }; vor.onclick = () => { lauf++; const alt = i + 1 < geschafft; gehe(i + 1); if (alt) los(opsVon(schritte[i])); }; noch.onclick = () => los(opsVon(schritte[i]));
  const hilfeKnopf = f => { const b = document.createElement("button"); b.type = "button"; b.className = "hilfe"; b.innerHTML = `${symbol("lightbulb")}<span>Hilf mir</span>`; b.onclick = () => { hilfen++; b.lastChild.textContent = "Zeig es mir"; f(hilfen, b); }; return b; };
  const reihe = (...b) => { const d = document.createElement("div"); d.className = "knoepfe"; d.append(...b); werk.append(d); return d; };
  const orte = (liste, waehle) => { K.ziele.replaceChildren(); svg.classList.add("tippbar");
    liste.forEach(z => { const e = z.strecke ? linie(K.P(z.strecke[0]), K.P(z.strecke[1]), { class: "ziel", stroke: "transparent", "stroke-width": 50 }) : (([x, y]) => el("circle", { cx: x, cy: y, r: z.r || 23, class: "ziel", fill: "transparent", stroke: LE, "stroke-width": 3, "stroke-dasharray": "7 7" }))(K.P(z.p));
      e.setAttribute("tabindex", 0); e.setAttribute("role", "button"); e.setAttribute("aria-label", z.name); e.onkeydown = ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); waehle(z); } }; z.e = e; K.ziele.append(e); }); };
  const stelle = ev => { const r = svg.getBoundingClientRect(), b = 720 / r.width; return [(ev.clientX - r.left) * b, (ev.clientY - r.top) * b]; };
  const abstand = (s, z) => { if (!z.strecke) return weite(s, K.P(z.p)); const [a, b] = z.strecke.map(K.P), u = minus(b, a), k = Math.min(Math.max(((s[0] - a[0]) * u[0] + (s[1] - a[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2), 0), 1); return weite(s, plus(a, u, k)); };
  const ART = {
    schieb(tu) { let v = [...(tu.start || [0, 0])]; const d = document.createElement("div"); d.className = "steuer"; d.innerHTML = PFEILTASTEN + '<span class="wert" role="status"></span>'; werk.append(d);
      werk.insertAdjacentHTML("beforeend", '<p class="neben">Du kannst auch am runden Griff im Bild ziehen.</p>');
      const m = schwer(tu.ps), q0 = K.P(m), g = el("g", { class: "griff" }); g.append(el("polygon", { points: punkte(tu.ps.map(p => minus(K.P(p), q0))), fill: "transparent" })); g.insertAdjacentHTML("beforeend", '<circle r="40" fill="transparent"/><circle r="25" fill="var(--z)" stroke="var(--papier)" stroke-width="4"/><path d="M-15 0H15M0-15V15M-10-5L-15 0L-10 5M10-5L15 0L10 5M-5-10L0-15L5-10M-5 10L0 15L5 10" fill="none" stroke="var(--papier)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'); K.ziele.append(g);
      const zeig = () => { lauf++; const p = K.P(plus(m, v)); g.setAttribute("transform", `translate(${p[0]} ${p[1]})`); d.querySelector(".wert").textContent = wort(v); zeichne(K, vorher(i), [], 0, { dinge: [...holen(tu.fest, v), ...tri(schub(tu.ps, v), BL, tu.namen || [])] }); };
      const setz = n => { n = [Math.min(Math.max(n[0], tu.x[0]), tu.x[1]), Math.min(Math.max(n[1], tu.y[0]), tu.y[1])]; if (n[0] === v[0] && n[1] === v[1]) return; v = n; sag("", ""); zeig(); };
      d.onclick = ev => { const b = ev.target.closest("button"); if (b) setz([v[0] + +b.dataset.x, v[1] + +b.dataset.y]); };
      let zug = null; g.onpointerdown = ev => { ev.preventDefault(); g.setPointerCapture(ev.pointerId); zug = { s: stelle(ev), v }; }; g.onpointermove = ev => { if (!zug) return; const s = stelle(ev); setz([zug.v[0] + Math.round((s[0] - zug.s[0]) / K.m), zug.v[1] - Math.round((s[1] - zug.s[1]) / K.m)]); }; g.onpointerup = g.onpointercancel = () => { zug = null; };
      zeig(); const b = document.createElement("button"); b.type = "button"; b.className = "haupt"; b.textContent = tu.knopf || "Liegt richtig";
      b.onclick = () => { if (v[0] !== tu.ziel[0] || v[1] !== tu.ziel[1]) return sag(tu.fehl?.(v) || tu.hilfe, "hinweis"); geschafftSchritt(); abspielen(); };
      reihe(b, hilfeKnopf((n, h) => { if (n > 1) { setz(tu.ziel); h.hidden = true; sag(`Jetzt liegt die Figur richtig. Drück auf „${b.textContent}“.`, "hinweis"); } else sag(tu.hilfe, "hinweis"); })); },
    gitter(tu) { let p = [...tu.start]; const d = document.createElement("div"); d.className = "steuer"; d.innerHTML = [["←", "links", -1, 0], ["→", "rechts", 1, 0], ["↑", "oben", 0, 1], ["↓", "unten", 0, -1]].map(([t, n, x, y]) => `<button type="button" data-x="${x}" data-y="${y}" aria-label="Ein Kästchen nach ${n}">${t}</button>`).join("") + '<span class="wert" role="status"></span>'; werk.append(d); svg.classList.add("tippbar");
      const zeig = () => { lauf++; d.querySelector(".wert").textContent = tu.koord ? `Dein Punkt „?“ liegt bei (${zahl(p[0])}\u00a0|\u00a0\u2060${zahl(p[1])}).` : ""; const q = K.P(p), frei = n => { const l = Math.hypot(...n), a = [q[0] + n[0] / l * 41, q[1] - n[1] / l * 41]; return a[0] > 20 && a[0] < 700 && a[1] > 24 && a[1] < K.h - 24 && andere.every(b => weite(a, b) > 46); };
        zeichne(K, vorher(i), [], 0); const andere = [...svg.querySelectorAll("text")].map(e => [+e.getAttribute("x"), +e.getAttribute("y")]), nach = [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]].find(frei) || [0, 1]; // das Fragezeichen weicht anderen Schildern aus
        zeichne(K, vorher(i), [], 0, { dinge: [Pt(p, "?", nach, LI, { gross: 12 })] }); };
      const setz = q => { p = [Math.min(Math.max(q[0], tu.x[0]), tu.x[1]), Math.min(Math.max(q[1], tu.y[0]), tu.y[1])]; sag("", ""); zeig(); };
      d.onclick = ev => { const b = ev.target.closest("button"); if (b) setz([p[0] + +b.dataset.x, p[1] + +b.dataset.y]); }; svg.onclick = ev => setz(K.zurueck(stelle(ev)).map(Math.round)); zeig();
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt"; b.textContent = tu.knopf || `Hier liegt ${tu.name}`; b.onclick = () => { if (p[0] === tu.ziel[0] && p[1] === tu.ziel[1]) { geschafftSchritt(); return abspielen(); } sag(tu.fehl(p) || tu.hilfe, "hinweis"); };
      reihe(b, hilfeKnopf((n, h) => { if (n > 1) { setz(tu.ziel); h.hidden = true; sag(`Dort liegt ${tu.name}. Drück auf den blauen Knopf.`, "hinweis"); } else sag(tu.hilfe, "hinweis"); })); },
    tipp(tu) { const liste = holen(tu.wo, w).map(z => ({ ...z })), da = []; treffer = liste; let daneben = 0;
      const winken = () => liste.filter(z => z.ok && !da.includes(z)).forEach(z => { z.e.classList.add("winkt"); z.e.setAttribute("stroke", LI); z.e.removeAttribute("stroke-dasharray"); });
      const waehle = z => { if (i < geschafft || da.includes(z)) return;
        if (!z.ok) { daneben++; sag(z.text || tu.hilfe, "hinweis"); if (daneben >= 2) winken(); return; }
        da.push(z); w.getippt = da.map(x => x.p); z.e.setAttribute("stroke", GR); z.e.removeAttribute("stroke-dasharray"); z.e.setAttribute("stroke-width", 6); z.e.classList.remove("winkt");
        if (da.length < (tu.anzahl || 1)) return sag(z.text || "Richtig. Es gibt noch einen.", "ok"); if (tu.merk) tu.merk(z, w); geschafftSchritt(z.gut); abspielen(); };
      orte(liste, waehle); svg.onclick = ev => { const s = stelle(ev), z = liste.map(z => [abstand(s, z), z]).sort((a, b) => a[0] - b[0])[0]; if (z[0] > (z[1].r || 55)) return sag(tu.sonst || "Tipp auf einen der gestrichelten Kreise.", "hinweis"); waehle(z[1]); };
      reihe(hilfeKnopf((n, b) => { sag(tu.hilfe, "hinweis"); if (n > 1) { winken(); b.hidden = true; } })); },
    regler(tu) { let v = tu.start, probe = false; const l = document.createElement("label"); l.className = "regler"; l.innerHTML = `<span>${tu.label} <span class="wert"></span></span><input type="range" min="${tu.min}" max="${tu.max}" step="${tu.step}" value="${v}">`; werk.append(l); const feld = l.querySelector("input");
      const zeig = () => { lauf++; l.querySelector(".wert").textContent = tu.wert ? einheiten(tu.wert(v, w)) : ""; zeichne(K, vorher(i), [], 0, tu.zeig(v, w)); };
      feld.oninput = () => { v = +feld.value; if (probe) { probe = false; sag("", ""); } zeig(); }; zeig();
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt"; b.textContent = tu.knopf || "Fertig eingestellt";
      b.onclick = () => { const f = tu.fehl(v, w), ops = tu.los ? tu.los(v, w) : []; b.disabled = true;
        if (f) { probe = true; return los(ops, () => { b.disabled = false; if (!ops.length) zeig(); sag(f, "hinweis"); }); }
        tu.merk && tu.merk(v, w); schritte[i].ops ??= () => ops; geschafftSchritt(); abspielen(); };
      reihe(b, hilfeKnopf((n, h) => { if (n > 1) { v = tu.loesung; feld.value = v; zeig(); h.hidden = true; sag("Der Regler steht jetzt richtig. Drück auf den blauen Knopf.", "hinweis"); } else sag(tu.hilfe, "hinweis"); })); w.regler = feld; },
    wahl(tu) { const d = document.createElement("div"); d.className = "auswahl"; werk.append(d);
      tu.antworten.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = einheiten(t); b.onclick = () => { if (stimmt) { schritte[i].danach ??= rueck; geschafftSchritt(rueck); abspielen(); } else sag(rueck, "hinweis"); }; d.append(b); }); },
  };
  const api = { ziel, w, los: () => gehe(0), stand: () => ({ i, geschafft, fertig: fertigAlles, art: schritte[i].tu?.art, treffer }), bild: K };
  const s = ziel.closest(".seite").id; zeichne(K, vorher(0), [], 0);
  if (!ruhigStart) { const alt = beimZeigen[s]; beimZeigen[s] = einmal(() => { alt && alt(); gehe(0); }); } else gehe(0);
  (window.baustellen ??= {})[id] = api; return api; // für die Prüfskripte
}
const schwer = ps => [0, 1].map(i => ps.reduce((s, p) => s + p[i], 0) / ps.length);
/* Figur mit Ecken. namen: Buchstaben an den Ecken, nach außen gesetzt. hohl: nur gestrichelter Umriss */
function tri(ps, farbe = BL, namen = [], { hohl = false, stark = .22, dick = 5, nach = [] } = {}) {
  const m = schwer(ps); return [...(hohl ? [] : [Fl(ps, farbe, { stark })]), ...ps.map((p, i) => St(p, ps[(i + 1) % ps.length], farbe, hohl ? { dash: "9 9", dick: 3 } : { dick })), ...ps.flatMap((p, i) => namen[i] ? [Pt(p, namen[i], nach[i] || minus(p, m), farbe)] : [])];
}
const ABC = ["A", "B", "C"], ABC1 = ["A′", "B′", "C′"];
/* Karopapier. achsen: Kreuz mit Zahlen bei [0|0] */
const Gi = (x0, x1, y0, y1, achsen = false) => ({ k: "eigen", f: K => { const g = K.auf(0, el("g")), z = (a, b, s) => g.append(linie(K.P(a), K.P(b), s)), fein = { stroke: "var(--linie)", "stroke-width": 2 };
  for (let x = Math.ceil(x0); x <= x1; x++) z([x, y0], [x, y1], fein); for (let y = Math.ceil(y0); y <= y1; y++) z([x0, y], [x1, y], fein); if (!achsen) return;
  const s = { stroke: LE, "stroke-width": 4 }; z([x0, 0], [x1, 0], s); z([0, y0], [0, y1], s); const t = (p, dx, dy, n) => { const [a, b] = K.P(p), e = schrift([a + dx, b + dy], zahl(n)); e.style.fontSize = "26px"; e.style.fontWeight = 400; e.style.fill = LE; g.append(e); };
  for (let x = Math.ceil(x0 + .4); x <= x1 - .4; x++) if (x && x % 2 === 0) { z([x, -.12], [x, .12], s); t([x, 0], 0, 24, x); } for (let y = Math.ceil(y0 + .4); y <= y1 - .4; y++) if (y && y % 2 === 0) { z([-.12, y], [.12, y], s); t([0, y], -24, 0, y); } } });
const bildAus = (id, kasten, ...dinge) => { const K = karte($(id), kasten); dinge.flat().forEach(d => d.k === "eigen" ? d.f(K, 1) : mal(K, d)); return K; };
/* Auswahl ohne Pfeil, für Fragen in mehreren Teilen */
function waehlen(z, { frage, antworten }, danach) { z.hidden = false; z.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = z.firstChild, aus = box.querySelector(".antwort"); let zu = false, daneben = 0;
  antworten.forEach(([t, ja, r]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => { if (zu) return; aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = `<p>${ja ? "<strong>Richtig.</strong> " : ""}${einheiten(r)}</p>`; if (ja) { zu = true; b.style.borderColor = "var(--gut)"; box.classList.add("geloest"); danach(daneben, aus); } else daneben++; inSicht(aus); }; box.querySelector(".auswahl").append(b); }); }
/* Aufgaben in Teilen: Das Bild zeigt, was dieser Teil fragt */
function teile(basis, liste, dann) {
  const los = i => { const s = liste[i], z = $(`${basis}-${i + 1}`), letzter = i === liste.length - 1, frage = `<span class="schritt">Teil ${i + 1} von ${liste.length}</span>${einheiten(s.frage)}`; s.bild?.();
    const weiter = aus => { s.dann?.(); if (letzter) return dann?.(); const w = document.createElement("button"); w.type = "button"; w.className = "haupt naechste"; w.textContent = "Nächste Frage"; w.onclick = () => { w.remove(); los(i + 1); z.hidden = true; inSicht($(`${basis}-${i + 2}`)); }; aus.append(w); };
    if (s.antworten) return waehlen(z, { ...s, frage }, (n, aus) => { if (letzter) geloest(z, aus); weiter(aus); });
    aufgabe(z, { ...s, frage, ok: einheiten(s.ok), hilfen: (s.hilfen || []).map(einheiten), offen: !letzter, dann: () => weiter(z.querySelector(".antwort")) }); };
  los(0);
}

/* ---------- Zwei Zahlen eintippen ---------- */
const fest = t => String(t).replace(/([\d)²]) ([·:+−]) (?=[\d(−√])/g, "$1\u00a0$2\u00a0").replace(/ = (?=[\d(−√])/g, " =\u00a0");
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
  const zwei = t.art !== "zahl", soll = [].concat(t.soll), feld = (k, n) => `<input type="text" inputmode="decimal" autocomplete="off" class="${k}" ${k ? `placeholder="${k}"` : ""} aria-label="${n}">`, minus = zwei || t.minus ? '<button type="button" class="minus" aria-label="Minus einfügen oder wegnehmen">Minus</button>' : "";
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
const uhr = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* ---------- Verschieben ---------- */
const PFEILTASTEN = [["←", "links", -1, 0], ["→", "rechts", 1, 0], ["↑", "oben", 0, 1], ["↓", "unten", 0, -1]].map(([t, n, x, y]) => `<button type="button" data-x="${x}" data-y="${y}" aria-label="Ein Kästchen nach ${n}">${t}</button>`).join("");
const schub = (ps, v, u = 1) => ps.map(p => plus(p, v, u));
/* „3 nach rechts und 2 nach oben“ */
const wort = ([x, y], und = " und ") => [x && `${zahl(Math.abs(x))} nach ${x > 0 ? "rechts" : "links"}`, y && `${zahl(Math.abs(y))} nach ${y > 0 ? "oben" : "unten"}`].filter(Boolean).join(und) || "noch nicht verschoben";
const xy = p => `(${zahl(p[0])}\u00a0|\u00a0\u2060${zahl(p[1])})`, gl = (p, q) => p[0] === q[0] && p[1] === q[1];
/* Der Pfeil als zwei Zahlen übereinander, geschrieben wie in der Lektion Vektoren */
const sp = (x, y) => `<span class="spalte" role="img" aria-label="oben ${zahl(x)}, unten ${zahl(y)}"><i>${zahl(x)}</i><i>${zahl(y)}</i></span>`;
document.querySelectorAll("[data-spalte]").forEach(e => { e.outerHTML = sp(...e.dataset.spalte.split(" ").map(Number)); });
/* Verschiebungspfeil von a nach b, wächst mit u */
const Pf = (a, b, f = LI, { dick = 7, op = 1, dash } = {}) => ({ k: "eigen", f: (K, u = 1) => { const A = K.P(a), E = K.P(plus(a, minus(b, a), u)), l = weite(A, E); if (l < 4) return; const e = [(E[0] - A[0]) / l, (E[1] - A[1]) / l], n = [-e[1], e[0]], k = Math.min(26, l * .7), h = k * .46, z = [E[0] - e[0] * k, E[1] - e[1] * k];
  const g = K.auf(1, el("g", { opacity: op })); g.append(linie(A, [E[0] - e[0] * k * .8, E[1] - e[1] * k * .8], { stroke: f, "stroke-width": dick, "stroke-linecap": "butt", ...(dash ? { "stroke-dasharray": dash } : {}) }), el("polygon", { points: punkte([E, [z[0] + n[0] * h, z[1] + n[1] * h], [z[0] - n[0] * h, z[1] - n[1] * h]]), fill: f })); } });
/* Spalte mit zwei Zahlen im Bild, Mitte bei p */
const Sp = (p, x, y) => ({ k: "eigen", f: K => { const [a, b] = K.P(p), t = [zahl(x), zahl(y)], w = Math.max(...t.map(s => s.length)) * 11 + 12; t.forEach((s, i) => { const e = K.auf(2, schrift([a, b + (i ? 20 : -19)], s)); e.style.fill = LI; }); K.auf(2, el("path", { d: `M${a - w + 4} ${b - 38}q-14 37 0 75M${a + w - 4} ${b - 38}q14 37 0 75`, fill: "none", stroke: LI, "stroke-width": 3.5 })); } });
/* Der Weg erst zur Seite, dann hoch oder runter */
const Weg = (a, v, f = LE) => [St(a, plus(a, [v[0], 0]), f, { dash: "8 8", dick: 4 }), St(plus(a, [v[0], 0]), plus(a, v), f, { dash: "8 8", dick: 4 })];
const malD = (K, ds, u = 1) => ds.flat().forEach(d => d.k === "eigen" ? d.f(K, u) : mal(K, d, u));
/* Bewegung: Die Figur gleitet geradlinig um v. pfeile: ab diesen Punkten läuft ein Pfeil mit */
const gleit = (ps, v, { namen = [], farbe = OR, ms, pfeile = [], bleibt = true, hin = false, nach = [] } = {}) => eigen(ms || 900 + 260 * Math.hypot(...v), (K, u) => { if (!bleibt && u === 1) return; const w = hin ? weich(u, 0, .42) - weich(u, .55, .42) : weich(u, 0, 1); malD(K, tri(schub(ps, v, w), farbe, u === 1 ? namen : [], { nach })); pfeile.forEach(p => Pf(p, plus(p, v)).f(K, w)); });
/* Rückmeldung zu einer falschen Stelle q, wenn p um v verschoben werden soll */
const fehlV = (p, v, name = "der Punkt") => q => { const d = minus(q, p), [x, y] = v, [w1, w2] = [wort([x, 0]), wort([0, y])], s = Math.sign;
  if (gl(d, [0, 0])) return `Hier liegt ${name} schon. Geh von dort ${wort(v)}.`;
  if (gl(d, [-x, -y])) return "Das ist genau die Gegenrichtung. Der Pfeil zeigt vom Anfang zur Spitze.";
  if (x && y && Math.abs(x) !== Math.abs(y) && Math.abs(d[0]) === Math.abs(y) && Math.abs(d[1]) === Math.abs(x)) return `Du hast die beiden Zahlen vertauscht. Richtig ist: ${wort(v)}.`;
  if (x && gl(d, [-x, y])) return `Oben und unten stimmt. Du bist aber nach ${x > 0 ? "links" : "rechts"} gegangen statt nach ${x > 0 ? "rechts" : "links"}.`;
  if (y && gl(d, [x, -y])) return `Links und rechts stimmt. Du bist aber nach ${y > 0 ? "unten" : "oben"} gegangen statt nach ${y > 0 ? "oben" : "unten"}.`;
  if ((d[0] === x || d[0] === x - s(x)) && (d[1] === y || d[1] === y - s(y))) return "Es fehlt ein Kästchen. Wahrscheinlich hast du den Startpunkt schon als 1 gezählt. Zähl die Schritte.";
  if (x && d[0] === x) return `${w1} stimmt. Zähl den zweiten Teil noch einmal${w2 !== "noch nicht verschoben" ? `: ${w2}` : ""}.`; if (y && d[1] === y) return `${w2} stimmt. Zähl den ersten Teil noch einmal: ${w1}.`; return ""; };
const ziel = (p, v, name, mehr) => ({ art: "gitter", ziel: plus(p, v), name: name + "′", fehl: fehlV(p, v, name), hilfe: `Starte bei ${name} und geh ${wort(v)}. Beim ersten Kästchen zählst du 1.`, ...mehr });
/* Fragen in Teilen, bei denen zwei Zahlen einzutippen sind, laufen mit eingabe() */
function teileE(basis, liste, dann) { const los = i => { const s = liste[i], z = $(`${basis}-${i + 1}`), letzter = i === liste.length - 1; s.bild?.();
  eingabe(z, { ...s, kopf: liste.length > 1 ? `Teil ${i + 1} von ${liste.length}` : "", frage: einheiten(s.frage), offen: !letzter, dann: () => { s.dann?.(); if (letzter) return dann?.(); const w = document.createElement("button"); w.type = "button"; w.className = "haupt naechste"; w.textContent = "Nächste Frage"; w.onclick = () => { los(i + 1); z.hidden = true; inSicht($(`${basis}-${i + 2}`)); }; z.querySelector(".antwort").append(w); } }); }; los(0); }

/* ---------- 1 Der Tisch im Regen ----------
   Seitenansicht, eine Fliese = 66. Der Tisch ist ein Brett auf zwei Stützen A und B. Links regnet es, rechts ist ein Dach.
   a, b: Stelle der Stützen, br: so weit ist das Brett gewandert, kipp: Winkel (minus = linkes Ende unten) um dreh, buch: Stelle auf dem Brett oder [x, y, Winkel] frei im Bild */
const TF = 66, TX0 = 30, TB = 430, tX = u => TX0 + TF * u, DUNKEL = "#24221f", LILA = "#8a1660";
const sText = (add, p, t, f = LILA, an = "middle") => { const e = add(schrift(p, t, "", an)); e.style.fill = f; e.style.stroke = "#fff"; return e; };
const teil = (add, wo, innen) => { const g = add(el("g", { transform: wo, "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = innen; return g; };
const BUCH = '<path d="M-37 0V-7Q-18-20 0-8Q18-20 37-7V0Z" fill="#c22a22" stroke="#24221f" stroke-width="3"/><path d="M-33-6Q-17-24 0-11Q17-24 33-6Q17-16 0-4Q-17-16-33-6Z" fill="#fff" stroke="#24221f" stroke-width="2.5"/><path d="M0-11V-4" stroke="#24221f" stroke-width="2.5"/>';
const stuetze = (add, x, y, h, name) => { teil(add, `translate(${x} ${y})`, `<path d="M-6 ${-h}L-21 0M6 ${-h}L21 0M-12 ${-h * .42}H12" stroke="#5c3f20" stroke-width="9" fill="none"/><path d="M-6 ${-h}L-21 0M6 ${-h}L21 0M-12 ${-h * .42}H12" stroke="#b98146" stroke-width="5" fill="none"/>`); if (name) { add(el("circle", { cx: x, cy: y - h * .42, r: 19, fill: "#fff", stroke: "#5c3f20", "stroke-width": 3 })); const e = add(schrift([x, y - h * .42 + 1], name)); e.style.fill = DUNKEL; e.style.stroke = "none"; e.style.fontSize = "27px"; } };
const pfeilB = (add, x0, x1, y, f = LILA, w = 7) => { const l = Math.abs(x1 - x0), s = Math.sign(x1 - x0); if (l < 6) return void add(el("circle", { cx: x0, cy: y, r: 7, fill: f })); const k = Math.min(22, l * .7); add(linie([x0, y], [x1 - s * k * .8, y], { stroke: f, "stroke-width": w, "stroke-linecap": "butt" })); add(el("polygon", { points: punkte([[x1, y], [x1 - s * k, y - 11], [x1 - s * k, y + 11]]), fill: f })); };
/* Regen: Striche fallen schräg, frei(x, y) sagt, wo es nass ist */
function regen(add, t, x0, x1, y0, y1, frei = () => true) { let d = ""; const n = Math.round((x1 - x0) / 17); for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * (x1 - x0) / n, h = y1 - y0; for (let k = 0; k < 4; k++) { const y = y0 + ((Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1 * h + k * h / 4 + t * .42) % h); if (frei(x, y + 16) && y < y1 - 14) d += `M${x.toFixed(1)} ${y.toFixed(1)}l-3 15`; } } add(el("path", { d, stroke: "#4a86b8", "stroke-width": 3, "stroke-linecap": "round", fill: "none", opacity: .75 })); }
const WOLKE = '<path d="M-92 26Q-122 24-118 0Q-112-22-84-18Q-72-52-34-44Q-8-66 22-44Q58-54 72-20Q108-24 110 4Q108 28 82 26Z" fill="#8e99a6" stroke="#5b6672" stroke-width="4"/>';
/* Denkblase ohne Worte. frage: Der ganze Tisch soll unter das Dach, wie weit? irrtum: Nur die nasse Stütze muss wandern */
function tischBlase(alle, kopf, op, irrtum) {
  const add = e => (g.append(e), e), g = gedankenblase(alle, { x: 84, y: 4, b: 590, h: 196, kopf, op }), Y = 146, mini = (x, neu) => { const f = neu ? LILA : "#5c3f20"; add(linie([x, Y - 40], [x + 130, Y - 40], { stroke: f, "stroke-width": 7, ...(neu ? { "stroke-dasharray": "13 9" } : {}) })); for (const q of [18, 112]) add(el("path", { d: `M${x + q} ${Y - 37}l-10 37M${x + q} ${Y - 37}l10 37`, fill: "none", stroke: f, "stroke-width": neu ? 3 : 5 })); };
  const dach = (x, b) => { add(el("polygon", { points: `${x},${Y - 66} ${x + b - 24},${Y - 94} ${x + b + 6},${Y - 94} ${x + b + 6},${Y - 66}`, fill: "#a8492c", stroke: DUNKEL, "stroke-width": 3 })); add(linie([x + b - 2, Y - 66], [x + b - 2, Y], { stroke: "#7a5a30", "stroke-width": 8 })); }, nass = (x, n) => { for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) add(linie([x + i * 21, Y - 100 + k * 26 + i % 2 * 9], [x - 3 + i * 21, Y - 88 + k * 26 + i % 2 * 9], { stroke: "#4a86b8", "stroke-width": 4 })); };
  if (!irrtum) { nass(174, 6); mini(168); dach(442, 148); mini(446, true); pfeilB(add, 314, 430, Y - 18); sText(add, [372, Y - 60], "?").style.fontSize = "52px"; return; }
  /* größer als sonst: A steht im Regen und soll wandern, B steht trocken und soll stehen bleiben */
  const xA = 226, xB = 396, by = 74, fu = 134; for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) add(linie([xA - 30 + i * 21, 24 + k * 23 + i % 2 * 8], [xA - 33 + i * 21, 36 + k * 23 + i % 2 * 8], { stroke: "#4a86b8", "stroke-width": 4 })); add(el("polygon", { points: "302,46 540,20 566,20 566,46", fill: "#a8492c", stroke: DUNKEL, "stroke-width": 3 })); add(linie([558, 46], [558, fu], { stroke: "#7a5a30", "stroke-width": 8 }));
  stuetze(add, xA, fu, fu - by, "A"); stuetze(add, xB, fu, fu - by, "B"); add(el("rect", { x: xA - 34, y: by - 10, width: xB - xA + 68, height: 10, rx: 3, fill: "#b98146", stroke: "#5c3f20", "stroke-width": 3 })); pfeilB(add, xA, xA + 118, fu + 22, LILA, 9); add(el("circle", { cx: xB, cy: fu + 22, r: 8, fill: LILA })); sText(add, [xA - 20, fu + 22], "A: 3", LILA, "end").style.fontSize = "34px"; sText(add, [xB + 20, fu + 22], "B: 0", LILA, "start").style.fontSize = "34px";
}
function tisch(svg, { t = 0, a = 1.5, b = 5.5, br = 0, kipp = 0, dreh = 1.5, buch = 2, prof = .6, wie = ["steht"], vor = true, denk = 0, irrtum = 0, wegA = null, wegB = null, wegBr = null, spritz = 0, ziel: umriss = false } = {}) {
  svg.setAttribute("viewBox", "0 0 720 528"); svg.replaceChildren(); const add = e => (svg.append(e), e), top = TB - TF;
  add(el("rect", { width: 720, height: TB, fill: "#d5e3ec" })); add(el("rect", { x: 684, width: 36, height: TB, fill: "#e2c9a3" })); add(el("rect", { y: TB, width: 720, height: 98, fill: "#efe6d6" }));
  for (let i = 0; i < 11; i++) add(el("rect", { x: tX(i - .5), y: TB, width: TF, height: 17, fill: i % 2 ? "#c9b592" : "#dccba9", stroke: "#8d7a57", "stroke-width": 2 }));
  add(el("ellipse", { cx: 40, cy: TB + 7, rx: 62, ry: 9, fill: "#6fa6cf" })); regen(add, t, 0, 246, 40, TB); teil(add, "translate(120 42)", WOLKE);
  add(el("path", { d: `M266 ${TB}V190`, stroke: "#7a5a30", "stroke-width": 9 })); add(el("polygon", { points: "246,196 690,120 720,120 720,196", fill: "#a8492c", stroke: DUNKEL, "stroke-width": 3 })); for (const [y, x] of [[171, 392], [146, 538]]) add(linie([x, y], [718, y], { stroke: "#7d3119", "stroke-width": 3 })); add(el("rect", { x: 240, y: 194, width: 480, height: 13, rx: 4, fill: "#6d7680", stroke: DUNKEL, "stroke-width": 2.5 }));
  if (umriss) { const s = { stroke: LILA, "stroke-width": 3, "stroke-dasharray": "8 8", fill: "none" }; add(el("rect", { x: tX(4), y: top, width: 5 * TF, height: 12, ...s })); }
  stuetze(add, tX(a), TB, TF - 12, "A"); stuetze(add, tX(b), TB, TF - 12, "B");
  const g = add(el("g", { transform: `rotate(${kipp} ${tX(dreh)} ${top + 12})` })); g.append(el("rect", { x: tX(1 + br), y: top, width: 5 * TF, height: 12, rx: 3, fill: "#b98146", stroke: "#5c3f20", "stroke-width": 3 }));
  if (typeof buch === "number") teil(e => (g.append(e), e), `translate(${tX(buch + br)} ${top - 1})`, BUCH);
  if (prof !== null) teil(add, `translate(${tX(prof)} ${TB + 4}) scale(${vor ? -.8 : .8} .8)`, profBild(wie)).setAttribute("class", "prof-figur");
  if (Array.isArray(buch)) teil(add, `translate(${buch[0]} ${buch[1]}) rotate(${buch[2]})`, BUCH);
  if (spritz > 0 && spritz < 1) for (const [x, h] of [[-52, 50], [-26, 84], [4, 96], [32, 74], [56, 46]]) add(el("circle", { cx: 46 + x * (.5 + spritz), cy: TB - h * Math.sin(spritz * Math.PI), r: 6, fill: "#4a86b8" }));
  const fl = n => n === 1 ? "1 Fliese" : `${zahl(n)} Fliesen`, unten = (wer, von, n, an) => { pfeilB(add, tX(von), tX(von + n), 468); if (an) sText(add, an, `${wer}: ${fl(Math.round(n))}`, LILA, "start"); };
  if (wegA !== null) unten("A", 1.5, wegA, wegA > 2.9 ? [tX(1.5) + 6, 505] : null); if (wegB !== null) unten("B", 5.5, wegB, [tX(5.5) - 8, 505]); if (wegBr !== null) { pfeilB(add, tX(6), tX(6 + wegBr), 338); sText(add, [tX(6) - 16, 338], "Brett", LILA, "end"); }
  if (denk || irrtum) tischBlase(add, [tX(prof) + (vor ? 34 : -30), 292], denk || irrtum, !!irrtum); return add;
}
const KIPP = -Math.asin(54 / (3.5 * TF)) / RAD, PFUETZE = [48, TB + 6, -8];
async function szeneTisch(zielB, blase, fertigF = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf, zeit = uhr(alt), sag = s => { blase.textContent = "Professor Daumen: " + s; blase.hidden = false; }; blase.hidden = true;
  zielB.innerHTML = '<svg role="img" aria-label="Links regnet es, rechts ist ein Dach. Ein Tisch aus einem Brett und zwei Stützen A und B steht halb im Regen, darauf liegt das Buch von Professor Daumen. Er überlegt: Wie weit muss der Tisch wandern, damit er unter dem Dach steht? Dann denkt er: Stütze A muss wandern, Stütze B steht ja schon im Trockenen. Er schiebt nur Stütze A, 3 Fliesen weit. Das Brett kippt, und das Buch rutscht in die Pfütze."></svg>';
  const svg = zielB.firstChild, t0 = performance.now(), T = () => performance.now() - t0, m = o => tisch(svg, { t: T(), ...o }), S = { prof: .55 }, D = { ...S, wie: ["steht", { arm: [40, 150], hals: "rotate(4 -1 -92)" }] }, letzt = "„Seite 4 ist nass.“";
  const ENDE = { a: 4.5, dreh: 4.5, kipp: KIPP, buch: PFUETZE, prof: 3.55, vor: false, wie: ["verlegen"], wegA: 3, wegB: 0 };
  if (ruhig) { tisch(svg, { ...ENDE, denk: 1 }); sag(letzt); return fertigF(); }
  const spiel = async (ms, f) => { await zeit(ms, u => m(f(u))); return alt(); };
  if (await spiel(1300, () => S)) return;
  if (await spiel(3200, u => ({ ...D, denk: Math.min(u * 10, 1) }))) return; if (await spiel(250, u => ({ ...D, denk: 1 - u || .01 }))) return;
  if (await spiel(2300, u => ({ ...D, irrtum: Math.min(u * 9, 1) }))) return; if (await spiel(250, u => ({ ...D, irrtum: 1 - u || .01 }))) return;
  if (await spiel(2100, u => { const w = 3 * weich(u, 0, 1); return { a: 1.5 + w, prof: .55 + w, wie: ["steht", { arm: [78, 92], arm2: [66, 88], schritt: u * 2100 / 95 }], wegA: w, wegB: 0 }; })) return;
  sag("„Fertig.“"); if (await spiel(1000, () => ({ a: 4.5, prof: 3.55, wie: ["stolz"], wegA: 3, wegB: 0 }))) return; blase.hidden = true;
  const F = { ...ENDE, wie: ["erschrickt"] };
  if (await spiel(800, u => ({ ...F, kipp: KIPP * u * u, buch: 2 }))) return;
  if (await spiel(550, u => ({ ...F, buch: 2 - 1 * u * u }))) return;
  if (await spiel(380, u => { const a = [tX(1.05), TB - 12], b = PFUETZE; return { ...F, buch: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 26 * Math.sin(u * Math.PI), KIPP + (b[2] - KIPP) * u - 20 * Math.sin(u * Math.PI)] }; })) return;
  if (await spiel(700, u => ({ ...F, spritz: u || .01 }))) return;
  sag(letzt); if (await spiel(900, () => ENDE)) return;
  await spiel(2200, u => ({ ...ENDE, denk: Math.min(u * 6, 1) })); if (!alt()) { tisch(svg, { ...ENDE, denk: 1 }); fertigF(); }
}
{ const svg = $("d1"), sb = $("weg-b"), sr = $("weg-br"), aus = $("tisch-text"), los = $("tisch-los"); let nr = 0;
  const fl = n => n === 1 ? "1 Fliese" : n + " Fliesen", zeig = () => { nr++; $("wert-b").textContent = fl(+sb.value); $("wert-br").textContent = fl(+sr.value); tisch(svg, { wegA: 3, wegB: +sb.value, wegBr: +sr.value }); };
  sb.oninput = sr.oninput = () => { zeig(); if (!aus.classList.contains("mit-pfeil")) { aus.className = "antwort"; aus.textContent = ""; } }; zeig();
  los.onclick = async () => { const b = +sb.value, br = +sr.value, ich = ++nr, alt = () => ich !== nr, war = aus.classList.contains("mit-pfeil"), gut = b === 3 && br === 3, S = [4.5, 5.5 + b].filter(s => s >= 1 + br && s <= 6 + br), schwerp = 3.3 + br, li = Math.min(...S), re = Math.max(...S), seite = schwerp < li ? -1 : schwerp > re ? 1 : 0;
    const dreh = seite < 0 ? li : re, lang = (seite < 0 ? dreh - 1 - br : 6 + br - dreh) * TF, winkel = seite ? seite * Math.asin(Math.min(54 / lang, 1)) / RAD : 0, unten = seite < 0 ? [tX(1 + br) - 20, TB + 2, -12] : [Math.min(tX(6 + br) + 16, 655), TB + 2, 12];
    const bild = ms => { const w = weich(ms, 0, 1700), k = Math.min(Math.max((ms - 1900) / 600, 0), 1), r = Math.min(Math.max((ms - 2500) / 500, 0), 1), a = 1.5 + 3 * w, o = { t: ms, a, b: 5.5 + b * w, br: br * w, wegA: 3, wegB: b, wegBr: br, dreh: seite ? dreh : 1.5, kipp: winkel * k * k, wie: [seite && ms > 1900 ? "erschrickt" : gut && ms > 1700 ? "stolz" : "steht"] }; if (seite) o.buch = r < 1 ? 2 + (seite < 0 ? -1 : 3.6) * r * r : unten; tisch(svg, o); };
    if (ruhig) bild(9e3); else await uhr(alt)(seite ? 3100 : 1900, u => bild(u * (seite ? 3100 : 1900))); if (alt()) return;
    const satz = gut ? "Der Tisch steht genauso da wie vorher, nur 3 Fliesen weiter rechts. Schau auf die drei Pfeile: Jeder Teil ist gleich weit in dieselbe Richtung gewandert. So eine Bewegung heißt <b>Verschiebung</b>." : seite ? `Das Brett kippt, und das Buch liegt am Boden. ${b !== 3 ? `Stütze A wandert 3 Fliesen, Stütze B ${b ? "nur " + fl(b) : "gar nicht"}.`.replace("nur 4", "aber 4") : `Die Stützen wandern 3 Fliesen, das Brett ${br ? fl(br) : "gar nicht"}.`}` : b !== 3 ? `Der Tisch steht, aber nicht wie vorher. Zwischen den Stützen waren 4 Fliesen, jetzt ${fl(1 + b)}.`.replace("jetzt 1", "jetzt ist es 1").replace(/jetzt (\d)/, "jetzt sind es $1") : `Der Tisch steht, aber nicht wie vorher. Das Brett liegt anders auf den Stützen: Sie sind 3 Fliesen gewandert, das Brett ${fl(br)}.`;
    if (war) return; aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " : ""}${satz}</p>`; if (gut) { sb.disabled = sr.disabled = true; geloest($("a-tisch"), aus); } inSicht(aus); }; }
beimZeigen["tisch-1"] = einmal(filmBuehne($("tisch-1"), szeneTisch));

/* ---------- 2 Verschieben ---------- */
{ const F = [[-4, 0], [-1, 0], [-2, 2]], v = [5, 2], G = schub(F, v), innen = [[-2.5, 0], [-2.4, .9]];
bau("a-weg", $("b-weg"), { kasten: [-5.2, 5.4, -1, 5.1], start: [], schritte: [
  { text: "Schieb das blaue Dreieck, bis es genau auf dem gestrichelten Umriss liegt.", tu: { art: "schieb", ps: F, namen: ABC, ziel: v, x: [-1, 6], y: [0, 3], fest: () => tri(G, LE, [], { hohl: true }), hilfe: "Die Knöpfe → und ↑ schieben das Dreieck. Wie weit ist es noch bis zum Umriss?" },
    ops: [dazu(...tri(F, BL, ABC)), gleit(F, v, { namen: ABC1, pfeile: F, nach: [[.5, -1], [1, -.4]] })], danach: "Blau liegt das Dreieck vorher, orange nachher. Der Punkt, zu dem A wandert, heißt <b>A′</b>. Man liest „A Strich“." },
  { text: "Schau dir die drei lila Pfeile an: von A nach A′, von B nach B′, von C nach C′. Was stimmt?", vor: [dazu(...F.map((p, i) => Pf(p, G[i])))], tu: { art: "wahl", antworten: [["Der Pfeil bei C ist am längsten.", false, "C liegt weiter oben. Der Weg ist trotzdem nicht länger. Miss die Pfeile mit dem Finger am Bildschirm."], ["Alle drei sind gleich lang und zeigen in dieselbe Richtung.", true, "Das gilt auch für jeden anderen Punkt vom Dreieck."], ["Sie sind gleich lang, zeigen aber in verschiedene Richtungen.", false, "Dann würden die Pfeile auseinanderlaufen oder sich treffen. Schau noch einmal hin."]] },
    ops: [dazu(...innen.map(p => Pt(p, "", [0, 1], BL))), eigen(1400, (K, u) => innen.forEach(p => { Pf(p, plus(p, v), LI, { dick: 5 }).f(K, weich(u, 0, 1)); if (u === 1) mal(K, Pt(plus(p, v), "", [0, 1], OR)); }))] }],
  ok: "<b>Beim Verschieben wandert jeder Punkt gleich weit in dieselbe Richtung.</b> Darum sind alle Pfeile gleich lang und parallel." }); }

{ const A = [-4, -1], v = [3, 2], P = [4, 3], w = [-4, -1], K1 = [-5.4, 5.4, -2.4, 4.4], gi = Gi(-5.3, 5.3, -2.3, 4.3), f1 = [-.2 - .8, 2], f2 = [4, -1 + 1];
bau("a-pfeil", $("b-pfeil"), { kasten: K1, start: [gi], schritte: [
  { text: "Der lila Pfeil sagt: 3 Kästchen nach rechts und 2 Kästchen nach oben. Verschieb A um diesen Pfeil. Wo landet A? Der neue Punkt heißt A′. Schieb den Punkt „?“ dorthin.", vor: [dazu(...Weg(f1, v), Tx([.5, 1.6], "3"), Tx([2.35, 3], "2"), Pt(f1, "", [0, 1], LI, { gross: 9 }), Pf(f1, plus(f1, v)), Pt(A, "A", [-1, -.6], BL))], tu: ziel(A, v, "A", { x: [-5, 5], y: [-2, 4], start: [-4, 3] }),
    ops: [dazu(...Weg(A, v)), eigen(1300, (K, u) => { Pf(A, plus(A, v)).f(K, weich(u, 0, 1)); if (u === 1) mal(K, Pt(plus(A, v), "A′", [.4, 1], OR)); })], danach: "Der Pfeil bei A ist genauso lang wie der andere und zeigt in dieselbe Richtung." },
  { text: "Lies den neuen Pfeil ab. Starte am Anfang, dort ist der runde Punkt. Wohin zeigt er?", vor: [leer, dazu(gi, Pt(f2, "", [0, 1], LI, { gross: 9 }), Pf(f2, plus(f2, w)))], tu: { art: "wahl", antworten: [["4 nach rechts und 1 nach oben", false, "So kommst du von der Spitze zum Anfang. Gelesen wird vom Anfang zur Spitze."], ["1 nach links und 4 nach unten", false, "Zähl noch einmal: Wie viele Kästchen geht es zur Seite, wie viele nach unten?"], ["4 nach links und 1 nach unten", true, "Zuerst zur Seite, dann nach oben oder unten. So liest man jeden Pfeil."]] }, ops: [dazu(...Weg(f2, w))] },
  { text: "Verschieb P um diesen Pfeil. Schieb den Punkt „?“ zu P′.", vor: [dazu(Pt(P, "P", [1, .4], BL))], tu: ziel(P, w, "P", { x: [-5, 5], y: [-2, 4], start: [-3, -2] }), ops: [eigen(1300, (K, u) => { Pf(P, plus(P, w)).f(K, weich(u, 0, 1)); if (u === 1) mal(K, Pt(plus(P, w), "P′", [-1, .5], OR)); })], danach: "" }],
  ok: "Der Pfeil heißt <b>Verschiebungspfeil</b>. Seine Länge sagt, wie weit. Seine Spitze sagt, wohin." }); }

{ const F = [[-5, 2], [-3, 2], [-5, 4]], v = [3, 1], L = [[[-5, -1], [3, 1], true], [[3.99, 4], [-3, -1], false, "Pfeil 2 ist gleich lang und parallel. Er zeigt aber in die Gegenrichtung."], [[1, -3], [3, 1], true], [[-5, -4], [6, 2], false, "Pfeil 4 zeigt in die richtige Richtung. Er ist aber doppelt so lang."], [[1, 1], [3, -1], false, "Pfeil 5 ist gleich lang. Er geht aber nach unten statt nach oben."]].map(([a, d, ok, text], i) => { a = a.map(Math.round); const l = Math.hypot(...d), m = plus(a, d, .5), n = [-d[1] / l, d[0] / l]; return { a, d, ok, text, nr: i + 1, p: plus(m, n[1] > 0 ? n : [-n[0], -n[1]], .72) }; });
bau("a-anfang", $("b-anfang"), { kasten: [-5.6, 5.6, -4.6, 6.1], start: [Gi(-5.5, 5.5, -4.5, 6), ...tri(F, BL, ["A"], { nach: [[-.2, -1]] }), ...tri(schub(F, v), OR, ["A′"], { nach: [[.6, -1]] }), Pf(F[0], plus(F[0], v)), ...L.flatMap(q => [Pf(q.a, plus(q.a, q.d), TX), Tx(q.p, String(q.nr))])], schritte: [
  { text: "Welche zwei von den fünf Pfeilen mit Nummer beschreiben dieselbe Verschiebung wie der lila Pfeil? Tipp auf ihre Nummern.", tu: { art: "tipp", anzahl: 2, sonst: "Tipp auf eine Nummer von 1 bis 5.", wo: L.map(q => ({ p: q.p, r: 26, name: `Pfeil ${q.nr}`, ok: q.ok, text: q.ok ? `Pfeil ${q.nr} stimmt: 3 nach rechts und 1 nach oben. Es gibt noch einen.` : q.text })), hilfe: "Der lila Pfeil geht 3 nach rechts und 1 nach oben. Lies jeden Pfeil mit Nummer vom Anfang zur Spitze ab." },
    ops: [eigen(1800, (K, u) => L.filter(q => q.ok).forEach(q => { const z = plus(q.a, minus(F[0], q.a), weich(u, 0, .9)); if (u < 1) Pf(z, plus(z, v), GR).f(K); else Pf(q.a, plus(q.a, v), GR).f(K); }))], danach: "" }],
  ok: "Pfeil 1 und 3 passen genau auf den lila Pfeil. <b>Nein, der Pfeil muss nicht an der Figur anfangen.</b> Er darf überall anfangen. Wichtig sind nur Länge und Richtung. Auf Aufgabenblättern steht er oft irgendwo neben der Figur." }); }

/* ---------- 3 Zeichnen ---------- */
{ const F = [[1, 1], [4, 0], [5, 3], [2, 3]], v = [-5, 1], N = ["P", "Q", "R", "S"], G = schub(F, v), f = [5, -2], pk = i => eigen(1200, (K, u) => { Pf(F[i], G[i]).f(K, weich(u, 0, 1)); if (u === 1) mal(K, Pt(G[i], N[i] + "′", minus(G[i], schwer(G)), OR)); });
bau("a-kasten", $("b-kasten"), { kasten: [-5.4, 6.4, -2.2, 5.4], start: [Gi(-5.3, 6.3, -2.1, 5.3), ...tri(F, BL, N, { nach: [[1, .55], 0, 0, [.45, -1]] }), Pf(f, plus(f, v))], schritte: [
  { text: "Verschieb das Viereck um den lila Pfeil. Er zeigt 5 nach links und 1 nach oben. Fang mit P an: Schieb den Punkt „?“ zu P′.", tu: ziel(F[0], v, "P", { x: [-5, 6], y: [-2, 5], start: [-2, -1] }), ops: [pk(0)], danach: "P′ ist gefunden. Jede Ecke wandert gleich weit." },
  { text: "Jetzt Q. Schieb den Punkt „?“ zu Q′.", tu: ziel(F[1], v, "Q", { x: [-5, 6], y: [-2, 5], start: [2, -2] }), ops: [pk(1)], danach: "Auch Q wandert 5 nach links und 1 nach oben." },
  { text: "Jetzt R. Schieb den Punkt „?“ zu R′.", tu: ziel(F[2], v, "R", { x: [-5, 6], y: [-2, 5], start: [3, 5] }), ops: [pk(2)], danach: "Drei Ecken sind da." },
  { text: "S wandert genauso. Dann verbindest du die Punkte in derselben Reihenfolge: P′, Q′, R′, S′.", ops: [pk(3), dazu(...tri(G, OR)), gleit(F, v, { bleibt: false })], danach: "" }],
  ok: "<b>Verschieb jede Ecke einzeln, dann verbinde sie.</b> Kontrolle: Jede Seite vom Bild ist parallel zur alten Seite und genauso lang." }); }

/* Ohne Kästchen: Parallele mit dem Geodreieck, Länge mit dem Zirkel */
{ const W = 25, L = 3.6, A = [.2, .3], n = pol(O0(), 1, W + 90), S = plus(plus(A, n, 2), pol(O0(), .9, W)), E = plus(S, pol(O0(), L, W)), A1 = plus(A, pol(O0(), L, W)), weit = plus(A, pol(O0(), 5.4, W)), nul = plus(A, pol(O0(), 2.4, W)), kasten = [-1.1, 6.6, -.9, 4.9], gross = [-1.8, 6.7, -1.1, 5.6], start = [Pf(S, E), Pt(A, "A", [-.6, -1], BL)];
bau("a-geo", $("b-geo"), { kasten: gross, start, schritte: [
  { text: "Leg das Geodreieck so an: Die lange Kante geht durch A. Eine von den parallelen Linien auf dem Geodreieck liegt genau auf dem Pfeil.", ops: [geo(nul, W, { halb: 4.1, linien: true, ueber: [Pf(S, E, LI, { dick: 9 })] })], danach: "Jetzt ist die lange Kante parallel zum Pfeil." },
  { text: "Zieh an der Kante eine Linie, von A aus in die Richtung, in die der Pfeil zeigt.", ops: [lineal(A, weit, LE, { halb: 4.1, nullpunkt: nul }), weg], danach: "Auf dieser Linie liegt A′. Es fehlt noch, wie weit." },
  { text: "Miss die Länge vom Pfeil mit dem Zirkel: Nadel auf den Anfang, Stift auf die Spitze.", ops: [zirkel(S, L, W, W, LI, { still: true, s: 1 })], danach: "Diese Öffnung bleibt jetzt so." },
  { text: "Stich in A ein, ohne den Zirkel zu verstellen. Zieh einen kleinen Bogen über die Linie.", ops: [zirkel(A, L, W - 12, W + 12, LI, { s: 1 })], danach: "So wandert A genauso weit, wie der Pfeil lang ist." },
  { text: "Wo der Bogen die Linie schneidet, liegt A′.", ops: [weg, dazu(Pt(A1, "A′", [.9, -.45], OR)), eigen(1500, (K, u) => { const p = plus(S, minus(A, S), weich(u, 0, 1)); Pf(p, plus(p, minus(E, S)), GR).f(K); })], danach: "" }],
  ok: "Der grüne Pfeil passt genau. <b>Richtung mit dem Geodreieck, Länge mit dem Zirkel.</b>" });
/* Heft: zuerst nur das Gegebene, dann Schritt für Schritt */
let heft = 0; const mehrH = $("heft-mehr"), zeigH = () => { bildAus("b-heft", kasten, ...(heft > 0 ? [St(A, weit, LE)] : []), ...(heft > 1 ? [St(S, E, GR, { dick: 12 })] : []), ...(heft > 2 ? [Bo(A, L, W - 12, W + 12, LI)] : []), ...start, ...(heft > 3 ? [Pt(A1, "A′", [.9, -.45], OR)] : [])); [...document.querySelectorAll("#heft li")].forEach((li, i) => li.classList.toggle("dran", i === heft - 1)); mehrH.textContent = heft > 3 ? "Noch mal von vorn" : `Schritt ${heft + 1} zeigen`; }; mehrH.onclick = () => { heft = (heft + 1) % 5; zeigH(); }; setTimeout(zeigH); }
function O0() { return [0, 0]; }
$("heft").innerHTML = heftSchritte([["Zeichne mit dem Geodreieck durch A eine Linie parallel zum Pfeil.", "Linie durch A ∥ Pfeil"], ["Stell den Zirkel auf die Länge vom Pfeil ein: vom Anfang bis zur Spitze des Pfeils.", "Zirkel = Länge vom Pfeil"], ["Stich in A ein. Zieh einen Bogen über die Linie, auf der Seite, zu der der Pfeil zeigt.", "Strecke von A bis A′ = Länge vom Pfeil"], ["Wo der Bogen die Linie schneidet, liegt A′. Beschrifte den Punkt.", "A′"]]);

{ const W = 155, L = 3.4, P = [2.6, .4], S = [4.2, 2.4], r = w => pol(O0(), 1, w), E = plus(S, r(W), L), P1 = plus(P, r(W), L), W2 = winkelVon(P, E);
bau("a-punkt", $("b-punkt"), { kasten: [-2.9, 6.2, -2, 4.9], start: [Pt(S, "", [0, 1], LI, { gross: 9 }), Pf(S, E), Pt(P, "P", [.4, -1], BL)], schritte: [
  { text: "P soll um den lila Pfeil verschoben werden. Es geht erst nur um die Richtung: Wohin zeichnest du die Linie von P aus? Tipp auf einen gestrichelten Kreis.", tu: { art: "tipp", wo: [{ p: plus(P, r(W), 2.3), name: "Stelle links, leicht über P", ok: true }, { p: plus(P, r(W + 180), 2.3), name: "Stelle rechts, leicht unter P", text: "Diese Linie wäre auch parallel. P würde aber gegen die Pfeilrichtung wandern." }, { p: plus(P, r(W2), 2.1), name: "Stelle links oben, zur Pfeilspitze hin", text: "Diese Linie läuft zur Spitze vom Pfeil. Sie muss aber parallel zum Pfeil sein." }], hilfe: "Die Linie muss parallel zum Pfeil sein und dorthin gehen, wohin er zeigt." },
    ops: [lineal(P, plus(P, r(W), 4.9), LE, { halb: 3.4, nullpunkt: plus(P, r(W), 2), seite: -1 }), weg], danach: "Die Linie ist parallel zum Pfeil und geht nach links oben." },
  { text: "Stell den Zirkel ein. Er steckt schon im Anfang vom Pfeil. Wie weit muss er auf sein?", tu: { art: "regler", min: 1.6, max: 4.6, step: .1, start: 2, loesung: L, label: "Zirkel: links enger, rechts weiter", zeig: v => ({ zirkel: { m: S, r: v, w: W, s: -1 } }), knopf: "Diese Öffnung nehmen", los: v => [zirkel(S, v, W, W, LI, { still: true, s: -1 })], fehl: v => Math.abs(v - L) < .11 ? null : v < L ? "Der Stift ist noch nicht an der Spitze. P würde zu kurz wandern." : "Der Stift ist über die Spitze hinaus. P würde zu weit wandern.", hilfe: "P wandert so weit, wie der Pfeil lang ist. Bis wohin muss der Stift also reichen?" }, danach: "Der Stift steht genau auf der Spitze." },
  { text: "Jetzt stichst du in P ein und ziehst den Bogen. Tipp danach P′ an.", vor: [weg, dazu(Bo(P, L, W - 16, W + 16, LI))], tu: { art: "tipp", wo: [{ p: P1, name: "Schnittpunkt von Linie und Bogen", ok: true }, { p: plus(P, r(W), 2), name: "Stelle auf der Linie, näher bei P", text: "Die Richtung stimmt. P wäre aber nicht so weit gewandert, wie der Pfeil lang ist." }, { p: pol(P, L, W - 16), name: "Ende vom Bogen", text: "Die Länge stimmt. Diese Stelle liegt aber nicht auf der parallelen Linie." }], hilfe: "P′ liegt auf der Linie und auf dem Bogen." },
    ops: [dazu(Pt(P1, "P′", [-.9, -.45], OR)), eigen(1500, (K, u) => { const p = plus(S, minus(P, S), weich(u, 0, 1)); Pf(p, plus(p, r(W), L), GR).f(K); })], danach: "" }],
  ok: "P′ liegt auf der Linie und auf dem Bogen. Also stimmen Richtung und Länge." }); }

{ const F = [[-2.6, 0], [.5, .3], [-1.4, 2.3]], v = [3.9, 1.6], G = schub(F, v), S = [-2.3, 3.5], w = Math.atan2(v[1], v[0]) / RAD, L = Math.hypot(...v), kon = i => [dazu(St(F[i], plus(F[i], v, 1.15), LE, { dick: 3 }), Bo(F[i], L, w - 9, w + 9, LI)), eigen(1300, (K, u) => Pf(F[i], G[i]).f(K, weich(u, 0, 1))), dazu(Pt(G[i], ABC1[i], i ? minus(G[i], schwer(G)) : [.75, -1], OR))];
bau("a-dreieck", $("b-dreieck"), { kasten: [-3.7, 5.7, -1, 5.7], start: [...tri(F, BL, ABC), Pf(S, plus(S, v))], schritte: [
  { text: "Das Dreieck ABC soll um den lila Pfeil verschoben werden. Schau zu: Zuerst kommt A dran, mit paralleler Linie und Bogen.", ops: kon(0), danach: "A′ ist gefunden. Jetzt kommt die nächste Ecke." },
  { text: "Wo liegt B′? Tipp die Stelle an.", tu: { art: "tipp", wo: [{ p: G[1], name: "Stelle rechts", ok: true }, { p: plus(F[1], v, .55), name: "Stelle in der Mitte", text: "Die Richtung stimmt. B muss aber genauso weit wandern wie A." }, { p: plus(F[1], [3.9, .1]), name: "Stelle rechts unten", text: "Der Weg von B dorthin ist nicht parallel zum Pfeil." }], hilfe: "Der Pfeil von B nach B′ ist parallel zum Pfeil von A nach A′ und genauso lang." }, ops: kon(1), danach: "BB′ ist parallel zu AA′ und gleich lang." },
  { text: "Wo liegt C′? Tipp die Stelle an.", tu: { art: "tipp", wo: [{ p: G[2], name: "Stelle rechts oben", ok: true }, { p: plus(G[2], [-1.7, .1]), name: "Stelle weiter links", text: "Bis dorthin ist C kürzer gewandert als A und B." }, { p: plus(G[2], [1.6, -.5]), name: "Stelle weiter rechts", text: "Dorthin zeigt der Pfeil von C aus nicht. Der Weg wäre zu flach und zu lang." }], hilfe: "C wandert genauso wie A und B: gleiche Richtung, gleiche Länge." }, ops: kon(2), danach: "Alle drei Ecken sind da." },
  { text: "Verbinde A′, B′ und C′.", ops: [dazu(...tri(G, OR)), gleit(F, v, { bleibt: false })], danach: "" }],
  ok: "Kontrolle auf deinem Blatt: A′B′ muss parallel zu AB sein und genauso lang." }); }

/* ---------- 4 Was bleibt gleich? ---------- */
{ const F = [[-4.4, 0], [-1.2, .4], [-3.4, 2.4]], v = [5.2, 1.6], G = schub(F, v), kasten = [-5.4, 5, -1, 5], rund2 = (ps, f) => { const c = schwer(ps); return bogenPf(c, .42, f); }, fest2 = [...tri(F, BL, ABC), rund2(F, BL)], ganz2 = [...fest2, ...tri(G, OR, ABC1), rund2(G, OR)];
bildAus("b-bleibt", kasten, ...ganz2);
const R = [["Länge der Seite AB", 1, "A′B′ ist genauso lang wie AB.", "Leg in Gedanken einen Streifen Papier auf AB und schieb ihn mit. Wird er länger oder kürzer?"], ["Winkel bei C", 1, "Das Dreieck verbiegt sich nicht.", "Schneid das Dreieck in Gedanken aus und schieb es. Wird die Ecke spitzer?"], ["Flächeninhalt", 1, "Es ist dasselbe Dreieck, nur an einer anderen Stelle.", "Braucht das ausgeschnittene Dreieck nach dem Schieben mehr Papier?"], ["Umlaufsinn: von A über B nach C geht es links herum", 1, "Auch von A′ über B′ nach C′ geht es links herum.", "Schau auf die kleinen Pfeile in beiden Dreiecken. Drehen sie gleich herum?"], ["Richtung, in die AB zeigt", 1, "A′B′ ist parallel zu AB und zeigt in dieselbe Richtung.", "AB zeigt nach rechts und ein wenig nach oben. Und A′B′?"], ["Stelle, an der das Dreieck liegt", 0, "Das orange Dreieck liegt an einer anderen Stelle.", "Liegt das orange Dreieck dort, wo das blaue liegt?"]];
const z = $("a-bleibt"); let gut = 0; z.innerHTML = `<div class="aufgabe"><p>Bleibt es bei dieser Verschiebung gleich, oder ändert es sich?</p><div class="ordnen"></div><div class="antwort" role="status"></div></div>`; const aus = z.querySelector(".antwort");
R.forEach(([t, ja, ok, fehl]) => { const d = document.createElement("div"); d.className = "zeile2"; d.innerHTML = `<b>${t}</b><span><button type="button">bleibt gleich</button><button type="button">ändert sich</button></span>`; z.querySelector(".ordnen").append(d); const kn = [...d.querySelectorAll("button")];
  kn.forEach((b, i) => { b.setAttribute("aria-label", `${t}: ${b.textContent}`); b.onclick = () => { if (d.classList.contains("fertig2")) return; const stimmt = (i === 0) === !!ja; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " + ok : fehl}</p>`;
    if (stimmt) { d.classList.add("fertig2"); b.classList.add("gewaehlt"); if (++gut === R.length) { aus.innerHTML += "<p><b>Nur die Stelle ändert sich. Alles andere bleibt gleich.</b> Man sagt: Beide Dreiecke sind deckungsgleich.</p>"; z.firstChild.classList.add("geloest"); geloest(z, aus); bewegung($("b-bleibt"), 2600, x => { const K = karte($("b-bleibt"), kasten), u = weich(x, 300, 2000), H = schub(F, v, u); malD(K, x < 2500 ? [...fest2, ...tri(H, OR), rund2(H, OR)] : ganz2); }); } } inSicht(aus); }; }); }); }
function bogenPf(c, r, f) { return { k: "eigen", f: K => { mal(K, Bo(c, r, 200, 450, f, { dick: 5 })); const e = K.P(pol(c, r, 470)), a = (470 + 90) * RAD, d = [Math.cos(a), -Math.sin(a)], n = [-d[1], d[0]]; K.auf(1, el("polygon", { points: punkte([[e[0] + d[0] * 2, e[1] + d[1] * 2], [e[0] - d[0] * 18 + n[0] * 10, e[1] - d[1] * 18 + n[1] * 10], [e[0] - d[0] * 18 - n[0] * 10, e[1] - d[1] * 18 - n[1] * 10]]), fill: f })); } }; }

{ const F = [[-3.6, -.2], [.2, -.7], [-2.2, 2]], v = [4.4, 1.7], G = schub(F, v), mitteT = (a, b, t, kl, dx, dy) => Tx(mitte2(a, b), t, kl, { dx, dy }), ab = weite(F[0], F[1]);
const bild = (i, t) => bildAus("b-laenge", [-4.7, 5.7, -1.7, 4.8], ...tri(F, BL, ABC, { nach: [[-.4, -1], [.3, -1], [-1, .6]] }), ...tri(G, OR, ABC1, { nach: [[-.35, 1], [1, -.3], [.2, 1]] }), ...(i ? [mitteT(F[0], F[1], "4 cm", "t-gross", -6, 40), Pf(F[0], G[0], LE), Pf(F[1], G[1], LE), mitteT(G[0], G[1], t, "t-z", 6, 38)] : [Pf(F[0], G[0], LE), Tx(plus(F[0], v, .74), "5 cm", "", { dx: -26, dy: -30 }), Pf(F[1], G[1]), mitteT(F[1], G[1], t, "t-z", 34, 26)])); void ab;
teile("a-laenge", [
  { bild: () => bild(0, "?"), frage: "Von A bis A′ sind es 5 cm. Wie weit ist es von B bis B′?", einheit: "cm", wert: 5, ok: "Jeder Punkt wandert gleich weit.", dann: () => bild(0, "5 cm"), sonst: "Denk an den Tisch: Wie weit muss Stütze B wandern, wenn Stütze A 3 Fliesen wandert?", hilfen: ["Beim Verschieben wandert jeder Punkt gleich weit.", "A wandert 5 cm. Also wandert auch B 5 cm."] },
  { bild: () => bild(1, "?"), frage: "Die Seite AB ist 4 cm lang. Verschoben wird um 5 cm. Wie lang ist die Seite A′B′?", einheit: "cm", wert: 4, ok: "Die Seite AB wandert als Ganzes. Wie weit sie wandert, ändert ihre Länge nicht.", dann: () => bild(1, "4 cm"), fehler: [{ wert: 9, text: "Du hast die Verschiebung dazugezählt. Die Seite wird aber nicht länger, sie wandert nur." }, { wert: 5, text: "5 cm ist der Weg von A bis A′. Gefragt ist die Seite A′B′." }, { wert: 1, text: "Du hast abgezogen. Die Seite wird aber nicht kürzer, sie wandert nur." }], sonst: "Leg in Gedanken einen Stab auf AB und schieb ihn nach A′B′. Wie lang ist er dann?", hilfen: ["Längen ändern sich beim Verschieben nicht.", "AB ist 4 cm lang. Also ist auch A′B′ 4 cm lang."] }]); }

{ const FF = [[0, 0], [.45, 0], [.45, 1], [1.2, 1], [1.2, 1.42], [.45, 1.42], [.45, 1.98], [1.5, 1.98], [1.5, 2.4], [0, 2.4]], an = (z, f) => FF.map(p => plus(z, f(p))), id = p => p, dreh = p => [2.4 - p[1], p[0]], spiegel = p => [1.5 - p[0], p[1]];
const T = [{ nr: 1, z: [-5.6, 5.2], a: [-4.7, 1.5], b: [-2.5, 3], f: dreh }, { nr: 2, z: [.6, 5.2], a: [1.5, 1.2], b: [4, 2.7], f: id }, { nr: 3, z: [-3.4, -.4], a: [-2.2, -3.6], b: [.7, -3.6], f: spiegel }];
const L = (i, text) => ({ p: T[i].z, r: 27, name: `Bild ${i + 1}`, ok: !text, text });
bau("a-vergleich", $("b-vergleich"), { kasten: [-6.4, 6.4, -4.1, 6], start: T.flatMap(t => [...tri(an(t.a, id), BL), ...tri(an(t.b, t.f), OR), Tx(t.z, String(t.nr))]), schritte: [
  { text: "Blau ist das F vorher, orange nachher. In welchem Bild wurde das F nur verschoben? Tipp auf die Nummer.", tu: { art: "tipp", wo: [L(0, "In Bild 1 liegt das F auf der Seite. Es wurde gedreht."), L(1), L(2, "In Bild 3 zeigt das F nach links. Durch Verschieben passiert das nie.")], sonst: "Tipp auf die Nummer 1, 2 oder 3.", hilfe: "Beim Verschieben zeigt jede Seite vom F danach in dieselbe Richtung wie vorher." }, ops: [gleit(an(T[1].a, id), minus(T[1].b, T[1].a), { bleibt: false, ms: 1800 })], danach: "Jede Seite vom F zeigt noch in dieselbe Richtung." },
  { text: "In welchem Bild wurde das F gespiegelt? Tipp auf die Nummer.", tu: { art: "tipp", wo: [L(0, "In Bild 1 kannst du das F so drehen, dass es wieder normal steht. Gespiegelt ist es nicht."), L(1, "In Bild 2 wurde das F verschoben."), L(2)], sonst: "Tipp auf die Nummer 1, 2 oder 3.", hilfe: "Ein gespiegeltes F sieht verkehrt herum aus, wie im Spiegel. Durch Drehen wird es nicht wieder richtig." }, ops: [dazu(St([-.0, -3.95], [-.0, -.9], GR, { dash: "10 8" }))], danach: "" }],
  ok: "Der Umlaufsinn hat sich nur beim Spiegeln geändert. In Bild 1 wurde gedreht.", dann: () => { $("vergleich-tafel").hidden = false; } }); }

/* ---------- 5 Pfeil finden ---------- */
{ const F = [[-5, -1], [-2, -1], [-5, 1]], v = [5, 2], G = schub(F, v);
bau("a-finden", $("b-finden"), { kasten: [-6.2, 4.5, -2.2, 4.4], start: [Gi(-6.1, 4.4, -2.1, 4.3), ...tri(F, BL, ABC), ...tri(G, OR)], schritte: [
  { text: "Das blaue Dreieck wurde verschoben. Jetzt liegt es dort, wo das orange ist. Der Pfeil fehlt. Zu welcher Ecke ist A gewandert? Tipp sie an.", tu: { art: "tipp", wo: [{ p: G[0], name: "Ecke links unten", ok: true }, { p: G[1], name: "Ecke rechts unten", text: "Hier ist die spitze Ecke, wie bei B. A liegt beim rechten Winkel." }, { p: G[2], name: "Ecke oben", text: "Diese Ecke liegt oben, wie C. A liegt links unten." }], hilfe: "Beim Verschieben bleibt die Figur gleich. A ist links unten, beim rechten Winkel." }, ops: [dazu(Pt(G[0], "A′", [-1, .5], OR))], danach: "A und A′ sind die gleiche Ecke, vorher und nachher." },
  { text: "Wie weit und wohin ist A gewandert? Zähl die Kästchen von A bis A′.", tu: { art: "wahl", antworten: [["2 nach rechts und 2 nach oben", false, "2 Kästchen breit ist nur die Lücke zwischen den Dreiecken. Zähl von A bis A′."], ["5 nach rechts und 2 nach oben", true, "Der Pfeil geht von einer Ecke zu ihrer Bildecke."], ["5 nach links und 2 nach unten", false, "So kommst du von Orange zurück nach Blau. Blau war aber zuerst da."], ["6 nach rechts und 3 nach oben", false, "Du hast den Startpunkt schon als 1 gezählt. Zähl die Schritte von Linie zu Linie."]] }, ops: [dazu(...Weg(F[0], v), Pf(F[0], G[0])), eigen(1200, (K, u) => [1, 2].forEach(i => Pf(F[i], G[i], LI, { dick: 5, op: .6 }).f(K, weich(u, 0, 1))))] }],
  ok: "<b>Nimm eine Ecke und ihre Bildecke. Der Weg dazwischen ist der Pfeil.</b> Bei B und C kommt derselbe Pfeil heraus. Damit kannst du dich kontrollieren." }); }

{ const v = [4, 1], F = [[-4, 0], [-2, -1], [-3, 2]], N = ["P", "Q", "R"], G = schub(F, v), f = [-4, 4], her = i => eigen(1300, (K, u) => { Pf(G[i], F[i], GR).f(K, weich(u, 0, 1)); if (u === 1) mal(K, Pt(F[i], N[i], minus(F[i], schwer(F)), BL)); }), tu = (i, start) => ({ art: "gitter", x: [-5, 5], y: [-2, 5], start, ziel: F[i], name: N[i], knopf: `Hier lag ${N[i]}`, hilfe: `Von ${N[i]} aus ging es 4 nach rechts und 1 nach oben. Geh den Weg von ${N[i]}′ aus zurück.`, fehl: q => { const d = minus(q, G[i]); return gl(d, v) ? "Du bist noch einmal in Pfeilrichtung gegangen. Gesucht ist die Stelle vor dem Verschieben." : gl(d, [-4, 1]) ? "4 nach links stimmt. Auch oben und unten musst du umdrehen." : gl(d, [4, -1]) ? "1 nach unten stimmt. Auch links und rechts musst du umdrehen." : gl(d, [0, 0]) ? `Hier liegt ${N[i]}′.` : ""; } });
bau("a-rueck", $("b-rueck"), { kasten: [-5.4, 5.4, -2.4, 5.4], start: [Gi(-5.3, 5.3, -2.3, 5.3), ...tri(G, OR, N.map(n => n + "′"), { nach: [[-.7, 1], 0, 0] }), Pf(f, plus(f, v))], schritte: [
  { text: "Orange ist das Dreieck nach dem Verschieben. Verschoben wurde um den lila Pfeil: 4 nach rechts und 1 nach oben. Wo lag P vorher? Schieb den Punkt „?“ dorthin.", tu: tu(0, [-1, -2]), ops: [her(0)], danach: "Zurück geht es 4 nach links und 1 nach unten." },
  { text: "Und wo lag R vorher?", tu: tu(2, [3, -2]), ops: [her(2)], danach: "Auch hier: gleich weit, aber in die Gegenrichtung." },
  { text: "Q geht genauso zurück. Dann ist das Dreieck fertig.", ops: [her(1), dazu(...tri(F, BL)), gleit(F, v, { bleibt: false, farbe: BL })], danach: "" }],
  ok: "<b>Rückwärts gehst du gleich weit in die Gegenrichtung.</b> Die Figur vor dem Verschieben heißt Urbild oder Original, die danach heißt Bild." }); }

/* ---------- 6 Koordinaten ---------- */
{ const a = [-5, 1], b = [4, 0], w = [-4, 3], bild = z => bildAus("b-spalte", [-5.5, 5.5, -1.5, 4.5], Gi(-5.4, 5.4, -1.4, 4.4), ...Weg(a, [3, 2]), Pt(a, "", [0, 1], LI, { gross: 8 }), Pf(a, plus(a, [3, 2])), Sp([-1.2, 1.2], 3, 2), ...(z ? Weg(b, w) : []), Pt(b, "", [0, 1], OR, { gross: 8 }), Pf(b, plus(b, w), OR), ...(z ? [Sp([3.6, 2.6], -4, 3)] : [Tx([3.5, 2.6], "?", "t-klein")])); bild(false);
eingabe($("a-spalte"), { art: "spalte", frage: "Schreib den orangen Pfeil genauso auf.", soll: w, ok: "4 nach links steht oben als −4. 3 nach oben steht unten als 3.", fehler: [[4, 3, "Der Pfeil geht nach links. Dann bekommt die obere Zahl ein Minus."], [4, -3, "So liest du den Pfeil von der Spitze zum Anfang. Starte am runden Punkt."], [3, 2, "Das ist der lila Pfeil. Gefragt ist der orange."], [-3, 2, "Du hast den Startpunkt schon als 1 gezählt. Zähl die Schritte."]], sonst: "Starte am runden Punkt. Zähl zuerst die Kästchen nach links oder rechts, dann die nach oben oder unten.", hilfen: ["Der runde Punkt ist der Anfang. Von dort geht es nach links. Das gibt oben ein Minus.", "Es sind 4 Kästchen nach links und 3 nach oben: oben −4, unten 3."], dann: () => bild(true) }); }

{ const P = [-3, 1], v = [4, 2], Q = [3, 1], w = [-4, -3], gi = Gi(-5.4, 5.4, -3.4, 4.4, true), los = (p, v, n, nach) => eigen(1400, (K, u) => { Pf(p, plus(p, v)).f(K, weich(u, 0, 1)); if (u === 1) mal(K, Pt(plus(p, v), n, nach, OR)); });
bau("a-koord", $("b-koord"), { kasten: [-5.5, 5.5, -3.5, 4.6], start: [gi], schritte: [
  { text: `P(−3 | 1) wird um den Pfeil ${sp(4, 2)} verschoben. Schieb den Punkt „?“ zu P′.`, vor: [dazu(Pt(P, "P", [-1, -.4], BL))], tu: ziel(P, v, "P", { koord: true, x: [-5, 5], y: [-3, 4], start: [-4, -2], hilfe: "Die obere Zahl heißt: 4 nach rechts. Die untere heißt: 2 nach oben. Starte bei P." }), ops: [dazu(...Weg(P, v)), los(P, v, "P′", [.4, 1])], danach: "P′(1 | 3). Rechne nach: −3 + 4 = 1 und 1 + 2 = 3." },
  { text: `Q(3 | 1) wird um den Pfeil ${sp(-4, -3)} verschoben. Schieb den Punkt „?“ zu Q′.`, vor: [leer, dazu(gi, Pt(Q, "Q", [1, .5], BL))], tu: ziel(Q, w, "Q", { koord: true, x: [-5, 5], y: [-3, 4], start: [3, -2], hilfe: "Oben −4 heißt: 4 nach links. Unten −3 heißt: 3 nach unten. Starte bei Q." }), ops: [dazu(...Weg(Q, w)), los(Q, w, "Q′", [-1, -.5])], danach: "" }],
  ok: "Q′(−1 | −2). Rechne nach: 3 − 4 = −1 und 1 − 3 = −2. <b>Du zählst also einfach zusammen: erste Zahl vom Punkt und obere Zahl vom Pfeil, zweite Zahl und untere Zahl.</b>" }); }

/* Skizze ohne Kästchen: Lage und Richtung stimmen, die Zahlen stehen an den Punkten */
const skizze = (id, p, v, { name, vorher, nachher, rueck = false }) => { const q = plus(p, v), x = [Math.min(p[0], q[0]), Math.max(p[0], q[0])], y = [Math.min(p[1], q[1]), Math.max(p[1], q[1])], m = Math.max(x[1] - x[0], (y[1] - y[0]) * 1.6, 3), mx = (x[0] + x[1]) / 2, my = (y[0] + y[1]) / 2, e = m * .95, h = m * .56, ob = p[1] < q[1];
  bildAus(id, [mx - e, mx + e, my - h, my + h], Pf(p, q), Pt(p, "", [0, 1], BL), Pt(q, "", [0, 1], OR), Tx(p, `${name}${vorher}`, rueck ? "t-gross" : "t-gross", { dy: ob ? 40 : -38 }), Tx(q, `${name}′${nachher}`, "t-klein", { dy: ob ? -38 : 40 }), (([a, b]) => Sp([a, b], ...v))(plus(mitte2(p, q), pol(O0(), m * .2, Math.atan2(v[1], v[0]) / RAD + (v[0] * v[1] > 0 ? -90 : 90) * (v[0] > 0 ? 1 : -1))))); };
const k2 = p => `(${zahl(p[0])}|${zahl(p[1])})`, plusText = (a, b) => `${zahl(a)} ${b < 0 ? "−" : "+"} ${zahl(Math.abs(b))} = ${zahl(a + b)}`, minusText = (a, b) => b < 0 ? `${zahl(a)} + ${zahl(-b)} = ${zahl(a - b)}` : `${zahl(a)} − ${zahl(b)} = ${zahl(a - b)}`;
const fehlP = (p, v) => [[p[0] - v[0], p[1] - v[1], "Du hast den Pfeil abgezogen. So kommst du in die Gegenrichtung."], [p[0] + v[1], p[1] + v[0], "Du hast die Zahlen vom Pfeil vertauscht. Oben steht rechts oder links, das gehört zur ersten Zahl vom Punkt."], [p[0] + Math.abs(v[0]), p[1] + Math.abs(v[1]), "Achte auf das Minus beim Pfeil. Oben heißt Minus: nach links. Unten heißt Minus: nach unten."], [v[0], v[1], "Das sind die Zahlen vom Pfeil. Starte beim Punkt."]].filter(f => !(f[0] === p[0] + v[0] && f[1] === p[1] + v[1]));
const aufgP = (p, v, n) => ({ art: "punkt", vor: n + "′", soll: plus(p, v), ok: `${plusText(p[0], v[0])} und ${plusText(p[1], v[1])}.`, fehler: fehlP(p, v), sonst: "Nimm die erste Zahl vom Punkt und die obere Zahl vom Pfeil. Danach die zweite und die untere.", hilfen: [`Starte bei ${n}. Der Pfeil sagt: ${wort(v)}.`, `Erste Zahl: ${plusText(p[0], v[0])}.`, `Zweite Zahl: ${plusText(p[1], v[1])}.`] });
const fehlR = (q, v) => [[q[0] + v[0], q[1] + v[1], "Du bist noch einmal in Pfeilrichtung gegangen. Gesucht ist der Punkt vor dem Verschieben."], [q[0] - Math.abs(v[0]), q[1] - Math.abs(v[1]), "Achte auf das Minus beim Pfeil. Rückwärts drehst du jede Richtung um: Aus links wird rechts, aus unten wird oben."]].filter(f => !(f[0] === q[0] - v[0] && f[1] === q[1] - v[1]));
const aufgR = (q, v, n) => ({ art: "punkt", vor: n, soll: minus(q, v), ok: `${minusText(q[0], v[0])} und ${minusText(q[1], v[1])}. Probe: Verschieb ${n} um den Pfeil, dann kommst du zu ${n}′.`, fehler: fehlR(q, v), sonst: "Geh von dem Bildpunkt aus zurück: gleich weit, aber in die Gegenrichtung.", hilfen: [`Der Pfeil sagt: ${wort(v)}. Rückwärts heißt das: ${wort([-v[0], -v[1]])}.`, `Erste Zahl: ${minusText(q[0], v[0])}.`, `Zweite Zahl: ${minusText(q[1], v[1])}.`] });
{ const K = [12, 7], v = [5, -3], L = [-2, -1], w = [-3, 4], S = ["b-rechnen"];
teileE("a-rechnen", [
  { ...aufgP(K, v, "K"), frage: `Hier hilft Zählen nicht mehr, das Bild ist nur eine Skizze. K(12 | 7) wird um den Pfeil ${sp(...v)} verschoben. Wo liegt K′?`, bild: () => skizze(S, K, v, { name: "K", vorher: k2(K), nachher: "(?|?)" }), dann: () => skizze(S, K, v, { name: "K", vorher: k2(K), nachher: k2(plus(K, v)) }) },
  { ...aufgP(L, w, "L"), frage: `L(−2 | −1) wird um den Pfeil ${sp(...w)} verschoben. Wo liegt L′?`, bild: () => skizze(S, L, w, { name: "L", vorher: k2(L), nachher: "(?|?)" }), dann: () => skizze(S, L, w, { name: "L", vorher: k2(L), nachher: k2(plus(L, w)) }) }], () => { $("rechnen-merke").hidden = false; }); }
{ const M1 = [3, -2], v = [5, 1], T1 = [1, 6], w = [-4, 2], S = "b-zurueck";
teileE("a-zurueck", [
  { ...aufgR(M1, v, "M"), frage: `M wurde um den Pfeil ${sp(...v)} verschoben. Danach liegt M′ bei (3 | −2). Wo lag M vorher?`, bild: () => skizze(S, minus(M1, v), v, { name: "M", vorher: "(?|?)", nachher: k2(M1), rueck: true }), dann: () => skizze(S, minus(M1, v), v, { name: "M", vorher: k2(minus(M1, v)), nachher: k2(M1) }) },
  { ...aufgR(T1, w, "T"), frage: `T wurde um den Pfeil ${sp(...w)} verschoben. Danach liegt T′ bei (1 | 6). Wo lag T vorher?`, bild: () => skizze(S, minus(T1, w), w, { name: "T", vorher: "(?|?)", nachher: k2(T1), rueck: true }), dann: () => skizze(S, minus(T1, w), w, { name: "T", vorher: k2(minus(T1, w)), nachher: k2(T1) }) }]); }

/* ---------- 7 Zweimal und Muster ---------- */
{ const F = [[-3, -1], [-1, -1], [-3, 1]], v = [5, 1], w = [-2, 3], G = schub(F, v), H = schub(G, w), gi = Gi(-5.4, 5, -2.4, 5.4), n = [[-.6, -1], 0, 0];
bau("a-zwei", $("b-zwei"), { kasten: [-5.6, 5.2, -2.5, 5.7], start: [gi, ...tri(F, BL, ["A"], { nach: n })], schritte: [
  { text: "Zuerst wandert das Dreieck um Pfeil 1. Grau: nach Pfeil 1. Von dort geht es mit Pfeil 2 weiter: 2 nach links und 3 nach oben. Wo ist A am Ende? Schieb den Punkt „?“ dorthin.", vor: [dazu(...tri(G, LE, [], { stark: .12 }), Pf(F[0], G[0], TX), Tx(mitte2(F[0], G[0]), "Pfeil 1", "", { dy: 38, dx: 50 }), Pf([4, 2], [2, 5], TX), Tx([3, 3.5], "Pfeil 2", "", { dx: 64, dy: -6 }))], tu: { art: "gitter", x: [-5, 4], y: [-2, 5], start: [2, -2], ziel: H[0], name: "A am Ende", hilfe: "Nach Pfeil 1 ist A bei der grauen Ecke, dort ist die Spitze von Pfeil 1. Geh von dort 2 nach links und 3 nach oben.", fehl: q => gl(q, plus(F[0], w)) ? "Du bist mit Pfeil 2 wieder bei A gestartet. Er geht aber dort weiter, wo Pfeil 1 aufhört." : gl(q, G[0]) ? "Hier ist A nach Pfeil 1. Jetzt kommt noch Pfeil 2." : fehlV(G[0], w, "A nach Pfeil 1")(q) },
    ops: [eigen(1400, (K, u) => { malD(K, tri(schub(G, w, weich(u, 0, 1)), OR)); Pf(G[0], H[0], TX).f(K, weich(u, 0, 1)); if (u === 1) malD(K, [Tx(mitte2(G[0], H[0]), "Pfeil 2", "", { dx: -58, dy: 14 })]); })], danach: "Das orange Dreieck liegt am Ziel." },
  { text: "Es geht auch mit einem einzigen Pfeil, von Blau direkt zu Orange. Welcher ist es?", tu: { art: "wahl", antworten: [["7 nach rechts und 4 nach oben", false, "Pfeil 2 geht nach links. Die 2 Kästchen kommen also nicht dazu, sie gehen wieder weg."], ["3 nach rechts und 4 nach oben", true, "5 nach rechts und 2 zurück sind 3 nach rechts. 1 und 3 nach oben sind 4 nach oben."], ["3 nach rechts und 2 nach oben", false, "3 nach rechts stimmt. Nach oben geht es aber beide Male."]] }, ops: [eigen(1200, (K, u) => Pf(F[0], H[0]).f(K, weich(u, 0, 1))), gleit(F, minus(H[0], F[0]), { bleibt: false })] },
  { text: "Was passiert, wenn du zuerst Pfeil 2 nimmst und danach Pfeil 1?", tu: { art: "wahl", antworten: [["Das Dreieck landet an derselben Stelle.", true, "Zusammen geht es wieder 3 nach rechts und 4 nach oben."], ["Es landet woanders.", false, "Zähl alle Wege zusammen: 2 nach links, 3 nach oben, 5 nach rechts, 1 nach oben. Wie weit ist das insgesamt?"]] }, ops: [eigen(2600, (K, u) => { const a = weich(u, 0, .45), b = weich(u, .5, .45), Z = plus(F[0], w); if (u < 1) malD(K, tri(schub(schub(F, w, a), v, b), OR)); Pf(F[0], Z, GR).f(K, a); if (b > 0) Pf(Z, H[0], GR).f(K, b); })] }],
  ok: "<b>Zwei Verschiebungen nacheinander sind zusammen wieder eine Verschiebung.</b> Die Reihenfolge ist egal." }); }

{ const auf = x => [[x, 0], [x + 1.4, 0], [x + .7, 1.2]], ab = x => [[x + 1.5, 1.2], [x + 2.9, 1.2], [x + 2.2, 0]], band = (v, f, o = {}) => [-5, -4, -3, -2, -1, 0, 1, 2].flatMap(k => [...tri(auf(3 * k + v), f, [], { dick: 3, stark: .5, ...o }), ...tri(ab(3 * k + v), f, [], { dick: 3, stark: .15, ...o })]), schiene = [St([-9, -.35], [9, -.35], LE, { dick: 5 }), St([-9, 1.55], [9, 1.55], LE, { dick: 5 })], K1 = [-4.7, 4.7, -1.9, 2];
bau("a-band", $("b-band"), { kasten: K1, start: [Gi(-4.6, 4.6, -1.8, 1.9), ...schiene], schritte: [
  { text: "Das Muster geht links und rechts immer weiter. Schieb es nach rechts, mehr als 0 Kästchen, aber so wenig wie möglich, bis es wieder genau passt. Der gestrichelte Umriss zeigt, wie es am Anfang lag.", tu: { art: "regler", min: 0, max: 7, step: .5, start: 0, loesung: 3, label: "Nach rechts:", wert: v => `${zahl(v)} Kästchen`, zeig: v => ({ dinge: [...band(v, BL), ...band(0, LE, { hohl: true }), ...(v ? [Pf([-3, -1.1], [-3 + v, -1.1])] : [])] }), knopf: "Passt genau", los: () => [],
      fehl: v => v === 3 ? null : v === 0 ? "Hier hast du noch gar nicht geschoben." : v === 6 ? "Das passt auch. Es geht aber schon mit einem kürzeren Stück." : v === 1.5 || v === 4.5 ? "Fast. Hier liegt aber jedes volle Dreieck auf einem hellen, und das steht andersherum." : "Schau auf den gestrichelten Umriss. Die Dreiecke liegen noch nicht darin.", hilfe: "Ein volles Dreieck muss dorthin wandern, wo vorher das nächste volle Dreieck war." },
    ops: [dazu(...band(0, BL), Pf([-3, -1.1], [0, -1.1]), Pf([0, -1.1], [3, -1.1]), Tx([-1.5, -1.5], "3", "t-z"), Tx([1.5, -1.5], "3", "t-z"))], danach: "" }],
  ok: "Nach 3 Kästchen passt das Muster wieder genau. So ein Muster heißt <b>Bandmuster</b>: Ein Stück wird immer wieder um denselben Pfeil verschoben. Du findest es auf Tapeten, Zäunen und Reifenspuren." }); }

{ const RE = [[0, 0], [4, 0], [4, 3], [0, 3]], ST = [[0, 0], [4, 0], [5, 1.5], [4, 3], [0, 3], [1, 1.5]], KE = [[0, 0], [1, 1.5], [0, 3]], REST = [[0, 0], [4, 0], [4, 3], [0, 3], [1, 1.5]], K1 = [-1.4, 10.4, -3.8, 6.4], alle = [[-4, -3], [0, -3], [4, -3], [8, -3], [-4, 0], [8, 0], [-4, 3], [0, 3], [4, 3], [8, 3], [-4, 6], [0, 6], [4, 6], [8, 6], [-4, -6], [0, -6], [4, -6], [8, -6]];
const passt = z => v => gl(v, z) ? null : v[1] === 3 && z[1] === 3 ? "So entsteht auch keine Lücke. Gefragt ist aber die Stelle gerade oberhalb vom ersten Stein, nicht weiter links oder rechts." : "Hier bleibt eine Lücke, oder die Steine liegen übereinander.";
bau("a-parkett", $("b-parkett"), { kasten: K1, start: [], schritte: [
  { text: "Aus dem Rechteck wird ein Pflasterstein. Links wird ein Dreieck herausgeschnitten (orange). Du verschiebst es an eine andere Seite und klebst es an. Wohin? Tipp auf einen gestrichelten Kreis.", vor: [dazu(...tri(REST, BL), ...tri(KE, OR))], tu: { art: "tipp", wo: [{ p: [4.5, 1.5], name: "rechts am Stein", ok: true }, { p: [2, 3.5], name: "oben am Stein", text: "Oben passt die lange gerade Kante vom Stück nicht an. Sie steht senkrecht, und drehen darfst du nicht." }, { p: [2, -.5], name: "unten am Stein", text: "Unten passt die lange gerade Kante vom Stück nicht an. Sie steht senkrecht, und drehen darfst du nicht." }], hilfe: "In die Kerbe links soll der Nachbarstein passen. Wo muss jeder Stein also eine Spitze haben?" },
    ops: [leer, dazu(...tri(REST, BL)), gleit(KE, [4, 0], { ms: 1700, pfeile: [[0, 1.5]] })], danach: "Die Spitze rechts passt jetzt genau in die Kerbe vom nächsten Stein." },
  { text: "Schieb den zweiten Stein so, dass er rechts genau an den ersten passt.", vor: [leer, dazu(...tri(ST, OR))], tu: { art: "schieb", ps: ST, start: [3, -3], ziel: [4, 0], x: [0, 5], y: [-3, 3], knopf: "Passt genau", hilfe: "Die Spitze vom ersten Stein muss in der Kerbe vom zweiten stecken.", fehl: passt([4, 0]) }, ops: [dazu(...tri(schub(ST, [4, 0]), BL), Pf([1, 1.5], [5, 1.5]), Tx([3, 1.5], "4", "t-z", { dy: -30 }))], danach: "Er liegt 4 Kästchen weiter rechts als der erste." },
  { text: "Schieb noch einen Stein nach oben, bis er genau an die obere Kante vom ersten passt. Er darf ihn nicht verdecken.", vor: [], tu: { art: "schieb", ps: ST, start: [4, 3], ziel: [0, 3], x: [-1, 5], y: [-3, 3], knopf: "Passt genau", hilfe: "Vom ersten Stein aus geht es nur nach oben.", fehl: passt([0, 3]) }, ops: [dazu(...tri(schub(ST, [0, 3]), BL)), eigen(2600, (K, u) => alle.forEach((z, i) => { const t = weich(u, i * .04, .2), gu = (z[0] / 4 + z[1] / 3) % 2 === 0; if (t > 0) malD(K, tri(schub(ST, z), gu ? OR : BL, [], { dick: 3, stark: .3 * t })); }))], danach: "" }],
  ok: "So entsteht ein <b>Parkett</b>: ein Muster ohne Lücken aus lauter gleichen Steinen. Jeder Stein ist der erste, nur verschoben." }); }

/* ---------- 8 Üben ---------- */
const ganzZ = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), vek = (g = 5, h = 3) => { let v; do v = [ganzZ(-g, g), ganzZ(-h, h)]; while (!v[0] || !v[1] || Math.abs(v[0]) === Math.abs(v[1]) || Math.abs(v[0]) + Math.abs(v[1]) < 4); return v; };
const NAM = ["P", "Q", "R", "K", "M", "T"], KU = [-5.6, 5.6, -4.4, 4.4], drin = (p, r = 0) => Math.abs(p[0]) <= 5 - r && Math.abs(p[1]) <= 4 - r;
const DREI = [[[0, 0], [2, 0], [0, 2]], [[0, 0], [2, 0], [2, 1]], [[0, 0], [2, 1], [1, 2]], [[0, 0], [1, 0], [0, 3]]], GEG = {};
const UEB = {
  bild: g => { let v, P, f, q; do { v = g ? wuerfel([[4, 2], [5, 2], [4, 1]]) : vek(); P = [ganzZ(-5, 5), ganzZ(-4, 4)]; q = plus(P, v); f = [ganzZ(-5, 5), ganzZ(-4, 4)]; } while (!drin(q) || !drin(plus(f, v)) || [0, .25, .5, .75, 1].some(a => [0, .25, .5, .75, 1].some(b => weite(plus(P, v, a), plus(f, v, b)) < 1.9))); const n = g ? "P" : wuerfel(NAM);
    const start = [[-5, 4], [5, -4], [5, 4], [-5, -4], [0, 4], [0, -4]].find(s => weite(s, P) > 1.9 && weite(s, q) > 1.9) || [0, 0];
    return { geg: "Lies den lila Pfeil vom Anfang zur Spitze ab.", aria: "Karopapier mit einem Punkt und einem Verschiebungspfeil.", baustelle: { kasten: KU, start: [Gi(-5.5, 5.5, -4.3, 4.3), Pt(f, "", [0, 1], LI, { gross: 9 }), Pf(f, plus(f, v)), Pt(P, n, [-v[0], -v[1]], BL)], schritte: [{ text: `Verschieb ${n} um den lila Pfeil. Schieb den Punkt „?“ zu ${n}′.`, tu: ziel(P, v, n, { x: [-5, 5], y: [-4, 4], start, hilfe: `Der Pfeil zeigt ${wort(v)}. Starte bei ${n}. Beim ersten Kästchen zählst du 1.` }), ops: [dazu(...Weg(P, v)), eigen(1300, (K, u) => { Pf(P, q).f(K, weich(u, 0, 1)); if (u === 1) mal(K, Pt(q, n + "′", v, OR)); })], danach: "" }], ok: `<strong>Richtig.</strong> ${n}′ liegt ${wort(v)} von ${n} aus.` } }; },
  finden: () => { let v, D, z, F, G; do { v = vek(6, 4); D = wuerfel(DREI); z = [ganzZ(-5, 3), ganzZ(-4, 2)]; F = schub(D, z); G = schub(F, v); } while (![...F, ...G].every(p => drin(p)) || F.some(p => G.some(q => weite(p, q) < 1.5)) || (Math.abs(v[0]) < 4 && Math.abs(v[1]) < 4));
    const bild = da => bildAus("s1", KU, Gi(-5.5, 5.5, -4.3, 4.3), ...tri(F, BL), ...tri(G, OR), ...(da ? [...Weg(F[0], v), Pf(F[0], G[0]), Pt(F[0], "", [0, 1], BL), Pt(G[0], "", [0, 1], OR)] : [])); bild(false);
    return { geg: "Das blaue Dreieck wurde verschoben. Orange zeigt, wo es jetzt liegt.", aria: "Karopapier mit einem blauen und einem orangen Dreieck.", eingabe: { art: "spalte", frage: "Um welchen Pfeil wurde verschoben?", soll: v, ok: `Jede Ecke wandert ${wort(v)}.`, fehler: [[-v[0], -v[1], "So kommst du von Orange zurück nach Blau. Blau war zuerst da."], [Math.abs(v[0]), Math.abs(v[1]), "Achte auf die Richtung. Nach links und nach unten steht ein Minus."], [v[0] + Math.sign(v[0]), v[1] + Math.sign(v[1]), "Du hast den Startpunkt schon als 1 gezählt. Zähl die Schritte."]], sonst: "Nimm eine Ecke vom blauen Dreieck und dieselbe Ecke vom orangen. Zähl den Weg dazwischen, nicht die Lücke.", hilfen: ["Such dir eine Ecke im blauen Dreieck, zum Beispiel die, an der du sie am besten wiedererkennst. Wo ist sie im orangen?", `Von dort geht es ${wort(v)}.`, `Also oben ${zahl(v[0])}, unten ${zahl(v[1])}.`] }, danach: () => bild(true) }; },
  rechnen: () => { let v, P; do { v = vek(9, 9); P = [ganzZ(-9, 15), ganzZ(-9, 15)]; } while (!P[0] || !P[1] || gl(P, [12, 7]) || gl(P, [-2, -1]) || weite(P, v) < 1); const n = wuerfel(NAM), b = da => skizze("s1", P, v, { name: n, vorher: k2(P), nachher: da ? k2(plus(P, v)) : "(?|?)" }); b(false);
    return { geg: `Gegeben: ${n}${xy(P)}. Der Pfeil ist ${sp(...v)}.`, aria: "Skizze: ein Punkt, ein Pfeil und der gesuchte Bildpunkt.", eingabe: { ...aufgP(P, v, n), frage: `${n} wird um diesen Pfeil verschoben. Wo liegt ${n}′?` }, danach: () => b(true) }; },
  rueck: g => { let v, P, q; do { v = g ? wuerfel([[3, 2], [4, 1], [2, 5], [6, 3]]) : vek(9, 9); q = g ? [ganzZ(7, 12), ganzZ(6, 11)] : [ganzZ(-9, 12), ganzZ(-9, 12)]; P = minus(q, v); } while (!q[0] || !q[1] || gl(q, [3, -2]) || gl(q, [1, 6])); const n = wuerfel(NAM), b = da => skizze("s1", P, v, { name: n, vorher: da ? k2(P) : "(?|?)", nachher: k2(q), rueck: true }); b(false);
    return { geg: `Rückwärts: ${n} wurde um den Pfeil ${sp(...v)} verschoben. Danach liegt ${n}′ bei ${xy(q)}.`, aria: "Skizze: ein Bildpunkt, ein Pfeil und der gesuchte Punkt davor.", eingabe: { ...aufgR(q, v, n), frage: `Wo lag ${n} vorher?` }, danach: () => b(true) }; },
  laenge: () => { let a, b; do { a = ganzZ(21, 69) / 10; b = ganzZ(21, 79) / 10; } while (Math.abs(a - b) < .8); const seite = Math.random() < .5, F = [[-3.6, -.4], [-.4, -.9], [-2.2, 1.8]], v = [4.2, 1.7], G = schub(F, v), cm = n => zahl(rund(n, 1)) + " cm", bild = t => bildAus("s1", [-5, 5.6, -2, 4.8], ...tri(F, BL, ABC, { nach: [[-.4, -1], [.3, -1], [-1, .6]] }), ...tri(G, OR, ABC1, { nach: [[-.35, 1], [1, -.3], [.2, 1]] }), Pf(F[0], G[0], LE), Tx(plus(F[0], v, .76), cm(b), "", { dx: -34, dy: -32 }), Tx(mitte2(F[0], F[1]), cm(a), "t-gross", { dy: 40 }), ...(seite ? [Tx(mitte2(G[0], G[1]), t, "t-z", { dy: 40 })] : [Pf(F[1], G[1]), Tx(mitte2(F[1], G[1]), t, "t-z", { dx: 48, dy: 28 })])); bild("?");
    return { geg: `Das Dreieck ABC wurde verschoben. AB ist ${cm(a)} lang. Von A bis A′ sind es ${cm(b)}. Das Bild ist eine Skizze.`, aria: "Skizze: ein blaues Dreieck ABC und das verschobene orange Dreieck.", zahl: { frage: seite ? "Wie lang ist die Seite A′B′?" : "Wie weit ist es von B bis B′?", einheit: "cm", wert: seite ? a : b, tol: .02, ok: seite ? "Die Seite wandert nur, ihre Länge bleibt." : "Jeder Punkt wandert gleich weit.", fehler: [{ wert: seite ? b : a, text: seite ? "So weit wandert jeder Punkt. Gefragt ist die Länge der Seite." : "So lang ist die Seite AB. Gefragt ist, wie weit B wandert." }, { wert: a + b, text: "Hier musst du nichts zusammenzählen. Überleg, was beim Verschieben gleich bleibt." }], sonst: "Überleg, was beim Verschieben gleich bleibt.", hilfen: [seite ? "Beim Verschieben bleiben alle Längen gleich." : "Beim Verschieben wandert jeder Punkt gleich weit.", seite ? `A′B′ ist so lang wie AB: ${cm(a)}.` : `B wandert so weit wie A: ${cm(b)}.`] }, danach: () => bild(cm(seite ? a : b)) }; },
  zwei: () => { let v, w, s; do { v = vek(6, 4); w = vek(6, 4); s = plus(v, w); } while (!s[0] || !s[1] || gl(s, v) || (gl(v, [5, 1]) && gl(w, [-2, 3])) || Math.abs(v[0] * w[1] - v[1] * w[0]) < 7 || Math.abs(s[0]) > 9 || Math.abs(s[1]) > 6);
    const O = [0, 0], ps = [O, v, s], x = [Math.min(...ps.map(p => p[0])), Math.max(...ps.map(p => p[0]))], y = [Math.min(...ps.map(p => p[1])), Math.max(...ps.map(p => p[1]))], b = Math.max((x[1] - x[0]) / 2 + 1.6, ((y[1] - y[0]) / 2 + 1.3) * 1.2, 4.6), mx = (x[0] + x[1]) / 2, my = (y[0] + y[1]) / 2, h = Math.max((y[1] - y[0]) / 2 + 1.3, b * .5), c = schwer(ps), neben = (p, q, t) => { const m = mitte2(p, q), n = minus(m, c), l = Math.hypot(...n); return Tx(plus(m, n, 48 * b / 360 / l), t); }, bild = da => bildAus("s1", [mx - b, mx + b, my - h, my + h], Gi(mx - b, mx + b, my - h, my + h), Pt(O, "", [0, 1], TX), Pf(O, v, TX), Pf(v, s, TX), neben(O, v, "1"), neben(v, s, "2"), ...(da ? [Pf(O, s)] : [])); bild(false);
    return { geg: `Eine Figur wird zweimal verschoben. Pfeil 1: ${sp(...v)}, danach Pfeil 2: ${sp(...w)}.`, aria: "Karopapier mit zwei Pfeilen hintereinander.", eingabe: { art: "spalte", frage: "Welcher einzige Pfeil bringt die Figur vom Anfang direkt ans Ende?", soll: s, ok: `Oben: ${plusText(v[0], w[0])}. Unten: ${plusText(v[1], w[1])}.`, fehler: [[v[0] - w[0], v[1] - w[1], "Du hast den zweiten Pfeil abgezogen. Beide Wege werden aber nacheinander gegangen."], [Math.abs(v[0]) + Math.abs(w[0]), Math.abs(v[1]) + Math.abs(w[1]), "Achte auf das Minus. Wege in verschiedene Richtungen heben sich teilweise auf."], [-s[0], -s[1], "Das ist der Rückweg vom Ende zum Anfang."]], sonst: "Zähl die oberen Zahlen zusammen. Danach die unteren.", hilfen: ["Geh in Gedanken beide Wege nacheinander. Wie weit bist du dann insgesamt zur Seite gekommen, wie weit nach oben oder unten?", `Oben: ${plusText(v[0], w[0])}.`, `Unten: ${plusText(v[1], w[1])}.`] }, danach: () => bild(true) }; }
};
let richtig = 0, nr = 0, letzteArt = "", stapel = [], soll = null;
function ueben() {
  if (!stapel.length) stapel = Object.keys(UEB).map(a => [Math.random(), a]).sort((x, y) => x[0] - y[0]).map(a => a[1]).filter(a => a !== letzteArt);
  const g = nr === 0 || nr === 2, art = ["bild", "finden", "rueck", "rechnen"][nr] || stapel.pop(), z = $("a-ueben"); letzteArt = art; nr++; soll = null; window.ueb = { art }; $("s1").onclick = null; $("s1").classList.remove("tippbar"); z.replaceChildren(); $("ueb-neu").classList.remove("haupt");
  let T = UEB[art](g), n = 0; while (!T.baustelle && zuEng($("s1")) && n++ < 30) T = UEB[art](g); window.ueb.T = T; // stoßen Schilder zusammen, andere Zahlen nehmen
  $("ueb-gegeben").innerHTML = einheiten(T.geg); $("ueb-spalte").hidden = !(T.geg.includes("spalte") || T.eingabe?.art === "spalte"); $("s1").setAttribute("aria-label", T.aria);
  const fertigU = (stufe = 0, max = 0) => { if (max && stufe >= max) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Die Lösung stand schon in der Hilfe. Probier noch eine. ${richtig ? `Bisher ${richtig} von 3 geschafft.` : "Dein Ziel: 3 richtige Aufgaben."}`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); };
  if (T.baustelle) return void bau("a-ueben", $("s1"), { ...T.baustelle, offen: true, ruhigStart: true, dann: () => fertigU() });
  const t = T.eingabe || T.zahl, mehr = { offen: true, dann: (v, stufe) => { T.danach(); fertigU(stufe, t.hilfen.length); } };
  if (T.zahl) { soll = t.wert; return aufgabe(z, { ...t, ...mehr, frage: einheiten(t.frage), ok: einheiten(t.ok), hilfen: t.hilfen.map(einheiten) }); }
  soll = t.soll; eingabe(z, { ...t, ...mehr });
}
$("ueb-neu").onclick = () => { ueben(); $("s1").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { if (!Array.isArray(soll)) return soll; const f = $("a-ueben").querySelectorAll("input"); if (f[1]) f[1].value = zahl(soll[1]); return soll[0]; }; // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn und Ende ---------- */
{ const F = [[-4, 2], [-1, 2], [-4, 4]], v = [4, -1], G = schub(F, v), X = [G[0], plus(G[1], [-1, 0]), G[2]], kasten = [-5.5, 5.5, -2.4, 5.4], gi = Gi(-5.4, 5.4, -2.3, 5.3, true), f = [1, 5], nF = [[-1, -.5], [.3, 1], [-.3, 1]], nG = [[-1, -.5], [.9, -.6], [.8, .8]];
bildAus("b-erwisch", kasten, gi, Pf(f, plus(f, v)), ...tri(F, BL, ABC, { nach: nF }), ...tri(X, OR, ABC1, { nach: nG }));
erwisch([["Der lila Pfeil zeigt 4 nach rechts und 1 nach unten.", "Lies den Pfeil vom Anfang zur Spitze ab. Diese Zeile stimmt."], ["A(−4\u00a0|\u00a02) kommt nach A′(0\u00a0|\u00a01).", "−4 + 4 = 0 und 2 − 1 = 1. Diese Zeile stimmt."], ["B(−1\u00a0|\u00a02) kommt nach B′(2\u00a0|\u00a01).", null], ["C(−4\u00a0|\u00a04) kommt nach C′(0\u00a0|\u00a03).", "−4 + 4 = 0 und 4 − 1 = 3. Diese Zeile stimmt."]],
  { richtig: { 3: "B(−1 | 2) kommt nach B′(3 | 1), denn −1 + 4 = 3 und 2 − 1 = 1." }, tipp: "Vergleich die Seite AB mit der Seite A′B′. Sind sie gleich lang?", ok: "B ist nur 3 nach rechts gewandert, A und C sind 4 gewandert. Darum ist A′B′ kürzer als AB. Es ist wie beim Tisch: Ein Teil ist zu kurz gewandert. Richtig ist B′(3 | 1), denn −1 + 4 = 3 und 2 − 1 = 1." });
new MutationObserver((_, o) => { if (!$("zeilen-text").classList.contains("ok")) return; o.disconnect(); bildAus("b-erwisch", kasten, gi, Pf(f, plus(f, v)), ...tri(X, OR, [], { hohl: true }), ...tri(F, BL, ABC, { nach: nF }), ...tri(G, OR, ABC1, { nach: nG }), Pf(F[1], G[1])); }).observe($("zeilen-text"), { attributes: true }); }

/* Schluss: Der Schirm hat ein Loch, es tropft auf das Buch. Er verschiebt alles, auch den Schirm. Eine Einheit = 64. */
{ const S = $("b-ende"), E = 64, X = u => 50 + E * u, Y = w => 430 - E * w, V = [5, 1];
const bild = ({ t = 0, u = 0, k = null, wie = "steht", ziel2 = false } = {}) => { S.setAttribute("viewBox", "0 0 720 480"); S.replaceChildren(); const add = e => (S.append(e), e), dx = V[0] * E * u, dy = -V[1] * E * u, unterSchirm = (x, y) => Math.abs(x - X(2.5) - dx) < 116 && y > Y(3.2) + dy;
  add(el("rect", { width: 720, height: 430, fill: "#d5e3ec" })); add(el("rect", { y: 430, width: 720, height: 50, fill: "#efe6d6" })); add(el("rect", { x: X(5.2), y: Y(1), width: 720 - X(5.2), height: E, fill: "#c9a26a", stroke: "#7a5a30", "stroke-width": 3 }));
  regen(add, t, 0, 720, 0, 430, (x, y) => !unterSchirm(x, y) && !(x > X(5.2) && y > Y(1)));
  let d = ""; for (let i = 0; i <= 10; i++) d += `M${X(i)} 430V20`; for (let i = 1; i <= 6; i++) d += `M${X(0)} ${Y(i)}H712`; add(el("path", { d, stroke: "#6b7680", "stroke-width": 1.5, opacity: .38, fill: "none" })); add(el("path", { d: `M${X(0)} 430H714M${X(0)} 430V14`, stroke: "#24221f", "stroke-width": 4, fill: "none" }));
  for (let i = 0; i <= 10; i++) sText(add, [X(i), 456], String(i), DUNKEL).style.fontSize = "26px"; for (let i = 1; i <= 6; i++) sText(add, [X(0) - 24, Y(i)], String(i), DUNKEL).style.fontSize = "26px";
  sText(add, [X(7.7), Y(.5)], "Bühne", DUNKEL); teil(add, `translate(${X(4.55) + dx} ${434 + dy}) scale(.72)`, profBild([wie])).setAttribute("class", "prof-figur");
  const g = add(el("g", { transform: `translate(${dx} ${dy})` })), in2 = e => (g.append(e), e); in2(linie([X(2.5), 430], [X(2.5), Y(3.9)], { stroke: "#7a5a30", "stroke-width": 8 })); stuetze(in2, X(1.5), 430, E - 12); stuetze(in2, X(3.5), 430, E - 12); in2(el("rect", { x: X(1), y: Y(1), width: 3 * E, height: 12, rx: 3, fill: "#b98146", stroke: "#5c3f20", "stroke-width": 3 }));
  in2(el("path", { d: `M${X(2.5) - 116} ${Y(3)}Q${X(2.5) - 80} ${Y(4.1)} ${X(2.5)} ${Y(4.1)}Q${X(2.5) + 80} ${Y(4.1)} ${X(2.5) + 116} ${Y(3)}Z`, fill: "#f2b91d", stroke: DUNKEL, "stroke-width": 3 })); in2(el("ellipse", { cx: X(2), cy: Y(3.45), rx: 13, ry: 9, fill: "#24221f" }));
  for (let i = 0; i < 3; i++) { const h = (t * .0011 + i / 3) % 1; in2(el("ellipse", { cx: X(2), cy: Y(3.1) + h * (Y(1.35) - Y(3.1)), rx: 5, ry: 8, fill: "#2f78b7" })); }
  teil(in2, `translate(${X(2)} ${Y(1)})`, BUCH); in2(el("circle", { cx: X(2), cy: Y(1), r: 8, fill: LILA })); if (u === 0) sText(in2, [X(2) - 44, Y(1) - 24], "K(2|1)", LILA, "end");
  if (u > 0) { const a = [X(2), Y(1)], b = [X(7), Y(2)], q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; add(linie(a, q, { stroke: LILA, "stroke-width": 6, "stroke-dasharray": "12 8" })); add(el("circle", { cx: a[0], cy: a[1], r: 8, fill: LILA })); } if (k) sText(add, [X(7) - 44, Y(2) - 24], k, LILA, "end"); };
bild(); const K = [2, 1];
eingabe($("a-ende"), { ...aufgP(K, V, "K"), frage: `Alles wandert um den Pfeil ${sp(...V)}: Tisch, Buch, Schirm und Professor. Wo liegt das Buch danach?`, ok: "2 + 5 = 7 und 1 + 1 = 2.", dann: () => { const nass = "Es tropft immer noch. Der Schirm ist genauso weit gewandert wie das Buch. Also ist das Loch wieder genau darüber.";
  bewegung(S, 4600, t => bild({ t, u: weich(t, 300, 2200), k: t > 2600 ? "K′(7|2)" : null, wie: t > 3300 ? "verlegen" : t > 2500 ? "stolz" : "steht" })); $("a-ende").querySelector(".antwort").insertAdjacentHTML("beforeend", `<p>${nass}</p>`);
  setTimeout(() => { $("blase-ende").textContent = "Professor Daumen: „Ich habe wirklich alles verschoben. Auch das Loch.“"; $("blase-ende").hidden = false; }, ruhig ? 0 : 3700); $("ende-danach").hidden = false; } }); }
/* Der Professor schaut als Gast herein */
nachAntwort("a-weg", { gesicht: "verlegen", satz: "„Gleich weit. Auch Stütze B. Verstanden.“" });
nachAntwort("a-rueck", { seite: "links", satz: "„Rückwärts kann ich den Tisch auch schieben. Dann steht er wieder im Regen.“" });
nachAntwort("a-band", { satz: "„Meine Tapete passt auch genau zusammen. Nur das Fenster finde ich nicht mehr.“" });
starten();

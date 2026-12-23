"use strict";
/* Lektion Verhältnisgleichungen: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Bewegung in bewegung.js, Professor in professor.js.
   Farben durchgehend: x lila, Pfeile und Handgriffe orange. Farbeimer zeigen die Farbe, die beim Mischen wirklich herauskommt. */
const X = "x", xb = '<span class="x">x</span>';
const neu = (svg, h, oben = 0) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };

/* Mal und geteilt brechen nicht um: „3 · 12“ und „10 : 15“ bleiben in einer Zeile */
const nb = s => s.replace(/(\w) ([·:]) (?=\w)/g, "$1\u00a0$2\u00a0");
const zahlFrage = (ziel, o) => aufgabe(ziel, { ...o, ok: nb(o.ok), hilfen: o.hilfen.map(nb), fehler: o.fehler.map(f => ({ ...f, text: nb(f.text) })) });

/* ---------- Farben mischen ---------- */
const TOEPFE = { gruen: { p: "Blau", q: "Gelb", fp: "#1450b4", fq: "#fad728", mitte: "#1e8c46" }, rosa: { p: "Rot", q: "Weiß", fp: "#cd1e32", fq: "#fff8f2", mitte: "#e88f98" } };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function mischung(art, p, q) { // Farbe aus p Bechern der ersten und q Bechern der zweiten Farbe
  const a = TOEPFE[art], u = p / (p + q), [v, n, w] = u < .5 ? [a.fq, a.mitte, u * 2] : [a.mitte, a.fp, u * 2 - 1];
  return `rgb(${misch(rgb(v), rgb(n), w).map(Math.round).join(",")})`;
}
const becher = (x, y, f, attr = {}) => el("path", { d: `M${x - 17} ${y}h34l-5 34h-24z`, fill: f, stroke: "var(--text)", "stroke-width": 2.5, "stroke-linejoin": "round", ...attr });
function eimer(ziel, x, y, f, frage = "", mass = 1) { // mass: kleiner Eimer, steht auf demselben Boden
  const g = ziel(el("g", { transform: `translate(${x} ${y + 104}) scale(${mass}) translate(${-x} ${-y - 104})` })), add = e => (g.append(e), e);
  add(el("path", { d: `M${x - 70} ${y + 6}C${x - 60} ${y - 46} ${x + 60} ${y - 46} ${x + 70} ${y + 6}`, fill: "none", stroke: "var(--leise)", "stroke-width": 5 }));
  add(el("path", { d: `M${x - 74} ${y}h148l-16 104h-116z`, fill: f || "var(--papier)", stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round", ...(f ? {} : { "stroke-dasharray": "10 8" }) }));
  if (frage) add(gross(schrift([x, y + 54], frage, "t-z")));
}
/* Eine Mischung als Spalte: Becher der ersten Farbe, Becher der zweiten Farbe, Eimer. p oder q null: Fragezeichen. zp, zq: so viele Reihen Platz. fall: Becher ab dieser Nummer fallen gerade (u von 0 bis 1). */
function spalte(add, x, titel, { art, p, q, zp = 1, zq = 1, fragt = "?", farbe = true, ab = Infinity, u = 1, mass = 1 }) {
  const a = TOEPFE[art]; let y = 24;
  add(schrift([x, y], titel)); y += 44;
  for (const [n, z, name, f] of [[p, zp, a.p, a.fp], [q, zq, a.q, a.fq]]) {
    add(schrift([x, y], n === null ? `${fragt} ${name}` : `${zahl(n)} ${name}`, n === null ? "t-z" : ""));
    if (n === null) { add(el("rect", { x: x - 105, y: y + 24, width: 210, height: z * 42 - 4, rx: 10, fill: "none", stroke: "var(--z)", "stroke-width": 4, "stroke-dasharray": "10 8" })); }
    for (let i = 0; i < (n || 0); i++) { const r = Math.floor(i / 5), m = Math.min(5, n - r * 5), neuer = i >= ab && f === a.fp;
      add(becher(x + (i % 5 - (m - 1) / 2) * 42, y + 26 + r * 42 - (neuer ? (1 - u) * 60 : 0), f, neuer ? { opacity: Math.min(1, u * 2) } : {})); }
    y += 26 + z * 42 + 32;
  }
  const f = farbe && p !== null && q !== null; y += 22;
  eimer(add, x, y, f ? (typeof farbe === "string" ? farbe : mischung(art, p, q)) : null, f ? "" : "?", mass);
  return y + 116;
}
function zweiEimer(svg, l, r, titel = ["Rezept", "neuer Eimer"], oben = 0, unten = null) {
  const zp = Math.max(l.zp || 1, r.zp || 1), zq = Math.max(l.zq || 1, r.zq || 1), h = 24 + 44 + 2 * 58 + (zp + zq) * 42 + 22 + 116, add = neu(svg, h + (unten ? 44 : 0), oben);
  if (unten) unten.forEach((t, i) => add(schrift([180 + 360 * i, h + 16], t, i ? "t-z" : "")));
  spalte(add, 180, titel[0], { ...l, zp, zq }); spalte(add, 540, titel[1], { ...r, zp, zq });
}
/* Nach der Antwort: Die Becher fallen dazu, dann bekommt der Eimer seine Farbe. */
const einfuellen = (svg, l, r, titel, von = 0, unten = null) => bewegung(svg, 2600, t => zweiEimer(svg, l, { ...r, ab: von, u: weich(t, 200, 1300), farbe: t > 1500 ? (() => { const u = weich(t, 1500, 900), z = mischung(r.art, r.p, r.q).match(/\d+/g).map(Number), w = [255, 255, 255]; return `rgb(${misch(w, z, u).map(Math.round).join(",")})`; })() : false }, titel, 0, unten && (t > 2400 ? unten : ["", ""])), 50);

/* ---------- Gleichungen zeichnen ---------- */
/* Bruch mit Mitte x, Strich auf Höhe y */
function bruchBild(add, x, y, o, u, { px = 60, b = 74, ko = "", ku = "" } = {}) {
  add(linie([x - b / 2, y], [x + b / 2, y], { stroke: "var(--text)", "stroke-width": 4 }));
  const t = [[o, y - px * .62, ko], [u, y + px * .72, ku]].map(([s, yy, k]) => add(gross(schrift([x, yy], s, String(s) === X ? "t-z" : k), px)));
  return t;
}
/* Verhältnisgleichung mit Pfeilen „mal so viel“ von links nach rechts. l, r: [oben, unten]; pfeil: [Text oben, Text unten]; namen: was oben und unten steht */
function gleichung(svg, l, r, { pfeil = ["", ""], namen = ["", ""], u = [1, 1] } = {}) {
  const add = neu(svg, 330), xl = 300, xr = 540, y = 165;
  bruchBild(add, xl, y, ...l); bruchBild(add, xr, y, ...r); add(gross(schrift([(xl + xr) / 2, y], "="), 60));
  namen.forEach((n, i) => n && add(schrift([110, y + (i ? 43 : -37)], n)));
  pfeil.forEach((t, i) => {
    if (!t || !u[i]) return; const s = i ? 1 : -1, y0 = y + s * 82, yk = y + s * 150, c = "var(--klein)";
    const b = add(el("path", { d: `M${xl + 8} ${y0}Q${(xl + xr) / 2} ${yk} ${xr - 8} ${y0}`, fill: "none", stroke: c, "stroke-width": 5, pathLength: 1, "stroke-dasharray": `${u[i]} 2` }));
    if (u[i] === 1) { add(el("path", { d: `M${xr - 8} ${y0}l-24 ${s * 2}M${xr - 8} ${y0}l-11 ${s * 21}`, stroke: c, "stroke-width": 5, "stroke-linecap": "round" })); }
    if (u[i] > .5) add(gross(schrift([(xl + xr) / 2, y + s * 142], t, "t-klein"), 40));
  });
}

/* Kleine Bilder zu den Mengen */
const DING = {
  loeffel: '<path d="M-6 8L18-22" stroke="#7d8793" stroke-width="7" stroke-linecap="round"/><ellipse cx="-13" cy="16" rx="16" ry="11" transform="rotate(-50 -13 16)" fill="#aeb7c2" stroke="#5d6470" stroke-width="3"/>',
  tasse: '<path d="M-22-16h36v24q0 14-14 14h-8q-14 0-14-14z" fill="#7a4b2a" stroke="#3a2a1f" stroke-width="3"/><path d="M14-8q14 0 12 10t-14 8" fill="none" stroke="#3a2a1f" stroke-width="5"/>',
  zitrone: '<ellipse rx="25" ry="18" fill="#f7d51d" stroke="#a88a00" stroke-width="3"/><path d="M24-4l9 4l-9 4" fill="#f7d51d" stroke="#a88a00" stroke-width="3"/>',
  glas: '<path d="M-17-24h34l-6 48h-22z" fill="#e9f4fa" stroke="#5d6470" stroke-width="3"/><path d="M-15-10h30l-4 32h-22z" fill="#f9e97a"/>',
  ei: '<path d="M0-24C14-24 20-2 20 6A20 18 0 0 1-20 6C-20-2-14-24 0-24z" fill="#f3d9b8" stroke="#8a5a35" stroke-width="3"/>',
  waffel: '<circle r="24" fill="#e0a04a" stroke="#8a5a20" stroke-width="3"/><path d="M-22-8H22M-22 8H22M-8-22V22M8-22V22" stroke="#8a5a20" stroke-width="3"/>',
  pfannkuchen: '<ellipse cy="10" rx="28" ry="11" fill="#c98a3a" stroke="#8a5a20" stroke-width="3"/><ellipse cy="0" rx="28" ry="11" fill="#e9b25c" stroke="#8a5a20" stroke-width="3"/><rect x="-8" y="-7" width="16" height="9" rx="2" fill="#fff0a0"/>',
  muffin: '<path d="M-17 0h34l-6 24h-22z" fill="#c8567a" stroke="#6b2540" stroke-width="3"/><path d="M-24 2q-4-14 8-16q4-14 16-12q14-2 16 12q12 2 8 16z" fill="#8a5a35" stroke="#3a2a1f" stroke-width="3"/>'
};
/* Verhältnisgleichung aus Dingen: Jede Menge steht mit Bild und Wort an ihrer Stelle im Bruch. l, r: [oben, unten], art: [[Wort, Bild], [Wort, Bild]] */
function mengen(svg, l, r, art) {
  const add = neu(svg, 280), y = 140;
  [[185, l], [535, r]].forEach(([x, w]) => {
    add(linie([x - 145, y], [x + 145, y], { stroke: "var(--text)", "stroke-width": 4 }));
    w.forEach((n, i) => { const yy = y + (i ? 66 : -66), g = add(el("g", { transform: `translate(${x - 112} ${yy})` })); g.innerHTML = DING[art[i][1]];
      const wort = n === 1 && art[i][2] || art[i][0], frei = typeof n === "string"; add(el("text", { x: x - 72, y: yy, "text-anchor": "start", "dominant-baseline": "middle", class: frei ? "t-z" : "" }, `${frei ? n : zahl(n)} ${wort}`)); });
  });
  add(gross(schrift([360, y], "="), 48));
}
const KAKAO = [["Löffel", "loeffel"], ["Tassen", "tasse"]], TEIG = [["Löffel", "loeffel"], ["Stück", "pfannkuchen"]], LIMO = [["Zitronen", "zitrone"], ["Gläser", "glas"]], WAFFEL = [["Eier", "ei"], ["Waffeln", "waffel"]], ZUCKER = [["Löffel", "loeffel"], ["Muffins", "muffin"]];

/* Wanderkarte mit zwei geraden Wegen. In echt 6 km und 15 km, also auf der Karte im Verhältnis 2 zu 5 gezeichnet. */
function karte(svg, burg = "x cm") {
  const add = neu(svg, 400), t = (x, y, s, f = "#24221f", a = "start") => { const e = schrift([x, y], s, "", a); e.style.fill = f; e.style.stroke = "#fff"; return add(e); };
  add(el("rect", { width: 720, height: 400, fill: "#dcebc4" })); add(el("path", { d: "M0 330Q180 290 330 345T720 320V400H0Z", fill: "#c4dba2" }));
  for (const [x, y] of [[560, 60], [610, 85], [655, 50], [30, 215], [66, 235]]) add(el("path", { d: `M${x} ${y - 24}l17 34h-34z`, fill: "#4f8f53" }));
  const weg = (x, y, l) => { add(linie([x, y], [x + l, y], { stroke: "#b84a00", "stroke-width": 7, "stroke-dasharray": "2 14" })); for (const q of [x, x + l]) add(el("circle", { cx: q, cy: y, r: 9, fill: "#fff", stroke: "#24221f", "stroke-width": 4 })); };
  weg(110, 105, 200); add(el("ellipse", { cx: 370, cy: 105, rx: 46, ry: 24, fill: "#5aa6d8" })); t(432, 105, "See");
  t(110, 58, "4 cm auf der Karte", "#1259a8"); t(110, 154, "in echt 6 km");
  weg(110, 280, 500); add(el("path", { d: "M622 296v-52h12v12h10v-12h12v12h10v-12h12v52z", fill: "#8b8f98", stroke: "#4a4d55", "stroke-width": 3 })); t(650, 222, "Burg", "#24221f", "middle");
  t(110, 233, burg + " auf der Karte", "#8a1660"); t(110, 329, "in echt 15 km");
}
/* Zwei Dreiecke mit derselben Form, am Boden nebeneinander. a, b: Seiten vom kleinen, k: Vergrößerung. text: [unten klein, rechts klein, unten groß, rechts groß] */
function dreiecke(svg, a, b, k, text, spiegel = false) {
  const m = Math.min(400 / (a * (1 + k)), 230 / (b * Math.max(1, k))), H = b * Math.max(1, k) * m, h = H + 120, add = neu(svg, Math.round(h)), y = H + 40; let x = 50;
  [[1, "klein", 0], [k, "gross", 2]].forEach(([f, c, i]) => {
    const B = a * f * m, T = b * f * m, xk = x + B; if (i) x += 0;
    add(el("polygon", { points: punkte([[x, y], [xk, y], [xk, y - T]]), fill: `var(--${c})`, "fill-opacity": .2, stroke: `var(--${c})`, "stroke-width": 6, "stroke-linejoin": "round" }));
    add(schrift([x + B / 2, y + 36], text[i], /^x/.test(text[i]) ? "t-z" : "t-" + c)); add(schrift([xk + 14, y - T / 2], text[i + 1], /^x/.test(text[i + 1]) ? "t-z" : "t-" + c, "start"));
    x = xk + 130;
  });
}

/* ---------- Professor ---------- */
/* ---------- Der Film: gezeichnet nach entwurf/drehbuecher/verhaeltnisgleichungen.md, Bild 390 × 260 ----------
   Jedes Bild ist eine Funktion (b, t): b(teil) zeichnet, t sind Millisekunden seit Bildanfang. Beide Grün sind berechnet: 2 zu 5 und 17 zu 20.
   Nie zu sehen: 4 zu 10, 6 zu 15, 8 zu 20 oder „mal 4“. */
const FILM = (() => {
  const GUT = mischung("gruen", 2, 5), FALSCH = mischung("gruen", 17, 20), ROH = "#f7f1e4", GRAU = "#c9a57a", BLAU = TOEPFE.gruen.fp, GELB = TOEPFE.gruen.fq, OCKER = "#7d5a00", LILA = "#8a1660", RAND = "#3b2c21", TINTE = "#24221f";
  const gruppe = (attr, ...teile) => { const g = el("g", attr); g.append(...teile.filter(Boolean)); return g; };
  const flaeche = (d, fill, mehr = {}) => el("path", { d, fill, ...mehr }), kasten = (x, y, b, h, fill, mehr = {}) => el("rect", { x, y, width: b, height: h, fill, ...mehr });
  const zug = (d, stroke = RAND, w = 2, mehr = {}) => el("path", { d, fill: "none", stroke, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });
  const wort = (x, y, t, gr = 16, farbe = TINTE) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${farbe};stroke:none`; return e; };
  const lauf = (t, ab, ms) => Math.min(Math.max((t - ab) / ms, 0), 1);

  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; return {
    augenhoch: a(-9.8) + a(3.8) + '<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>' + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7) }; })());
  /* greift, greift2: Punkte im Bild für die vordere und die hintere Hand. mehr: Angaben wie bei profBild */
  function professor({ x, y, gr = 150, wie = "steht", greift, greift2, spiegel = false, ...mehr }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG[wie], ...mehr }, arm = (z, sx) => { const dx = (z[0] - x) / m * (spiegel ? -1 : 1) - sx, dy = (z[1] - y) / m + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
    if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
    const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = PROFFIGUR.profBild(["steht", o]); return g;
  }
  function kind({ x, y, gr = 96, mund = "offen" }) { // zeigt nach rechts
    const k = el("g", { transform: `translate(${x} ${y}) scale(${gr / 102})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": 1.6 });
    k.append(zug("M-7 0V-34M7 0V-34", "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", "#e8730c"), zug("M-11-60L-24-42M11-60L36-84", "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }), flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", "#6d431a"));
    for (const p of [-3, 7]) k.append(el("circle", { cx: p, cy: -82, r: 1.7, fill: "#1d1a19", stroke: "none" })); k.append(zug(mund === "offen" ? "M-1-75.5a2.4 2.6 0 1 0 3 0z" : "M-5-75.5Q0-72 5-75.5", RAND, 1.6)); return k;
  }
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...inhalt) { const g = el("g", { opacity: op }); gedankenblase(t => g.append(gruppe({ transform: "scale(.5)" }, t)), { x: x * 2, y: y * 2, b: b * 2, h: h * 2, kopf: kopf.map(v => v * 2) }); g.append(...inhalt.filter(Boolean)); return g; }

  /* Becher: x = Mitte, y = Boden, b = Breite */
  const glas = (x, y, f, b = 18, mehr = {}) => flaeche(`M${x - b / 2} ${y - b}h${b}l${-b * .15} ${b}h${-b * .7}z`, f, { stroke: TINTE, "stroke-width": Math.max(1.2, b * .08), "stroke-linejoin": "round", ...mehr });
  const reihe = (x, y, n, f, { b = 18, weite = b * 1.15, je = 99, hoch = b * 1.25 } = {}) => gruppe({}, ...Array.from({ length: n }, (_, i) => glas(x + (i % je) * weite, y + Math.floor(i / je) * hoch, f, b)));
  const kuebel = (x, y, f, m = 1) => gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, zug("M-23-38C-20-58 20-58 23-38", "#625d55", 2.5), flaeche("M-25-40h50l-5 40h-40z", f, { stroke: TINTE, "stroke-width": 2.5, "stroke-linejoin": "round" }));
  const pinsel = (x, y, f, w = 0, m = 1) => gruppe({ transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` }, zug("M0 14V-16", "#a86b32", 6), kasten(-10, -26, 20, 10, "#9aa3ad"), flaeche("M-10-26h20l-3-20h-14z", f, { stroke: TINTE, "stroke-width": 1.6, "stroke-linejoin": "round" }));
  const karte = (x, y, b, h) => kasten(x, y, b, h, "#fff", { rx: 8, stroke: TINTE, "stroke-width": 2.5 });
  /* Leerer Platz für das gesuchte Blau: nur ein blauer Rahmen, kein Becher */
  const leer = (x, y, b, h = 27) => gruppe({}, kasten(x, y, b, h, "#fff", { rx: 6, stroke: BLAU, "stroke-width": 2.8, "stroke-dasharray": "7 5" }), wort(x + b / 2, y + h / 2 + 1, "Blau", 17, BLAU));
  /* Wand mit Leiste und Boden. teile: [[Breite, Farbe], …] von links */
  const wand = (b, ...teile) => { let x = 0; b(kasten(0, 0, 390, 216, ROH)); for (const [w, f] of teile) { b(kasten(x, 0, w + (x + w < 390 ? .5 : 0), 216, f)); x += w; } b(kasten(0, 226, 390, 34, "#b98a5a")); b(kasten(-2, 214, 394, 13, "#fff", { stroke: "#c9c2b4", "stroke-width": 1.5 })); };

  /* Chamäleon, Blick nach links, x, y = Boden unter dem Bauch, rund 120 breit bei m = 1. vorn, hinten: Farben, grenze: wo sie im Bild wechseln.
     versteckt: 0 bis 1, wie sehr die Umrisse verschwinden, die Augen bleiben. blick: Pupille, je −1 bis 1. gang: Schrittzähler. lid: 0 bis 1, wie weit das Augenlid zu ist */
  let nr = 0;
  function chamaeleon({ x, y, m = 1, vorn, hinten = vorn, grenze = x, versteckt = 0, blick = [-.6, 0], mund = "ernst", gang = 0, lid = 0 }) {
    const id = "cham" + ++nr, u = (grenze - x) / m, R = { stroke: TINTE, "stroke-width": 2.2, "stroke-opacity": 1 - versteckt, "stroke-linejoin": "round", "stroke-linecap": "round" }, F = `url(#${id})`, g = el("g", { transform: `translate(${x} ${y - Math.abs(Math.sin(gang)) * 2 * m}) scale(${m})` }), S = [0, 1, 2, 3].map(i => 5 * Math.sin(gang + i * 1.6) * (gang ? 1 : 0));
    const lg = el("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1: u - .3, x2: u + .3, y1: 0, y2: 0 }); lg.append(el("stop", { offset: 0, "stop-color": vorn }), el("stop", { offset: 1, "stop-color": hinten })); g.append(lg);
    const dick = (d, w) => g.append(zug(d, TINTE, w + 4, { "stroke-opacity": 1 - versteckt }), zug(d, F, w)), bein = (a, s, i) => `M${a}-14L${a + s * 7 + S[i]}-${s > 0 && a < 25 && a > 0 ? 8 : 7}L${a + s * 2 + S[i]}-1`;
    dick("M34-18Q58-16 62-32Q64-48 50-48Q40-47 41-38Q43-31 50-35", 7); dick(bein(20, 1, 0) + bein(-12, 1, 1), 7);
    g.append(flaeche("M-60-30Q-58-40-46-44Q-40-60-26-62Q-22-54-20-48Q-4-58 12-50Q34-42 38-20Q34-10 18-10H-14Q-26-11-32-18Q-44-14-54-20Q-60-24-60-30Z", F, R));
    dick(bein(28, 1, 2) + bein(-20, -1, 3), 7);
    g.append(zug(mund === "froh" ? "M-58-26Q-46-20-36-27" : "M-58-25Q-48-28-38-23", TINTE, 2, { "stroke-opacity": 1 - versteckt }));
    for (let i = 0; i < 4; i++) g.append(zug(`M${-10 + i * 11} -46q3 14 0 28`, TINTE, 1.6, { opacity: .3 * (1 - versteckt) }));
    g.append(el("circle", { cx: -38, cy: -38, r: 10.5, fill: F, ...R }), el("circle", { cx: -38, cy: -38, r: 6.6, fill: "#fff", stroke: TINTE, "stroke-width": 1.6 }), el("circle", { cx: -38 + blick[0] * 3.4, cy: -38 + blick[1] * 3.4, r: 3, fill: "#1d1a19" }));
    if (lid) { const h = -44.6 + 6.4 * lid, w = Math.sqrt(Math.max(43.6 - (h + 38) ** 2, 0)); g.append(flaeche(`M${-38 - w} ${h}A6.6 6.6 0 0 1 ${-38 + w} ${h}Z`, F, { stroke: TINTE, "stroke-width": 1.6, "stroke-linejoin": "round" })); }
    if (mund === "ernst" && !versteckt) g.append(zug("M-46-50L-30-46", TINTE, 2.6)); return g;
  }

  const wandern = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  const BILDER = [
    [3100, (b, t) => { // 1 Zwei zu fünf gibt dieses Grün. Das Chamäleon läuft davor und ist weg, bis auf die Augen
      const u = lauf(t, 500, 1500), v = weich(t, 1900, 450);
      wand(b, [196, GUT]); b(chamaeleon({ x: 268 - 168 * u, y: 225, m: 1, vorn: GUT, hinten: GRAU, grenze: 196, versteckt: .93 * v, mund: "froh", gang: u && u < 1 ? u * 22 : 0, blick: [-.6 + 1.2 * weich(t, 2400, 250), 0] }));
      b(karte(208, 10, 118, 66)); b(reihe(228, 38, 2, BLAU, { weite: 20 })); b(reihe(228, 66, 5, GELB, { weite: 20 })); b(professor({ x: 334, y: 252, gr: 140, greift: [296, 146] })); b(pinsel(296, 138, GUT, -10, .9)); b(kuebel(371, 254, GUT, .7));
    }],
    [2500, (b, t) => { // 2 Die ganze Wand: 20 Gelb, wie viel Blau?
      const X = 112 + 160 * weich(t, 100, 700);
      wand(b, [96, GUT]); if (X > 124) b(gruppe({}, zug(`M108 164H${X - 12}`, TINTE, 4, { "stroke-dasharray": "10 8" }), flaeche(`M${X + 6} 164l-15-10v20z`, TINTE)));
      b(kind({ x: 56, y: 254 })); b(professor({ x: 334, y: 252, gr: 132, gesicht: "augenhoch" }));
      const op = lauf(t, 500, 250); if (op) b(denkblase({ x: 82, y: 2, b: 250, h: 130, kopf: [310, 136], op }, wort(130, 40, "?", 36, LILA), leer(150, 26, 134), wort(130, 80, "20", 22, OCKER), reihe(157, 76, 20, GELB, { b: 12.5, weite: 13.6, je: 10, hoch: 18 })));
    }],
    [2700, (b, t) => { // 3 Immer ein Blau und ein Gelb dazu, immer schneller
      const X = i => 20 + i * 16.8 + (i > 4 ? 12 : 0), p = 8.8 * Math.pow(lauf(t, 350, 2350), 1.5), n = Math.floor(p), u = p - n, A = { b: 15, weite: 16.8 }, flug = Math.min(u * 1.25, 1), w = 6 * Math.sin(p * 2 * Math.PI);
      wand(b, [40, GUT]); b(kasten(0, 172, 390, 12, "#a5793f", { stroke: "#5c3f20", "stroke-width": 1.5 })); for (const x of [8, 372]) b(kasten(x, 184, 9, 70, "#a5793f"));
      b(reihe(X(0), 146, 2, BLAU, A)); b(reihe(X(0), 171, 5, GELB, A)); if (n) { b(reihe(X(5), 146, n, BLAU, A)); b(reihe(X(5), 171, n, GELB, A)); }
      b(professor({ x: 322, y: 250, gr: 172, greift: [264, 98 + w], greift2: [266, 128 + w] }));
      const [ax, ay] = wandern([255, 100 + w], [X(5 + n), 146], flug), [cx, cy] = wandern([255, 131 + w], [X(5 + n), 171], flug); b(glas(ax, ay, BLAU, 17)); b(glas(cx, cy, GELB, 17));
      if (p > 0) { const g = 25 + 5 * Math.sin(Math.min(u * 2, 1) * Math.PI); b(wort(190, 50, "+1", g, BLAU)); b(wort(190, 82, "+1", g, OCKER)); b(glas(222, 59, BLAU, 17)); b(glas(222, 91, GELB, 17)); }
    }],
    [2500, (b, t) => { // 4 17 Blau, 20 Gelb. Die Wand wird ein anderes Grün
      const u = lauf(t, 250, 1650), F = 96 + 294 * u, y = 146 + 24 * Math.sin(u * 28), A = { b: 13.4, weite: 15 };
      wand(b, [96, GUT], [F - 96, FALSCH]); if (u && u < 1) b(flaeche(`M${F - 1} 0h10l-6 30l10 34l-9 40l8 40l-10 34l6 36h-9z`, FALSCH)); b(kuebel(366, 253, FALSCH, .85));
      b(karte(6, 6, 366, 70)); b(wort(28, 26, "17", 21, BLAU)); b(wort(28, 56, "20", 21, OCKER)); b(reihe(54, 33, 2, BLAU, A)); b(reihe(54, 63, 5, GELB, A)); b(reihe(138, 33, 15, BLAU, A)); b(reihe(138, 63, 15, GELB, A));
      const x = 36 + 272 * u; b(professor({ x, y: 254, gr: 154, spiegel: true, gesicht: "stolz", greift: [x + 58, y + 8], ...(u && u < 1 ? { schritt: u * 20 } : {}) })); b(pinsel(x + 59, y, FALSCH, 14, 1.1));
    }],
    [2000, (b, t) => { // 5 Das Chamäleon bleibt auf der Grenze stehen: vorn hell, hinten dunkel
      const u = lauf(t, 0, 850), a = weich(t, 1050, 250);
      wand(b, [190, GUT], [200, FALSCH]); b(professor({ x: 354, y: 252, gr: 140, greift: [322, 172] })); b(pinsel(322, 162, FALSCH, -8, 1));
      b(chamaeleon({ x: 290 - 104 * u, y: 238, m: 2, vorn: GUT, hinten: FALSCH, grenze: 190, gang: u < 1 ? .01 + u * 12 : 0, mund: a ? "ernst" : "froh", blick: [-.8 + 1.6 * a, .5 * a] }));
    }],
    [3300, (b, t) => { // 6 Er peilt und nickt zufrieden. Dann sieht ihn das Chamäleon an.
      const n = lauf(t, 650, 900), nick = n < 1 ? 11 * Math.abs(Math.sin(n * 2 * Math.PI)) : 0, a = weich(t, 1700, 350), op = lauf(t, 100, 250), farbe = (x, f) => kasten(x, 20, 32, 32, f, { stroke: TINTE, "stroke-width": 1.8 });
      wand(b, [150, GUT], [240, FALSCH]); b(chamaeleon({ x: 134, y: 236, m: 1.75, vorn: GUT, hinten: FALSCH, grenze: 150, blick: [-.8 + 1.7 * a, -.35 * a], lid: .75 * a }));
      b(professor({ x: 316, y: 254, gr: 160, wie: "peilt", arm: undefined, arm2: undefined, hals: `rotate(${-nick} -1 -92)` })); if (op) b(denkblase({ x: 190, y: 1, b: 166, h: 74, kopf: [318, 92], op }, farbe(222, GUT), wort(272, 36, "=", 32), farbe(290, FALSCH)));
    }],
    [900, b => ende(b)]
  ];
  /* 7 Wie viel Blau gehört zu 20 Gelb? Beide Karten gleich gebaut: oben Blau, unten Gelb, davor die Zahl */
  function ende(b) {
    wand(b, [150, GUT], [240, FALSCH]); b(karte(8, 10, 134, 94)); b(karte(156, 10, 226, 94));
    b(wort(27, 34, "2", 26, BLAU)); b(reihe(52, 43, 2, BLAU, { b: 16, weite: 18 })); b(wort(27, 76, "5", 26, OCKER)); b(reihe(52, 85, 5, GELB, { b: 16, weite: 18 }));
    b(wort(180, 36, "?", 34, LILA)); b(leer(202, 20, 170)); b(wort(180, 76, "20", 26, OCKER)); b(reihe(212, 73, 20, GELB, { b: 14, weite: 16.6, je: 10, hoch: 21 }));
    b(chamaeleon({ x: 146, y: 236, m: 1.5, vorn: GUT, hinten: FALSCH, grenze: 150, blick: [.3, -.9] })); b(professor({ x: 322, y: 254, gr: 136, gesicht: "augenhoch" }));
  }
  const TEXT = "2 Becher Blau und 5 Becher Gelb geben ein helles Grün. Damit hat Professor Daumen eine Ecke der Wand gestrichen. Ein Chamäleon läuft davor und ist nicht mehr zu sehen, nur noch seine Augen. Ein Kind zeigt auf die ganze Wand. Dafür stehen 20 Becher Gelb bereit, aber wie viel Blau? Der Professor stellt immer einen Becher Blau und einen Becher Gelb dazu, bis es 17 Blau und 20 Gelb sind. Die Wand wird dunkler grün. Das Chamäleon ist jetzt vorn hell und hinten dunkel. Der Professor findet beide Farben gleich. Das Chamäleon sieht ihn vorwurfsvoll an. Wie viel Blau gehört zu 20 Bechern Gelb?";
  async function szene(ziel, blase, fertig = () => {}) {
    const lauf = ++filmLauf, alt = () => lauf !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg class="hell" viewBox="0 0 390 260" role="img" aria-label="${TEXT}"></svg>`;
    const svg = ziel.firstChild, male = (f, t) => { svg.replaceChildren(); f(e => e && svg.append(e), t); };
    if (ruhig) { male(ende); return fertig(); }
    for (const [ms, f] of BILDER) { await new Promise(g => { let t = 0, vor = null; male(f, 0); requestAnimationFrame(function s(jetzt) { if (alt()) return g(); if (vor !== null) t += Math.min(jetzt - vor, 100); vor = jetzt; male(f, Math.min(t, ms)); t < ms ? requestAnimationFrame(s) : g(); }); }); if (alt()) return; }
    fertig();
  }
  /* Schluss der Lektion: Die ganze Wand stimmt, das Chamäleon ist davor nicht mehr zu finden */
  function geschafft(ziel) {
    const svg = ziel.appendChild(el("svg", { class: "hell", viewBox: "0 0 390 260", role: "img", "aria-label": "Die ganze Wand ist jetzt gleich hellgrün. Das Chamäleon sitzt davor, man sieht nur noch seine Augen. Professor Daumen sucht es." })), b = e => svg.append(e);
    wand(b, [390, GUT]); b(karte(8, 10, 134, 94)); b(wort(27, 34, "8", 26, BLAU)); b(reihe(52, 43, 8, BLAU, { b: 9, weite: 10.4 })); b(wort(30, 76, "20", 26, OCKER)); b(reihe(58, 74, 20, GELB, { b: 7, weite: 8.2, je: 10, hoch: 11 }));
    b(chamaeleon({ x: 146, y: 236, m: 1.5, vorn: GUT, versteckt: .93, mund: "froh", blick: [.9, -.3] })); b(kuebel(364, 253, GUT, .85)); b(professor({ x: 300, y: 254, gr: 160, arm: [98, 168, 1.05], arm2: [-22, -8], hals: "rotate(-7 -1 -92)", vorn: true }));
  }
  return { szene, geschafft };
})();
FILM.geschafft($("szene-ende")); $("blase-ende").textContent = "Professor Daumen: „Die Farbe passt genau. Aber wo ist das Chamäleon?“"; $("blase-ende").hidden = false;

/* ---------- 1 Die Farbe ---------- */
const G = (p, q, mehr = {}) => ({ art: "gruen", p, q, ...mehr }), R = (p, q, mehr = {}) => ({ art: "rosa", p, q, ...mehr }), KL = { mass: .7 };
$("blau").oninput = () => {
  const n = +$("blau").value, t = $("blau-text"), passt = n === 4;
  zweiEimer($("f1"), G(2, 5, { zp: 2, mass: .7 }), G(n, 10, { zp: 2, zq: 2 }), undefined, 100); $("blau").setAttribute("aria-valuetext", n + " Becher Blau");
  t.classList.toggle("gut", passt);
  t.textContent = passt ? "4 Becher Blau. Beide Farben sind genau gleich. Es sind 5 Becher Gelb mehr als im Rezept, aber nur 2 Becher Blau mehr." : n < 4 ? "Der neue Eimer ist noch zu gelb." : "Der neue Eimer ist zu blau.";
  if (passt) fertigMit($("farbe-1"));
};
$("blau").oninput();
beimZeigen["farbe-1"] = einmal(filmBuehne($("farbe-1"), FILM.szene));

zweiEimer($("f2"), G(2, 5, KL), G(null, 10, { zp: 2, zq: 2 }), undefined, 0, ["", ""]);
zahlFrage($("a-plus"), { frage: "Wie viele Becher Blau nimmt der Professor, wenn er so rechnet?", einheit: "Becher", wert: 7,
  ok: "2 + 5 = 7. Vergleiche die Eimer: 7 zu 10 ist viel zu blau, links ist das richtige Grün. Bei beiden Farben gleich viel dazuzählen klappt nicht.", dann: () => einfuellen($("f2"), G(2, 5, KL), G(7, 10, { zp: 2, zq: 2 }), ["Rezept", "Professor"], 2, ["richtiges Grün", "zu blau"]),
  fehler: [{ wert: 4, text: "Mit 4 Bechern stimmt die Farbe. Gefragt ist hier aber, was der Professor ausrechnet: 5 Becher mehr als im Rezept." }, { wert: 5, text: "5 Becher kommen dazu. Wie viele Becher Blau standen schon im Rezept?" }, { wert: 15, text: "Du hast vom Gelb aus gezählt. Beim Blau stehen 2 Becher im Rezept." }],
  sonst: "Im Rezept sind 2 Becher Blau. Er nimmt 5 mehr.", hilfen: ["Im Rezept sind 2 Becher Blau.", "Der Professor nimmt 5 Becher mehr.", "2 + 5 = 7."] });

/* Portionen: jede Reihe ist einmal das Rezept. n = Reihen Gelb, blau: so viele Reihen Blau liegen, eine kann noch unterwegs sein */
function portionen(svg, t = null) {
  const add = neu(svg, 440), a = TOEPFE.gruen, reihe = (y, von, bis, f) => { for (let i = von; i < bis; i++) add(becher(70 + i * 62 + (i > 1 ? 80 : 0), y, f)); };
  add(schrift([40, 22], "Rezept", "", "start")); add(schrift([40, 62], "2 Blau", "", "start")); add(schrift([274, 62], "5 Gelb", "", "start")); reihe(88, 0, 2, a.fp); reihe(88, 2, 7, a.fq);
  add(linie([30, 146], [690, 146], { stroke: "var(--linie)", "stroke-width": 4 }));
  add(schrift([40, 180], t !== null && t > 3000 ? "6 Blau" : "? Blau", "t-z", "start")); add(schrift([274, 180], "15 Gelb", "", "start"));
  for (let r = 0; r < 3; r++) reihe(216 + r * 70, 2, 7, a.fq);
  if (t === null) { add(el("circle", { cx: 100, cy: 304, r: 50, fill: "none", stroke: "var(--z)", "stroke-width": 4, "stroke-dasharray": "10 8" })); return void add(gross(schrift([100, 306], "?", "t-z"), 60)); }
  for (let r = 0; r < 3; r++) { const u = weich(t, 300 + r * 900, 750); if (t > 300 + r * 900) reihe(88 + (128 + r * 70) * u, 0, 2, a.fp); if (u === 1) add(el("rect", { x: 40, y: 208 + r * 70, width: 646, height: 52, rx: 12, fill: "none", stroke: "var(--klein)", "stroke-width": 4 })); }
}
portionen($("f3"));
zahlFrage($("a-portion"), { frage: "Wie viele Becher Blau gehören in die große Mischung?", einheit: "Becher", wert: 6,
  ok: "In 15 Bechern Gelb stecken 3 mal 5 Becher. Es ist also 3-mal das Rezept, und darum auch 3-mal so viel Blau: 3 · 2 = 6.", dann: () => bewegung($("f3"), 3300, t => portionen($("f3"), t), 91),
  fehler: [{ wert: 12, text: "Du hast 10 dazugezählt, wie der Professor. So wird es zu blau. Wie oft passt das Rezept in die große Mischung?" }, { wert: 3, text: "3-mal steckt das Rezept darin. Wie viele Becher Blau sind das zusammen?" }, { wert: 2, text: "2 Becher reichen nur für 5 Becher Gelb." }, { wert: 4, text: "4 Becher reichen für 10 Becher Gelb. Hier sind es 15." }],
  sonst: "Wie oft stecken die 5 Becher Gelb aus dem Rezept in 15 Bechern?", hilfen: ["Eine Reihe hat 5 Becher Gelb, genau wie das Rezept. Es sind 3 Reihen.", "Zu jeder Reihe gehören 2 Becher Blau.", "3 · 2 = 6."] });

const einBruch = b => bruch(...b.split("/").map(z => z === X ? xb : z));
const bruchText = s => s.replace(/\w+\/\w+( = \w+\/\w+)?/g, g => `<span class="nowrap">${g.split(" = ").map(einBruch).join(" = ")}</span>`);
const brueche = ziel => ziel.querySelectorAll(".auswahl button").forEach(b => { b.innerHTML = bruchText(b.textContent); });
function rosaBild(t = null) { // links Grün mit seinem Verhältnis, rechts Rosa: Nach der Antwort wandern die Zahlen von den Bechern in den Bruch
  const add = neu($("f4"), 590), y = 520, paar = (x, p, q) => { add(gross(schrift([x - 62, y], `${p} : ${q}`), 48)); return bruchBild(add, x + 72, y, String(p), String(q), { px: 52, b: 64 }); };
  spalte(add, 180, "Grün", G(2, 5)); spalte(add, 540, "Rosa", R(3, 4)); add(schrift([180, 440], "Blau zu Gelb")); add(schrift([540, 440], "Rot zu Weiß", "t-z"));
  paar(180, 2, 5); if (t === null) return void add(gross(schrift([540, y], "?", "t-z"), 60));
  const [o, u] = paar(540, 3, 4); nameFliegt(o, t, 300, [540, 112]); nameFliegt(u, t, 1200, [540, 212]);
}
rosaBild();
auswahl($("a-verh"), { frage: "Wie heißt das Verhältnis Rot zu Weiß als Bruch?", dann: () => bewegung($("f4"), 2300, rosaBild, 50), antworten: [
  ["4/3", false, "Das ist Weiß zu Rot. Zuerst genannt ist Rot, also steht Rot oben."], ["3/4", true, "3 Becher Rot zu 4 Becher Weiß: 3 : 4 oder als Bruch drei Viertel. Was zuerst genannt wird, steht oben."],
  ["3/7", false, "7 sind alle Becher zusammen. Verglichen wird hier Rot mit Weiß, nicht Rot mit allem."]] });
brueche($("a-verh"));
gleichung($("f5"), ["2", "5"], ["6", "15"], { pfeil: ["· 3", "· 3"], namen: ["Blau", "Gelb"] });

/* ---------- 2 x finden ---------- */
gleichung($("g1"), ["3", "4"], [X, "12"], { namen: ["Rot", "Weiß"] });
zahlFrage($("a-hoch"), { frage: "Wie groß ist x? So viele Becher Rot gehören in den großen Eimer:", einheit: "Becher", wert: 9,
  ok: "Unten wird aus 4 die 12, also mal 3. Oben genauso: 3 · 3 = 9.", dann: () => bewegung($("g1"), 2900, t => gleichung($("g1"), ["3", "4"], [t > 2300 ? "9" : X, "12"], { namen: ["Rot", "Weiß"], pfeil: ["· 3", "· 3"], u: [weich(t, 1500, 800), weich(t, 300, 800)] })),
  fehler: [{ wert: 11, text: "Du hast 8 dazugezählt. Dann wird das Rosa zu rot. Unten wird aus 4 die 12: mal wie viel?" }, { wert: 3, text: "Mal 3 stimmt. Nimm jetzt auch die 3 Becher Rot mal 3." }, { wert: 16, text: "Du hast die 4 oben und die 3 unten genommen. Oben steht Rot, das sind im Rezept 3 Becher." }],
  sonst: "Mal wie viel wird unten aus 4 die 12? Oben nimmst du dieselbe Zahl.", hilfen: ["Schau auf die Becher Weiß unten: Aus 4 wird 12. Das ist mal 3.", "Oben machst du dasselbe: 3 Becher Rot mal 3.", "3 · 3 = 9."] });

const um = t => `<span class="um">| ${t}</span>`;
mengen($("g2"), [X, 6], [12, 4], KAKAO);
$("heft-1").innerHTML = heftSchritte([
  ["Schreib die Löffel nach oben und die Tassen nach unten, links und rechts gleich.", `${bruch(xb, 6)} = ${bruch(12, 4)}`],
  ["Der Bruchstrich heißt geteilt: x wird durch 6 geteilt. Das Gegenteil ist mal 6. Das machst du auf beiden Seiten der Gleichung.", `${xb} : 6 = ${bruch(12, 4)}` + um("· 6")],
  ["Links bleibt x allein, denn „geteilt durch 6“ und „mal 6“ heben sich auf. Rechts steht jetzt mal 6.", `${xb} = ${bruch(12, 4)} · 6`],
  ["12 Viertel mal 6 sind 12 · 6 Viertel. Darum darfst du die 6 oben zur 12 schreiben.", `${xb} = ${bruch("12 · 6", 4)}`],
  ["Rechne oben aus: 12 · 6 = 72. Dann teile durch 4.", `${xb} = ${bruch(72, 4)} = 18`],
  ["Probe: 18 Löffel für 6 Tassen sind 3 Löffel je Tasse. 12 Löffel für 4 Tassen auch. Es stimmt.", "18 : 6 = 12 : 4"]]);
mengen($("g3"), [X, 8], [9, 6], TEIG);
zahlFrage($("a-oben"), { frage: "Wie viele Löffel Mehl brauchst du für 8 Pfannkuchen?", einheit: "Löffel", wert: 12, dann: () => mengen($("g3"), ["12", 8], [9, 6], TEIG),
  ok: "Beide Seiten der Gleichung mal 8: x = 9 · 8 : 6 = 72 : 6 = 12.",
  fehler: [{ wert: 11, text: "Du hast 2 dazugezählt, weil es 2 Pfannkuchen mehr sind. Jeder Pfannkuchen braucht aber mehr als 1 Löffel Mehl." }, { wert: 72, text: "9 · 8 = 72 stimmt. Jetzt teile noch durch 6." }, { wert: 6.75, text: "Du hast 9 · 6 : 8 gerechnet. Mehr Pfannkuchen brauchen aber mehr Mehl. Unter dem x steht die 8, also mal 8." }, { wert: 48, text: "Du hast 6 · 8 gerechnet. Rechts oben steht aber die 9." }],
  sonst: "x wird durch 8 geteilt. Was ist das Gegenteil?", hilfen: ["x wird durch 8 geteilt. Nimm beide Seiten der Gleichung mal 8.", "Rechts steht dann oben 9 · 8 = 72 und unten 6.", "72 : 6 = 12."] });
gleichung($("g4"), ["15", X], ["3", "4"], { namen: ["Rot", "Weiß"] });
auswahl($("a-dreh"), { frage: "Welche Gleichung beschreibt dieselbe Farbe, mit Weiß oben und Rot unten?", dann: () => gleichung($("g4"), [X, "15"], ["4", "3"], { namen: ["Weiß", "Rot"] }), antworten: [
  ["x/15 = 3/4", false, "Links steht jetzt Weiß oben, rechts noch Rot. Dreh beide Brüche um, nicht nur einen."],
  ["x/15 = 4/3", true, nb("Beide Brüche sind umgedreht. Jetzt steht x oben. Beide Seiten der Gleichung mal 15: x = 4 · 15 : 3 = 20. Es sind 20 Becher Weiß.")],
  ["15/x = 4/3", false, "Links steht noch Rot oben, rechts schon Weiß. Dreh beide Brüche um, nicht nur einen."]] });
brueche($("a-dreh"));

/* ---------- 3 Über Kreuz ---------- */
const wegK = [false, false];
/* Oben die Gleichung, darunter das, was nach den Handgriffen dasteht. t: Bewegung am Ende, die vier Zahlen wandern über Kreuz nach unten. */
function kreuzBild(t = null, extra = "") { // extra: „ · 3“ hängt an beiden Zählern, wenn der unpassende Knopf gedrückt ist
  const add = neu($("k1"), extra || wegK[0] || wegK[1] ? 400 : 210), [a, b] = wegK, xl = 210, xr = 510, y = 105, orange = "var(--klein)", blau = "var(--gross)";
  if (t !== null) { const l = weich(t, 200, 500); if (l) { add(linie([xl + 26, y - 26], [xl + 26 + 248 * l, y - 26 + 56 * l], { stroke: orange, "stroke-width": 7, opacity: .75 })); }
    const m = weich(t, 1500, 500); if (m) add(linie([xl + 26, y + 30], [xl + 26 + 248 * m, y + 30 - 56 * m], { stroke: blau, "stroke-width": 7, opacity: .75 })); }
  bruchBild(add, xl, y, "3", "4", t !== null ? { ko: "t-klein", ku: "t-gross" } : {}); bruchBild(add, xr, y, "9", "12", t !== null ? { ko: "t-gross", ku: "t-klein" } : {}); add(gross(schrift([360, y], "="), 60));
  if (!a && !b && !extra) return;
  const yy = 300; add(linie([60, 205], [660, 205], { stroke: "var(--linie)", "stroke-width": 4 })); add(gross(schrift([360, yy], "="), 60));
  if (t !== null) { const teil = (x, s, k, ab, von) => nameFliegt(add(gross(schrift([x, yy], s, k), 60)), t, ab, von);
    teil(150, "3", "t-klein", 600, [xl, y - 37]); teil(235, "12", "t-klein", 600, [xr, y + 43]); teil(480, "4", "t-gross", 1900, [xl, y + 43]); teil(560, "9", "t-gross", 1900, [xr, y - 37]);
    if (t > 1400) add(gross(schrift([182, yy], "·", "t-klein"), 60)); if (t > 2700) add(gross(schrift([520, yy], "·", "t-gross"), 60));
    if (t > 3200) { add(gross(schrift([190, yy + 66], "36", "t-klein"), 44)); add(gross(schrift([520, yy + 66], "36", "t-gross"), 44)); } return; }
  const breit = extra ? 225 : 180;
  if (a) add(gross(schrift([xl, yy], "3" + extra), 60)); else bruchBild(add, xl, yy, (b ? "3 · 12" : "3") + extra, "4", { b: b ? breit : 150 });
  if (b) add(gross(schrift([xr, yy], "9" + extra), 60)); else bruchBild(add, xr, yy, (a ? "4 · 9" : "9") + extra, "12", { b: a ? breit : 150 });
}
kreuzBild();
["mal-1", "mal-2"].forEach((id, i) => { $(id).onclick = () => {
  if (wegK[i]) return; wegK[i] = true; $(id).classList.add("war"); $(id).disabled = true; const m = $("kreuz-text");
  if (wegK[0] && wegK[1]) { m.className = "antwort ok"; m.innerHTML = "<p><strong>Geschafft.</strong> Kein Bruch mehr da: 3 · 12 = 4 · 9, beides ist 36. Schau ins Bild: Malgenommen wird über Kreuz.</p>"; geloest(m, m); bewegung($("k1"), 3400, kreuzBild, 91); }
  else { m.className = "antwort hinweis"; m.innerHTML = i ? "<p>Rechts stand „geteilt durch 12“. Mal 12 hebt das auf, dort bleibt 9. Links kommt die 12 nach oben. Links ist noch ein Bruch.</p>" : "<p>Links stand „geteilt durch 4“. Mal 4 hebt das auf, dort bleibt 3. Rechts kommt die 4 nach oben. Rechts ist noch ein Bruch.</p>"; kreuzBild(); }
  inSicht(m);
}; });
$("mal-3").onclick = () => {
  if (wegK[0] && wegK[1]) return; const m = $("kreuz-text"), offen = wegK[0] ? "rechts der Bruch mit der 12" : wegK[1] ? "links der Bruch mit der 4" : "";
  kreuzBild(null, " · 3"); m.className = "antwort hinweis"; inSicht(m);
  m.innerHTML = `<p>Die Gleichung stimmt noch. ${offen ? `Aber ${offen} steht immer noch da` : "Aber beide Brüche stehen immer noch da"}, nur die Zahlen oben sind größer. Mal 3 hilft also nicht, wir lassen es wieder weg. Durch welche Zahl wird geteilt? Das Gegenteil davon bringt den Bruch weg.</p>`;
};
{ const add = neu($("k2"), 300), y = 105; // links mit Zahlen, rechts dasselbe mit Buchstaben
  [[180, "3", "4", "9", "12"], [540, "a", "b", "c", "d"]].forEach(([m, a, b, c, d]) => { const xl = m - 95, xr = m + 95;
    add(linie([xl + 26, y - 26], [xr - 28, y + 32], { stroke: "var(--klein)", "stroke-width": 6, opacity: .75 })); add(linie([xl + 26, y + 32], [xr - 28, y - 26], { stroke: "var(--gross)", "stroke-width": 6, opacity: .75 }));
    bruchBild(add, xl, y, a, b, { px: 52, b: 64, ko: "t-klein", ku: "t-gross" }); bruchBild(add, xr, y, c, d, { px: 52, b: 64, ko: "t-gross", ku: "t-klein" }); add(gross(schrift([m, y], "="), 52));
    add(gross(schrift([xl + 4, 245], `${a} · ${d}`, "t-klein"), 48)); add(gross(schrift([m + 4, 245], "="), 48)); add(gross(schrift([xr + 4, 245], `${b} · ${c}`, "t-gross"), 48)); });
  add(linie([360, 30], [360, 270], { stroke: "var(--linie)", "stroke-width": 4 })); }
mengen($("k3"), [6, X], [4, 10], LIMO);
$("heft-2").innerHTML = heftSchritte([
  ["Schreib die Zitronen nach oben und die Gläser nach unten, links und rechts gleich.", `${bruch(6, xb)} = ${bruch(4, 10)}`],
  ["Nimm über Kreuz mal: links oben mal rechts unten, links unten mal rechts oben.", `6 · 10 = ${xb} · 4`],
  ["Rechne aus. x · 4 ist dasselbe wie 4x.", `60 = 4${xb}` + um(": 4")],
  ["x wird mal 4 genommen. Teile beide Seiten der Gleichung durch 4.", `15 = ${xb}`],
  ["Probe: Setz 15 für x ein und nimm über Kreuz mal. Beides ist 60. Es stimmt.", "6 · 10 = 15 · 4"]]);
mengen($("k4"), [9, X], [6, 8], WAFFEL);
zahlFrage($("a-kreuz"), { frage: "Wie viele Waffeln werden es mit 9 Eiern?", einheit: "Waffeln", wert: 12, dann: () => mengen($("k4"), [9, "12"], [6, 8], WAFFEL),
  ok: "Über Kreuz: 9 · 8 = x · 6, also 72 = 6x. Und 72 : 6 = 12.",
  fehler: [{ wert: 11, text: "Du hast 3 dazugezählt, weil es 3 Eier mehr sind. Aus einem Ei wird aber mehr als eine Waffel." }, { wert: 72, text: "9 · 8 = 72 stimmt. Auf der anderen Seite der Gleichung steht 6x. Teile noch durch 6." }, { wert: 6.75, text: "Du hast 9 · 6 : 8 gerechnet. Über Kreuz heißt: links oben mal rechts unten, also 9 · 8." }],
  sonst: "Nimm über Kreuz mal: 9 mal 8 auf die eine Seite der Gleichung, x mal 6 auf die andere.", hilfen: ["Über Kreuz: 9 · 8 = x · 6.", "9 · 8 = 72. Also 72 = 6x.", "Teile durch 6: 72 : 6 = 12."] });

/* ---------- 4 Aufstellen ---------- */
karte($("t1")); karte($("t2"));
auswahl($("a-karte"), { frage: "Welche Gleichung passt?", antworten: [
  ["4/6 = 15/x", false, "Links stehen die cm oben, rechts stehen die km oben. Dann passt es nicht zusammen. Gleiches gehört an die gleiche Stelle."],
  ["4/x = 15/6", false, "Links stehen nur cm, rechts nur km. Aber links steht der See oben, rechts die Burg. Auch hier ist etwas vertauscht."],
  ["4/6 = x/15", true, "Oben stehen beide Male die cm auf der Karte, unten beide Male die km in echt. Links ist der See, rechts die Burg."]] });
brueche($("a-karte"));
zahlFrage($("a-weg"), { frage: "Wie lang ist der Weg zur Burg auf der Karte?", einheit: "cm", wert: 10, dann: () => karte($("t2"), "10 cm"),
  ok: "Über Kreuz: 4 · 15 = 6 · x, also 60 = 6x. Und 60 : 6 = 10.",
  fehler: [{ wert: 13, text: "Du hast 9 dazugezählt. 9 km mehr sind auf der Karte aber nicht 9 cm mehr." }, { wert: 60, text: "4 · 15 = 60 stimmt. Teile jetzt noch durch 6." }, { wert: 22.5, tol: .06, text: "Hier ist etwas vertauscht. 15 km gehören nach unten, denn unten stehen die km." }, { wert: 1.6, text: "Du hast 4 · 6 : 15 gerechnet. Der Weg zur Burg ist aber länger als der zum See." }],
  sonst: "Nimm über Kreuz mal: 4 mal 15 und 6 mal x.", hilfen: ["Über Kreuz: 4 · 15 = 6 · x.", "4 · 15 = 60. Also 60 = 6x.", "Teile durch 6: 60 : 6 = 10."] });
const D3 = ["10 cm", "6 cm", "15 cm"]; dreiecke($("t3"), 10, 6, 1.5, [...D3, X]);
zahlFrage($("a-dreieck"), { frage: "Wie hoch ist das blaue Dreieck?", einheit: "cm", wert: 9, dann: () => dreiecke($("t3"), 10, 6, 1.5, [...D3, "9 cm"]),
  ok: `Höhe oben, Grundseite unten: ${bruch(xb, 15)} = ${bruch(6, 10)}. Über Kreuz: 10x = 90, also x = 9.`,
  fehler: [{ wert: 11, text: "Du hast 5 cm dazugezählt. Dann wäre das blaue Dreieck steiler als das orange. Die Form soll aber gleich bleiben." }, { wert: 25, text: "Hier ist etwas vertauscht. Beim orangen Dreieck ist die Höhe kürzer als die Grundseite. Beim blauen muss das auch so sein." }, { wert: 90, text: "6 · 15 = 90 stimmt. Teile jetzt noch durch 10." }, { wert: 4, text: "Du hast 6 · 10 : 15 gerechnet. Das blaue Dreieck ist aber größer als das orange." }],
  sonst: "Stell eine Gleichung auf: in beiden Brüchen die Höhe oben und die Grundseite unten.", hilfen: ["Oben die Höhe, unten die Grundseite. Beim blauen Dreieck ist das x zu 15, beim orangen 6 zu 10.", `${bruch(xb, 15)} = ${bruch(6, 10)}. Über Kreuz: x · 10 = 15 · 6 = 90.`, "Teile durch 10: 90 : 10 = 9."] });
const T4 = ["großer Eimer", "kleiner Eimer"]; zweiEimer($("t4"), R(12, 20, { zp: 3, zq: 4 }), R(null, 5, { mass: .55 }), T4);
zahlFrage($("a-zurueck"), { frage: "Wie viele Becher Rot gehören in den kleinen Eimer?", einheit: "Becher", wert: 3, dann: () => einfuellen($("t4"), R(12, 20, { zp: 3, zq: 4 }), R(3, 5, { mass: .55 }), T4),
  ok: `${bruch(xb, 5)} = ${bruch(12, 20)}. Über Kreuz: 20x = 60, also x = 3. Oder kürzer: 20 : 4 = 5, darum auch 12 : 4 = 3.`,
  fehler: [{ wert: 48, text: "Du hast mal 4 gerechnet. Der kleine Eimer braucht aber weniger als der große." }, { wert: 60, text: "12 · 5 = 60 stimmt. Teile jetzt noch durch 20." }, { wert: 4, text: "Der große Eimer ist 4-mal so viel wie der kleine. Was heißt das für die 12 Becher Rot?" }, { wert: 8, text: "8 ist der Unterschied zwischen 12 und 20. Auf das Malnehmen kommt es an, nicht auf den Unterschied." }],
  sonst: "Schreib Rot nach oben und Weiß nach unten, für beide Eimer.", hilfen: [`Rot oben, Weiß unten: ${bruch(xb, 5)} = ${bruch(12, 20)}.`, "Über Kreuz: x · 20 = 5 · 12 = 60.", "Teile durch 20: 60 : 20 = 3."] });

/* ---------- 5 Üben ---------- */
const DINGE = [
  { art: LIMO, o: "Zitronen", satz: (a, b) => `Aus ${a} Zitronen werden ${b} Gläser Limo. Sie soll immer gleich schmecken.`, will: d => `Du willst ${d} Gläser machen.`, hast: c => `Du hast ${c} Zitronen. x sind die Gläser Limo, die daraus werden.`, r: [[1, 2], [2, 3], [2, 5], [1, 3]] },
  { art: WAFFEL, o: "Eier", satz: (a, b) => `Aus ${a} Eiern werden ${b} Waffeln. Das Rezept bleibt gleich.`, will: d => `Du willst ${d} Waffeln backen.`, hast: c => `Du hast ${c} Eier. x sind die Waffeln, die daraus werden.`, r: [[2, 3], [3, 4], [1, 2], [2, 5]] },
  { art: ZUCKER, o: "Löffel Zucker", satz: (a, b) => `Für ${b} Muffins braucht man ${a} Löffel Zucker. Alle Muffins sollen gleich süß sein.`, will: d => `Du willst ${d} Muffins backen.`, hast: c => `Du hast ${c} Löffel Zucker. x sind die Muffins, für die das reicht.`, r: [[2, 3], [3, 4], [3, 5], [4, 5]] },
  { art: KAKAO, o: "Löffel Kakao", satz: (a, b) => `Für ${b} Tassen braucht man ${a} Löffel Kakao. Er soll immer gleich schmecken.`, will: d => `Du willst ${d} Tassen machen.`, hast: c => `Du hast ${c} Löffel Kakao. x sind die Tassen, für die das reicht.`, r: [[3, 1], [3, 2], [5, 2], [2, 1]] }];
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const PLAN = ["oben", "unten", "rueck", "dreieck", "zurueck"];
/* x gehört zu P (gleiche Sache, bekannt). Dazu S (andere Sache bei x) und R (andere Sache bei P): x = P · S : R */
function stelle(art) {
  if (art === "dreieck") {
    const [p, q] = wuerfel([[3, 4], [2, 3], [3, 5], [2, 5], [4, 5]]), [m, n] = wuerfel([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6]]), h = Math.random() < .5; // h: rechte Seite gesucht
    const kl = [q * m, p * m], gr = [q * n, p * n], P = h ? kl[1] : kl[0], S = h ? gr[0] : gr[1], R = h ? kl[0] : kl[1];
    return { P, S, R, x: h ? gr[1] : gr[0], einheit: "cm", frage: h ? "Wie hoch ist das blaue Dreieck?" : "Wie lang ist die Grundseite vom blauen Dreieck?", text: `Das blaue Dreieck ist das orange, nur vergrößert. Das Verhältnis Höhe zu Grundseite ist in beiden gleich. x ist die ${h ? "Höhe" : "Grundseite"} vom blauen Dreieck.`,
      auf: `In beiden Brüchen steht oben die ${h ? "Höhe" : "Grundseite"} und unten die ${h ? "Grundseite" : "Höhe"}: `, gl: [[X, S], [P, R]],
      malen: x => dreiecke($("s7"), kl[0], kl[1], n / m, [kl[0] + " cm", kl[1] + " cm", h ? gr[0] + " cm" : x ? x + " cm" : X, h ? (x ? x + " cm" : X) : gr[1] + " cm"]) };
  }
  const D = wuerfel(DINGE), [p, q] = wuerfel(D.r); let [m, n] = wuerfel([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [3, 2], [5, 3]]); // m: bekanntes Rezept, n: neue Menge
  if (art === "zurueck" && n > m) [m, n] = [n, m];
  let a = p * m, b = q * m, c = p * n, d = q * n; const [o, u] = [D.art[0][0], D.art[1][0]];
  if (art === "komma") { // halbe Löffel: Rezept 2 : ungerade Zahl von Halben
    const k = wuerfel([[6, 4, 5], [6, 4, 7], [5, 10, 7], [9, 6, 5], [10, 4, 3], [7, 2, 5]]); [a, b, d] = k; c = a * d / b; const Z = DINGE[3];
    return { P: a, S: d, R: b, x: c, einheit: "Löffel", frage: `Wie viele Löffel Kakao braucht man für ${d} Tassen? Halbe Löffel sind erlaubt.`, text: `${Z.satz(a, b)} ${Z.will(d)} x sind die Löffel Kakao dafür.`, auf: "Oben Löffel, unten Tassen: ", gl: [[X, d], [a, b]], malen: x => mengen($("s7"), [x ? zahl(x) : X, d], [a, b], KAKAO) };
  }
  if (art === "rueck") return { P: c, S: b, R: d, x: a, rueck: true, einheit: o, frage: "Welche Zahl gehört an die Stelle vom Fragezeichen?", text: `Diesmal kennst du x schon: x = ${c} ${D.o} für ${d} ${u}. Dafür fehlt im Rezept eine Zahl: Wie viele ${D.o} braucht man dort für ${b} ${u}? Beide Verhältnisse sind gleich.`, auf: "Setz x ein: ", gl: [[c, d], ["?", b]],
    malen: x => mengen($("s7"), [`x = ${c}`, d], [x ? String(x) : "?", b], [["", D.art[0][1]], D.art[1]]) };
  const oben = art === "oben" || (art !== "unten" && Math.random() < .5);
  return { P: oben ? a : b, S: oben ? d : c, R: oben ? b : a, x: oben ? c : d, einheit: oben ? o : u, frage: `Wie viele ${oben ? D.o : u} sind x?`, text: `${D.satz(a, b)} ${oben ? `${D.will(d)} x sind die ${D.o} dafür.` : D.hast(c)}`, auf: `Oben ${o}, unten ${u}: `, gl: oben ? [[X, d], [a, b]] : [[c, X], [a, b]],
    malen: x => mengen($("s7"), oben ? [x ? String(x) : X, d] : [c, x ? String(x) : X], [a, b], D.art) };
}
function irrwege({ P, S, R, x }) {
  const alle = [[P + S - R, "Du hast dazugezählt oder abgezogen. Beim Verhältnis kommt es aber auf das Malnehmen an."], [P * S, `${P} · ${S} = ${P * S} stimmt. Teile jetzt noch durch ${R}.`], [P * R / S, "Du hast nicht über Kreuz malgenommen. Welche zwei bekannten Zahlen liegen schräg gegenüber?"], [R * S / P, "Hier ist etwas vertauscht. Gleiche Dinge gehören an gleiche Stellen."], [S / R, "Das ist erst „mal wie viel“. Nimm damit noch die passende Zahl mal."]];
  return alle.filter(([w], i) => w > 0 && Math.abs(w - x) > .1 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < .1)).map(([wert, text]) => ({ wert, text, tol: .05 }));
}
let richtig = 0, nr = 0, fig = null;
function ueben() {
  const art = PLAN[nr] || wuerfel(["oben", "unten", "rueck", "dreieck", "zurueck", ...(nr > 5 ? ["komma"] : [])]), gefuehrt = nr < 2, vorher = fig?.x; nr++;
  do fig = { ...stelle(art), schritt: 0 }; while (fig.x === vorher || [fig.P, fig.S, fig.R].includes(fig.x) || fig.P === fig.S || fig.R === fig.S || fig.P === fig.R || fig.P * fig.S === fig.x);
  const f = fig, N = f.P * f.S, glHtml = f.gl.map(b => bruch(...b.map(z => z === X ? xb : z))).join(" = "), name = f.rueck ? "?" : X, z = zahl(f.x);
  f.malen(); $("s7").setAttribute("aria-label", f.text + " " + f.frage); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = f.text;
  const S1 = [`${f.auf}${glHtml}.`, `Über Kreuz: ${name} · ${f.R} = ${f.P} · ${f.S} = ${N}.`], ende = `Teile durch ${f.R}: ${N} : ${f.R} = ${z}.`;
  const fertigDann = (hilfen, stufe) => {
    f.malen(f.x);
    if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const lang = () => { const hilfen = f.schritt ? [`${name} wird mal ${f.R} genommen. Was ist das Gegenteil?`, ende] : [...S1, ende];
    zahlFrage($("a-ueben"), { offen: true, frage: (f.schritt ? "Schritt 2 von 2: " : "") + f.frage, einheit: f.einheit, wert: f.x, tol: .004, ok: `${S1[1]} ${ende}`, hilfen, fehler: irrwege(f), sonst: f.schritt ? `${N} ist so viel wie ${f.R} mal ${name}.` : "Stell die Gleichung auf und nimm über Kreuz mal.", dann: (_, stufe) => fertigDann(hilfen, stufe) }); };
  if (!gefuehrt) return lang();
  f.schritt = 1; const ziel = $("a-ueben");
  zahlFrage(ziel, { offen: true, einheit: "", wert: N, auch: f.x, tol: .004, frage: `Schritt 1 von 2: Nimm über Kreuz mal. Auf der einen Seite der Gleichung steht dann <span class="nowrap">${f.R} · ${xb}.</span> Welche Zahl steht auf der anderen?`, ok: `${S1[1]} ${ende}`, hilfen: [S1[0], `Nimm die beiden Zahlen mal, die schräg gegenüberliegen: ${f.P} und ${f.S}.`, `${f.P} · ${f.S} = ${N}.`],
    fehler: [{ wert: f.R * f.S, text: `${f.R} und ${f.S} liegen nicht schräg gegenüber.` }, { wert: f.P * f.R, text: `${f.P} und ${f.R} stehen im selben Bruch. Über Kreuz heißt: aus jedem Bruch eine Zahl.` }, { wert: f.P + f.S, text: "Du hast zusammengezählt. Über Kreuz wird malgenommen." }].filter(e => e.wert !== N), sonst: `Welche zwei Zahlen liegen schräg gegenüber, ohne ${xb}?`,
    dann: () => {
      if (nahe(lies(ziel.querySelector("input").value), f.x, .006)) return fertigDann([1], 0); // gleich das Endergebnis eingetippt
      f.schritt = 2; $("ueb-gegeben").innerHTML = `${f.text}<br><strong>Richtig.</strong> Jetzt steht da: <b class="nowrap">${f.R} · ${xb} = ${N}</b>`; lang(); ziel.querySelector("input").focus({ preventScroll: true });
    } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.schritt === 1 ? fig.P * fig.S : fig.x; // für tools/pruefen.mjs

/* ---------- 6 Erwisch ihn ---------- */
/* Rezeptzettel: Menge für Menge, ohne die Gleichung zu verraten */
function zettel(svg, x = X) {
  const add = neu(svg, 250);
  [[70, "Rezept", ["15 Muffins", "muffin"], ["10 Löffel", "loeffel"]], [395, "Neu", ["24 Muffins", "muffin"], [`${x} Löffel`, "loeffel"]]].forEach(([l, t, ...z], i) => {
    add(el("rect", { x: l - 40, y: 14, width: 300, height: 222, rx: 12, fill: "none", stroke: "var(--linie)", "stroke-width": 4 })); add(schrift([l + 110, 48], t));
    z.forEach(([s, d], j) => { const y = 112 + j * 78, g = add(el("g", { transform: `translate(${l + 6} ${y})` })); g.innerHTML = DING[d]; add(schrift([l + 48, y], s, i && j ? "t-z" : "", "start")); });
  });
}
zettel($("e1")); zettel($("e2"));
const ZEILEN = [["Für 15 Muffins braucht man 10 Löffel. Das Verhältnis Löffel zu Muffins ist 10/15.", "Diese Zeile stimmt. Oben stehen die Löffel, unten die Muffins."], ["Ich will 24 Muffins. Also gilt 10/15 = 24/x.", null], ["Über Kreuz: 10 · x = 15 · 24 = 360.", "Hier hat er mit der Zeile davor richtig weitergerechnet. Aber schon vorher stimmt etwas nicht."], ["Ich brauche 36 Löffel Zucker.", "36 ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]];
erwisch(ZEILEN, { tipp: "Sag zu jeder Zahl dazu, ob sie Löffel oder Muffins ist.", ok: `Links stehen die Löffel oben, rechts die Muffins. Gleiche Dinge gehören an gleiche Stellen: ${bruch(10, 15)} = ${bruch(xb, 24)}.` });
// kurs.js schreibt die Zeilen als reinen Text, hier werden daraus Brüche mit Bruchstrich, auch nach dem Antippen
$("zeilen").querySelectorAll("button").forEach((b, i) => { const s = () => { b.innerHTML = `${b.classList.contains("falsch") ? "✗ " : ""}${i + 1}. ${bruchText(nb(ZEILEN[i][0]))}`; }; s(); b.addEventListener("click", s); });
zahlFrage($("a-erwisch"), { frage: "So viele Löffel Zucker braucht er für 24 Muffins:", einheit: "Löffel", wert: 16, dann: () => zettel($("e2"), "16"),
  ok: `${bruch(10, 15)} = ${bruch(xb, 24)}. Über Kreuz: 10 · 24 = 15 · x, also 240 = 15x. Und 240 : 15 = 16.`,
  fehler: [{ wert: 36, text: "Das ist sein Ergebnis. Schreib in beiden Brüchen die Löffel nach oben und die Muffins nach unten." }, { wert: 19, text: "Du hast 9 dazugezählt, weil es 9 Muffins mehr sind. Dann wären sie zu süß." }, { wert: 240, text: "10 · 24 = 240 stimmt. Teile jetzt noch durch 15." }, { wert: 6.25, tol: .06, text: "Du hast 10 · 15 : 24 gerechnet. Für mehr Muffins braucht er aber mehr Zucker." }],
  sonst: "Löffel oben, Muffins unten, in beiden Brüchen. Dann über Kreuz.", hilfen: [`Löffel oben, Muffins unten: ${bruch(10, 15)} = ${bruch(xb, 24)}.`, "Über Kreuz: 10 · 24 = 15 · x. Also 240 = 15x.", "Teile durch 15: 240 : 15 = 16. Den Taschenrechner darfst du nehmen."] });
const W = [G(2, 5, { zp: 2, mass: .7 }), { zp: 2, zq: 4 }]; zweiEimer($("w1"), W[0], G(null, 20, W[1]));
zahlFrage($("a-wand"), { frage: "Wie viele Becher Blau ergeben dieselbe Farbe wie im Rezept?", einheit: "Becher", wert: 8, dann: () => einfuellen($("w1"), W[0], G(8, 20, W[1])),
  ok: `${bruch(2, 5)} = ${bruch(xb, 20)}. Über Kreuz: 2 · 20 = 5 · x, also 40 = 5x und x = 8. Schau auf die Eimer: Die Farbe ist genau gleich.`,
  fehler: [{ wert: 17, text: "Das hat der Professor genommen. Er hat 15 dazugezählt. Rechne mit dem Verhältnis." }, { wert: 40, text: "2 · 20 = 40 stimmt. Teile jetzt noch durch 5." }, { wert: 50, text: "Hier ist etwas vertauscht. Es muss weniger Blau als Gelb sein, wie im Rezept." }, { wert: 4, text: "Es ist 4-mal das Rezept. Wie viele Becher Blau sind das?" }],
  sonst: "Schreib Blau nach oben und Gelb nach unten, für beide Eimer.", hilfen: [`Blau oben, Gelb unten: ${bruch(2, 5)} = ${bruch(xb, 20)}.`, "Über Kreuz: 2 · 20 = 5 · x. Also 40 = 5x.", "Teile durch 5: 40 : 5 = 8."] });
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-oben", { satz: "„12 Löffel Mehl. Zwei davon sind in meinen Haaren.“" });
nachHilfe("a-kreuz", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„36 Löffel Zucker. Jetzt klebe ich auch am Backofen.“" });
starten();

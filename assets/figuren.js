"use strict";
/* Zeichnungen: die Schattenszene (räumlich, drehbar) und die Strahlensatz-Figur. */
const NS = "http://www.w3.org/2000/svg";
const zahl = (n, st = 2) => String(+n.toFixed(st)).replace(".", ",").replace("-", "−");

function el(name, attr = {}, text) {
  const e = document.createElementNS(NS, name);
  for (const k in attr) e.setAttribute(k, attr[k]);
  if (text != null) e.textContent = text;
  return e;
}
const punkte = ps => ps.map(p => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
const linie = (a, b, attr) => el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "stroke-linecap": "round", ...attr });
const schrift = (p, t, kl = "", anker = "middle") =>
  el("text", { x: p[0], y: p[1], class: kl, "text-anchor": anker, "dominant-baseline": "middle" }, t);

/* Zahl auf einer Maßlinie: ein Stück Papier darunter, damit die Linie nicht durch die Zahl läuft */
const aufLinie = (p, t, kl = "") => { const g = el("g"), b = String(t).length * 18 + 14; g.append(el("rect", { x: p[0] - b / 2, y: p[1] - 16, width: b, height: 32, fill: "var(--papier)" }), schrift(p, t, kl)); return g; };

/* Welt: X am Boden (0 = Schattenspitze vom Baum), Y nach oben, T in die Tiefe. Alles in Metern.
   Die Sonne steht rechts, je 5 m Schatten gehören zu 2 m Höhe. seite: 0 = räumlich, 1 = genau von der Seite. */
function schattenszene(svg, { stab = 5, seite = 0, masse = false, stufen = 0, hoehe = null, frage = null }) {
  const w = (1 - seite) * 42 * Math.PI / 180, n = (1 - seite) * 24 * Math.PI / 180, m = 27 - 4.5 * (1 - seite);
  const P = (X, Y, T = 0) => {
    const x = X * Math.cos(w) - T * Math.sin(w), tief = X * Math.sin(w) + T * Math.cos(w);
    return [65 + 75 * (1 - seite) + x * m, 285 + 25 * (1 - seite) - (Y * Math.cos(n) + tief * Math.sin(n)) * m];
  };
  svg.setAttribute("viewBox", frage ? "0 0 720 415" : "0 0 720 360");
  svg.replaceChildren();
  const add = e => svg.append(e);
  add(el("polygon", { points: punkte([P(-4, 0, -4), P(23, 0, -4), P(23, 0, 4), P(-4, 0, 4)]), fill: "#7fae63", opacity: .35 }));
  add(linie(P(-3.4, 0), P(23, 0), { stroke: "#6d8f55", "stroke-width": seite > .9 ? 4 : 0 }));
  // Schatten vom Baum: ein Dreieck am Boden mit der Spitze bei X = 0
  add(el("polygon", { points: punkte([P(0, 0), P(16.2, 0, -2.2), P(16.2, 0, -.3), P(20, 0, -.3), P(20, 0, .3), P(16.2, 0, .3), P(16.2, 0, 2.2)]), fill: "var(--schatten)", opacity: .75 }));
  // Schatten vom Stab: gibt es nur, solange die Sonne den Stab trifft
  if (stab <= 5) add(linie(P(stab, 0), P(stab - 5, 0), { stroke: "var(--klein)", "stroke-width": 6, "stroke-dasharray": seite > .9 ? "none" : "10 7" }));
  const passt = stab === 5;
  if (passt) {
    if (seite > .9) {
      add(el("polygon", { points: punkte([P(0, 0), P(20, 0), P(20, 8)]), fill: "var(--gross)", opacity: .13 }));
      add(el("polygon", { points: punkte([P(0, 0), P(5, 0), P(5, 2)]), fill: "var(--klein)", opacity: .35 }));
    }
    add(linie(P(20, 8), P(0, 0), { stroke: "#d99a00", "stroke-width": 3 }));
  }
  for (let i = 1; i <= stufen; i++) {
    add(linie(P(i * 5, 0), P(i * 5, i * 2), { stroke: "var(--klein)", "stroke-width": 3, "stroke-dasharray": "5 6" }));
    if (i < stufen) add(linie(P(i * 5, i * 2), P(i * 5 + 5, i * 2), { stroke: "var(--klein)", "stroke-width": 3, "stroke-dasharray": "5 6" }));
  }
  // Baum: eine Tanne, dem Betrachter zugewandt
  const f = P(20, 0), o = P(20, 8), h = f[1] - o[1], b = 46;
  add(el("rect", { x: f[0] - 7, y: f[1] - h * .2, width: 14, height: h * .2, fill: "#7a4b2a" }));
  for (const [u, s, br] of [[.17, .55, 1], [.4, .78, .76], [.62, 1, .5]])
    add(el("polygon", { points: punkte([[f[0] - b * br, f[1] - h * u], [f[0], f[1] - h * s], [f[0] + b * br, f[1] - h * u]]), fill: "#2f7d46" }));
  add(linie(P(stab, 0), P(stab, 2), { stroke: "var(--klein)", "stroke-width": 9 }));
  add(el("circle", { cx: 680, cy: 38, r: 24, fill: "#f5b800" }));
  if (passt) {
    const z = P(0, 0);
    add(el("circle", { cx: z[0], cy: z[1], r: 7, fill: "var(--z)" }));
    if (!masse) add(schrift([z[0] - 50, z[1] + 32], "Schattenspitze", "t-z", "start"));
  }
  if (masse) {
    const y = 318;
    const kurz = frage && frage.kurz; // kurz: nur die 5 m vom Stab, damit keine zweite Länge ablenkt
    for (const x of kurz ? [0, 5] : [0, 5, 20]) add(linie([P(x, 0)[0], y - 9], [P(x, 0)[0], y + 9], { stroke: "var(--text)", "stroke-width": 2 }));
    add(linie([P(0, 0)[0], y], [P(kurz ? 5 : 20, 0)[0], y], { stroke: "var(--text)", "stroke-width": 2 }));
    add(schrift([P(2.5, 0)[0], y + 24], "5 m", "t-klein"));
    if (!kurz) add(schrift([P(12.5, 0)[0], y + 24], "15 m"));
    add(schrift([P(5, 0)[0] - 12, P(0, 2.7)[1]], "2 m", "t-klein"));
    // frage: { bis, lang, hoch } zeichnet das Gesuchte genau dort ein, wo gefragt wird: Länge ab der Schattenspitze, Höhe an dieser Stelle
    if (frage) {
      const { bis, lang, hoch, baum, stapel = 0 } = frage, x = P(bis, 0)[0], f = { stroke: "var(--z)", "stroke-width": 4 };
      add(linie([P(0, 0)[0], 376], [x, 376], f)); for (const q of [P(0, 0)[0], x]) add(linie([q, 366], [q, 386], f));
      add(aufLinie([(P(0, 0)[0] + x) / 2, 376], lang, "t-z"));
      // stapel: so viele Stäbe übereinander sind so hoch wie der Baum
      for (let i = 0; i < stapel; i++) add(linie([P(20, 0)[0] + 56, P(0, i * 2)[1] - 5], [P(20, 0)[0] + 56, P(0, i * 2 + 2)[1] + 5], { stroke: "var(--klein)", "stroke-width": 10 }));
      if (baum) add(stapel ? schrift([P(20, 0)[0] - 52, P(0, 3)[1]], baum, "t-gross", "end") : schrift([P(20, 0)[0] + 52, P(0, 4)[1]], baum, "t-gross", "start"));
      if (hoch) { // Laterne: ihre Spitze berührt den Sonnenstrahl
        const o = P(0, bis * .4)[1]; add(linie(P(bis, 0), [x, o + 4], { ...f, "stroke-width": 7 }));
        add(el("path", { d: `M${x} ${o}l15 11h-30z`, fill: "var(--z)" })); add(el("path", { d: `M${x - 11} ${o + 11}h22l-4 19h-14z`, fill: "#ffd34d", stroke: "var(--z)", "stroke-width": 3 }));
        add(schrift([x + 38, P(0, bis * .16)[1]], hoch, "t-z"));
      }
    } else add(schrift([P(20, 0)[0] + 52, P(0, 4)[1]], hoehe ? hoehe + " m" : "?", "t-gross", "start"));
  }
}

/* Nur das kleine Dreieck, groß gezeichnet: 5 m Schatten in 1-m-Stücken, am Ende der Stab mit 2 m. antwort: Text an der Höhe nach 1 m. */
function meterbild(svg, antwort) {
  const m = 108, P = (x, y) => [70 + x * m, 250 - y * m], gestrichelt = { stroke: "var(--klein)", "stroke-width": 3, "stroke-dasharray": "5 6" }, text = { stroke: "var(--text)", "stroke-width": 2 };
  svg.setAttribute("viewBox", "0 0 720 370"); svg.replaceChildren();
  const add = e => svg.append(e), fertig = antwort !== "?";
  add(el("polygon", { points: punkte([P(0, 0), P(5, 0), P(5, 2)]), fill: "var(--klein)", opacity: .2 }));
  add(linie(P(0, 0), P(5, 0), { stroke: "var(--klein)", "stroke-width": 6 })); add(linie(P(0, 0), P(5, 2), { stroke: "#d99a00", "stroke-width": 4 }));
  for (let i = 2; i < 5; i++) add(linie(P(i, 0), P(i, i * .4), gestrichelt));
  if (fertig) for (let i = 1; i < 5; i++) add(linie(P(i, i * .4), P(i + 1, i * .4), gestrichelt));
  add(linie(P(5, 0), P(5, 2), { stroke: "var(--klein)", "stroke-width": 10 })); add(schrift([P(5, 0)[0] + 42, P(0, 1)[1]], "2 m", "t-klein"));
  add(linie(P(1, 0), P(1, .4), { stroke: "var(--z)", "stroke-width": 7 })); add(schrift([P(1, 0)[0] - 14, P(0, .4)[1] - 32], antwort, "t-z"));
  add(el("circle", { cx: P(0, 0)[0], cy: P(0, 0)[1], r: 8, fill: "var(--z)" }));
  add(linie([P(0, 0)[0], 274], [P(5, 0)[0], 274], text)); for (let i = 0; i <= 5; i++) add(linie([P(i, 0)[0], 265], [P(i, 0)[0], 283], text));
  for (let i = 0; i < 5; i++) add(schrift([P(i + .5, 0)[0], 304], "1 m", i ? "" : "t-z"));
  const k = { stroke: "var(--klein)", "stroke-width": 4 };
  add(linie([P(0, 0)[0], 345], [P(5, 0)[0], 345], k)); for (const i of [0, 5]) add(linie([P(i, 0)[0], 335], [P(i, 0)[0], 355], k)); add(aufLinie([P(2.5, 0)[0], 345], "5 m", "t-klein"));
}

/* Dach von vorne, linke Hälfte ganz: 5 m bis zum Giebel, dort 1 m hoch. antwort: Höhe nach 1 m */
function dachbild(svg, antwort) {
  const m = 104, X = x => 50 + x * m, b = 180, Y = h => b - h * m, fertig = antwort !== "?", rest = 1.2;
  const k = { stroke: "var(--klein)", "stroke-width": 6 }, z = { stroke: "var(--z)", "stroke-width": 4 }, d = { stroke: "var(--klein)", "stroke-width": 3, "stroke-dasharray": "5 6" };
  svg.setAttribute("viewBox", "0 0 720 360"); svg.replaceChildren(); const add = e => svg.append(e);
  add(el("polygon", { points: punkte([[X(.25), b], [X(5 + rest), b], [X(5 + rest), 236], [X(.25), 236]]), fill: "var(--leise)", opacity: .15 })); // Hauswand
  add(el("polygon", { points: punkte([[X(0), b], [X(5), Y(1)], [X(5 + rest), Y(1 - rest / 5)], [X(5 + rest), b]]), fill: "var(--klein)", opacity: .18 }));
  add(linie([X(0), b], [X(5 + rest), b], { stroke: "var(--text)", "stroke-width": 3 }));
  if (fertig) for (let i = 1; i < 5; i++) { add(linie([X(i), Y(i / 5)], [X(i + 1), Y(i / 5)], d)); if (i > 1) add(linie([X(i), b], [X(i), Y(i / 5)], d)); }
  add(linie([X(0), b], [X(5), Y(1)], { stroke: "#b5482a", "stroke-width": 9 })); add(linie([X(5), Y(1)], [X(5 + rest), Y(1 - rest / 5)], { stroke: "#b5482a", "stroke-width": 9 }));
  add(linie([X(5), b], [X(5), Y(1)], k)); add(schrift([X(5) + 44, Y(.42)], "1 m", "t-klein"));
  add(linie([X(1), b], [X(1), Y(.2)], { ...z, "stroke-width": 7 })); add(schrift([X(1) - 8, Y(.2) - 34], antwort, "t-z"));
  for (const [y, bis, t, s, kl] of [[270, 1, "1 m", z, "t-z"], [325, 5, "5 m", { ...k, "stroke-width": 4 }, "t-klein"]]) {
    add(linie([X(0), y], [X(bis), y], s)); for (const i of [0, bis]) add(linie([X(i), y - 10], [X(i), y + 10], s));
    add(bis === 1 ? schrift([X(1) + 42, y], t, kl) : aufLinie([X(bis / 2), y], t, kl));
  }
}

/* Strahlensatz-Figur. Längen in cm, der Winkel bei Z ergibt sich aus za, zb, ab.
   Beschriftung: { ZA, AC, ZB, BD, AB, CD } → Text am jeweiligen Stück. */
function figur(svg, { za, zc, zb, ab, dreh = 0, spiegel = false, text = {}, baum = false, namen = true, gross = false, breite = 720, hoehe = 380 }) {
  const c = (za * za + zb * zb - ab * ab) / (2 * za * zb), w = Math.acos(c), k = zc / za;
  const R = (r, a) => {
    let x = r * Math.cos(a), y = -r * Math.sin(a);
    if (spiegel) y = -y;
    const d = dreh * Math.PI / 180;
    return [x * Math.cos(d) - y * Math.sin(d), x * Math.sin(d) + y * Math.cos(d)];
  };
  let p = { Z: [0, 0], A: R(za, 0), C: R(zc, 0), B: R(zb, w), D: R(zb * k, w) };
  const xs = Object.values(p).map(q => q[0]), ys = Object.values(p).map(q => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const m = Math.min((breite - (text.ZC ? 260 : 190)) / (x1 - x0), (hoehe - (text.ZC ? 230 : 130)) / (y1 - y0));
  for (const n in p) p[n] = [breite / 2 + (p[n][0] - (x0 + x1) / 2) * m, hoehe / 2 + (p[n][1] - (y0 + y1) / 2) * m];
  svg.setAttribute("viewBox", `0 0 ${breite} ${hoehe}`);
  svg.replaceChildren();
  const add = e => svg.append(e), weit = (a, b, u) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + (b[0] - a[0]) / l * u, b[1] + (b[1] - a[1]) / l * u]; };
  add(el("polygon", { points: punkte([p.Z, p.C, p.D]), fill: "var(--gross)", opacity: .1 }));
  add(el("polygon", { points: punkte([p.Z, p.A, p.B]), fill: "var(--klein)", opacity: .25 }));
  add(linie(weit(p.C, p.Z, 22), weit(p.Z, p.C, 32), { stroke: "var(--text)", "stroke-width": 3 }));
  add(linie(weit(p.D, p.Z, 22), weit(p.Z, p.D, 32), { stroke: "var(--text)", "stroke-width": 3 }));
  // gross: das ganze große Dreieck umranden, damit man sieht, dass es bei Z beginnt und das kleine darin steckt
  if (gross) add(el("polygon", { points: punkte([p.Z, p.C, p.D]), fill: "none", stroke: "var(--gross)", "stroke-width": 11, "stroke-linejoin": "round", opacity: .75 }));
  if (baum) {
    const g = el("g", { opacity: .4 }), f = p.C, h = p.C[1] - p.D[1];
    for (const [u, s, br] of [[.17, .55, 1], [.4, .78, .76], [.62, 1, .5]])
      g.append(el("polygon", { points: punkte([[f[0] - 44 * br, f[1] - h * u], [f[0], f[1] - h * s], [f[0] + 44 * br, f[1] - h * u]]), fill: "#2f7d46" }));
    add(g);
  }
  add(linie(p.A, p.B, { stroke: "var(--klein)", "stroke-width": baum ? 10 : 6 }));
  add(linie(p.C, p.D, { stroke: "var(--gross)", "stroke-width": 6 }));
  const mitte = [(p.Z[0] + p.C[0] + p.D[0]) / 3, (p.Z[1] + p.C[1] + p.D[1]) / 3];
  // Text neben eine Strecke setzen: senkrecht dazu, vom Dreieck weg (oder hin)
  const neben = (a, b, t, kl, ab2 = 32, innen = false) => {
    const q = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const bezug = innen ? p.Z : mitte;
    if ((q[0] - bezug[0]) * nx + (q[1] - bezug[1]) * ny < 0) { nx = -nx; ny = -ny; }
    ab2 += Math.abs(nx) * Math.max(0, String(t).length - 2) * 9; // lange Beschriftung braucht seitlich mehr Platz
    add(schrift([q[0] + nx * ab2, q[1] + ny * ab2], t, kl));
  };
  if (text.ZA) neben(p.Z, p.A, text.ZA, "");
  if (text.AC) neben(p.A, p.C, text.AC, "");
  if (text.ZB) neben(p.Z, p.B, text.ZB, "");
  if (text.BD) neben(p.B, p.D, text.BD, "t-gross");
  if (text.AB) neben(p.A, p.B, text.AB, "t-klein", 26, true);
  if (text.CD) neben(p.C, p.D, text.CD, "t-gross", 34, true);
  if (text.ZC) { // Maßlinie über die ganze Strecke, damit klar ist: gemessen ab Z
    const l = Math.hypot(p.C[0] - p.Z[0], p.C[1] - p.Z[1]);
    let n = [-(p.C[1] - p.Z[1]) / l, (p.C[0] - p.Z[0]) / l];
    if ((p.C[0] - mitte[0]) * n[0] + (p.C[1] - mitte[1]) * n[1] < 0) n = [-n[0], -n[1]];
    const v = (q, u) => [q[0] + n[0] * u, q[1] + n[1] * u];
    const f = { stroke: gross ? "var(--gross)" : "var(--text)", "stroke-width": gross ? 4 : 2 };
    add(linie(v(p.Z, 84), v(p.C, 84), f));
    for (const q of [p.Z, p.C]) add(linie(v(q, 76), v(q, 92), f));
    add(aufLinie(v([(p.Z[0] + p.C[0]) / 2, (p.Z[1] + p.C[1]) / 2], 84), text.ZC, gross ? "t-gross" : ""));
  }
  if (namen) for (const n in p) {
    add(el("circle", { cx: p[n][0], cy: p[n][1], r: 5, fill: n === "Z" ? "var(--z)" : "var(--text)" }));
    // Name nach außen: bei Z vom Dreieck weg, sonst senkrecht zum Strahl nach außen
    let r;
    if (n === "Z") r = [p.Z[0] - mitte[0], p.Z[1] - mitte[1]];
    else {
      const e = p[n === "A" || n === "C" ? "C" : "D"];
      r = [-(e[1] - p.Z[1]), e[0] - p.Z[0]];
      if ((e[0] - mitte[0]) * r[0] + (e[1] - mitte[1]) * r[1] < 0) r = [-r[0], -r[1]];
    }
    const l = Math.hypot(...r);
    add(schrift([p[n][0] + r[0] / l * 27, p[n][1] + r[1] / l * 27], n, n === "Z" ? "t-z" : ""));
  }
  return p;
}

/* Berühren sich zwei Beschriftungen? Geht nur, wenn die Zeichnung sichtbar ist. */
function zuEng(svg) {
  const k = [...svg.querySelectorAll("text")].map(t => t.getBBox());
  return k.some((p, i) => k.slice(i + 1).some(q => p.x < q.x + q.width && q.x < p.x + p.width && p.y + 6 < q.y + q.height - 6 && q.y + 6 < p.y + p.height - 6));
}
const DREHUNGEN = [20, 90, 150, 180, 200, 270, 330];

/* Dunkle Hütte mit Loch: 5 m bis zur Rückwand, 15 m bis zum Baum (6 m hoch). Loch in 1,5 m Höhe, darum passt das Bild (2 m) genau an die Wand.
   punkte: Höhen am Baum, von denen ein Strahl durchs Loch geht. bild: Deckkraft vom Bild. dreiecke, masse: für die Rechenseite. */
function huette(svg, { punkte: hoehen = [], bild = .25, dreiecke = false, masse = false, loch = false, wand = "?" }) {
  const m = 31, W = 60, Z = 215, B = 680, boden = 320, y = h => boden - h * m, an = h => 1.5 - (h - 1.5) / 3, lz = [Z, y(1.5)];
  svg.setAttribute("viewBox", masse ? "-26 60 746 350" : "0 0 720 360"); svg.replaceChildren();
  const add = e => svg.append(e), fest = { "vector-effect": "non-scaling-stroke" };
  add(el("rect", { x: -30, y: 0, width: 760, height: boden, fill: "#cdeafc" })); add(el("rect", { x: -30, y: boden, width: 760, height: 90, fill: "#8cc36c" }));
  add(el("rect", { x: W, y: y(2.75), width: Z - W, height: 2.75 * m, fill: "#34323f" }));
  add(el("path", { d: `M${W - 14} ${y(2.75)}L${(W + Z) / 2} ${y(4)}L${Z + 14} ${y(2.75)}Z`, fill: "#8a4b2a" }));
  add(el("path", { d: `M${W - 3} ${y(2.75)}V${boden}M${Z} ${y(2.75)}V${y(1.72)}M${Z} ${y(1.28)}V${boden}`, stroke: "#7a4b2a", "stroke-width": 6, fill: "none" }));
  const tanne = (x, u, o, op) => { // u = Fuß, o = Spitze, darf auch umgekehrt sein
    const g = el("g", { opacity: op }), h = u - o, b = Math.abs(h) * .2;
    g.append(el("polygon", { points: punkte([[x - b * .16, u], [x + b * .16, u], [x + b * .16, u - h * .2], [x - b * .16, u - h * .2]]), fill: "#a8683a" }));
    for (const [a, s, br] of [[.17, .55, 1], [.4, .78, .76], [.62, 1, .5]]) g.append(el("polygon", { points: punkte([[x - b * br, u - h * a], [x, u - h * s], [x + b * br, u - h * a]]), fill: op < 1 ? "#7fd08f" : "#2f7d46" }));
    add(g);
  };
  if (dreiecke) {
    add(el("polygon", { points: punkte([lz, [B, y(0)], [B, y(6)]]), fill: "#1259a8", opacity: .22 }));
    add(el("polygon", { points: punkte([lz, [W, y(2)], [W, y(0)]]), fill: "#ff9d57", opacity: .55 }));
  }
  tanne(B, y(0), y(6), 1);
  if (bild) tanne(W + 14, y(2), y(0), bild === 1 ? .999 : bild);
  for (const h of hoehen) add(linie([B, y(h)], [W, y(an(h))], { stroke: "#b8730a", "stroke-width": 2.5, ...fest }));
  if (hoehen.length === 1) for (const q of [[B, y(hoehen[0])], [W, y(an(hoehen[0]))]]) add(el("circle", { cx: q[0], cy: q[1], r: 10, fill: "#d6402b", stroke: "#fff", "stroke-width": 3 }));
  if (dreiecke) { add(el("circle", { cx: lz[0], cy: lz[1], r: 8, fill: "#8a1660" })); add(linie([W, y(0)], [W, y(2)], { stroke: "#b84a00", "stroke-width": 7 })); add(linie([B, y(0)], [B, y(6)], { stroke: "#1259a8", "stroke-width": 7 })); }
  if (loch) { const e = schrift([Z + 52, y(2.7)], "Loch"); e.style.fill = "#24221f"; e.style.stroke = "#fff"; add(e); }
  if (masse) {
    const l = { stroke: "#24221f", "stroke-width": 2 }, t = (x, yy, s, f = "#24221f") => { const e = schrift([x, yy], s); e.style.fill = f; e.style.stroke = "#fff"; add(e); };
    for (const x of [W, Z, B]) add(linie([x, 338], [x, 356], l));
    add(linie([W, 347], [B, 347], l)); t((W + Z) / 2, 382, "5 m"); t((Z + B) / 2, 382, "15 m"); t(B - 52, y(2.6), "6 m", "#1259a8"); t(18, y(1), wand, "#b84a00"); t(Z + 34, y(2.5), "Z", "#8a1660");
  }
}

/* X-Figur: Z liegt zwischen den Parallelen. k = wie viel Mal so groß das Dreieck ZCD ist. um: 0 = X, 1 = kleines Dreieck um Z herumgeklappt.
   text: { ZA, ZB, AB, ZC, ZD, CD, AC }, AC als Maßlinie über die ganze Strecke. teich: Wasser zwischen C und D. */
function xfigur(svg, { za, zb, ab, k, dreh = 0, spiegel = false, um = 0, text = {}, hell = [], geist = false, teich = false, breite = 720, hoehe = 380 }) {
  const w = Math.acos((za * za + zb * zb - ab * ab) / (2 * za * zb)), g = dreh * Math.PI / 180, halb = Math.PI * (1 - um);
  const R = (r, a) => { const x = r * Math.cos(a), y = (spiegel ? 1 : -1) * r * Math.sin(a); return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
  const rest = { Z: [0, 0], A: R(za, Math.PI), B: R(zb, Math.PI + w), C: R(za * k, 0), D: R(zb * k, w) };
  // Ausschnitt richtet sich nach der X-Stellung, damit beim Drehen nichts springt
  const xs = Object.values(rest).map(q => q[0]), ys = Object.values(rest).map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  // Platz für die Maßlinie über AC: nur auf der Seite, auf der sie liegt
  const seiteAC = text.AC ? R(1, Math.PI + Math.PI / 2) : [0, 0], rx = Math.abs(seiteAC[0]) * 85, ry = Math.abs(seiteAC[1]) * 85;
  const m = Math.min((breite - 170 - rx) / (x1 - x0), (hoehe - 110 - ry) / (y1 - y0)), vx = -seiteAC[0] * 42, vy = -seiteAC[1] * 42;
  const p = { ...rest, A: R(za, halb), B: R(zb, halb + w) }, gedreht = [[0, 0], R(za, 0), R(zb, w)].map(q => [breite / 2 + vx + (q[0] - (x0 + x1) / 2) * m, hoehe / 2 + vy + (q[1] - (y0 + y1) / 2) * m]);
  for (const n in p) p[n] = [breite / 2 + vx + (p[n][0] - (x0 + x1) / 2) * m, hoehe / 2 + vy + (p[n][1] - (y0 + y1) / 2) * m];
  svg.setAttribute("viewBox", `0 0 ${breite} ${hoehe}`); svg.replaceChildren();
  const add = e => svg.append(e), mitte = (...q) => [0, 1].map(i => q.reduce((s, v) => s + v[i], 0) / q.length);
  const mk = mitte(p.Z, p.A, p.B), mg = mitte(p.Z, p.C, p.D), str = { stroke: "var(--text)", "stroke-width": 3 };
  if (teich) {
    const l = Math.hypot(p.D[0] - p.C[0], p.D[1] - p.C[1]), u = mitte(p.C, p.D), r = [u[0] - p.Z[0], u[1] - p.Z[1]], lr = Math.hypot(...r), c = [u[0] + r[0] / lr * 30, u[1] + r[1] / lr * 30], a = Math.atan2(p.D[1] - p.C[1], p.D[0] - p.C[0]) * 180 / Math.PI;
    add(el("ellipse", { cx: c[0], cy: c[1], rx: l / 2 - 6, ry: 42, fill: "#4a9ad0", opacity: .55, transform: `rotate(${a} ${c[0]} ${c[1]})` }));
  }
  add(el("polygon", { points: punkte([p.Z, p.C, p.D]), fill: "var(--gross)", opacity: .1 }));
  add(el("polygon", { points: punkte([p.Z, p.A, p.B]), fill: "var(--klein)", opacity: .25 }));
  // geist: wo das kleine Dreieck nach dem Drehen liegt
  if (geist) add(el("polygon", { points: punkte(gedreht), fill: "var(--klein)", "fill-opacity": .15, stroke: "var(--klein)", "stroke-width": 4, "stroke-dasharray": "8 8" }));
  for (const n of "ABCD") add(linie(p.Z, p[n], hell.includes("Z" + n) ? { stroke: "var(--z)", "stroke-width": 9 } : str));
  add(linie(p.C, p.D, { stroke: "var(--gross)", "stroke-width": 6, "stroke-dasharray": teich ? "14 12" : "none" })); add(linie(p.A, p.B, { stroke: "var(--klein)", "stroke-width": 6 }));
  // Text neben eine Strecke, vom eigenen Dreieck weg
  const neben = (a, b, t, von, kl = "", ab2 = 32) => {
    const q = mitte(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]); let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    if ((q[0] - von[0]) * nx + (q[1] - von[1]) * ny < 0) { nx = -nx; ny = -ny; }
    ab2 += Math.abs(nx) * Math.max(0, String(t).length - 2) * 9;
    add(schrift([q[0] + nx * ab2, q[1] + ny * ab2], t, kl));
  };
  if (text.ZA) neben(p.Z, p.A, text.ZA, mk);
  if (text.ZB) neben(p.Z, p.B, text.ZB, mk);
  if (text.AB) neben(p.A, p.B, text.AB, mk, "t-klein");
  if (text.ZC) neben(p.Z, p.C, text.ZC, mg);
  if (text.ZD) neben(p.Z, p.D, text.ZD, mg);
  if (text.CD) neben(p.C, p.D, text.CD, mg, "t-gross", teich ? 32 : 34);
  if (text.AC) {
    const l = Math.hypot(p.C[0] - p.A[0], p.C[1] - p.A[1]); let n = [-(p.C[1] - p.A[1]) / l, (p.C[0] - p.A[0]) / l];
    if ((p.B[0] - p.Z[0]) * n[0] + (p.B[1] - p.Z[1]) * n[1] < 0) n = n.map(v => -v); // auf die Seite vom kleinen Dreieck
    const u = (p.B[0] - p.Z[0]) * n[0] + (p.B[1] - p.Z[1]) * n[1] + 62, v = (q, d) => [q[0] + n[0] * d, q[1] + n[1] * d];
    add(linie(v(p.A, u), v(p.C, u), { stroke: "var(--text)", "stroke-width": 2 }));
    for (const q of [p.A, p.C]) { add(linie(v(q, u - 9), v(q, u + 9), { stroke: "var(--text)", "stroke-width": 2 })); add(linie(v(q, 14), v(q, u - 14), { stroke: "var(--leise)", "stroke-width": 1.5, "stroke-dasharray": "3 8" })); }
    add(aufLinie(v(mitte(p.A, p.C), u), text.AC));
  }
  for (const n in p) {
    add(el("circle", { cx: p[n][0], cy: p[n][1], r: n === "Z" ? 7 : 5, fill: n === "Z" ? "var(--z)" : "var(--text)" }));
    let r; // Name nach außen; Z in die leere Lücke zwischen den Dreiecken
    if (n === "Z") { const a = [p.C[0] - p.Z[0], p.C[1] - p.Z[1]], b = [p.D[0] - p.Z[0], p.D[1] - p.Z[1]], la = Math.hypot(...a), lb = Math.hypot(...b); r = [a[0] / la - b[0] / lb, a[1] / la - b[1] / lb]; }
    else { const c = "AB".includes(n) ? mk : mg, o = p[{ A: "B", B: "A", C: "D", D: "C" }[n]], s = [p[n][0] - o[0], p[n][1] - o[1]], t = [p[n][0] - c[0], p[n][1] - c[1]], ls = Math.hypot(...s), lt = Math.hypot(...t); r = [s[0] / ls + t[0] / lt * .5, s[1] / ls + t[1] / lt * .5]; }
    const l = Math.hypot(...r); add(schrift([p[n][0] + r[0] / l * 28, p[n][1] + r[1] / l * 28], n, n === "Z" ? "t-z" : ""));
  }
  return p;
}

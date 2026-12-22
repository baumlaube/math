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

/* Welt: X am Boden (0 = Schattenspitze vom Baum), Y nach oben, T in die Tiefe. Alles in Metern.
   Die Sonne steht rechts, je 5 m Schatten gehören zu 2 m Höhe. seite: 0 = räumlich, 1 = genau von der Seite. */
function schattenszene(svg, { stab = 5, seite = 0, masse = false, stufen = 0, hoehe = null, marke = 0 }) {
  const w = (1 - seite) * 42 * Math.PI / 180, n = (1 - seite) * 24 * Math.PI / 180, m = 27 - 4.5 * (1 - seite);
  const P = (X, Y, T = 0) => {
    const x = X * Math.cos(w) - T * Math.sin(w), tief = X * Math.sin(w) + T * Math.cos(w);
    return [65 + 75 * (1 - seite) + x * m, 285 + 25 * (1 - seite) - (Y * Math.cos(n) + tief * Math.sin(n)) * m];
  };
  svg.setAttribute("viewBox", "0 0 720 360");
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
  if (marke) {
    add(linie(P(marke, 0), P(marke, marke * .4), { stroke: "var(--z)", "stroke-width": 5 }));
    add(schrift([P(marke, 0)[0] - 34, P(0, marke * .2)[1]], zahl(marke * .4) + " m", "t-z"));
    add(linie([P(0, 0)[0], 300], [P(marke, 0)[0], 300], { stroke: "var(--z)", "stroke-width": 4 }));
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
    for (const x of marke ? [0, 20] : [0, 5, 20]) add(linie([P(x, 0)[0], y - 9], [P(x, 0)[0], y + 9], { stroke: "var(--text)", "stroke-width": 2 }));
    add(linie([P(0, 0)[0], y], [P(20, 0)[0], y], { stroke: "var(--text)", "stroke-width": 2 }));
    if (!marke) add(schrift([P(2.5, 0)[0], y + 24], "5 m", "t-klein"));
    add(schrift([P(12.5, 0)[0], y + 24], marke ? "20 m ab der Schattenspitze" : "15 m"));
    add(schrift([P(5, 0)[0] - 12, P(0, 2.7)[1]], "2 m", "t-klein"));
    add(schrift([P(20, 0)[0] + 52, P(0, 4)[1]], hoehe ? hoehe + " m" : "?", "t-gross", "start"));
  }
}

/* Strahlensatz-Figur. Längen in cm, der Winkel bei Z ergibt sich aus za, zb, ab.
   Beschriftung: { ZA, AC, ZB, BD, AB, CD } → Text am jeweiligen Stück. */
function figur(svg, { za, zc, zb, ab, dreh = 0, spiegel = false, text = {}, baum = false, namen = true, breite = 720, hoehe = 380 }) {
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
    add(linie(v(p.Z, 84), v(p.C, 84), { stroke: "var(--text)", "stroke-width": 2 }));
    for (const q of [p.Z, p.C]) add(linie(v(q, 76), v(q, 92), { stroke: "var(--text)", "stroke-width": 2 }));
    add(schrift(v([(p.Z[0] + p.C[0]) / 2, (p.Z[1] + p.C[1]) / 2], 84), text.ZC, ""));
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

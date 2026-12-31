/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const W6 = () => 1 + Math.floor(Math.random() * 6);
const br = (o, u) => bruch(o, u);
const pz = (p, st = 1) => zahl(p * 100, st) + "%";
const malen = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (p, t, kl = "", anker) => { const e = schrift(p, t, kl, anker); e.classList.add("gr"); return e; };
const AUGEN = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function wuerfelBild(add, x, y, s, n, { mark = false, farbe = "var(--klein)" } = {}) {
  add(el("rect", { x: x - s / 2, y: y - s / 2, width: s, height: s, rx: s * .18, fill: "var(--papier)", stroke: mark ? farbe : "var(--text)", "stroke-width": mark ? 9 : 4, ...(n === "?" ? { "stroke-dasharray": "12 9" } : {}) }));
  if (n === "?") { const t = gross([x, y + 17], "?", "t-z"); add(t); return; }
  (AUGEN[n] || []).forEach(([a, b]) => add(el("circle", { cx: x + a * s * .26, cy: y + b * s * .26, r: s * .09, fill: mark ? farbe : "var(--text)" })));
}
function seitenBild(svg, mark = []) { const add = malen(svg, 170); for (let i = 1; i <= 6; i++) wuerfelBild(add, 60 + (i - 1) * 120, 85, 96, i, { mark: mark.includes(i) }); }
function reihe(svg, werte) { const add = malen(svg, 170), n = werte.length, a = Math.min(120, 700 / n); werte.forEach((w, i) => wuerfelBild(add, 360 + (i - (n - 1) / 2) * a, 85, a * .8, w, { mark: w === 6 })); }
function muenzen(svg, werte) {
  const add = malen(svg, 170), n = werte.length, a = Math.min(130, 700 / n);
  werte.forEach((w, i) => { const x = 360 + (i - (n - 1) / 2) * a; add(el("circle", { cx: x, cy: 85, r: a * .43, fill: "var(--papier)", stroke: "var(--text)", "stroke-width": 4, ...(w === "?" ? { "stroke-dasharray": "12 9" } : {}) })); const s = w === "?" ? gross([x, 102], "?", "t-z") : schrift([x, 96], w); if (w !== "?" && a < 125) s.style.fontSize = Math.round(a * .26) + "px"; add(s); });
}
function rad(add, x, y, r, felder, { stuecke = 0, dreh = 0 } = {}) {
  const p = (u, k = 1) => { const w = (u + dreh) * 2 * Math.PI; return [x + Math.sin(w) * r * k, y - Math.cos(w) * r * k]; }; let u = 0;
  felder.forEach((f, i) => {
    const a = p(u), b = p(u + f.teil);
    if (f.teil < 1) add(el("path", { d: `M${x} ${y}L${a}A${r} ${r} 0 ${f.teil > .5 ? 1 : 0} 1 ${b}Z`, fill: f.art === "g" ? "var(--klein)" : "var(--leise)", "fill-opacity": f.art === "g" ? .55 : i % 2 ? .12 : .24, stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round" }));
    u += f.teil;
  });
  for (let i = 0; i < stuecke; i++) add(linie([x, y], p(i / stuecke), { stroke: "var(--gross)", "stroke-width": 3, "stroke-dasharray": "9 8" }));
  u = 0; felder.forEach(f => { if (f.text) { const m = p(u + f.teil / 2, .62); add(schrift([m[0], m[1] + 10], f.text, f.art === "g" ? "t-klein" : "")); } u += f.teil; });
  add(el("circle", { cx: x, cy: y, r: 9, fill: "var(--text)" }));
  add(el("path", { d: `M${x - 17} ${y - r - 26}H${x + 17}L${x} ${y - r + 12}Z`, fill: "var(--z)", stroke: "var(--papier)", "stroke-width": 3 }));
}
function trommel(add, x, y, b, h, name = "tickets", lose = null) {
  const o = b / 2, u = b * .4;
  if (lose) lose.forEach((g, i) => add(el("rect", { x: x + (i - (lose.length - 1) / 2) * 38 - 15, y: y - h - 34, width: 30, height: 50, rx: 4, fill: g ? "#ff9d3c" : "#f2efe8", stroke: g ? "#5b2714" : "#8b8578", "stroke-width": 3 })));
  else for (let i = 0; i < 9; i++) add(el("rect", { x: x - o * .8 + i * o * .17, y: y - h - 12 - Math.sin(i * .39 + .1) * 15, width: b * .17, height: b * .11, rx: 3, fill: i % 2 ? "#ffe08a" : "#fff6d6", stroke: "#8a6a3e", "stroke-width": 2, transform: `rotate(${(i * 47) % 60 - 30} ${x - o * .8 + i * o * .17 + b * .08} ${y - h})` }));
  add(el("path", { d: `M${x - o} ${y - h}H${x + o}L${x + u} ${y}H${x - u}Z`, fill: "#b5532f", stroke: "#5b2714", "stroke-width": 4, "stroke-linejoin": "round" }));
  for (const t of [.22, .8]) add(linie([x - o + (o - u) * t, y - h * (1 - t)], [x + o - (o - u) * t, y - h * (1 - t)], { stroke: "#f0c36a", "stroke-width": 7 }));
  if (name) { const e = schrift([x, y - h * .38], name); e.style.fill = "#fff"; e.style.stroke = "#5b2714"; add(e); }
}
function trommelBild(svg, zeilen, { lose = null, prof = false } = {}) {
  const add = malen(svg, 250); trommel(add, prof ? 140 : 190, 225, 210, 160, "tickets", lose);
  if (prof) { const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", class: "prof-da", transform: "translate(640,232) scale(1.15)" })); p.innerHTML = profBild("steht"); }
  zeilen.forEach(([t, k], i) => add(schrift([prof ? 285 : 345, 137 + (i - (zeilen.length - 1) / 2) * 56 + 8], t, k, "start")));
}
const gewNie = (g, n) => [[`${g} ${g === 1 ? "winner" : "winners"}`, "t-klein"], [`${n} losing tickets`, "nt"]];
function zweiTrommeln(svg, a, b) {
  const add = malen(svg, 330);
  [[a, 185, "A"], [b, 535, "B"]].forEach(([t, x, n]) => { const k = t.gleich ? 1 : .72 + Math.min(1, t.alle / Math.max(a.alle, b.alle)) * .28; trommel(add, x, 215, 210 * k, 160 * k, n); add(schrift([x, 262], `${t.alle} tickets`, "t-gross")); add(schrift([x, 308], `${t.g} winners`, "t-klein")); });
}
function mischBild(svg, u, fertig = false) {
  const add = malen(svg, 490), weich = v => v * v * (3 - 2 * v);
  const topf = (x, y, b, h) => { add(el("path", { d: `M${x - b / 2} ${y - h}H${x + b / 2}L${x + b / 2 - 14} ${y}H${x - b / 2 + 14}Z`, fill: "#b5532f", stroke: "#5b2714", "stroke-width": 5, "stroke-linejoin": "round" })); };
  for (const x of [185, 535]) { topf(x, 118, 262, 106); add(schrift([x, 156], "10 tickets", "t-gross")); add(schrift([x, 193], "3 winners", "t-klein")); }
  topf(260, 408, 470, 112);
  if (u < .02) for (const [d, s] of [["M185 210V276", 185], ["M535 210V240Q535 262 440 280", 0]]) { add(el("path", { d, fill: "none", stroke: "var(--text)", "stroke-width": 5 })); add(el("path", { d: s ? "M173 262L185 278L197 262" : "M459 265L438 281L463 290", fill: "none", stroke: "var(--text)", "stroke-width": 5 })); }
  for (const k of [0, 1]) for (let i = 0; i < 10; i++) {
    const g = [1, 4, 8].includes(i), v = weich(Math.min(1, Math.max(0, u * 2.1 - (k * 10 + i) * .055))), a = [[185, 535][k] - 90 + (i % 5) * 45, i < 5 ? 40 : 86], b = [260 - 189 + i * 42, k ? 380 : 330];
    add(el("rect", { x: a[0] + (b[0] - a[0]) * v - 17, y: a[1] + (b[1] - a[1]) * v - Math.sin(v * Math.PI) * 26 - 16, width: 34, height: 32, rx: 4, fill: g ? "#ff9d3c" : "#f2efe8", stroke: g ? "#5b2714" : "#8b8578", "stroke-width": g ? 4 : 2 }));
  }
  if (u >= 1) for (const y of [341, 391]) add(schrift([512, y], "3 of 10", "t-klein", "start"));
  add(schrift([40, 458], "20 tickets,", "t-gross", "start")); add(schrift([215, 458], fertig ? "6 are winners" : "? are winners", fertig ? "t-klein" : "t-z", "start"));
}
let mischLauf = 0;
function mischen() {
  const lauf = ++mischLauf; if (ruhig) return mischBild($("t1"), 1, true);
  mischBild($("t1"), 0, true); const t0 = performance.now() + 900;
  (function b(t) { if (lauf !== mischLauf) return; const u = Math.min(Math.max((t - t0) / 3000, 0), 1); mischBild($("t1"), u, true); if (u < 1) requestAnimationFrame(b); })(t0);
}
const mischenZeigen = () => { mischen(); setTimeout(() => $("t1").closest(".rahmen").scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" }), 60); };
$("t1-noch").onclick = mischenZeigen;
function balken(svg, teil, namen, werte) {
  const add = malen(svg, 225), x = 30, b = 660, m = x + b * teil;
  add(el("rect", { x, y: 70, width: b * teil, height: 80, fill: "var(--klein)", "fill-opacity": .55 })); add(el("rect", { x: m, y: 70, width: b * (1 - teil), height: 80, fill: "var(--leise)", "fill-opacity": .2 }));
  add(el("rect", { x, y: 70, width: b, height: 80, fill: "none", stroke: "var(--text)", "stroke-width": 4 })); add(linie([m, 70], [m, 150], { stroke: "var(--text)", "stroke-width": 4 }));
  const links = teil < .3; add(schrift([links ? x : x + b * teil / 2, 50], namen[0], "t-klein", links ? "start" : "middle")); add(schrift([teil > .7 ? x + b : m + b * (1 - teil) / 2, 50], namen[1], "", teil > .7 ? "end" : "middle"));
  add(schrift([links ? x : x + b * teil / 2, 192], werte[0], "t-klein", links ? "start" : "middle")); add((werte[1] === "?" ? gross : schrift)([teil > .7 ? x + b : m + b * (1 - teil) / 2, 195], werte[1], "t-z", teil > .7 ? "end" : "middle"));
}
function skala(svg, drueber) {
  const add = malen(svg, 210), x0 = 105, x = v => x0 + v * 380;
  add(linie([x(0), 110], [x(1), 110], { stroke: "var(--gross)", "stroke-width": 10 }));
  for (const [v, t, u] of [[0, "0", "impossible"], [.5, "0.5", "50-50"], [1, "1", "certain"]]) { add(linie([x(v), 90], [x(v), 130], { stroke: "var(--text)", "stroke-width": 5 })); add(schrift([x(v), 70], t, "t-gross")); add(schrift([x(v), 172], u)); }
  if (drueber) { add(linie([x(1), 110], [x(1.4), 110], { stroke: "var(--z)", "stroke-width": 5, "stroke-dasharray": "10 12" })); add(schrift([x(1.4), 121], "✗", "t-z")); add(schrift([x(1.4), 70], "1.4", "t-z")); }
}
function vieleMale(svg, { p, wurf }, zeilen) {
  const add = malen(svg, 270);
  if (wurf) wuerfelBild(add, 165, 135, 150, 6, { mark: true }); else rad(add, 165, 148, 105, [{ teil: p, art: "g" }, { teil: 1 - p, art: "n" }]);
  zeilen.forEach(([t, k], i) => add(schrift([320, 146 + (i - (zeilen.length - 1) / 2) * 58], t, k, "start")));
}
function feldRad(svg, n, k) {
  const add = malen(svg, 390), start = Math.floor(Math.random() * n), f = [...Array(n)].map((_, i) => ({ teil: 1 / n, art: "n" }));
  for (let i = 0, s = start; i < k; i++) { f[s % n].art = "g"; s += n > 2 * k ? 2 : 1; }
  rad(add, 250, 210, 165, f); add(el("rect", { x: 465, y: 150, width: 36, height: 36, fill: "var(--klein)", "fill-opacity": .55, stroke: "var(--text)", "stroke-width": 3 })); add(schrift([515, 179], "Win", "t-klein", "start"));
  add(el("rect", { x: 465, y: 220, width: 36, height: 36, fill: "var(--leise)", "fill-opacity": .2, stroke: "var(--text)", "stroke-width": 3 })); add(schrift([515, 249], "No win", "", "start"));
}
const HELL = f => { f.classList.add("stand"); return f; };
function losstand(svg, { zuege = null } = {}) {
  HELL(svg); const add = malen(svg, 440);
  const t = (x, y, s, f, g = 32, a) => { const e = schrift([x, y], s, "", a); e.style.cssText = `fill:${f};stroke:#fff;font-size:${g}px`; return add(e); };
  add(el("rect", { width: 720, height: 345, fill: "#cdeafc" })); add(el("rect", { y: 345, width: 720, height: 95, fill: "#8cc36c" }));
  for (const x of [452, 700]) add(linie([x, 100], [x, 350], { stroke: "#7a4b2a", "stroke-width": 10 }));
  add(el("rect", { x: 452, y: 270, width: 248, height: 84, fill: "#c98f56", stroke: "#7a4b2a", "stroke-width": 4 }));
  for (let i = 0; i < 6; i++) add(el("path", { d: `M${440 + i * 46} 66H${486 + i * 46}V104Q${463 + i * 46} 126 ${440 + i * 46} 104Z`, fill: i % 2 ? "#fff" : "#d6402b", stroke: "#8d2417", "stroke-width": 2 }));
  add(el("rect", { x: 466, y: 128, width: 220, height: 130, rx: 8, fill: "#fff", stroke: "#24221f", "stroke-width": 3 }));
  t(576, 164, "1 ticket: €2", "#24221f"); t(576, 203, "100 tickets", "#1259a8"); t(576, 242, "20 winners", "#b84a00");
  const p = add(el("g", { class: "prof-da", "stroke-linecap": "round", "stroke-linejoin": "round" })); p.innerHTML = `<g transform="translate(190,366) scale(-1.45,1.45)">${profBild("steht")}</g>`; losFilm.trommel(add, 340, 280, 66);
  if (zuege) for (let i = 0; i < 10; i++) {
    const x = 9 + i * 71, v = zuege[i], g = v > 0;
    add(el("rect", { x, y: 384, width: 63, height: 46, rx: 4, fill: v === undefined ? "none" : g ? "#ffd27a" : "#f2efe8", stroke: g ? "#b84a00" : "#3d5a2f", "stroke-width": g ? 4 : 2, ...(v === undefined ? { "stroke-dasharray": "6 6" } : {}) }));
    if (v !== undefined) { const e = schrift([x + 31.5, 413], "€" + v); e.style.cssText = `fill:${g ? "#b84a00" : "#625d55"};stroke:none;font-size:27px`; add(e); }
  }
}
const losFilm = (() => {
  const RAND = "#3b2c21", D = "#24221f";
  const gruppe = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, flaeche = (d, fill, a = {}) => el("path", { d, fill, ...a }), zug = (d, st = RAND, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const kasten = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), schrift2 = (x, y, t, gr = 16, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779";
  return { zuckt: `<ellipse cx="-10.4" cy="-116" rx="6.6" ry="8" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="-11" cy="-115.6" r="1.8" fill="#1d1a19"/><path d="M-1.4-115.4Q4.6-111 10.8-115.8Q9.6-109.6 4.6-109.6Q-.4-109.6-1.4-115.4Z" fill="#fff" stroke="${R}" stroke-width="1"/><circle cx="4" cy="-112.6" r="1.7" fill="#1d1a19"/><path d="M-2-115.4Q4.6-124 11.2-115.8Q4.6-111-2-115.4Z" fill="#e9b48c" stroke="${R}" stroke-width="1.2"/>` + s("M-17-127.6q4-3.6 9-1.4M0-122.4q5-1 10.6-4.4", G, 2.8) + s("M13.4-119l3.4-2M14-115.8h3.8M13.4-112.8l3.2 1.8", "#c22a22", 1.5) + `<path d="M-11.6-101.4Q-2-96.4 10.4-104Q7-90.4-1.8-90.6Q-9.6-91-11.6-101.4Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-10-97.4Q-1.6-93.4 8.8-98.4", R, .9),
    kuss: s("M-13.6-115.6q3.4 3 7 0M0-115.6q3.8 3.2 8 0", R, 2) + s("M-14-122.6q3-2.4 6.4-1M.4-123.6q4-2.6 7.6 0", G, 2.6) + `<path d="M-6.4-100.2q3-2.6 4.6.4q3-1.8 2.8 1.2q-.6 1.6-2 1.6q1.6 1.2.2 3q-2.4 1.6-4.4-.8z" fill="#c9675c" stroke="${R}" stroke-width="1"/>`,
    ratlos: `<ellipse cx="-9.8" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="-11" cy="-114" r="2" fill="#1d1a19"/><ellipse cx="4" cy="-116" rx="4.6" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="2.6" cy="-114" r="2" fill="#1d1a19"/>` + s("M-15-122.4l7-1.6M.4-128.4q4.4-3 8 .4", G, 2.6) + s("M-8.4-97.4q3-3 5.6-.6t5.6-1.6", R, 1.9) }; })());
{ const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`, G = PROFFIGUR.GESICHT; G.augenhoch = a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7);
  G.zucktzu = G.zuckt.replace("Q4.6-111-2-115.4Z", "Q4.6-107-2-115.4Z").replace("M0-122.4q5-1 10.6-4.4", "M0-120.6q5-.4 10.6-3"); }
function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
  const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
  const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
  if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
}
const sternBahn = (r, k = .45) => "M" + Array.from({ length: 10 }, (_, i) => { const w = i * Math.PI / 5, q = i % 2 ? r * k : r; return (q * Math.sin(w)).toFixed(1) + " " + (-q * Math.cos(w)).toFixed(1); }).join("L") + "Z";
function los(x, y, art = "zu", m = 1, dreh = 0) {
  const g = el("g", { class: "los", transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})`, "stroke-linejoin": "round" }), r = f => kasten(-15, -10.5, 30, 21, f, { rx: 2, stroke: art === "gewinn" ? "#8a5a00" : art === "niete" ? "#6f6a60" : "#8a6a3e", "stroke-width": 1.8 });
  if (art === "zu") g.append(flaeche("M-15-10.5H15V-4a3.6 3.6 0 0 0 0 8V10.5H-15V4a3.6 3.6 0 0 0 0-8Z", "#ffe08a", { stroke: "#8a6a3e", "stroke-width": 1.8 }), schrift2(0, .6, "LOS", 10.5, "#8d2417"));
  if (art === "niete") g.append(r("#cfccc4"), el("circle", { cx: -4, cy: -3, r: 1.5, fill: "#4f4a43" }), el("circle", { cx: 4, cy: -3, r: 1.5, fill: "#4f4a43" }), zug("M-5 5.5Q0 .5 5 5.5", "#4f4a43", 1.9));
  if (art === "gewinn") g.append(r("#ffcf3a"), flaeche(sternBahn(8.4), "#fff7d0", { stroke: "#8a5a00", "stroke-width": 1.3 })); return g;
}
function lostrommel(x, y, r = 50) {
  const g = gruppe({}, zug(`M${x - r * .9} ${y + r * 1.35}L${x - r * 1.08} ${y}M${x + r * .9} ${y + r * 1.35}L${x + r * 1.08} ${y}M${x - r * 1.1} ${y + r * 1.35}H${x + r * 1.1}`, "#8d2417", r * .13), el("circle", { cx: x, cy: y, r, fill: "#eef8fd", stroke: "#5d7685", "stroke-width": 3 }));
  for (let i = 0; i < 150; i++) { const a = Math.abs(Math.sin(i * 12.9898) * 43758.5) % 1, c = Math.abs(Math.sin(i * 78.233) * 12543.7) % 1, X = (a * 2 - 1) * r * .84, Y = -r * .22 + c * r * 1.06; if (Math.hypot(X, Y) < r * .82) g.append(los(x + X, y + Y, "zu", r / 105, (i * 47) % 120 - 60)); }
  g.append(flaeche(`M${x - r * .7} ${y - r * .3}Q${x - r * .5} ${y - r * .75} ${x - r * .1} ${y - r * .8}Q${x - r * .4} ${y - r * .6} ${x - r * .54} ${y - r * .22}Z`, "#fff", { opacity: .9 }), el("circle", { cx: x - r * 1.08, cy: y, r: r * .1, fill: "#f0c36a", stroke: "#5b2714", "stroke-width": 1.5 }), el("circle", { cx: x + r * 1.08, cy: y, r: r * .1, fill: "#f0c36a", stroke: "#5b2714", "stroke-width": 1.5 }), zug(`M${x + r * 1.08} ${y}h${r * .2}v${r * .34}h${r * .16}`, "#5b2714", r * .08)); return g;
}
function flamingo({ x, y, m = 1, luft = 1, spiegel = false, blick = [-.5, .3] }) {
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linejoin": "round", "stroke-linecap": "round" }), P = "#ff7fb0", D = "#8f1f52", R = { stroke: D, "stroke-width": 2.6 }, u = Math.max(0, Math.min(1, luft)), mi = (a, b) => a + (b - a) * u;
  const hals = `M-34 ${mi(-14, -26)}C${mi(-60, -84)} ${mi(-30, -52)} ${mi(-66, -8)} ${mi(-46, -84)} ${mi(-78, -38)} ${mi(-24, -116)}`, K = [mi(-80, -44), mi(-20, -122)];
  g.append(flaeche(`M44 ${mi(-20, -34)}Q74 ${mi(-22, -66)} 78 ${mi(-20, -58)}Q80 ${mi(-14, -30)} 52 -12Z`, "#ff5c98", R), el("ellipse", { cx: 6, cy: mi(-11, -25), rx: 62, ry: mi(11, 25), fill: P, ...R }), el("ellipse", { cx: 8, cy: mi(-14, -34), rx: 34, ry: mi(4, 9), fill: "#ffb3d1", stroke: D, "stroke-width": 2 }));
  g.append(zug(hals, D, mi(17, 23)), zug(hals, P, mi(12, 18)), flaeche(`M8 ${mi(-9, -22)}Q30 ${mi(-20, -44)} 54 ${mi(-10, -26)}Q46 -6 22 -8Q8 -10 8 ${mi(-9, -22)}Z`, "#ff5c98", R));
  const k = el("g", { transform: `translate(${K}) rotate(${mi(-70, 0)})` }); k.append(flaeche("M-12-4Q-32-6-36 8Q-37 18-31 21Q-27 12-10 10Z", "#fff3e0", R), flaeche("M-35.4 5Q-38 17-31 21Q-28.6 15-23.6 12.4Q-27 6-35.4 5Z", "#24221f"), el("circle", { r: 17, fill: P, ...R }), el("ellipse", { cx: -5, cy: -4, rx: 6.6, ry: 7.4, fill: "#fff", stroke: D, "stroke-width": 1.6 }), el("circle", { cx: -5 + blick[0] * 3, cy: -4 + blick[1] * 3, r: 2.8, fill: "#1d1a19" }), flaeche("M-12-5Q-11-12-5-12Q1.4-12 2-5Z", "#ff5c98", { stroke: D, "stroke-width": 1.6 }), zug("M2-7l5-3M1-10l3.6-4.6", D, 2)); g.append(k);
  g.append(zug(`M20 ${mi(-15, -38)}q8-6 20 0`, "#fff", 3, { opacity: .8 }), kasten(60, -14, 9, 7, "#fff", { rx: 2, stroke: D, "stroke-width": 1.6 })); return g;
}
  function kind({ x = 346, y = 262, gr = 108, hand, hand2, mund = "froh" }) {
    const m = gr / 102, P = (p, a, b) => p ? [(p[0] - x) / m, (p[1] - y) / m] : [a, b], g = gruppe({ transform: `translate(${x} ${y}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": 1.6 }, zug("M-7 0V-34M7 0V-34", "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", "#e8730c"), zug(`M-11-60L${P(hand, -24, -42)}M11-60L${P(hand2, 24, -42)}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }), flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", "#6d431a"));
    for (const q of [-6, 4]) g.append(el("circle", { cx: q, cy: -83, r: 1.7, fill: "#1d1a19", stroke: "none" })); g.append(zug({ froh: "M-6-75.5Q-1-71.5 4-75.5", ernst: "M-5-75H4", offen: "M-3-75.5a2.4 2.6 0 1 0 4 0z" }[mund], RAND, 1.6)); return g;
  }
  return {
    trommel: (add, x, y, r) => add(lostrommel(x, y, r)), flamingo: (add, o) => add(flamingo(o)), kind: (add, o) => add(kind(o)), professor: (add, o) => { const g = professor(o); g.classList.add("prof-da"); return add(g); }
  };
})();
const FILMTEXT = "Raffle stand at the school fair. A child wants the flamingo on the poster. Professor Thumb wonders whether a ticket is worth 2 euros. He thinks: after four losing tickets comes a winner. He pays 30 euros. He draws five tickets, all of them losers. He draws five more, losers again. He gives four more tickets, unopened, to the child and keeps the fifth. It is a losing ticket. Behind him there is a golden glow: the child has won. The flamingo inflates and shoves the professor aside. At the end you see what is in the 100 tickets: 1 flamingo worth 50 euros, 4 balls worth 10 euros each, 15 pens worth 2 euros each and 80 losing tickets worth 0 euros. The professor wonders again whether a ticket is worth 2 euros.";
function schlussbild(ziel, blase, fertig = () => {}) { filmLauf++; blase.hidden = true; ziel.innerHTML = `<img class="film3d" src="../../assets/filme/wahrscheinlichkeit-1-ende.jpg" width="780" height="520" alt="${FILMTEXT}">`; fertig(); }
function szeneEnde() {
  const svg = $("szene-ende").appendChild(el("svg", { class: "stand", role: "img", "aria-label": "At the front door. Professor Thumb is stuck in the flamingo, and the flamingo is stuck in the doorway. The child is laughing." })), add = malen(svg, 440), F = losFilm, B = "#7a4b2a";
  add(el("rect", { width: 720, height: 440, fill: "#f0d9b0" })); add(el("rect", { y: 385, width: 720, height: 55, fill: "#b9b2a6" })); add(el("rect", { x: 230, y: 40, width: 200, height: 346, fill: "#5b4636", stroke: B, "stroke-width": 14 })); add(el("path", { d: "M423 47L520 74V404L423 386Z", fill: "#2f7a5a", stroke: B, "stroke-width": 5, "stroke-linejoin": "round" })); add(el("circle", { cx: 503, cy: 236, r: 8, fill: "#f0c36a", stroke: B, "stroke-width": 2 }));
  add(el("rect", { x: 50, y: 90, width: 120, height: 120, fill: "#cdeafc", stroke: B, "stroke-width": 10 })); add(linie([110, 90], [110, 210], { stroke: B, "stroke-width": 7 })); add(linie([50, 150], [170, 150], { stroke: B, "stroke-width": 7 }));
  F.professor(add, { x: 330, y: 402, gr: 300, gesicht: "ratlos", haltung: { arm: [100, 130], arm2: [-100, -130] } }); F.flamingo(add, { x: 326, y: 370, m: 1.95, blick: [-.6, .5] }); F.kind(add, { x: 620, y: 412, gr: 205, hand: [560, 270], mund: "offen" });
  $("blase-ende").textContent = "“I only wanted to hold the door open for a second.”"; $("blase-ende").hidden = false;
}
function leseChance(t) {
  t = glattZahl(t).trim().replace(/^.*=\s*/, ""); const m = t.match(/^(.*?)\s*(%|percent)$/i), v = t.match(/^(\d+)\s*(?:out of|of|in|:|\/|⁄)\s*(\d+)$/i);
  return m ? liesEn(m[1]) / 100 : v && +v[2] ? v[1] / v[2] : liesEn(t);
}
function vorleser(ziel) {
  if (ziel._vor) return; ziel._vor = true; let feld, roh;
  ziel.addEventListener("submit", () => { feld = ziel.querySelector("input"); roh = feld.value; if (ziel._chance) { ziel._prozent = /(%|percent)$/i.test(roh.trim()); const n = leseChance(roh); feld.value = isNaN(n) ? "" : String(+n.toFixed(8)); } ziel._roh = glattZahl(roh); ziel._letzt = liesEn(feld.value); }, true);
  ziel.addEventListener("submit", () => {
    if (!ziel._chanceWar) return; feld.value = roh; if (!feld.isConnected) return;
    if (isNaN(ziel._letzt)) ziel.querySelector(".antwort").innerHTML = "<p>I can’t read that. Type a fraction with a slash, a decimal or a percent with %.</p>";
    else if (!feld.readOnly) feld.select();
    const grob = ziel._prozent && ziel.querySelector(".antwort.runden p"); if (grob && /too much/.test(grob.textContent)) grob.textContent = "Almost. You rounded too much. Round to a whole percent.";
  });
}
const istBruch = t => /\d\s*(out of|of|in|:|\/|⁄)\s*\d+$/i.test(t.trim()), stellenVon = t => (t.match(/[.,](\d+)/)?.[1] || "").length + (/(%|percent)$/i.test(t.trim()) ? 2 : 0);
const streng = (t, n, richtig, fehler) => { if (istBruch(t)) return 1e-7; const k = stellenVon(t), e = .51 * 10 ** -k; return k > 2 && !richtig.some(w => nahe(n, w, 2 * e)) && fehler.some(f => nahe(n, f.wert, e)) ? e : undefined; };
function chance(ziel, { wert, prozent = false, fehler = [], sonst, schreib = "Type a fraction, a decimal or a percent with %. All of them work.", ...rest }) {
  const f = prozent ? fehler.flatMap(x => [{ ...x, wert: x.wert * 100, tol: .6 }, { ...x, tol: .005 }])
    : [...fehler.map(x => ({ tol: .005, ...x })), { wert: wert * 100, tol: .5, text: "Nearly there. You probably mean percent. Add the % sign." }];
  vorleser(ziel);
  aufgabe(ziel, { ...(prozent ? {} : { enger: n => streng(ziel._roh, n, [wert, rest.auch ?? wert], fehler) }), einheit: prozent ? "%" : "", wert: prozent ? wert * 100 : wert, auch: wert, tol: prozent ? .05 : .005, fehler: f, ...(prozent ? {} : { alsText: x => ziel._prozent ? zahl(x * 100) + "%" : zahl(x, 4) }), ...rest,
    sonst: n => !prozent && n > 1 ? "A probability is between 0 and 1. Did you mean percent? Then add the % sign." : !prozent && istBruch(ziel._roh) && Math.abs(n - wert) < .005 && /\D10+$/.test(ziel._roh.trim()) ? "That is rounded. Type the exact fraction." : !prozent && !istBruch(ziel._roh) && n && Math.abs(n - wert) < .999 * 10 ** -Math.min(2, stellenVon(ziel._roh)) && Math.abs(n - wert) < .05 ? "Almost. Type it as a fraction, or round to two decimal places." : typeof sonst === "function" ? sonst(n) : sonst });
  ziel._chance = ziel._chanceWar = !prozent;
  const feld = ziel.querySelector("input"); feld.inputMode = "text"; feld.setAttribute("aria-label", prozent ? "Your answer in percent" : "Your answer as a fraction, decimal or percent");
  if (!prozent) { feld.nextElementSibling.remove(); ziel.querySelector("form").insertAdjacentHTML("afterend", `<p class="schreib">${schreib}</p>`); }
}
function anzahl(ziel, o, auchChance = false) { vorleser(ziel); aufgabe(ziel, { tol: .01, ...o }); ziel._chance = ziel._chanceWar = auchChance; if (auchChance) ziel.querySelector("input").inputMode = "text"; }
const KASTEN = () => [50, ...Array(4).fill(10), ...Array(15).fill(2), ...Array(80).fill(0)];
let drin = KASTEN(), zuege = [];
const standBild = () => { losstand($("l1"), { zuege }); };
standBild();
$("ziehen").onclick = () => {
  if (zuege.length === 10) { zuege = []; drin = KASTEN(); }
  zuege.push(drin.splice(Math.floor(Math.random() * drin.length), 1)[0]); standBild();
  const n = zuege.length, g = zuege.filter(v => v).length, s = zuege.reduce((a, b) => a + b, 0), v = zuege[n - 1];
  $("ziehen-text").textContent = n < 10 ? `${v ? `You win! The prize is worth €${v}.` : "No win."} That was ticket ${n} of 10.`
    : `You paid €20. You have ${g === 0 ? "no winners" : g === 1 ? `1 winner, worth €${s}` : `${g} winners, worth €${s} in total`}. Other people draw other tickets. So 10 tickets don’t tell you yet whether it is worth it. You will work that out at the end.`;
  $("ziehen").textContent = n === 10 ? "Draw 10 again" : "Draw a ticket";
  if (n === 10) { fertigMit($("los-1")); inSicht($("ziehen-text")); }
};
beimZeigen["los-1"] = einmal(filmBuehne($("los-1"), szeneFilm("wahrscheinlichkeit-1", FILMTEXT, schlussbild)));
const runden = []; let letzte = [];
function rundenBild() {
  const add = malen($("w1"), 375), x = v => 45 + v * 63;
  for (let i = 0; i < 10; i++) wuerfelBild(add, 360 + (i - 4.5) * 71, 48, 60, letzte[i] || "", { mark: letzte[i] === 6 });
  add(linie([x(0), 270], [x(10), 270], { stroke: "var(--text)", "stroke-width": 4 }));
  for (let v = 0; v <= 10; v++) { add(linie([x(v), 262], [x(v), 278], { stroke: "var(--text)", "stroke-width": 3 })); add(schrift([x(v), 312], v)); }
  const e = schrift([360, 358], "Number of sixes", "t-klein"); add(e);
  const hoch = {}; runden.forEach((v, i) => { hoch[v] = (hoch[v] || 0) + 1; add(el("circle", { cx: x(v), cy: 270 - hoch[v] * 27 + 5, r: 12, fill: i === runden.length - 1 ? "var(--klein)" : "var(--gross)" })); });
}
rundenBild();
$("w1-text").textContent = "Each round puts one dot on the number line.";
$("w1-los").onclick = () => {
  if (runden.length >= 5) runden.length = 0;
  letzte = [...Array(10)].map(W6); const n = letzte.filter(v => v === 6).length; runden.push(n); rundenBild();
  const min = Math.min(...runden), max = Math.max(...runden), voll = runden.length === 5;
  $("w1-text").textContent = `Round ${runden.length}: ${n === 0 ? "no sixes" : n === 1 ? "1 six" : n + " sixes"} in 10 rolls.` + (voll ? (min === max ? " By chance you got the same number all 5 times. That is rare. Roll again." : ` Once it was ${min}, another time ${max}. With only a few rolls, the results jump around a lot.`) : "");
  if (voll) { $("w1-los").textContent = "5 more rounds"; if (min !== max) { fertigMit($("wurf-1")); } } else $("w1-los").textContent = "Roll 10 times";
  inSicht($("w1-text"));
};
const kurven = []; let kurvenLauf = 0;
function kurvenBild(bis = 1000, ziel = false) {
  const add = malen($("w2"), 450), x = n => 120 + n * .55, y = p => 350 - p * 310;
  for (const p of [0, .5, 1]) { add(linie([x(0), y(p)], [x(1000), y(p)], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([108, y(p) + 11], p * 100 + "%", "", "end")); }
  add(linie([x(0), y(0)], [x(1000), y(0)], { stroke: "var(--text)", "stroke-width": 4 })); add(linie([x(0), y(0)], [x(0), y(1)], { stroke: "var(--text)", "stroke-width": 4 }));
  for (const n of [0, 500]) add(schrift([x(n), 388], n)); add(schrift([x(1000) + 40, 388], "1000", "", "end")); add(schrift([395, 432], "Number of rolls"));
  const e = schrift([x(1000), 62], "Share of sixes", "", "end"); add(e);
  kurven.forEach((k, i) => { const n = i === kurven.length - 1 ? bis : 1000; let d = ""; for (let j = 1; j <= n; j++) d += (j === 1 ? "M" : "L") + x(j).toFixed(1) + " " + y(k[j]).toFixed(1); if (d) add(el("path", { d, fill: "none", stroke: ["var(--klein)", "var(--gross)", "var(--z)"][i % 3], "stroke-width": 4, "stroke-linejoin": "round" })); });
  if (ziel) add(schrift([x(1000), y(.17) - 38], "about 17%", "", "end"));
}
kurvenBild();
let linieFertig = false;
$("w2-los").onclick = () => {
  if (kurven.length >= 3) kurven.length = 0;
  const k = [0]; let s = 0; for (let j = 1; j <= 1000; j++) { if (W6() === 6) s++; k[j] = s / j; } kurven.push(k);
  const lauf = ++kurvenLauf, nr = kurven.length, knopf = $("w2-los"); knopf.disabled = true;
  const ende = () => {
    kurvenBild(1000, linieFertig); knopf.disabled = false;
    $("w2-text").textContent = `Line ${nr}: ${s} sixes in 1,000 rolls. ${s} ÷ 1,000 is a share of ${pz(s / 1000)}.` + (nr < 3 && !linieFertig ? ` ${3 - nr} to go.` : "");
    if (nr === 3 && $("a-linie").hidden) { linienFrage(); $("w2-los").textContent = "Another 1,000 rolls"; }
  };
  if (ruhig) return ende();
  const t0 = performance.now(); (function b(t) { if (lauf !== kurvenLauf) return; const u = Math.min(Math.max((t - t0) / 1600, 0), 1); kurvenBild(Math.round(1000 * u * u), linieFertig); u < 1 ? requestAnimationFrame(b) : ende(); })(t0);
};
const linienFrage = () => auswahl($("a-linie"), { frage: "Where do the three lines end up?", antworten: [
  ["Close together, far below one half", true, "At first the lines jump a lot, then they calm down. At the end they are close to 17%. But only roughly, not exactly. A share you get from real rolls is called an <strong>experimental probability</strong>. Why 17%? You will find out in a moment."],
  ["Each one somewhere else", false, "Look at the right edge. How far apart are the lines there?"],
  ["At one half, so at 50%", false, "Find 50% on the left side. Do the lines end up that high?"]],
  dann: () => { linieFertig = true; kurvenBild(1000, true); } });
function nachgeprueft() { let faelle = 0, sechs = 0, ohne = 0; while (faelle < 1000) { const w = W6(); if (ohne >= 5) { faelle++; if (w === 6) sechs++; ohne = 0; continue; } ohne = w === 6 ? 0 : ohne + 1; } return sechs; }
reihe($("w3"), [2, 4, 1, 5, 3, "?"]);
auswahl($("a-gedaechtnis"), { frage: "Is a six more likely now?", antworten: [
  ["Yes, it is due now", false, "How would the number cube know what happened before? It has the same 6 sides every time."],
  ["No, now it is even less likely", false, "It is a regular number cube. 5 rolls without a six happen often."],
  ["No, it is just as likely as always", true, `Chance has no memory. The computer checked: it looked at 1,000 times when 5 rolls in a row had no six. On the next roll, a six came up ${nachgeprueft()} times. That is about 17% again.<br>And the professor’s tickets? At the start, 20 of 100 tickets are winners, so 20%. After four losing tickets it is 20 of 96, about 21%. That is almost the same. Four losers don’t turn the fifth ticket into a winner.`]] });
seitenBild($("g1")); seitenBild($("g2"), [5, 6]); seitenBild($("g2b"));
auswahl($("a-ereignis"), { frage: "Which outcomes belong to the event “even number”?", antworten: [
  ["{2, 4}", false, "2 and 4 are even. But one number is still missing. Go through all six sides."],
  ["{1, 3, 5}", false, "Those are the odd numbers. You can divide an even number by 2 with nothing left over."],
  ["{2, 4, 6}", true, "2, 4 and 6 are even. That is 3 out of 6 outcomes."],
  ["{1, 2, 3, 4, 5, 6}", false, "That is the whole sample space. Take only the even numbers."]], dann: () => seitenBild($("g2b"), [2, 4, 6]) });
anzahl($("a-seiten"), { frage: "You want to roll a 5 or a 6. On how many sides does that happen?", einheit: "sides", wert: 2, auch: 1 / 3,
  ok: "On the 5 and on the 6. That is 2 of the 6 sides.", dann: () => seitenBild($("g1"), [5, 6]),
  fehler: [{ wert: 11, text: "You added 5 + 6. But we count the sides, not the dots on them." }, { wert: 6, text: "The whole number cube has 6 sides. On how many of them do you get a 5 or a 6?" }, { wert: 1, text: "You only need one of them to come up. But two sides work: the 5 and also the 6." }],
  sonst: "Go through the sides one by one: Does the 1 work? Does the 2 work? …", hilfen: ["The sides 1, 2, 3 and 4 don’t work.", "The side with the 5 works. The side with the 6 works too.", "That is 2 sides."] }, true);
const RAD = [{ teil: .1, art: "g" }, { teil: .5, art: "n", text: "No win" }, { teil: .4, art: "n", text: "No win" }];
function radBild(svg, stuecke, drittel = false) { const add = malen(svg, 400); rad(add, 330, 215, 168, RAD, { stuecke, dreh: -.02 }); add(schrift([560, 80], "Win", "t-klein")); add(el("path", { d: "M498 70Q430 40 366 90", fill: "none", stroke: "var(--klein)", "stroke-width": 4 })); add(el("circle", { cx: 366, cy: 90, r: 7, fill: "var(--klein)" }));
  if (drittel) { const p = u => [330 + Math.sin(u * 2 * Math.PI) * 180, 215 - Math.cos(u * 2 * Math.PI) * 180]; add(el("path", { d: `M330 215L${p(-.02)}A180 180 0 0 1 ${p(.3133)}Z`, fill: "none", stroke: "var(--z)", "stroke-width": 6, "stroke-dasharray": "14 10" })); add(schrift([528, 226], "one third", "t-z", "start")); } }
radBild($("g3"), 0); radBild($("g4"), 10);
auswahl($("a-rad3"), { frage: "What is the probability of winning?", antworten: [
  ["Exactly 1/3, because it is 1 of 3 sections", false, "That would be true if all 3 sections were the same size. Look at the sizes."],
  ["Less than 1/3", true, "The winning section is much smaller than the others. The 3 sections are not equally likely. So you can’t just divide 1 by 3 here. In the picture, the dashed line shows how big one third would be."],
  ["More than 1/3", false, "Then the winning section would have to be bigger than one third of the wheel."]], dann: () => radBild($("g3"), 0, true) });
let gedreht = 0; for (let i = 0; i < 1000; i++) if (Math.random() < .1) gedreht++;
chance($("a-rad10"), { schreib: "Type a fraction with a slash, like 3/4.", frage: "What is the probability of winning?", wert: .1,
  ok: `1 of 10 equal pieces wins: ${br(1, 10)}. The computer spun the wheel 1,000 times. It landed on “win” ${gedreht} times, so about 1 time in 10.`,
  fehler: [{ wert: 1 / 3, text: "You counted the 3 old sections. Now count the equal pieces." }, { wert: 1 / 9, text: "9 pieces do not win. But you divide by all the pieces, including the winning one." }, { wert: .9, text: "That is the probability of not winning. The question asks about winning." }, { wert: 1, text: "Yes, 1 piece wins. But out of how many pieces? Type it as a fraction." }],
  sonst: "How many pieces win? How many pieces are there in all?", hilfen: ["1 piece wins. That is the favorable outcome.", "Count all the pieces, including the winning one: there are 10.", `Favorable divided by all: ${br(1, 10)}.`] });
trommelBild($("r1"), gewNie(2, 3), { lose: [true, false, false, true, false] }); trommelBild($("r2"), gewNie(1, 3), { lose: [false, false, true, false] });
$("heft-1").innerHTML = heftSchritte([
  ["Count all the tickets, winners and losers together. Every ticket is equally likely.", "2 + 3 = 5 tickets"],
  ["Divide the winners by all the tickets. That is the fraction.", `<span class="t1">winners</span> ÷ <span class="t3">all</span> = ${bruch('<span class="t1">2</span>', '<span class="t3">5</span>')}`],
  ["Divide it out. That is the decimal.", "2 ÷ 5 = 0.4"],
  ["Percent means “out of 100.” Multiply the decimal by 100.", "0.4 = 40 out of 100 = 40%"]]);
chance($("a-r2"), { frage: "The drum holds 1 winning and 3 losing tickets. What is the probability of winning?", wert: .25,
  ok: `1 + 3 = 4 tickets. 1 of them is a winner: ${br(1, 4)} = 0.25 = 25%.`,
  fehler: [{ wert: 1 / 3, text: "You divided the winners by the losers. But you divide by all the tickets. The winner counts too." }, { wert: .75, text: "That is the probability of not winning. The question asks about winning." }, { wert: .3, text: "Do you mean 1 ÷ 3? You divide by all the tickets. The winner counts too." }, { wert: 4, text: "Yes, there are 4 tickets in all. Now divide the winners by all the tickets." }],
  sonst: "How many tickets are there in all? And how many of them are winners?", hilfen: ["Count all the tickets: 1 winner and 3 losers make 4 tickets.", "1 of the 4 tickets is a winner.", `${br(1, 4)} or 1 ÷ 4 = 0.25 or 25%.`] });
skala($("r3"));
auswahl($("a-r3"), { frage: "Someone works out three probabilities. Which one has to be a mistake?", antworten: [
  ["0.05", false, "0.05 is between 0 and 1. It happens rarely, but it can happen."], ["1", false, "1 means certain. A probability can be 1."],
  ["1.4", true, "1.4 would be 140%. Nothing is more than certain. If you get a result like that, you made a mistake."]], dann: () => skala($("r3"), true) });
balken($("r4"), .15, ["Win", "No win"], ["15%", "?"]);
chance($("a-r4"), { frage: "The probability of winning is 15%. What is the probability of not winning?", prozent: true, wert: .85,
  ok: "All the tickets together are 100%. 15% of them are winners: 100% − 15% = 85%.", dann: () => balken($("r4"), .15, ["Win", "No win"], ["15%", "85%"]),
  fehler: [{ wert: .15, text: "15% is the winning part. The question asks for the whole rest of the bar." }, { wert: 1, text: "100% is all the tickets, including the winners. You still have to take those away." }, { wert: 1.15, text: "You added them. But the whole bar is only 100%." }, { wert: .95, text: "Check your subtraction: 100 − 15." }, { wert: .75, text: "Check your subtraction: 100 − 15." }],
  sonst: "The whole bar is 100%. How much is left besides the winners?", hilfen: ["All the tickets together are 100%.", "The winners are 15% of them. The rest are losing tickets.", "100 − 15 = 85."] });
seitenBild($("r5"), [6]);
const ohneSechs = () => chance($("a-r5"), { frage: `Step 2 of 2: The probability of rolling a six is 1/6. What is the probability of <u>not</u> rolling a six?`, wert: 5 / 6,
  ok: `1 − ${br(1, 6)} = ${br(6, 6)} − ${br(1, 6)} = ${br(5, 6)}. That fits: 5 of the 6 sides are not a six. Rounded, that is 0.83 or 83%.`, schreib: "Type a fraction, a decimal or a percent with %. You may round decimals to two places and percents to whole numbers.",
  fehler: [{ wert: 1 / 6, text: "1/6 is the probability of rolling a six. The question is about not rolling a six." }, { wert: 5, text: "Yes, 5 sides work. But out of how many sides? Type it as a fraction." }, { wert: 1 / 5, text: "You divide by all 6 sides. And you want the sides without a six." }, { wert: .5, text: "There are two cases, six or not six. But they are not equally likely." }],
  sonst: "The whole number cube is 1, which is 6/6. Take 1/6 away from it.", hilfen: ["1 is the same as 6/6: all 6 sides.", "Take away 1/6, the six.", "6/6 − 1/6 = 5/6."] });
anzahl($("a-r5"), { offen: true, frage: "Step 1 of 2: On how many sides is it <u>not</u> a six?", einheit: "sides", wert: 5, auch: 5 / 6, ok: "",
  fehler: [{ wert: 1, text: "The six is 1 side. The question asks for all the other sides." }, { wert: 6, text: "The whole number cube has 6 sides. The six does not count here." }], sonst: "Count all the sides except the six.", hilfen: ["The number cube has 6 sides. One of them is the six.", "That leaves the 1, 2, 3, 4 and 5.", "That is 5 sides."],
  dann: () => { $("nicht").hidden = false; const z = $("a-r5");
    if (z._letzt < 1) { const a = z.querySelector(".antwort"); a.innerHTML = `<p><strong>Correct.</strong> 5 of the 6 sides are not a six: ${br(5, 6)}. That is already the probability.</p>`; z.querySelector(".eingabe>span").remove(); z.querySelector(".aufgabe>p").textContent = "How likely is it not to roll a six?"; return geloest(z, a); }
    ohneSechs(); z.querySelector(".aufgabe").insertAdjacentHTML("afterbegin", "<p class=\"war\"><strong>Correct.</strong> On 5 sides it is not a six.</p>"); inSicht(z); z.querySelector("input").focus({ preventScroll: true }); } }, true);
mischBild($("t1"), 0); const TA = { alle: 10, g: 3 }, TB = { alle: 20, g: 5 }; zweiTrommeln($("t2"), TA, TB);
anzahl($("a-t1"), { frage: "Each small drum puts 10 tickets into the big one, 3 of them winners. How many winners are in the big drum?", einheit: "winners", wert: 6,
  ok: "3 + 3 = 6. In each row, 3 of the 10 tickets are winners. So you win just as easily with the small drum as with the big one:<br><strong>3 out of 10 is just as good as 6 out of 20.</strong>", dann: () => { $("t1-wieder").hidden = false; mischenZeigen(); },
  fehler: [{ wert: 3, text: "One small drum has 3 winners. But you are pouring two drums together." }, { wert: 20, text: "20 is the number of all the tickets. The question asks only for the winners." }, { wert: 9, text: "You multiplied 3 × 3. But there are only 2 small drums." }],
  sonst: "How many winners come from the left drum? How many from the right one?", hilfen: ["3 winners come from the left drum.", "Another 3 come from the right one.", "3 + 3 = 6."] });
auswahl($("a-t2"), { frage: "Which drum gives you the better chance to win?", antworten: [
  ["Drum A", true, "A: 3 out of 10 is like 6 out of 20, so 30%. B: 5 out of 20, so 25%. More winners does not mean better chances. The number of tickets matters too."],
  ["Drum B", false, "B has more winners, but also many more tickets. Double A in your head, so it has 20 tickets too. How many winners would it have then?"],
  ["Both are equally good", false, "Make them the same size: picture A doubled, so it has 20 tickets too. How many winners would it have then?"]] });
vieleMale($("a1"), { p: .1 }, [["200 spins", "t-gross"], ["Win: 10%", "t-klein"], ["Wins: ?", "t-z"]]);
const probe = (n, p) => { let s = 0; for (let i = 0; i < n; i++) if (Math.random() < p) s++; return s; };
anzahl($("a-a1"), { frage: "Work it out: how many wins can you expect on average?", einheit: "wins", wert: 20,
  ok: `10% of 200 is 20. That is the average. In real life it is sometimes more, sometimes less. The computer tried it 3 times and got ${probe(200, .1)}, ${probe(200, .1)} and ${probe(200, .1)} wins.`, dann: () => vieleMale($("a1"), { p: .1 }, [["200 spins", "t-gross"], ["Win: 10%", "t-klein"], ["20 wins on average", "t-z"]]),
  fehler: [{ wert: 10, text: "10% means 10 out of 100. But the wheel is spun 200 times." }, { wert: 2000, text: "You can’t have more wins than spins. 10% is only a part of 200." }, { wert: 180, text: "That is about the number of losing spins. The question asks for the wins." }, { wert: 190, text: "You worked out 200 − 10. We want 10% of 200." }, { wert: 2, text: "2 is 1% of 200. We want 10%." }],
  sonst: "In 100 spins there are 10 wins on average. And in 200?", hilfen: ["10% means: in 100 spins there are 10 wins on average.", "200 is twice as much as 100.", "So 2 × 10 = 20 wins on average. Or: 200 × 0.1 = 20."] });
function wetter(svg, tage) {
  const add = malen(svg, tage ? 330 : 240);
  add(el("path", { d: "M180 140a42 42 0 0 1 12-82a62 62 0 0 1 116-8a46 46 0 0 1 22 90z", fill: "var(--leise)", "fill-opacity": .35, stroke: "var(--text)", "stroke-width": 4 }));
  for (let i = 0; i < 4; i++) add(linie([200 + i * 36, 160], [188 + i * 36, 196], { stroke: "var(--gross)", "stroke-width": 7 }));
  add(schrift([400, 90], "tomorrow", "", "start")); add(gross([400, 150], "30%", "t-gross", "start"));
  if (tage) for (let i = 0; i < 10; i++) { const x = 63 + i * 66, n = [1, 4, 8].includes(i); add(el("rect", { x: x - 27, y: 245, width: 54, height: 64, rx: 6, fill: n ? "var(--gross)" : "var(--papier)", "fill-opacity": n ? .3 : 1, stroke: "var(--text)", "stroke-width": 3 })); if (n) for (const k of [-12, 0, 12]) add(linie([x + k + 4, 262], [x + k - 5, 292], { stroke: "var(--gross)", "stroke-width": 6 })); }
}
wetter($("a2"));
auswahl($("a-a2"), { frage: "What does this number tell you?", antworten: [
  ["It will rain 30% of the day tomorrow", false, "The number says nothing about how long it rains. It says how likely it is to rain at all."],
  ["It will definitely stay dry tomorrow", false, "30% is less than one half. But that does not make rain impossible."],
  ["It rains on about 3 of 10 days with this forecast", true, "Nobody knows for sure whether tomorrow is one of those 3 days."]], dann: () => wetter($("a2"), true) });
const ganz = n => Math.abs(n - Math.round(n)) < 1e-9, KENNT = "Chance has no memory. What happened before changes nothing.";
const NIMM = {
  trommel() {
    const alle = wuerfel([10, 20, 25, 50]), g = wuerfel([2, 3, 4, 6, 7, 8, 9].filter(x => x < alle / 2 && x / (alle - x) - x / alle > .006)), n = alle - g, p = g / alle;
    return { zahl: [alle, g], bild: s => trommelBild(s, gewNie(g, n)), label: `Raffle drum with ${g} winning and ${n} losing tickets.`, text: `The drum holds ${g} winning and ${n} losing tickets. You draw one ticket without looking.`,
      vor: { frage: "Step 1 of 2: How many tickets are in the drum?", einheit: "tickets", wert: alle, ok: `${g} + ${n} = ${alle} tickets.`, chance: true, fehler: [{ wert: n, text: "Those are only the losing tickets. The winners are tickets too." }, { wert: g, text: "Those are only the winners. The losing tickets count too." }, { wert: n - g, text: "Add the two, don’t subtract." }], sonst: "Add the winners and the losers.", hilfen: ["Winners and losers are all tickets.", `${g} + ${n} = ${alle}.`] },
      chance: true, frage: "What is the probability of winning?", wert: p, ok: `${g} of the ${alle} tickets are winners: ${br(g, alle)} = ${zahl(p)} = ${pz(p)}.`,
      fehler: [{ wert: g / n, text: "You divided the winners by the losers. You divide by all the tickets, including the winners." }, { wert: n / alle, text: "That is the probability of not winning. The question asks about winning." }, { wert: alle / g, text: "The other way around: divide the winners by all the tickets." }],
      sonst: "Divide the winners by all the tickets.", hilfen: [`All tickets: ${g} + ${n} = ${alle}.`, `${g} of the ${alle} tickets are winners.`, `${br(g, alle)} or ${zahl(p)} or ${pz(p)}.`] };
  },
  rueck() {
    const alle = wuerfel([20, 30, 40, 50, 60]), z = wuerfel([2, 3, 4, 6, 7]), p = z / 10, w = alle * p;
    return { zahl: [alle, z], bild: s => trommelBild(s, [[`${alle} tickets`, "t-gross"], [`Win: ${z * 10}%`, ""], ["Wins: ?", "t-z"]]), label: `Raffle drum with ${alle} tickets. Probability of winning: ${z * 10} percent. We want the number of winners.`, text: `This time it is the other way around: the drum holds ${alle} tickets. The probability of winning is ${z * 10}%.`,
      vor: { frage: `Step 1 of 2: How many tickets is 10% of ${alle}?`, einheit: "tickets", wert: alle / 10, auch: w, ok: `${alle} ÷ 10 = ${alle / 10}.`, fehler: [{ wert: 10, text: "10% means one tenth of all the tickets." }, { wert: alle - 10, text: "10% does not mean 10 tickets. It is one tenth." }].filter(x => x.wert !== alle / 10), sonst: "10% is one tenth. Divide by 10.", hilfen: ["10% is one tenth.", `${alle} ÷ 10 = ${alle / 10}.`] },
      frage: "How many winners are in the drum?", einheit: "winners", wert: w, ok: `10% is ${alle / 10} tickets. ${z * 10}% is ${z} times as many: ${z} × ${alle / 10} = ${w}.`,
      fehler: [{ wert: z * 10, text: `${z * 10}% does not mean ${z * 10} tickets. It is a part of ${alle}.` }, { wert: alle - w, text: "Those are the losing tickets. The question asks for the winners." }, { wert: alle / 10, text: `That is only 10%. We want ${z * 10}%.` }, { wert: alle / z, text: `You divided by ${z}. Find 10% first, then multiply by ${z}.` }],
      sonst: "Find 10% first. How many tickets is that?", hilfen: [`10% of ${alle} tickets: ${alle} ÷ 10 = ${alle / 10}.`, `${z * 10}% is ${z} times as much.`, `${z} × ${alle / 10} = ${w}.`] };
  },
  vergleich() {
    let a, b, p, q; do { a = { alle: wuerfel([10, 20, 25]) }; b = { alle: wuerfel([20, 25, 50, 100]) }; a.g = 2 + Math.floor(Math.random() * a.alle * .4); b.g = a.g + 1 + Math.floor(Math.random() * 14); p = a.g / a.alle; q = b.g / b.alle; }
    while (b.alle <= a.alle || q > .6 || (Math.abs(p - q) < .039 && p !== q) || (q > p && Math.random() < .6)); 
    if (Math.random() < .5) { [a, b] = [b, a]; [p, q] = [q, p]; }
    const r = p > q ? 0 : q > p ? 1 : 2, je = `A: ${a.g} out of ${a.alle} is ${pz(p)}. B: ${b.g} out of ${b.alle} is ${pz(q)}.`;
    return { zahl: [a.g, b.g], bild: s => zweiTrommeln(s, a, b), label: `Drum A: ${a.alle} tickets, ${a.g} of them winners. Drum B: ${b.alle} tickets, ${b.g} of them winners.`, text: "You may draw just one ticket without looking.",
      frage: "Which drum gives you the better chance to win?", wahl: ["Drum A", "Drum B", "Both are equally good"], r, ok: je,
      falsch: i => i < 2 && (i ? b.g > a.g : a.g > b.g) ? "That drum has more winners, but also more tickets. For both drums, divide the winners by all the tickets." : "For both drums, divide the winners by all the tickets. Then compare." };
  },
  gedaechtnis() {
    const m = Math.random() < .5, k = wuerfel(m ? [4, 5, 6] : [4, 6, 7]), w = [...Array(k)].map(() => 1 + Math.floor(Math.random() * 5)), p = m ? .5 : 1 / 6;
    return { zahl: [k, m], bild: s => m ? muenzen(s, [...Array(k).fill("Heads"), "?"]) : reihe(s, [...w, "?"]), label: m ? `${k} coins show heads, followed by a question mark.` : `${k} number cubes without a six: ${w.join(", ")}. Then comes a question mark.`,
      text: m ? `You flip a regular coin. It lands on heads or tails. You got heads ${k} times in a row.` : `You roll a regular number cube. So far you have rolled it ${k} times without getting a six.`,
      chance: true, frage: `What is the probability of getting ${m ? "tails" : "a six"} next time?`, wert: p, ok: `${KENNT} It is still ${m ? `${br(1, 2)} = 50%` : `${br(1, 6)}, about 17%`}.`,
      fehler: [{ wert: 1, text: `It is not certain. ${KENNT}` }, { wert: 0, text: `It is not impossible. ${KENNT}` }, ...(m ? [] : [{ wert: 5 / 6, text: "That is the probability of not rolling a six." }]), { wert: 1 / (k + 1), text: "You counted the past rolls. Count what can happen on one single try." }, { wert: k / (k + 1), text: "You counted the past rolls. Count what can happen on one single try." }].filter(f => Math.abs(f.wert - p) > .006),
      sonst: "Think only about the next try. What can happen?", hilfen: [KENNT, m ? "On the next flip there are 2 possible outcomes: heads or tails. They are equally likely." : "On the next roll there are 6 possible outcomes. All are equally likely. 1 of them is the six.", m ? "1 out of 2, so 1/2 or 50%." : "1 out of 6, so 1/6. That is about 17%."] };
  },
  anzahl() {
    const wurf = Math.random() < .5; let n, z, p; do { n = wuerfel(wurf ? [30, 60, 120, 180, 300] : [50, 100, 150, 200, 300, 400]); z = wuerfel([20, 30, 40]); p = wurf ? 1 / 6 : z / 100; } while (!ganz(rund(n * p, 6)) || Math.abs(n * p - z) < .1);
    const w = Math.round(n * p), was = wurf ? "sixes" : "wins";
    return { zahl: [n, w], bild: s => vieleMale(s, { p, wurf }, wurf ? [[`${n} rolls`, "t-gross"], ["Sixes: ?", "t-z"]] : [[`${n} spins`, "t-gross"], [`Win: ${z}%`, "t-klein"], ["Wins: ?", "t-z"]]), label: wurf ? `A number cube. It is rolled ${n} times.` : `Prize wheel with a ${z} percent chance to win. It is spun ${n} times.`,
      text: wurf ? `You roll a regular number cube ${n} times.` : `On a prize wheel the probability of winning is ${z}%. It is spun ${n} times.`,
      frage: `Work it out: how many ${was} can you expect on average?`, einheit: was, wert: w, ok: wurf ? `On average, 1 out of every 6 rolls is a six: ${n} ÷ 6 = ${w}. In real life it can be a few more or less.` : `${n} × ${zahl(p)} = ${w}. In real life it can be a few more or less.`,
      fehler: (wurf ? [{ wert: n * 6, text: "You can’t get more sixes than rolls. Divide by 6." }, { wert: n - w, text: "That is about the number of rolls without a six." }, { wert: n / 2, text: "A six does not come up on half of the rolls. The number cube has 6 sides." }] : [{ wert: z, text: `${z}% means ${z} out of 100. But here there are ${n} spins.` }, { wert: n - w, text: "That is about the number of losing spins." }, { wert: n * z, text: "You can’t have more wins than spins." }]),
      sonst: wurf ? "One of the 6 sides is the six. Divide the number of rolls by 6." : `${z}% means: on average, ${z} of 100 spins win. Work that out for ${n} spins.`,
      hilfen: wurf ? ["The probability of rolling a six is 1/6.", "So on average, 1 out of every 6 rolls is a six.", `${n} ÷ 6 = ${w}.`] : [`${z}% means: on average, ${z} of 100 spins win.`, `As a decimal, ${z}% is ${zahl(p)}.`, `${n} × ${zahl(p)} = ${w}.`] };
  },
  gegen() {
    const z = wuerfel([5, 20, 35, 40, 45, 60, 70, 85]), [ja, nein, t, f] = wuerfel([["Rain", "No rain", `The probability that it rains tomorrow is ${z}%.`, "that it does not rain tomorrow"], ["Win", "No win", `At a raffle stand, the probability of winning is ${z}%.`, "that you draw a losing ticket"], ["On time", "Late", `The probability that a bus is on time is ${z}%. Otherwise it is late.`, "that it is late"]]);
    return { zahl: [z, ja], bild: s => balken(s, z / 100, [ja, nein], [z + "%", "?"]), label: `Bar with 100 percent altogether. ${ja}: ${z} percent. ${nein}: unknown.`, text: t, chance: true, prozent: true, frage: `What is the probability ${f}?`, wert: 1 - z / 100, ok: `100% − ${z}% = ${100 - z}%.`,
      fehler: [{ wert: z / 100, text: `${z}% is already given: ${ja}. The question asks for the rest.` }, { wert: 1 + z / 100, text: "More than 100% is not possible." }].filter(x => Math.abs(x.wert - 1 + z / 100) > .01), sonst: "Both together make 100%.", hilfen: ["One of the two will happen for sure. Together they are 100%.", `Take ${z}% away from it.`, `100 − ${z} = ${100 - z}.`] };
  },
  feld() {
    if (Math.random() < .5) {
      const [was, m] = wuerfel([["an even number less than 6", [2, 4]], ["a number less than 3", [1, 2]], ["a number greater than 2", [3, 4, 5, 6]], ["a 1 or a 6", [1, 6]], ["a number less than 6", [1, 2, 3, 4, 5]]]), k = m.length, p = k / 6;
      return { zahl: [6, was], bild: s => seitenBild(s), label: "The six sides of a number cube.", text: `You roll once. You want ${was}.`, chance: true, frage: "What is the probability of that?", wert: p, ok: `The sides that work are ${m.join(", ").replace(/, (\d)$/, " and $1")}. That is ${k} of 6 sides: ${br(k, 6)}${k === 1 ? "" : `, about ${pz(p, 0)}`.replace(", about 50%", " = 50%")}.`,
        fehler: [{ wert: k, text: `Yes, ${k} sides work. But out of how many? Type it as a fraction.` }, { wert: k / (6 - k), text: "You divided by the other sides. You divide by all 6 sides." }, { wert: 1 - p, text: "That is the probability that it does not happen." }, { wert: 1 / 6, text: "More than one side works." }].filter(f => Math.abs(f.wert - p) > .006), sonst: "Go through the sides one by one: which ones work?", hilfen: [`These sides work: ${m.join(", ")}.`, `That is ${k} of 6 sides.`, `${br(k, 6)}.`] };
    }
    const n = wuerfel([4, 5, 8, 10]), k = 1 + Math.floor(Math.random() * (Math.ceil(n / 2) - 1)), p = k / n;
    return { zahl: [n, k], bild: s => feldRad(s, n, k), label: `Prize wheel with ${n} equal sections. ${k} of them ${k === 1 ? "is a winning section" : "are winning sections"}.`, text: "All sections on this wheel are the same size. You spin once.", chance: true, frage: "What is the probability of winning?", wert: p, ok: `${k} of ${n} sections ${k === 1 ? "wins" : "win"}: ${br(k, n)} = ${zahl(p, 3)} = ${pz(p)}.`,
      fehler: [{ wert: k / (n - k), text: "You divided by the losing sections. You divide by all the sections." }, { wert: 1 - p, text: "That is the probability of not winning." }, { wert: k, text: `Yes, ${k} ${k === 1 ? "section wins" : "sections win"}. But out of how many? Type it as a fraction.` }].filter(f => Math.abs(f.wert - p) > .006), sonst: "Count the orange sections. Then count all the sections.", hilfen: [`${k === 1 ? "1 section is" : `${k} sections are`} orange.`, `There are ${n} sections in all.`, `${br(k, n)}.`] };
  }
};
const PLAN = ["trommel", "rueck", "vergleich", "gedaechtnis", "anzahl", "gegen", "feld"];
let richtig = 0, nr = 0, fig = null;
function gezaehlt(zaehlt, warum) {
  if (!zaehlt) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `${warum} Try another one. ${richtig} of 3 correct.`; return; }
  richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
  if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
}
function wahlUeben(ziel, a) {
  ziel._chance = ziel._chanceWar = false; let daneben = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>${a.frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort");
  a.wahl.forEach((t, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; const ja = i === a.r; aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = `<p>${ja ? "<strong>Correct.</strong> " + a.ok : a.falsch(i)}</p>`; inSicht(aus);
      if (!ja) return void daneben++; box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; gezaehlt(!daneben, "This one doesn’t count, because you might have guessed."); }; });
}
function ueben() {
  const art = PLAN[nr] || wuerfel(PLAN), alt = fig && String(fig.zahl), gefuehrt = nr < 2; let a; nr++;
  do a = NIMM[art](); while (String(a.zahl) === alt);
  fig = a; a.jetzt = a.wert; $("ueb-neu").classList.remove("haupt");
  a.bild($("s7")); $("s7").setAttribute("aria-label", a.label); $("ueb-gegeben").textContent = a.text;
  const ziel = $("a-ueben"); if (a.wahl) return wahlUeben(ziel, a);
  const fehler = a.fehler.filter((f, i) => Math.abs(f.wert - a.wert) > 1e-6 && !a.fehler.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6)).map(f => Math.abs(f.wert - a.wert) < .0101 ? { ...f, tol: .0006 } : f);
  const zwei = (vorn = "") => { a.jetzt = a.wert; (a.chance ? chance : anzahl)(ziel, { frage: vorn + a.frage, wert: a.wert, ok: a.ok, fehler, sonst: a.sonst, offen: true, hilfen: vorn ? a.hilfen.slice(1) : a.hilfen, ...(a.einheit ? { einheit: a.einheit } : {}), ...(a.prozent ? { prozent: true } : {}),
    dann: (v, stufe) => gezaehlt(stufe < (vorn ? a.hilfen.length - 1 : a.hilfen.length), "The help already showed this one.") }); };
  if (!gefuehrt) return zwei();
  const { chance: ch, ...v } = a.vor; a.jetzt = v.wert;
  anzahl(ziel, { offen: true, auch: a.wert, ...v, dann: () => {
    if (Math.abs(ziel._letzt - v.wert) > .01) { ziel.querySelector(".antwort").innerHTML = `<p><strong>Correct.</strong> That is already the final answer. ${a.ok}</p>`; ziel.querySelector(".aufgabe>p").textContent = a.frage; if (a.chance) ziel.querySelector(".eingabe>span").remove(); return gezaehlt(true); }
    $("ueb-gegeben").innerHTML = `${a.text}<br><strong>Correct.</strong> ${v.ok}`; zwei("Step 2 of 2: "); ziel.querySelector("input").focus({ preventScroll: true }); } }, ch);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.jetzt;
for (const i of ["e1", "e2"]) trommelBild($(i), gewNie(7, 13), { prof: true });
erwisch([["7 tickets are winners.", "This line is right. That is what the drum says."], ["13 tickets are losers.", "This line is right. That is what the drum says."], ["7 divided by 13 is the probability of winning.", null], ["7 ÷ 13 is about 0.54, so about 54%.", "54% is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "7 divided by all the tickets is the probability of winning. All the tickets are 7 + 13.", 4: 0 }, tipp: "What number does he have to divide by?", ok: "He divided the winners by the losers. But you divide by all the tickets. You can also see it this way: there are more losers than winners. So the chance to win can’t be over 50%." });
chance($("a-erwisch"), { frage: "What is the probability of winning?", wert: .35,
  ok: `7 + 13 = 20 tickets. 7 of them are winners: ${br(7, 20)} = 0.35 = 35%.`,
  fehler: [{ wert: 7 / 13, tol: .006, text: "That is his result. He divided by the 13 losing tickets. How many tickets are there in all?" }, { wert: .65, text: "That is the probability of not winning. The question asks about winning." }, { wert: 20, text: "Yes, there are 20 tickets in all. Now divide the winners by all the tickets." }],
  sonst: "How many tickets are there in all? Divide the winners by that number.", hilfen: ["All tickets: 7 + 13 = 20.", "7 of the 20 tickets are winners.", `${br(7, 20)} or 7 ÷ 20 = 0.35 or 35%.`] });
const TAFEL = [["1", "flamingo", 50], ["4", "balls", 10], ["15", "pens", 2], ["80", "losers", 0]];
function preistafel(svg) {
  const add = malen(svg, 330); add(schrift([40, 48], "The 100 tickets", "t-gross", "start")); add(schrift([680, 48], "Value", "", "end")); add(linie([30, 68], [690, 68], { stroke: "var(--text)", "stroke-width": 4 }));
  losFilm.flamingo(add, { x: 410, y: 312, m: 1.5 });
  TAFEL.forEach(([n, w, e], i) => { const y = 116 + i * 60, k = e ? "t-klein" : "nt"; add(schrift([85, y], n, k, "end")); add(schrift([110, y], w, k, "start")); add(schrift([680, y], "€" + e + (n > 1 ? " each" : ""), k, "end")); });
}
function kasse(svg, v) {
  const add = malen(svg, 330), x = 40, m = 3.2;
  add(schrift([x, 48], "paid: 100 tickets at €2", "t-gross", "start")); add(el("rect", { x, y: 66, width: 200 * m, height: 60, fill: "var(--gross)", "fill-opacity": .35, stroke: "var(--gross)", "stroke-width": 4 }));
  if (v) add(schrift([x + 100 * m, 107], "€200", "t-gross"));
  add(schrift([x, 182], "Value of all prizes", "t-klein", "start")); add(el("rect", { x, y: 200, width: 120 * m, height: 60, fill: "var(--klein)", "fill-opacity": .5, stroke: "var(--klein)", "stroke-width": 4 })); add(schrift([x + 60 * m, 241], "€120", "t-klein"));
  add(el("rect", { x: x + 120 * m, y: 200, width: 80 * m, height: 60, fill: "none", stroke: "var(--z)", "stroke-width": 4, "stroke-dasharray": "12 9" })); add((v ? schrift : gross)([x + 160 * m, v ? 241 : 244], v || "?", "t-z")); add(schrift([x + 160 * m, 304], "Loss", "t-z"));
}
preistafel($("p1"));
const verlustOk = "100 tickets cost 100 × €2 = €200. 200 − 120 = 80. The raffle stand keeps this €80.<br><strong>Is it worth it? No.</strong> €120 for 100 tickets is only €1.20 per ticket on average. But one ticket costs €2.";
const verlust = () => {
  kasse($("p1")); $("p1").setAttribute("aria-label", "Two bars. Top: paid for 100 tickets at 2 euros each. Bottom: value of all prizes, 120 euros. The missing piece is called the loss, and we want to find it.");
  $("lohnt-text").innerHTML = "<strong>Correct.</strong> 50 + 40 + 30 = 120. All the prizes together are worth €120. One ticket costs €2.";
  anzahl($("a-lohnt"), { frage: "Step 2 of 2: Someone buys all 100 tickets and gets all the prizes. How many euros does this person lose?", einheit: "€", wert: 80, ok: verlustOk, dann: () => kasse($("p1"), "€80"),
    fehler: [{ wert: 200, text: "€200 is what the person pays. But the prizes are worth €120." }, { wert: 120, text: "The prizes are worth €120. How much did the person pay for them?" }, { wert: 118, text: "€2 is the price of one ticket. But the person buys 100 tickets." }, { wert: 20, text: "You used €100. But one ticket costs €2." }, { wert: 160, text: "80 of the tickets win nothing. But the 20 winners are not worth €2 each either. Work out: paid minus received." }, { wert: 320, text: "You added. But the person gets the prizes back." }],
    sonst: "How much do 100 tickets cost? How much are the prizes worth?", hilfen: ["The cost is 100 × €2 = €200.", "The prizes are worth €120.", "200 − 120 = 80."] });
};
anzahl($("a-lohnt"), { offen: true, frage: "Step 1 of 2: How many euros are all the prizes worth together?", einheit: "€", wert: 120, ok: "50 + 40 + 30 = 120.", dann: () => {
  verlust(); $("a-lohnt").querySelector("input").focus({ preventScroll: true }); },
  fehler: [{ wert: 62, text: "You counted each prize only once. But there are 4 balls and 15 pens." }, { wert: 20, text: "20 is the number of winning tickets. The question asks how many euros the prizes are worth." }, { wert: 200, text: "€200 is what all the tickets cost. First we want to know what the prizes are worth." }, { wert: 90, text: "The 15 pens are still missing." }, { wert: 70, text: "The flamingo worth €50 is still missing." }, { wert: 80, text: "First we only want the prizes, not the loss yet. Count the 4 balls too: 4 × €10." }],
  sonst: "Work out each line: how many, and how much is each prize worth?", hilfen: ["1 flamingo: €50. 4 balls: 4 × €10 = €40.", "15 pens: 15 × €2 = €30. The losing tickets are worth €0.", "50 + 40 + 30 = 120."] });
szeneEnde();
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−×÷=]) (?=[\d?€])/g, "\u00a0$1\u00a0").replace(/(\d) (?=%|€)/g, "$1\u00a0").replace(/(\d) times/g, "$1\u00a0times"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachAntwort("a-gedaechtnis", { satz: "“No memory. That’s how it is with me and my glasses.”" });
nachHilfe("a-r5", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“54%. I had already made room at home.”" });
starten();

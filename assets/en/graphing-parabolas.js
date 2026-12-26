/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const OR = "var(--klein)", LI = "var(--z)", BL = "var(--gross)", GR = "var(--gut)", TX = "var(--text)";
const gross = (p, t, kl = "", anker = "middle", px = 38) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };
const nw = t => `<span class="nowrap">${t}</span>`, mi = n => zahl(n);
const pm = n => n > 0 ? ` + ${n}` : n < 0 ? ` − ${-n}` : "";
const kl = d => d ? `(x${pm(-d)})²` : "x²";
const gl = (d, e, vor = "") => `y = ${vor}${kl(d)}${pm(e)}`;
function koord(svg, o) {
  const [x0, x1] = o.x, [y0, y1] = o.y, li = x0 < 0 ? 26 : 64, re = 58, ob = 58, un = y0 < 0 ? 26 : 56;
  const u = Math.min((720 - li - re) / (x1 - x0), o.u || 88), X0 = li + (720 - li - re - u * (x1 - x0)) / 2 - x0 * u, Y0 = ob + y1 * u, H = ob + (y1 - y0) * u + un, P = (a, b) => [X0 + a * u, Y0 - b * u];
  svg.setAttribute("viewBox", `0 0 720 ${H.toFixed(0)}`); svg.replaceChildren(); svg._k = { X0, Y0, u, x0, x1, y0, y1 };
  const add = e => (svg.append(e), e), gi = { stroke: "var(--linie)", "stroke-width": 2 };
  for (let i = x0; i <= x1; i++) add(linie(P(i, y0), P(i, y1), gi));
  if (!o.skizze) for (let j = y0; j <= y1; j++) add(linie(P(x0, j), P(x1, j), gi));
  o.vor?.(add, P);
  const a = { stroke: TX, "stroke-width": 4 }, xe = P(x1, 0)[0], ye = P(0, y1)[1];
  add(linie(P(x0, 0), [xe + 24, Y0], a)); add(linie(P(0, y0), [X0, ye - 20], a));
  add(el("path", { d: `M${xe + 36} ${Y0}l-18 -10v20zM${X0} ${ye - 32}l-10 18h20z`, fill: TX }));
  add(schrift([xe + 42, Y0 + 30], "x")); add(schrift([X0 + 26, 24], "y"));
  if (o.achse != null) { add(linie(P(o.achse, y0), P(o.achse, y1), { stroke: GR, "stroke-width": 5, "stroke-dasharray": "14 12" })); }
  for (const k of o.kurven || []) {
    const { d = 0, e = 0, a: w = 1, farbe = BL } = k, grenze = w > 0 ? y1 + .3 : y0 - .3, r = Math.sqrt(Math.max(0, (grenze - e) / w)), l = Math.max(x0 - .3, d - r, k.von ?? -99), z = Math.min(x1 + .3, d + r, k.bis ?? 99), q = [];
    for (let i = 0; i <= 90; i++) { const x = l + (z - l) * i / 90; q.push(P(x, w * (x - d) ** 2 + e)); }
    add(el("polyline", { points: punkte(q), fill: "none", stroke: farbe, "stroke-width": k.breite || (k.strich ? 9 : 6), "stroke-linecap": "round", "stroke-linejoin": "round", ...(k.strich ? { "stroke-dasharray": "2 16" } : {}) }));
  }
  for (const [ax, ay, bx, by, t, k = "t-klein"] of o.wege || []) {
    const A = P(ax, ay), B = P(bx, by), f = k === "t-z" ? LI : k === "t-klein" ? OR : TX, s = { stroke: f, "stroke-width": 7 }, w = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
    add(linie(A, B, s)); add(el("path", { d: "M0 0l-20 -12v24z", fill: f, transform: `translate(${B[0]} ${B[1]}) rotate(${w})` }));
    if (t) add(ay === by ? schrift([(A[0] + B[0]) / 2, A[1] + 28], t, k) : schrift([B[0] + (bx < (o.mitte ?? -99) ? -16 : 16), (A[1] + B[1]) / 2], t, k, bx < (o.mitte ?? -99) ? "end" : "start"));
  }
  for (let i = x0; i <= x1; i++) if (i) add(schrift([P(i, 0)[0], Y0 + (o.zahlenOben ? -26 : 28)], mi(i)));
  if (!o.skizze) for (let j = y0; j <= y1; j++) if (j) add(schrift([X0 + (o.zahlenRechts ? 14 : -14), P(0, j)[1] + 2], mi(j), "", o.zahlenRechts ? "start" : "end"));
  add(schrift([X0 + (o.zahlenRechts ? 14 : -14), Y0 + 28], "0", "", o.zahlenRechts ? "start" : "end"));
  if (o.marke) { const [x, y] = o.marke, s = { stroke: LI, "stroke-width": 5, "stroke-dasharray": "3 11" }; add(linie(P(x, 0), P(x, y), s)); add(linie(P(0, y), P(x, y), s)); add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 14, fill: LI })); }
  for (const [x, y, t, f = TX, dx = 20, dy = 26] of o.punkte || []) { add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 11, fill: f })); if (t) { const e = schrift([P(x, y)[0] + dx, P(x, y)[1] + dy], t, "", dx < 0 ? "end" : dx ? "start" : "middle"); e.style.fill = f; add(e); } }
  o.nach?.(add, P);
}
const laeufe = new Map(), halt = svg => laeufe.set(svg, (laeufe.get(svg) || 0) + 1);
function nochmal(svg, f) {
  const r = svg.closest(".rahmen"); let b = r.querySelector(".wieder");
  if (!b) { r.classList.add("mit-ecke"); r.insertAdjacentHTML("beforeend", `<div class="ecke wieder"><button type="button" class="rund" aria-label="Bewegung noch mal ansehen" title="Noch mal ansehen">${symbol("arrow-clockwise")}</button></div>`); b = r.querySelector(".wieder"); }
  b.hidden = ruhig; b.firstChild.onclick = f;
}
function bewegung(svg, ms, zeichne) {
  const los = () => { halt(svg); const n = laeufe.get(svg); if (ruhig) return zeichne(ms); zeichne(0);
    const t0 = performance.now();
    (function s(t) { if (laeufe.get(svg) !== n) return; const z = Math.min(Math.max(t - t0, 0), ms); zeichne(z); if (z < ms) requestAnimationFrame(s); })(t0); };
  if (svg.closest("[data-aufgabe]")) svg.closest(".rahmen").classList.add("klebt");
  if (!svg.closest(".wechsel")) nochmal(svg, los); los();
}
const stufe = (t, a, b) => { const u = Math.min(Math.max((t - a) / (b - a), 0), 1); return u * u * (3 - 2 * u); };
const blink = (t, a) => t > a && t < a + 900 ? Math.abs(Math.sin((t - a) / 900 * Math.PI * 2)) : 0;
function name(add, svg, text, ziel, u, farbe = TX, anker = "start", px) {
  if (!u) return; const k = svg._k, m = [(k ? k.X0 + (k.x0 + k.x1) / 2 * k.u : 360), (k ? k.Y0 - (k.y0 + k.y1) / 2 * k.u : 150)], e = schrift([m[0] + (ziel[0] - m[0]) * u, m[1] + (ziel[1] - m[1]) * u], text, "", anker);
  e.style.fill = farbe; if (px) e.style.fontSize = px + "px"; e.style.opacity = Math.min(1, u * 4); add(e);
}
const punkt = (add, q, farbe, mehr = 0) => add(el("circle", { cx: q[0], cy: q[1], r: 11 + 12 * mehr, fill: farbe }));
function strecke(add, A, B, farbe, u = 1) {
  if (u <= .02) return; const C = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], w = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
  add(linie(A, C, { stroke: farbe, "stroke-width": 7 })); add(el("path", { d: "M2 0l-20 -12v24z", fill: farbe, transform: `translate(${C[0]} ${C[1]}) rotate(${w})` }));
}
function wandern(svg, o, d, e, { a = 1, text = `V(${zahl(d)}, ${zahl(e)})`, dt = zahl(d), et = zahl(e), mehr } = {}) {
  bewegung(svg, 4300, t => { const u = stufe(t, 500, 1700), v = stufe(t, 1900, 3100), b = blink(t, 3400);
    koord(svg, { ...o, punkte: [], kurven: [{ a, farbe: "var(--leise)", strich: true, breite: 5 }, { d: d * u, e: e * v, a, breite: 6 + 6 * b }], nach: (add, P) => {
      strecke(add, P(0, 0), P(d, 0), LI, u); strecke(add, P(d, 0), P(d, e), OR, v);
      if (u === 1 && d) { const q = schrift([P(d / 2, 0)[0], P(0, 0)[1] - 26], dt, "t-z"); add(q); } if (v === 1 && Math.abs(e) > 1) add(schrift([P(d, 0)[0] + (d < 0 ? -18 : 18), P(0, e / 2)[1]], et, "t-klein", d < 0 ? "end" : "start"));
      punkt(add, P(d * u, e * v), TX, b); if (text) name(add, svg, text, a > 0 && e > 0 ? [P(d, 0)[0] + (d < 0 ? -16 : 16), P(0, e)[1] + 28] : [P(d, 0)[0], P(0, e)[1] + (a < 0 ? -36 : 38)], stufe(t, 3000, 3600), TX, a > 0 && e > 0 ? d < 0 ? "end" : "start" : "middle"); mehr?.(add, P, t); } }); });
}
function karte(svg, zeilen) {
  const H = 60 + zeilen.length * 72; svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren();
  svg.append(el("rect", { x: 40, y: 12, width: 640, height: H - 24, rx: 16, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 4 }));
  zeilen.forEach(([t, k = "", px = 48], i) => svg.append(gross([360, 68 + i * 72], t, k, "middle", px)));
}
function tabelle(svg, kopf, xs, ys, { an = [], blinken = 0, boegen = 0 } = {}) {
  const L = 150, w = (708 - L) / xs.length; svg.setAttribute("viewBox", "0 0 720 " + (boegen ? 262 : 180)); svg.replaceChildren(); const add = e => svg.append(e);
  for (const [i, y] of [[0, 12], [1, 90]]) {
    add(el("rect", { x: 8, y, width: 700, height: 78, fill: i ? "none" : "var(--tipp)", stroke: "var(--leise)", "stroke-width": 3 })); add(gross([8 + (L - 8) / 2, y + 40], kopf[i], "", "middle", 36));
    [xs, ys][i].forEach((v, j) => { add(linie([L + j * w, y], [L + j * w, y + 78], { stroke: "var(--leise)", "stroke-width": 3 })); add(gross([L + (j + .5) * w, y + 40], typeof v === "number" ? mi(v) : v, i ? v === "?" ? "t-z" : "t-gross" : "", "middle", 36)); });
  }
  for (const j of an) add(el("rect", { x: L + j * w + 3, y: 93, width: w - 6, height: 72, fill: "none", stroke: LI, "stroke-width": 6 + 8 * blinken }));
  if (boegen === 1) { const [a, b] = an.map(j => L + (j + .5) * w); add(el("path", { d: `M${a} 174Q${(a + b) / 2} 236 ${b} 174`, fill: "none", stroke: LI, "stroke-width": 5 })); add(schrift([(a + b) / 2, 236], "same", "t-z")); }
}
function tippen(ziel, svg, basis, schritte) {
  let n = 0, cur = null, stufe = 0, versuche = 0, zu = false;
  const zeichne = () => (halt(svg), koord(svg, { ...basis, ...schritte[n].bild, marke: cur }));
  ziel.innerHTML = `<div class="aufgabe"><p></p><div class="knoepfe"><button type="button" class="haupt">${symbol("check")} Check</button><button type="button" class="hilfe">${symbol("lightbulb")} <span>Help me</span></button></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), pr = box.querySelector(".haupt");
  const zeig = (t, art) => { aus.className = "antwort " + art; aus.innerHTML = t; inSicht(aus); }, hilfe = () => schritte[n].hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, schritte[n].hilfen.length); if (stufe === schritte[n].hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  const start = () => { box.querySelector("p").innerHTML = (schritte.length > 1 ? `Step ${n + 1} of ${schritte.length}: ` : "") + schritte[n].frage; stufe = versuche = 0; h.hidden = false; h.lastChild.textContent = "Help me"; zeichne(); schritte[n].anfang?.(); };
  h.onclick = () => { mehr(); zeig(hilfe(), "hinweis"); };
  svg.classList.add("tippbar"); svg.tabIndex = 0;
  const setz = (x, y) => { const k = svg._k; cur = [Math.max(k.x0, Math.min(k.x1, x)) + 0, Math.max(k.y0, Math.min(k.y1, y)) + 0]; zeichne(); };
  svg.addEventListener("click", e => { if (zu) return; const r = svg.getBoundingClientRect(), s = 720 / r.width, k = svg._k; setz(Math.round(((e.clientX - r.left) * s - k.X0) / k.u), Math.round((k.Y0 - (e.clientY - r.top) * s) / k.u)); });
  svg.addEventListener("keydown", e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (zu) return; if (e.key === "Enter") return pr.click(); if (!d) return; e.preventDefault(); setz((cur?.[0] ?? 0) + d[0], (cur?.[1] ?? 0) + d[1]); });
  pr.onclick = () => {
    if (!cur) return zeig("<p>First tap a spot in the picture where two lines cross.</p>", "hinweis");
    const s = schritte[n], [x, y] = cur;
    if (x === s.soll[0] && y === s.soll[1]) {
      cur = null; n++;
      if (n < schritte.length) { start(); return zeig(`<p><strong>Correct.</strong> ${s.ok}</p>`, "ok"); }
      zu = true; box.classList.add("geloest"); pr.parentNode.hidden = true; svg.classList.remove("tippbar"); svg.removeAttribute("tabindex"); if (s.schluss) s.schluss(); else koord(svg, { ...basis, ...s.nachher });
      zeig(`<p><strong>Correct.</strong> ${s.ok}</p>`, "ok"); geloest(ziel, aus); return;
    }
    versuche++; const f = s.fehler.find(q => q[0] === x && q[1] === y); let t = `<p>${f ? f[2] : typeof s.sonst === "function" ? s.sonst(x, y) : s.sonst}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Let’s go through it together:</strong></p>" + hilfe(); }
    zeig(t, "hinweis");
  };
  start();
}
function schieben(id, { ziele, bild, gleichung, text, passt, wertVon = v => v, fertig }) {
  const r = $("r-" + id), aus = $("t-" + id); let n = 0;
  const v = () => wertVon(+r.value), z = () => ziele[Math.min(n, ziele.length - 1)];
  const malen = () => { halt($("v1")); halt($("v2")); halt($("s1")); bild(v(), z()); $("g-" + id).textContent = gleichung(v()); r.setAttribute("aria-valuetext", gleichung(v())); };
  r.oninput = () => { malen(); if (n < ziele.length) { aus.className = "meldung"; aus.textContent = text(v(), z()); } };
  r.onchange = () => {
    if (n >= ziele.length || v() !== z()) return;
    aus.className = "meldung gut"; aus.innerHTML = passt[n];
    if (n + 1 === ziele.length) { n++; fertig(); return inSicht(aus); }
    r.disabled = true; const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = "Now the second parabola";
    b.onclick = () => { n++; r.disabled = false; malen(); aus.className = "meldung"; aus.textContent = "Slide the blue parabola onto the dotted one again."; r.focus({ preventScroll: true }); };
    aus.append(b); inSicht(aus);
  };
  malen(); aus.textContent = "The parabolas don’t match yet.";
}
const M = 98, SX = x => 72 + x * M, SY = y => 566 - y * M, hoehe = x => 5 - (x - 2) ** 2;
const KORB = '<path d="M-36 0L-27 92H27L36 0Z" fill="#9aa3b0" stroke="#4a5260" stroke-width="5" stroke-linejoin="round"/><path d="M-20 6l5 80M0 6v80M20 6l-5 80M-33 26h66M-31 48h62M-29 70h58" stroke="#4a5260" stroke-width="3" fill="none"/><path d="M-38 0h76" stroke="#4a5260" stroke-width="8"/>';
function wurfszene(svg, { ball = [], spur = 0, von = 0, kx = 2, kopf = 0, kipp = 0, prof = true, korb = true, nach, vor }) {
  svg.setAttribute("viewBox", "0 0 720 668"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: 668, fill: "#cdeafc" })); add(el("rect", { y: SY(0), width: 720, height: 110, fill: "#8cc36c" }));
  add(el("path", { d: "M690 566V320H730V566Z", fill: "#c4785a" })); add(el("path", { d: "M690 361h30M690 402h30M690 443h30M690 484h30M690 525h30M706 320v41M700 361v41M712 402v41M700 443v41M712 484v41M700 525v41", stroke: "#8f4d35", "stroke-width": 3 }));
  vor?.(add);
  if (spur > von) { const q = []; for (let i = 0; i <= 60; i++) { const x = von + (spur - von) * i / 60; q.push([SX(x), SY(hoehe(x))]); } add(el("polyline", { points: punkte(q), fill: "none", stroke: "#1259a8", "stroke-width": 6, "stroke-linecap": "round" })); }
  const b = ([x, y]) => add(el("g", { transform: `translate(${SX(x)} ${SY(y)}) rotate(${x * 70})` })).innerHTML = '<circle r="21" fill="#e8781e" stroke="#24221f" stroke-width="3.5"/><path d="M-21 0H21M0-21V21M-14-15Q0 0-14 15M14-15Q0 0 14 15" fill="none" stroke="#24221f" stroke-width="2.5"/>';
  ball.forEach(b);
  add(el("path", { d: `M${SX(0) - 34} 556L${SX(0) - 24} ${SY(1) - 2}h48L${SX(0) + 26} 556Z`, fill: "#3d4a63", stroke: "#24221f", "stroke-width": 4, "stroke-linejoin": "round" }));
  add(el("path", { d: `M${SX(0) - 24} ${SY(1)}h48`, stroke: "#f5b800", "stroke-width": 9, "stroke-linecap": "round" })); add(el("circle", { cx: SX(0) - 4, cy: 518, r: 11, fill: "#d6402b" }));
  for (const x of [-20, 16]) add(el("circle", { cx: SX(0) + x, cy: 554, r: 12, fill: "#24221f" }));
  if (prof && profAn) {
    const px = SX(kx) + 92, p = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${px} 566) rotate(${kipp}) scale(1.05)` })); p.innerHTML = profBild(!korb ? "steht" : !kopf ? ["steht", { arm: [107, 107], hand: "faust", ...(kx % 1 ? { schritt: -kx * 9 } : {}) }] : kopf < 1 ? "erschrickt" : ["steht", { arm: [78 + kipp * 3, 92], arm2: [62 - kipp * 3, 84] }]);
    if (korb) { const v = kopf, f = [-88, -94], z = [0, -88], g = el("g", { transform: `translate(${f[0] + (z[0] - f[0]) * v} ${f[1] + (z[1] - f[1]) * v - 260 * v * (1 - v)}) rotate(${180 * v})` }); g.innerHTML = KORB; p.append(g); if (v === 1) p.append(p.querySelector(".arm")); }
  } else if (korb) add(el("g", { transform: `translate(${SX(kx)} ${SY(1)})` })).innerHTML = KORB;
  const w = { stroke: "#24221f", "stroke-width": 3 }; add(linie([SX(0), 600], [SX(6), 600], w));
  for (let i = 0; i <= 6; i++) { add(linie([SX(i), 591], [SX(i), 609], w)); add(schrift([SX(i), 636], i === 6 ? "6 m" : i)); }
  nach?.(add);
}
const verlauf = (ms, f, alt) => new Promise(g => { if (ruhig) { f(1); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const sanft = u => u * u * (3 - 2 * u);
const FILMTEXT = "A kitchen with a tiled wall. A dumpling drops off a slide. At 1 tile across, it is 1 tile down. Professor Thumb thinks: twice as far across means twice as far down. He holds out a plate at 2 across and 2 down. There the dumpling is already lower, and it falls past the plate. Behind the counter, a dog catches all the dumplings. “2 down” is wrong: the dumpling falls faster and faster. 1 across, 1 down. And at 2 across: How far down is it there?";
function kachelwand(svg, a, fertig = false) {
  const U = 112, X = x => 190 + x * U, Y = y => 74 + y * U; svg.setAttribute("viewBox", "0 0 720 590"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e), W = "#1259a8", O = "#b84a00", F = "#8a1660";
  const text = (x, y, t, f, px = 36, anker = "middle") => { const e = add(gross([x, y], t, "", anker, px)); e.style.fill = f; e.style.stroke = "#fff"; return e; };
  add(el("rect", { width: 720, height: 590, fill: "#d3e3e7" })); for (let i = -1; i <= 4; i++) add(linie([X(i), 0], [X(i), 590], { stroke: "#94aeb6", "stroke-width": 3 })); for (let j = 0; j <= 4; j++) add(linie([0, Y(j)], [720, Y(j)], { stroke: "#94aeb6", "stroke-width": 3 }));
  add(el("path", { d: `M0 ${Y(0) - 26}Q70 ${Y(0) + 22} ${X(0)} ${Y(0) + 26}V${Y(0) + 48}Q60 ${Y(0) + 46} 0 ${Y(0)}Z`, fill: "#b98350", stroke: "#5e3413", "stroke-width": 4, "stroke-linejoin": "round" }));
  add(linie([X(2), Y(0)], [X(2), 580], { stroke: F, "stroke-width": 5, "stroke-dasharray": "14 12" }));
  const q = []; for (let i = 0; i <= 40; i++) { const x = a * i / 40; q.push([X(x), Y(x * x)]); } add(el("polyline", { points: punkte(q), fill: "none", stroke: W, "stroke-width": 7, "stroke-linecap": "round" }));
  add(linie([X(0), Y(0)], [X(1), Y(0)], { stroke: O, "stroke-width": 7 })); add(linie([X(1), Y(0)], [X(1), Y(1)], { stroke: W, "stroke-width": 7 })); text(X(.5), Y(0) - 30, "1 across", O); text(X(1) + 14, Y(.45), "1 down", W, 32, "start"); text(X(2), Y(0) - 30, "2 across", O);
  const k = add(el("g", { transform: `translate(${X(a)} ${Y(a * a)}) rotate(${a * 90})` })); k.innerHTML = '<circle r="25" fill="#ecd6a0" stroke="#8a6f3a" stroke-width="4"/><g fill="#5d8a3a"><circle cx="-9" cy="-9" r="3"/><circle cx="8" cy="-12" r="3"/><circle cx="12" cy="6" r="3"/><circle cx="-6" cy="11" r="3"/><circle cx="1" cy="0" r="3"/></g>';
  if (fertig) { const x = X(2) + 58, s = { stroke: W, "stroke-width": 6 }; add(linie([x, Y(0) + 4], [x, Y(4) - 4], s)); for (const j of [0, 1, 2, 3, 4]) add(linie([x - 13, Y(j)], [x + 13, Y(j)], s)); text(x + 26, Y(2.5), "4 down", W, 46, "start"); }
  else text(X(2) + 40, Y(3.05), "? down", F, 46, "start");
}
kachelwand($("l1"), 1); beimZeigen["wurf-1"] = einmal(filmBuehne($("wurf-1"), szeneFilm("parabeln-1", FILMTEXT)));
{ const ziel = $("a-film"); ziel.innerHTML = '<div class="aufgabe"><p>Guess first: How many tiles down is the dumpling when it is 2 tiles across?</p><div class="auswahl schaetzen"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), faellt = () => bewegung($("l1"), 2400, t => { const a = 1 + Math.min(1, Math.max(0, t - 400) / 1500); kachelwand($("l1"), a, a === 2); });
  [3, 4, 5, 6].forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; box.classList.add("geloest"); b.setAttribute("aria-pressed", "true"); b.classList.add("gewaehlt"); aus.className = "antwort ok";
      aus.innerHTML = `<p>You guessed ${n}. Look at the picture: at 2 across, it is <strong>4 down</strong>.${n === 4 ? " Good guess!" : ""} From 0 to 1 across, it falls 1 tile. From 1 to 2 across, it falls 3 tiles.</p>`; $("l1").setAttribute("aria-label", "Tiled wall with the path of the dumpling. At 1 tile across it is 1 tile down, and at 2 tiles across it is 4 tiles down."); geloest(ziel, aus); inSicht(aus); faellt(); }; }); }
const Q = (a, b, o) => tabelle($("q1"), ["x", "y = x²"], [-2, -1, 0, 1, 2, 3], [b, 1, 0, 1, 4, a], o);
const gleich = () => bewegung($("q1"), 6200, t => Q(9, 4, t < 3300 ? { an: [0, 4], blinken: blink(t, 300), boegen: t > 900 ? 1 : 2 } : { an: [1, 3], blinken: blink(t, 3400), boegen: t > 4000 ? 1 : 2 }));
Q("?", "?", { an: [5] }); aufgabe($("a-quad"), { offen: true, frage: "Step 1 of 2: Which number goes in the outlined box under the 3? Work out 3².", einheit: "", wert: 9, ok: "3 · 3 = 9.",
  fehler: [{ wert: 6, text: "6 is 3 · 2. But squared means the number times itself." }, { wert: 5, text: "You worked out 3 + 2. Squared means the number times itself." }], sonst: "Squared means: the number times itself.", hilfen: ["x² means x · x.", "Put in 3: 3 · 3 = 9."],
  dann: () => { Q(9, "?", { an: [0] }); aufgabe($("a-quad"), { frage: "<strong>Correct, 3² = 9.</strong> Step 2 of 2: Which number goes in the outlined box under the −2? Work out (−2)².", einheit: "", wert: 4, dann: gleich,
    ok: "(−2) · (−2) = 4. A negative times a negative is positive. That’s why −2 and 2 have the same number below them, and so do −1 and 1. On a calculator, you need the parentheses.",
    fehler: [{ wert: -4, text: "2 · 2 = 4 is right. But the minus sign shows up twice: (−2) · (−2). What is a negative times a negative?" }, { wert: 0, text: "You worked out −2 + 2. Squared means the number times itself." }], sonst: "Multiply the number by itself: (−2) · (−2).", hilfen: ["Write it as a multiplication: (−2) · (−2).", "A negative times a negative is positive.", "2 · 2 = 4. So (−2)² = 4."] }); $("a-quad").querySelector("input").focus({ preventScroll: true }); } });
tippen($("a-kurve"), $("q2"), { x: [-3, 3], y: [0, 5], punkte: [[-1, 1], [0, 0], [1, 1], [2, 4]], nach: (add, P) => add(el("circle", { cx: P(-2, 0)[0], cy: P(0, 0)[1] + 27, r: 27, fill: "none", stroke: LI, "stroke-width": 5 })) }, [{ frage: "The point for x = −2 is missing (purple circle). Tap that spot in the picture. Then press “Check.”", soll: [-2, 4],
  fehler: [[-2, 0, "x = −2 is right. Now y is missing. Work out (−2)² and go up that far."], [-2, 2, "x = −2 is right. But squared means the number times itself, (−2) · (−2)."], [2, 4, "That is the point for x = 2. We already have it. Negative 2 is to the left of 0."], [-3, 5, "You are at x = −3. We want x = −2."]],
  sonst: (x, y) => x !== -2 ? "First find −2 on the x-axis. It is to the left of 0." : "Work out y: (−2)² = (−2) · (−2). That is how far up it goes.",
  hilfen: ["Go 2 to the left on the x-axis.", "(−2)² = 4. From there, go 4 up and tap."],
  ok: "A curve like this is called a <strong>parabola</strong>. This one, y = x², is the simplest. It is the graph of the parent function, so we call it the <strong>parent parabola</strong>. The dumpling also falls along a parabola. For the dumpling we count downward, so its parabola is upside down.",
  schluss: () => bewegung($("q2"), 4400, t => { const b = blink(t, 3400); koord($("q2"), { x: [-3, 3], y: [0, 5], kurven: t > 300 ? [{ bis: -2.35 + 4.7 * stufe(t, 300, 2300), breite: 6 + 8 * b }] : [], punkte: [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]], nach: (add, P) => name(add, $("q2"), "Parent parabola", P(.92, .42), stufe(t, 2500, 3300), BL, "start", 30) }); }) }]);
const SA = { x: [-2, 4], y: [0, 7] }, SK = [{ d: 1, e: 2 }];
const symm = ({ bs = 1, ba = 1, am = 1, blS = 0, blA = 0, f = 0, zwei = 0, marke = null, P: mitP = true, neu = false }) => koord($("q3"), { ...SA, kurven: SK, marke, vor: (add, P) => {
    if (f > 0 && f < 1) { const c = Math.cos(Math.PI * f), [mx, u] = [P(1, 0)[0], P(0, 0)[1]], X = x => mx + (P(x, 0)[0] - mx) * c; add(el("polygon", { points: punkte([[mx, u], [X(4), u], [X(4), P(0, 7)[1]], [mx, P(0, 7)[1]]]), fill: GR, opacity: .16 })); }
  }, nach: (add, P) => {
    if (am) add(linie(P(1, 7), P(1, 7 - 7 * am), { stroke: GR, "stroke-width": 5 + 8 * blA, "stroke-dasharray": "14 12" }));
    if (f > 0 && f < 1) { const c = Math.cos(Math.PI * f), q = []; for (let i = 0; i <= 40; i++) { const x = i / 40 * 2.3; q.push(P(1 + x * c, x * x + 2)); } add(el("polyline", { points: punkte(q), fill: "none", stroke: GR, "stroke-width": 8, "stroke-linecap": "round" })); punkt(add, P(1 + 2 * c, 6), GR); }
    if (zwei) { strecke(add, P(1, 6), P(3 - .12, 6), LI, zwei); strecke(add, P(1, 6), P(-1 + .12, 6), LI, zwei); if (zwei === 1) for (const x of [1.95, .42]) add(schrift([P(x, 6)[0], P(0, 6)[1] - 26], "2", "t-z")); }
    punkt(add, P(1, 2), TX, blS); if (mitP) { punkt(add, P(3, 6), TX); add(schrift([P(3, 6)[0] + 22, P(3, 6)[1] + 26], "P", "", "start")); } if (neu) punkt(add, P(-1, 6), TX);
    name(add, $("q3"), "Vertex", P(1.2, 1.42), bs); name(add, $("q3"), "Axis of symmetry", P(1.15, .5), ba, GR);
  } });
tippen($("a-scheitel"), $("q3"), { ...SA, kurven: SK }, [
  { frage: "Tap the lowest point of the parabola. Then press “Check.”", soll: [1, 2], ok: "The lowest point (1, 2) is called the <strong>vertex</strong>. The vertical line through the vertex is called the <strong>axis of symmetry</strong>.",
    fehler: [[0, 3, "This is where the parabola crosses the y-axis. We want its lowest point."], [2, 1, "You switched the numbers. Tap right on the lowest point of the blue curve."], [1, 0, "You are on the x-axis. Go up until you hit the blue curve."]], sonst: "Look for the lowest point of the blue curve.", hilfen: ["Run your finger down along the blue curve until it starts going up again.", "It is at 1 to the right and 2 up."] },
  { frage: "P is on the parabola. On the left side, another point of the parabola is just as high as P. Tap it.", soll: [-1, 6], bild: { nach: (add, P) => { add(linie(P(1, 7), P(1, 0), { stroke: GR, "stroke-width": 5, "stroke-dasharray": "14 12" })); punkt(add, P(1, 2), TX); punkt(add, P(3, 6), TX); add(schrift([P(3, 6)[0] + 22, P(3, 6)[1] + 26], "P", "", "start")); add(schrift(P(1.2, 1.42), "Vertex", "", "start")); const s = schrift(P(1.15, .5), "Axis of symmetry", "", "start"); s.style.fill = GR; add(s); } },
    anfang: () => bewegung($("q3"), 4400, t => symm({ bs: stufe(t, 200, 1000), blS: blink(t, 1100), am: stufe(t, 1900, 2700), ba: stufe(t, 2700, 3400), blA: blink(t, 3450), P: t > 4200 })),
    ok: "Fold the page along the axis of symmetry: the two halves match up. <strong>Points at the same height are the same distance from the middle</strong>, here 2 to the right and 2 to the left.",
    fehler: [[-3, 6, "Count from the green line, not from the y-axis."], [-2, 6, "Count from the green line: How many squares is it to P?"], [3, 6, "That is P itself. We want the point on the left side."]], sonst: "It has to be on the blue curve and as high as P.", hilfen: ["P is 2 squares to the right of the green line.", "Stay at the height of P. From the green line, go 2 squares to the left."],
    schluss: () => bewegung($("q3"), 4600, t => symm({ f: stufe(t, 400, 2600), neu: true, zwei: stufe(t, 2900, 3900) })) }]);
const gestrichelt = o => ({ farbe: TX, strich: true, ...o });
schieben("e", { ziele: [3, -2], gleichung: v => v ? gl(0, v) : "y = x² + 0", bild: (v, z) => koord($("v1"), { x: [-3, 3], y: [-3, 6], u: 76, kurven: [gestrichelt({ e: z }), { e: v }], punkte: [[0, v, "", OR]] }),
  text: (v, z) => `Not yet. The dotted parabola is ${v < z ? "higher" : "lower"}.`,
  passt: ["You got it. + 3 means 3 up.", "That fits! − 2 means 2 down. The same number is added to every y, so the whole parabola shifts up or down."], fertig: () => { fertigMit($("hoch-1")); bewegung($("v1"), 3000, t => { const v = -2 * stufe(t, 500, 2300); koord($("v1"), { x: [-3, 3], y: [-3, 6], u: 76, kurven: [{ farbe: "var(--leise)", strich: true, breite: 5 }, { e: v }], nach: (add, P) => { for (const x of [-2, -1, 0, 1, 2]) strecke(add, P(x, x * x), P(x, x * x - 2), OR, v / -2); if (v === -2) add(schrift([P(0, -1)[0] + 18, P(0, -1)[1]], "− 2", "t-klein", "start")); } }); }); } });
schieben("d", { ziele: [2, -3], gleichung: v => v ? gl(v, 0) : "y = (x − 0)²", bild: (v, z) => koord($("v2"), { x: [-5, 4], y: [0, 5], kurven: [gestrichelt({ d: z }), { d: v }], punkte: [[v, 0, "", LI]] }),
  text: (v, z) => `Not yet. The dotted parabola is farther to the ${v < z ? "right" : "left"}.`,
  passt: ["You got it. Read the equation above the slider: Which way did the parabola move, and which sign is inside the parentheses?", "That fits! Compare the sign inside the parentheses with the direction once more. Then answer the question."],
  fertig: () => { auswahl($("a-rechts"), { dann: () => { $("g-d").textContent = gl(4, 0); wandern($("v2"), { x: [-3, 6], y: [0, 5] }, 4, 0, { text: "", dt: "4 to the right" }); }, frage: "The parent parabola is shifted 4 to the right. What is its equation?", antworten: [
    ["y = (x + 4)²", false, "Plus looks like it means right, but here it means left. Move the slider to the right and read the equation."], ["y = (x − 4)²", true, "Inside the parentheses it is the opposite of what you might think: minus shifts right, plus shifts left."], ["y = x² + 4", false, "Without parentheses, the 4 shifts it up."], ["y = x² − 4", false, "Without parentheses, the 4 shifts it down."]] }); inSicht($("a-rechts")); } });
karte($("v3"), [["( ? − 3 )² = 0", "", 64]]);
aufgabe($("a-null"), { frage: "Which number has to replace ? inside the parentheses to get 0?", einheit: "", wert: 3, dann: () => bewegung($("v3"), 4000, t => koord($("v3"), { x: [-1, 6], y: [0, 5], kurven: t > 300 ? [{ d: 3, bis: .65 + 4.7 * stufe(t, 300, 2000) }] : [], nach: (add, P) => { if (t > 2100) punkt(add, P(3, 0), LI, blink(t, 3000)); if (t > 2100) { name(add, $("v3"), "lowest point", P(3, 3), stufe(t, 2100, 2900), LI, "middle", 30); name(add, $("v3"), "x = 3", P(3, 2.3), stufe(t, 2100, 2900), LI, "middle", 30); } } })),
  ok: "3 − 3 = 0. A square is never less than 0. So y = 0 is the lowest point of the parabola, and it is at x = 3. That’s why the vertex is on the right, even though there is a minus sign inside the parentheses.",
  fehler: [{ wert: -3, text: "−3 − 3 is −6. Squared, that would be 36. Inside the parentheses you need 0." }, { wert: 0, text: "0 − 3 is −3. Squared, that would be 9. Inside the parentheses you need 0." }], sonst: "Only 0 · 0 gives 0. So the parentheses have to come to 0.", hilfen: ["Only 0² is 0. So the parentheses must equal 0.", "Which number minus 3 is 0?", "3 − 3 = 0."] });
beimZeigen["form-1"] = einmal(() => wandern($("f1"), { x: [-5, 2], y: [-5, 1], u: 80, zahlenOben: true, zahlenRechts: true }, -2, -3, { dt: "", mehr: (add, P, t) => { if (t > 1700) add(schrift([P(-1, 0)[0], P(0, .85)[1]], "−2", "t-z")); const e = gross([P(-4.95, 0)[0], P(0, -4.55)[1]], "y = (x + 2)² − 3", "", "start", 30); e.style.fill = BL; add(e); } }));
$("heft-s").innerHTML = heftSchritte([["Copy the equation.", "y = (x + 2)² − 3"], ["Vertex form has x − h inside the parentheses. So write the plus as subtracting a negative number.", "x + 2 = x − (−2)"], ["Read off h: 2 to the left. So the sign inside the parentheses flips.", '<span class="t2">h = −2</span>'], ["Look after the parentheses. It says − 3, which means 3 down. This sign stays.", '<span class="t1">k = −3</span>'], ["Write down the vertex, h first, then k.", 'V(<span class="t2">−2</span>, <span class="t1">−3</span>)']]);
const FORM = { x: [-4, 3], y: [-1, 5] };
tippen($("a-form"), $("f2"), FORM, [
  { frage: `Where is the vertex of ${nw("y = (x − 2)² + 1")}? Tap the spot and press “Check.”`, soll: [2, 1], ok: "− 2 inside the parentheses: 2 to the right. + 1 after them: 1 up. The vertex is (2, 1).",
    fehler: [[-2, 1, "Inside the parentheses it is the other way around: minus means to the right."], [1, 2, "You switched the two numbers. The number inside the parentheses goes right or left, and the number after them goes up or down."], [2, -1, "2 to the right is correct. But after the parentheses it says + 1, so go up."]], sonst: "The number inside the parentheses shifts right or left, and the number after them shifts up or down.", hilfen: ["It says − 2 inside the parentheses: from 0, go 2 to the right.", "After them it says + 1: from there, go 1 up."] },
  { frage: `Where is the vertex of ${nw("y = (x + 1)² + 3")}?`, soll: [-1, 3], ok: "+ 1 inside the parentheses: 1 to the left. + 3 after them: 3 up. The vertex is (−1, 3).", schluss: () => wandern($("f2"), { ...FORM, y: [-1, 6], u: 80 }, -1, 3, { dt: "−1", et: "+ 3" }),
    fehler: [[1, 3, "Inside the parentheses it is the other way around: plus means to the left."], [3, 1, "You switched the two numbers. Look inside the parentheses first."], [3, -1, "You switched the two numbers. Look inside the parentheses first."], [-3, 1, "You switched the two numbers. Look inside the parentheses first."]], sonst: "The number inside the parentheses shifts right or left, and the number after them shifts up or down.", hilfen: ["It says + 1 inside the parentheses: from 0, go 1 to the left.", "After them it says + 3: from there, go 3 up."] }]);
koord($("f3"), { x: [-4, 5], y: [-2, 4], kurven: [{ d: 3, e: -1 }], punkte: [[3, -1, "V", TX, 0, 30]] });
auswahl($("a-bild"), { dann: () => wandern($("f3"), { x: [-4, 5], y: [-2, 4] }, 3, -1), frage: "Which equation belongs to this parabola?", antworten: [
  ["y = (x + 3)² − 1", false, "− 1 is right. But + 3 inside the parentheses shifts to the left. This parabola is on the right."], ["y = (x + 1)² + 3", false, "The numbers are switched here. Inside the parentheses goes how far it moves right or left."], ["y = (x − 3)² − 1", true, `The vertex is ${nw("(3, −1)")}: 3 to the right gives − 3 inside the parentheses, and 1 down gives − 1 after them.`], ["y = (x − 3)² + 1", false, "The parentheses are right. But is the vertex above or below the x-axis?"]] });
koord($("p1"), { x: [-2, 5], y: [-1, 12], u: 60, kurven: [{ d: 1, e: 2 }], punkte: [[4, 11, "(4, 11)", OR, -22, -2]] });
$("heft-p").innerHTML = heftSchritte([["The point (4, 11) says: x is 4 and y is 11. First put x = 4 into the equation.", "y = (4 − 1)² + 2"], ["Work out the parentheses.", "y = 3² + 2"], ["Work out the square, then add.", "y = 9 + 2 = 11"], ["Compare with the y of the point.", "11 = 11 ✓"], ["Write your answer as a sentence.", '<span style="white-space:normal">The point (4, 11) is on the parabola.</span>']]);
const PB = { x: [-3, 4], y: [-3, 8], u: 66 };
koord($("p2"), { ...PB, punkte: [[3, 6, "(3, 6)", OR]] });
const daneben = () => bewegung($("p2"), 3900, t => koord($("p2"), { ...PB, kurven: t > 300 ? [{ e: -2, bis: -3.2 + 6.4 * stufe(t, 300, 2300) }] : [], punkte: [[3, 6, "(3, 6)", OR]], nach: (add, P) => { if (t > 2400) { punkt(add, P(3, 7), BL, blink(t, 2900)); name(add, $("p2"), "(3, 7)", [P(3, 7)[0] - 24, P(3, 7)[1] - 8], stufe(t, 2400, 2900), BL, "end"); } } }));
aufgabe($("a-punkt"), { offen: true, frage: `Step 1 of 2: Put x = 3 into ${nw("y = x² − 2")}. What is y?`, einheit: "", wert: 7, ok: "3² − 2 = 9 − 2 = 7.",
  fehler: [{ wert: 4, text: "You worked out 3 · 2. But 3² is 3 · 3." }, { wert: 9, text: "3² = 9 is right. You still need to subtract 2." }, { wert: 1, text: "You did 3 − 2 first. There are no parentheses here: square first, then subtract 2." }, { wert: 11, text: "It says − 2 at the end, not + 2." }, { wert: 6, text: "6 is the y of the point. Work out which y the equation gives for x = 3." }], sonst: "First 3 · 3, then subtract 2.", hilfen: ["Put in 3 for x: y = 3² − 2.", "3² = 3 · 3 = 9.", "9 − 2 = 7."],
  dann: () => auswahl($("a-punkt"), { frage: `<strong>Correct, at x = 3, y = 7.</strong> Step 2 of 2: Is the point (3, 6) on the parabola ${nw("y = x² − 2")}?`, dann: daneben, antworten: [["Yes", false, "Compare: the y you worked out is 7. What is the y of the point (3, 6)?"], ["No", true, "At x = 3, the parabola is at y = 7. The point (3, 6) is just below it."]] }) });
beimZeigen["zeichnen-1"] = einmal(() => bewegung($("z1"), 7600, t => koord($("z1"), { x: [0, 6], y: [0, 6], u: 92, kurven: t > 5400 ? [{ d: 3, e: 1, bis: .6 + 4.8 * stufe(t, 5400, 7200) }] : [], nach: (add, P) => {
  const weg = (n, h, f, tief, a) => { for (const s of [1, -1]) { const p = (x, y) => { const q = P(x, y); return [q[0], q[1] + tief]; }, x = 3 + s * n, sx = stufe(t, a, a + 700), sy = stufe(t, a + 700, a + 1500); strecke(add, p(3, 1), p(x, 1), f, sx); if (sy) strecke(add, p(x, 1), P(x, 1 + h - .1), f, sy); const kl = n === 2 ? "t-z" : "t-klein";
    if (sx === 1) add(schrift([P(3 + s * (n - .5), 0)[0], P(0, 1)[1] + 32], n, kl)); if (sy === 1) { add(schrift([P(x, 0)[0] + s * 20, P(0, 1 + h / 2)[1]], h, kl, s > 0 ? "start" : "end")); punkt(add, P(x, 1 + h), TX, blink(t, a + 1500)); } } };
  weg(2, 4, LI, 9, 3000); weg(1, 1, OR, 0, 700); punkt(add, P(3, 1), TX, blink(t, 0)); add(schrift([P(3, 0)[0], P(0, 1)[1] + 36], "V")); } })));
$("heft-z").innerHTML = heftSchritte([["Read off the vertex and put a point there.", "V(3, 1)"], ["From the vertex, go 1 over and 1 up. Once to the right, once to the left.", "(4, 2) and (2, 2)"], ["Go back to the vertex. Now go 2 over and 4 up, because 2² = 4. Right and left.", "(5, 5) and (1, 5)"], ["Connect the points freehand with a smooth curve. The bottom is round, not pointed.", "y = (x − 3)² + 1"]]);
const Z0 = [1, -2, "V", TX, 0, 32];
tippen($("a-zeichnen"), $("z2"), { x: [-3, 4], y: [-3, 4] }, [
  { frage: "Tap the vertex. Then press “Check.”", soll: [1, -2], ok: "The vertex is (1, −2). This is where you start.", fehler: [[-1, -2, "Inside the parentheses it is the other way around: minus means to the right."], [-2, 1, "You switched the two numbers. Look inside the parentheses first."], [-2, -1, "You switched the two numbers. Look inside the parentheses first."], [1, 2, "1 to the right is correct. After the parentheses it says − 2, so go down."]], sonst: "The number inside the parentheses shifts right or left, and the number after them shifts up or down.", hilfen: ["It says − 1 inside the parentheses: from 0, go 1 to the right.", "After them it says − 2: from there, go 2 down."] },
  { frage: "From the vertex V, go 1 to the right. Where is the point of the parabola there? Tap it.", soll: [2, -1], bild: { punkte: [Z0] }, ok: "1 over, 1 up.", fehler: [[2, -2, "1 to the right is correct. But the parabola is already going up there. How far?"], [2, 0, "You went 2 up. 1² = 1, so only go 1 up."], [1, 1, "Start at the vertex V, not at 0."], [1, 0, "Start at the vertex V, not at 0."]], sonst: "Start at V. Go 1 to the right. 1² tells you how far up it goes.", hilfen: ["Start at V and go 1 to the right.", "1² = 1. Go 1 up and tap."] },
  { frage: "From the vertex V, go 2 to the left. Where is the point of the parabola there? Tap it.", soll: [-1, 2], bild: { punkte: [Z0, [2, -1]] }, ok: "2 over, 4 up. Symmetry gives you the rest. Now draw the parabola on paper, too.", schluss: () => bewegung($("z2"), 3000, t => koord($("z2"), { x: [-3, 4], y: [-3, 4], kurven: t > 1300 ? [{ d: 1, e: -2, bis: -1.5 + 5 * stufe(t, 1300, 2900) }] : [], punkte: [Z0, [2, -1], [-1, 2], ...(t > 500 ? [[0, -1]] : []), ...(t > 900 ? [[3, 2]] : [])] })),
    fehler: [[-1, 0, "You went 2 up. But it is 2², which is 2 · 2."], [-1, -2, "2 to the left is correct. Now you still have to go up: 2²."], [0, 3, "You started from the last point. Always go back to the vertex V."], [3, 2, "That point is on the parabola, but to the right of V. Go to the left."], [-1, -1, "You went 1 up. At 2 over, it is 2², which is 2 · 2."], [0, -1, "You only went 1 to the left. We want the point 2 to the left."]], sonst: "Start at V. Go 2 to the left. 2² tells you how far up it goes.", hilfen: ["Start at V and go 2 to the left.", "2² = 4. Go 4 up and tap."] }]);
const AW = [-2, -1, -.5, .5, 1, 2], vorA = a => a === .5 ? "½ · " : a === -.5 ? "−½ · " : mi(a) + " · ";
schieben("a", { ziele: [2, -.5], wertVon: i => AW[i], gleichung: a => gl(0, 0, vorA(a)), bild: (a, z) => koord($("s1"), { x: [-3, 3], y: [-5, 5], u: 70, kurven: [gestrichelt({ a: z }), { a }] }),
  text: (a, z) => a * z < 0 ? `Not yet. The dotted parabola opens ${z > 0 ? "up" : "down"}.` : `Not yet. The dotted parabola is ${Math.abs(a) < Math.abs(z) ? "narrower" : "wider"}.`,
  passt: ["You got it. With 2, every y is twice as big. That’s why the parabola is narrower.", "That fits! With ½ it gets wider, and the minus sign flips it to open down."], fertig: () => { $("a-merke").hidden = false; fertigMit($("form-a"));
    bewegung($("s1"), 5200, t => { const a = 1 - .5 * stufe(t, 500, 1900) - stufe(t, 2600, 4200), g = t >= 4200; koord($("s1"), { x: [-3, 3], y: [-5, 5], u: 70, kurven: [{ farbe: "var(--leise)", strich: true, breite: 5 }, { a: Math.abs(a) < .001 ? .001 : a }], nach: (add, P) => { const s = gross([P(-3, 0)[0], P(0, g ? 2.4 : -3.5)[1]], t < 500 ? "a = 1" : t < 1900 ? "" : t < 2600 ? "a = ½" : g ? "a = −½" : "", "", "start", 30); s.style.fill = BL; add(s); if (g) punkt(add, P(0, 0), TX, blink(t, 4250)); } }); }); } });
const MT = (v, b = null) => tabelle($("s2"), ["x", "y = −x²"], [0, 1, 2, 3], [0, -1, -4, v], { an: [3], blinken: b, boegen: b === null ? 0 : 2 });
MT("?"); aufgabe($("a-minus"), { frage: "Which number goes in the outlined box under the 3? Work out −3².", einheit: "", wert: -9, dann: () => bewegung($("s2"), 4200, t => MT(t < 2700 ? "−3²" : -9, blink(t, 2800))), ok: "3² = 9, with the minus sign in front: −9. The minus sign is squared too only when it is inside the parentheses: (−3)² = 9.",
  fehler: [{ wert: 9, text: "You squared the minus sign too. But there are no parentheses here. Work out 3² first, then put the minus sign in front." }, { wert: -6, text: "You worked out 3 · 2. But 3² is 3 · 3." }, { wert: 6, text: "3² is 3 · 3, not 3 · 2. And there is still a minus sign in front." }], sonst: "First 3², then the minus sign in front.", hilfen: ["Leave the minus sign off at first: 3² = 3 · 3 = 9.", "Now put the minus sign in front: −9."] });
const balle = (add, P, x, y) => { const q = P(x, y); add(el("circle", { cx: q[0], cy: q[1], r: 20, fill: "#e8781e", stroke: "#24221f", "stroke-width": 3 })); };
koord($("w1"), { x: [0, 6], y: [0, 6], kurven: [{ d: 3, e: 5, a: -1, von: 1, bis: 3 + Math.sqrt(5) }], nach: (add, P) => balle(add, P, 3, 5) });
auswahl($("a-wurf"), { dann: () => wandern($("w1"), { x: [-1, 6], y: [-1, 6] }, 3, 5, { a: -1 }), frage: "Which equation fits this path?", antworten: [
  ["y = (x − 3)² + 5", false, "The vertex is right. But this parabola would open up. The ball comes back down."], ["y = −(x + 3)² + 5", false, "The minus sign in front is right. But + 3 inside the parentheses shifts to the left."], ["y = −(x − 3)² + 5", true, "The minus sign in front makes it open down, − 3 inside the parentheses shifts right, and + 5 shifts up. Here the vertex (3, 5) is the highest point."], ["y = −(x − 5)² + 3", false, "The two numbers are switched here. Read off the vertex: first how far right, then how far up."]] });
const HB = x => 6 - (x - 2) ** 2, BB = Math.sqrt(6) + 2, ZB = { x: [0, 6], y: [0, 7] };
const W2 = v => koord($("w2"), { ...ZB, skizze: true, kurven: [{ d: 2, e: 6, a: -1, von: 0, bis: 3 }], nach: (add, P) => {
  const q = P(3, 5), s = { stroke: LI, "stroke-width": 5 }; add(linie(P(3, 0), [q[0], q[1] + 24], s)); add(linie([q[0] - 14, P(0, 0)[1]], [q[0] + 14, P(0, 0)[1]], s)); add(linie([q[0] - 14, q[1] + 24], [q[0] + 14, q[1] + 24], s)); balle(add, P, 3, 5); add(gross([q[0] + 20, P(0, 2.5)[1]], v, "t-z", "start")); } });
W2("? m");
const drueber = () => bewegung($("w2"), 3900, t => { const z = 4 * stufe(t, 300, 1200), x = BB * Math.min(1, Math.max(0, (t - 1500) / 2000)); koord($("w2"), { ...ZB, kurven: t > 1500 ? [{ d: 2, e: 6, a: -1, von: 0, bis: Math.max(.02, x) }] : [], nach: (add, P) => {
  if (z) add(linie(P(3, 0), P(3, z), { stroke: "#4c7a3f", "stroke-width": 12 })); if (z === 4) { add(aufLinie(P(3, 2), "4 m")); add(schrift([P(3, 0)[0] - 18, P(0, .5)[1]], "Fence", "", "end")); }
  if (x >= 3) { punkt(add, P(3, 5), LI, blink(t, 3000)); add(schrift([P(3, 5)[0] + 20, P(3, 5)[1] - 14], "5 m", "t-z", "start")); } balle(add, P, x, Math.max(.2, HB(x))); } }); });
aufgabe($("a-zaun"), { offen: true, frage: "Step 1 of 2: How high is the ball at x = 3?", einheit: "m", wert: 5, ok: "",
  fehler: [{ wert: 7, text: "You added 1. But there is a minus sign in front of the parentheses: −1 + 6." }, { wert: 4, text: "4 m is the height of the fence. The question is about the height of the ball. Did you calculate? Then remember: 1² = 1 · 1." }, { wert: 6, text: "6 m is the highest point, at x = 2. By x = 3 the ball has already come down some." }, { wert: 3, text: "3 is x, how far to the right the ball is. We want y, its height." }, { wert: -19, text: "It says 3 − 2 inside the parentheses, not 3 + 2." }], sonst: "Put in x = 3: first the parentheses, then the square, then the minus sign in front.", hilfen: ["Put in 3 for x: y = −(3 − 2)² + 6.", "The parentheses come to 1, and 1² = 1. With the minus sign in front: −1.", "−1 + 6 = 5."],
  dann: () => { W2("5 m"); auswahl($("a-zaun"), { frage: "<strong>Correct, −1 + 6 = 5. The ball is 5 m high there.</strong> Step 2 of 2: The fence at x = 3 is 4 m high. Does the ball clear it?", dann: drueber, antworten: [["Yes", true, "5 m is higher than 4 m. The ball goes 1 m over the fence."], ["No", false, "Compare the two heights: the ball is 5 m high there, and the fence is 4 m."]] }); } });
const PLAN = ["scheitel", "gleichung", "wert", "spiegel", "minus", "faktor", "gleichung"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ohne0 = (a, b) => { let n; do n = zwischen(a, b); while (!n); return n; };
let richtig = 0, nr = 0, fig = null;
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .06 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
const lage = n => `${Math.abs(n)} to the ${n > 0 ? "right" : "left"} of the y-axis`, ueber = n => `${Math.abs(n)} ${n > 0 ? "above" : "below"} the x-axis`;
const seite = (n, a, b) => `${Math.abs(n)} to the ${n > 0 ? a : b}`;
function ueben() {
  const alt = fig, art = PLAN[nr] || wuerfel([...new Set(PLAN)].filter(a => a !== alt?.art)), leicht = nr < 1, svg = $("s7"); nr++; $("ueb-neu").classList.remove("haupt"); halt(svg); svg.closest(".rahmen").classList.remove("klebt"); svg.closest(".rahmen").querySelector(".wieder")?.remove();
  let d, e, x, schritte, geg = "", titel = "", G = "";
  const letzte = (o, i, alle) => aufgabe($("a-ueben"), { offen: true, ...o, fehler: sauber(o.fehler, o.wert), dann: (v, stufe) => {
    o.nach?.(); fig.hilfe ||= stufe >= o.hilfen.length;
    if (i + 1 < alle.length) { fig.nr = i + 1; $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> ${o.ok}`; letzte(alle[i + 1], i + 1, alle); $("a-ueben").querySelector("input").focus({ preventScroll: true }); return; }
    if (fig.hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
  const sicht = () => ({ x: [Math.min(-1, d - 2), Math.max(1, d + 2)], y: [Math.min(-1, e - 1), Math.max(2, e + 4)], u: 76, kurven: [{ d, e }], punkte: [[d, e, "V", TX, 0, 30]] });
  if (art === "scheitel" || art === "gleichung") {
    do { d = leicht ? zwischen(1, 4) : ohne0(-4, 4); e = leicht ? zwischen(1, 4) : ohne0(-4, 4); } while (Math.abs(d) === Math.abs(e) || (alt?.d === d && alt?.e === e)); G = gl(d, e);
    if (art === "scheitel") {
      const k = (a, b) => karte(svg, [[G, "", 54], [`V( ${a}, ${b} )`, "t-z", 54]]); k("?", "?"); titel = `The equation ${G}. We want the vertex V.`; geg = "Read the vertex from the equation.";
      schritte = [{ frage: "Step 1 of 2: What is the first number in V(?, ?)?", einheit: "", wert: d, nach: () => k(mi(d), "?"), ok: `Inside the parentheses it says ${pm(-d).trim()}, which means ${seite(d, "right", "left")}.`,
        fehler: [{ wert: -d, text: `Inside the parentheses it is the other way around: ${d > 0 ? "minus means to the right" : "plus means to the left"}.` }, { wert: e, text: "That is the second number in V. For the first one you need the number inside the parentheses." }], sonst: "The first number tells how far it moves right or left. Look inside the parentheses.", hilfen: ["Look inside the parentheses and flip the sign.", `${pm(-d).trim()} turns into ${mi(d)}.`] },
      { frage: "Step 2 of 2: What is the second number in V(?, ?)?", einheit: "", wert: e, nach: () => wandern(svg, { x: sicht().x, y: sicht().y, u: 76 }, d, e), ok: `The vertex is (${mi(d)}, ${mi(e)}).`,
        fehler: [{ wert: -e, text: "After the parentheses, the sign stays as it is." }, { wert: d, text: "You already have that number first. Look after the parentheses." }], sonst: "Look at the number after the parentheses.", hilfen: ["The number after the parentheses shifts up or down. The sign stays.", `It says ${pm(e).trim()} there, so ${mi(e)}.`] }];
    } else {
      koord(svg, sicht()); titel = `A shifted parent parabola with vertex (${mi(d)}, ${mi(e)}).`; geg = "A shifted parent parabola. We want its equation y = (x …)² …";
      schritte = [{ frage: "Step 1 of 2: Which number goes after x inside the parentheses? Type it with its sign, for example +7 or −7.", einheit: "", wert: -d, ok: `The vertex is ${lage(d)}. So it is ${nw(kl(d))}.`,
        fehler: [{ wert: d, text: `The parabola is ${lage(d)}. Inside the parentheses, the sign is the other way around.` }, { wert: e, text: `${mi(e)} is the height of the vertex. Inside the parentheses goes how far right or left it is.` }, { wert: -e, text: "You used the height of the vertex. Inside the parentheses goes how far right or left it is." }], sonst: "How far to the right or left of the y-axis is the vertex V?", hilfen: [`The vertex V is ${lage(d)}.`, `${d > 0 ? "To the right means minus" : "To the left means plus"}: ${pm(-d).trim()}.`] },
      { frage: `Step 2 of 2: Which number comes after the parentheses, as in ${nw(`y = ${kl(d)} …`)}? Type it with its sign.`, einheit: "", wert: e, nach: () => wandern(svg, { x: sicht().x, y: sicht().y, u: 76 }, d, e), ok: `The equation is ${nw(G)}.`, fehler: [{ wert: -e, text: "Look again: Is V above or below the x-axis? Here the sign stays as it is." }, { wert: d, text: "That is how far right or left V is. Now we want the height." }], sonst: "How far above or below the x-axis is V?", hilfen: [`The vertex V is ${ueber(e)}.`, `So ${pm(e).trim()}.`] }];
    }
  } else if (art === "spiegel") {
    const w = zwischen(2, 5); x = zwischen(1, 4); d = x + w; const l = d + w;
    const bild = (t, z = 0) => { svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = q => svg.append(q), q = []; for (let i = -100; i <= 100; i += 4) q.push([360 + i * 2.4, 40 + (i / 100) ** 2 * 200]);
      add(linie([60, 240], [660, 240], { stroke: "var(--leise)", "stroke-width": 4 })); add(linie([360, 40], [360, 240], { stroke: GR, "stroke-width": 5, "stroke-dasharray": "14 12" })); add(el("polyline", { points: punkte(q), fill: "none", stroke: BL, "stroke-width": 6 }));
      for (const [a, b, tt, k] of [[120, 240, `x = ${x}`, ""], [360, 40, "", ""], [600, 240, `x = ${t}`, "t-z"]]) { add(el("circle", { cx: a, cy: b, r: 12, fill: k ? LI : TX })); if (tt) add(gross([a, 284], tt, k, "middle", 40)); } add(gross([360, 284], `x = ${d}`, "", "middle", 40)); if (z) for (const s of [-1, 1]) { strecke(add, [360, 240], [360 + s * 226, 240], LI, z); if (z === 1) add(gross([360 + s * 105, 208], w, "t-z", "middle", 40)); } };
    bild("?"); titel = `Path of a ball, a parabola. Thrown at x = ${x}, highest point at x = ${d}. We want the spot where the ball is back at the height it was thrown from.`; geg = `A ball flies along a parabola. It is thrown at x = ${x}. It is highest at x = ${d}.`;
    schritte = [{ frage: "At which x is the ball back at the height it was thrown from?", einheit: "", wert: l, nach: () => bewegung(svg, 1700, t => bild(l, stufe(t, 300, 1500))), ok: `It is ${w} to the middle. Then ${w} more: ${d} + ${w} = ${l}.`,
      fehler: [{ wert: 2 * d, text: "You doubled the x in the middle. That only works if the throw is at x = 0." }, { wert: w, text: "That is the distance from the throw to the middle. We want the spot on the right." }, { wert: 2 * w, text: `That is how far the ball flies. But it started at x = ${x}.` }, ...(x === w ? [] : [{ wert: d + x, text: "Don’t add the x of the throw. Add the distance to the middle." }]), { wert: d, text: "That is where the ball is highest. We want the spot on the right." }], sonst: "The parabola is symmetric. It is just as far to the right of the middle as to the left.", hilfen: [`From the throw to the middle: ${d} − ${x} = ${w}.`, `The same distance again from the middle: ${d} + ${w} = ${l}.`] }];
  } else {
    const minus = art === "minus", a = art === "faktor" ? wuerfel([2, 3, 4, -2]) : minus ? -1 : 1; let k;
    do { if (art === "faktor") { d = e = 0; x = zwischen(3, 5); } else { d = minus ? wuerfel([0, 1, 2]) : nr < 4 ? zwischen(1, 3) : ohne0(-3, 3); k = minus ? zwischen(3, 4) : nr < 4 ? 3 : wuerfel([3, 4, 5, -3, -1]); x = d + k; e = minus ? zwischen(3, 20) : ohne0(-6, 9); } k = x - d; } while ((alt?.art === art && alt.x === x && alt.a === a) || (!minus && art !== "faktor" && (!x || Math.abs(x) > 6)));
    G = gl(d, e, a === 1 ? "" : a === -1 ? "−" : mi(a) + " · "); const l = a * k * k + e, q = k * k, K = k < 0 ? `(${mi(k)})` : k, bild = v => karte(svg, [[G, "", 54], [`x = ${mi(x)},  y = ${v}`, "t-z", 48]]);
    bild("?"); titel = `The equation ${G}. x is ${mi(x)}, and we want y.`; geg = "Put x into the equation.";
    const X = x < 0 ? `(${mi(x)})` : x, ein = d ? `(${mi(x)}${pm(-d)})²` : `${X}²`, vor = a === 1 ? "" : a === -1 ? "−" : mi(a) + " · ", hin = [];
    hin.push(`Put in ${mi(x)} for x: y = ${vor}${ein}${pm(e)}.`); if (d) hin.push(`First the parentheses: ${mi(x)}${pm(-d)} = ${mi(k)}.`);
    hin.push(`Then the square: ${K} · ${K} = ${q}.`); if (a !== 1 && e === 0) hin.push(`Last, multiply by ${a < 0 ? `(${mi(a)})` : a}: ${l < 0 ? mi(l) : l}.`); else hin.push(`${minus ? "The minus sign in front: " : "Last: "}${mi(a * q)}${pm(e)} = ${mi(l)}.`);
    schritte = [{ frage: `What is y when x = ${mi(x)}?`, einheit: "", wert: l, nach: () => bild(mi(l)), ok: `y = ${vor}${ein}${pm(e)} = ${mi(a * q)}${pm(e)}${e ? " = " + mi(l) : ""}.`,
      fehler: [...(minus ? [{ wert: q + e, text: "There is a minus sign in front of the square. Work out the square first, then put the minus sign in front." }] : []), ...(art === "faktor" ? [{ wert: a * a * x * x, text: `Only x is squared, not ${nw(`${mi(a)} · x`)}. Work out ${x}² first, then multiply by ${mi(a)}.` }, { wert: -l, text: a < 0 ? "There is a minus sign in front of the 2. It stays." : "There is no minus sign here." }, { wert: q, text: `${x}² is right. You still need to multiply by ${mi(a)}.` }] : []),
        { wert: a * 2 * k + e, text: `You multiplied by 2. Squared means ${K} · ${K}.` }, ...(k < 0 ? [{ wert: -q + e, text: `${K} · ${K}: a negative times a negative is positive.` }] : []), ...(d ? [{ wert: a * (x + d) ** 2 + e, text: `Watch the sign inside the parentheses: ${mi(x)}${pm(-d)}.` }] : []), ...(e ? [{ wert: a * q, text: `Almost. You still need ${pm(e).trim()}.` }, { wert: a * q - e, text: `It says ${pm(e).trim()} at the end. Watch the sign.` }] : [])],
      sonst: d ? "First the parentheses, then the square, then the rest." : "First the square, then the rest.", hilfen: hin }]; fig = { a };
  }
  fig = { a: fig?.a, art, d, e, x, nr: 0, hilfe: false, loes: schritte.map(s => s.wert) };
  svg.setAttribute("aria-label", titel); $("ueb-gegeben").textContent = geg; letzte(schritte[0], 0, schritte);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.loes[fig.nr];
const E1 = { x: [-4, 4], y: [0, 6] };
koord($("e1"), { ...E1, kurven: [{ d: 2, e: 3, farbe: "var(--leise)" }], punkte: [[2, 3, "V(2, 3)", "var(--leise)", 0, 34]], nach: (add, P) => add(schrift([P(-1.9, 0)[0], P(0, 4.5)[1]], "✗ wrong", "t-falsch", "start")) });
erwisch([["It says + 2 inside the parentheses and + 3 after them.", "This line is right. Check the equation."], ["+ 3 after them means: 3 up.", "This line is right. After the parentheses, the sign stays."], ["+ 2 inside the parentheses means: 2 to the right.", null], ["The vertex is (2, 3).", "The vertex is wrong, yes. But one line is already wrong before this."]],
  { richtig: { 3: "+ 2 inside the parentheses means: 2 to the left.", 4: "" }, tipp: "Think of the slider: Which sign was inside the parentheses when the parabola was on the right?", ok: "Plus inside the parentheses shifts to the left, not to the right." });
tippen($("a-erwisch"), $("e2"), E1, [{ frage: `Where is the vertex of ${nw("y = (x + 2)² + 3")} really? Tap the spot and press “Check.”`, soll: [-2, 3], ok: "2 to the left, 3 up: (−2, 3).", schluss: () => bewegung($("e2"), 3000, t => { const d = 2 - 4 * stufe(t, 500, 2100); koord($("e2"), { ...E1, kurven: [{ d: 2, e: 3, farbe: "var(--leise)", strich: true, breite: 5 }, { d, e: 3 }], nach: (add, P) => { punkt(add, P(d, 3), TX, blink(t, 2100)); if (d === -2) add(schrift([P(-2, 0)[0], P(0, 3)[1] + 36], "V(−2, 3)")); } }); }),
  fehler: [[2, 3, "That is the professor’s vertex. But + 2 inside the parentheses shifts to the left."], [3, 2, "You switched the two numbers. Look inside the parentheses first."], [-3, 2, "You switched the two numbers. Look inside the parentheses first."]], sonst: "The number inside the parentheses shifts right or left, and the number after them shifts up or down.", hilfen: ["It says + 2 inside the parentheses: from 0, go 2 to the left.", "After them it says + 3: from there, go 3 up."] }]);
const SZ = o => wurfszene($("sz"), o), einMeter = add => { add(linie([SX(0) + 30, SY(1)], [SX(6), SY(1)], { stroke: "#b84a00", "stroke-width": 4, "stroke-dasharray": "4 14" })); };
const szText = (add, x, y, s, f, px = 36) => { const e = gross([SX(x), SY(y)], s, "", "middle", px); e.style.fill = f; e.style.stroke = "#fff"; add(e); };
const START = { spur: 2, ball: [[2, 5]], kx: 2, vor: einMeter };
SZ({ ...START, nach: add => { szText(add, .72, 1.27, "1 m", "#b84a00"); szText(add, 2.1, 2.1, "← x = ? →", "#8a1660"); } });
const mass = u => add => { for (const s of [-1, 1]) { strecke(add, [SX(2), SY(1)], [SX(2 + s * 1.78), SY(1)], "#8a1660", u); if (u === 1) szText(add, 2 + s * .9, 1.32, "2 m", "#8a1660"); } add(linie([SX(2), SY(5)], [SX(2), SY(1)], { stroke: "#1d6b34", "stroke-width": 5, "stroke-dasharray": "14 12" })); };
let fangLauf = 0;
async function fangen() {
  const n = ++fangLauf, alt = () => n !== fangLauf, sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = !t; }, voll = [[4, 1.06], [4, 1.46], [4, 1.86]], letztes = "“So where do you turn this machine off?”";
  $("ende-titel").textContent = "Caught!"; $("ende-rest").hidden = false; $("sz").setAttribute("aria-label", "The wastebasket is at 4 meters, 2 meters to the right of the highest point. There are three basketballs stacked in it. Professor Thumb stands next to it.");
  nochmal($("sz"), fangen); $("sz").closest(".rahmen").classList.add("klebt");
  if (ruhig) { SZ({ kx: 4, spur: 4, ball: voll, nach: mass(1) }); return sag(letztes); }
  sag(""); SZ(START); await warte(700); if (alt()) return; 
  await verlauf(1100, u => SZ({ ...START, nach: mass(u) }), alt); if (alt()) return;
  await verlauf(1500, u => SZ({ kx: 2 + 2 * sanft(u), kipp: 2 * Math.sin(u * 22) * (1 - u), nach: mass(1) }), alt); if (alt()) return;
  for (let i = 0; i < 3; i++) {
    if (i === 1) { sag("“Got it!”"); await warte(1100); if (alt()) return; }
    const z = 2 + Math.sqrt(5 - voll[i][1]);
    await verlauf(1500 - i * 300, u => { const x = z * u; SZ({ kx: 4, spur: i ? 4 : x, ball: [...voll.slice(0, i), [x, hoehe(x)]], nach: mass(1) }); }, alt); if (alt()) return;
    SZ({ kx: 4, spur: 4, ball: voll.slice(0, i + 1), nach: mass(1) }); await warte(250); if (alt()) return;
  }
  sag(letztes);
}
aufgabe($("a-ende"), { frage: "At which x does the basket have to be so that the ball drops in?", einheit: "", wert: 4, dann: fangen, ok: "The start and the basket are at the same height, so they are the same distance from the middle: 2 m to the left and 2 m to the right, so x = 4. Check: −(4 − 2)² + 5 = 1.",
  fehler: [{ wert: 2, text: "That is where the basket is now. At x = 2 the ball is at its highest, 5 m up." }, { wert: 5, text: "5 m is the greatest height of the ball. The question is how far to the right the basket is." }, { wert: 3, text: "Check it: −(3 − 2)² + 5 = 4. The ball is still 4 m high there." }, { wert: 1, text: "1 m is the height of the basket. The question is how far to the right it is." }, { wert: 0, text: "That is where the machine is." }],
  sonst: "Points at the same height are the same distance from the middle. Where is the middle?", hilfen: ["Read off the vertex: (2, 5). The middle is at x = 2.", "The ball starts at x = 0 at a height of 1 m. It is 2 m to the middle.", "On the other side, it is 1 m high again after 2 more meters: 2 + 2 = 4."] });
nachHilfe("a-quad", { seite: "links" });
nachAntwort("a-zaun", { satz: "“1 m over the fence. I was standing behind it.”" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“I was waiting on the right. The parabola was on the left.”" });
starten();

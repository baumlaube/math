/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const TAU = 2 * Math.PI, BLAU = "var(--gross)", ORANGE = "var(--klein)", LILA = "var(--z)", GELB = "var(--fl-bild)", BAND = "#d6402b";
const sanft = u => u * u * (3 - 2 * u);
const leer = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const laeufe = new WeakMap();
function lauf(svg, ms, f, start = 0) {
  const nr = (laeufe.get(svg) || 0) + 1; laeufe.set(svg, nr);
  if (ruhig) { f(1); return; }
  f(0); const t0 = performance.now() + start;
  (function s(t) { if (laeufe.get(svg) !== nr) return; const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); if (u < 1) requestAnimationFrame(s); })(t0);
}
const bogen = (cx, cy, r, a, b) => { const n = Math.max(2, Math.ceil(Math.abs(b - a) / .05)); return Array.from({ length: n + 1 }, (_, i) => { const w = a + (b - a) * i / n; return [cx + r * Math.cos(w), cy + r * Math.sin(w)]; }); };
const zug = (ps, attr) => el("polyline", { points: punkte(ps), fill: "none", "stroke-linecap": "butt", "stroke-linejoin": "round", ...attr });
const KULISSE = {
  teller: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#eef3f7" })),
  topf: (add, x, y, R) => { for (const s of [-1, 1]) add(el("rect", { x: x + s * (R + 16) - 20, y: y - 34, width: 40, height: 68, rx: 14, fill: "#5d6470" })); add(el("circle", { cx: x, cy: y, r: R, fill: "#f7dfb0" })); },
  manege: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#f3dfb0" })),
  eimer: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#d5ebf7" })),
  saeule: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#dcd8d0" })),
  rasen: (add, x, y, R) => { add(el("rect", { width: 720, height: 600, fill: "#d9efc9" })); add(el("circle", { cx: x, cy: y, r: R, fill: "#9fd0ea" })); },
  tanz: (add, x, y, R) => add(el("circle", { cx: x, cy: y, r: R, fill: "#f8e7ae" }))
};
function kreis(svg, { R = 140, hoehe = 340, art = null, radius = null, durch = null, rand = null, flaeche = null, quadrat = null, raster = 0 }) {
  const add = leer(svg, hoehe), x = 360, y = hoehe / 2;
  const worte = (px, py, t, kl, anker) => [t].flat().forEach((s, i, a) => add(schrift([px, py + (i - (a.length - 1) / 2) * 36], s, kl, anker)));
  if (art) KULISSE[art](add, x, y, R);
  if (flaeche !== null && !art) add(el("circle", { cx: x, cy: y, r: R, fill: GELB, opacity: .28 }));
  if (quadrat !== null) add(el("rect", { x, y: y - R, width: R, height: R, fill: ORANGE, "fill-opacity": .2, stroke: ORANGE, "stroke-width": 4 }));
  for (let i = 1; i < raster; i++) { const k = i * R / raster, g = { stroke: ORANGE, "stroke-width": 1.5, opacity: .75 }; add(linie([x + k, y], [x + k, y - R], g)); add(linie([x, y - k], [x + R, y - k], g)); }
  add(el("circle", { cx: x, cy: y, r: R, fill: "none", stroke: rand !== null ? LILA : "var(--text)", "stroke-width": rand !== null ? 9 : 4 }));
  if (durch !== null) { add(linie([x - R, y], [x + R, y], { stroke: BLAU, "stroke-width": 7 })); worte(x, y + (Array.isArray(durch) ? 50 : 30), durch, "t-gross"); }
  if (radius !== null) {
    if (durch !== null) { add(linie([x, y], [x, y - R], { stroke: ORANGE, "stroke-width": 7 })); worte(x + 16, y - R * (Array.isArray(radius) ? .36 : .5), radius, "t-klein", "start"); }
    else { add(linie([x, y], [x + R, y], { stroke: ORANGE, "stroke-width": 7 })); worte(x + R / 2, y + 30, radius, "t-klein"); }
  }
  if (flaeche !== null) quadrat !== null ? worte(x - R * .42, y + R * .4, flaeche, "t-fl") : worte(x, durch !== null ? y - R / 2 : y - R * .45, flaeche, "t-fl");
  if (quadrat !== null) worte(x + R * .45, y - R * .45, quadrat, "t-klein");
  if (rand) { const p = [x + R * .77, y - R * .64]; add(linie(p, [p[0] + 34, p[1] - 12], { stroke: LILA, "stroke-width": 3 })); worte(p[0] + 44, p[1] - 14, rand, "t-z", "start"); }
  add(el("circle", { cx: x, cy: y, r: 8, fill: "var(--text)" }));
}
function rolle(add, { D, x0, boden, u, k }) {
  const R = D / 2, w = u * TAU, cx = x0 + R * w, cy = boden - R, unten = Math.PI / 2;
  add(linie([14, boden + 6], [706, boden + 6], { stroke: "var(--leise)", "stroke-width": 2 }));
  add(el("circle", { cx, cy, r: R, fill: "var(--papier)", stroke: LILA, "stroke-opacity": .3, "stroke-width": 9 }));
  if (u > .02) { add(el("circle", { cx: x0, cy, r: R, fill: "none", stroke: LILA, "stroke-opacity": .55, "stroke-width": 4, "stroke-dasharray": "10 9" })); if (R > 60) add(schrift([x0, cy], "Start", "t-z")); }
  add(linie([cx - R * Math.cos(w), cy - R * Math.sin(w)], [cx + R * Math.cos(w), cy + R * Math.sin(w)], { stroke: BLAU, "stroke-width": 6 }));
  if (u < .999) add(zug(bogen(cx, cy, R, unten + w, unten + TAU), { stroke: LILA, "stroke-width": 9 }));
  if (u > .001) add(linie([x0, boden], [cx, boden], { stroke: LILA, "stroke-width": 9, "stroke-linecap": "butt" }));
  const y = boden + 34;
  for (let i = 0; i < Math.min(k, 3); i++) {
    const a = x0 + i * D, b = a + D; add(linie([a + 3, y], [b - 3, y], { stroke: BLAU, "stroke-width": 7, "stroke-linecap": "butt" }));
    for (const z of [a, b]) add(linie([z, y - 13], [z, y + 13], { stroke: "var(--text)", "stroke-width": 3 }));
  }
  if (k > 3) { const a = x0 + 3 * D, b = x0 + Math.PI * D; add(linie([a + 2, y], [b, y], { stroke: "var(--leise)", "stroke-width": 9, "stroke-linecap": "butt" })); add(linie([b, y - 13], [b, y + 13], { stroke: "var(--text)", "stroke-width": 3 })); add(schrift([b + 10, y + 4], "rest", "", "start")); }
}
const phasen = (u, roll = .6) => ({ u: sanft(Math.min(u / roll, 1)), k: u <= roll ? 0 : Math.min(4, Math.floor((u - roll) / (1 - roll) * 4.4)) });
const teil = (u, a, b) => sanft(Math.min(Math.max((u - a) / (b - a), 0), 1)), mix = (p, q, t) => p + (q - p) * t;
function scheiben(add, { cx, cy, R, mx, oben, n, u1, u2, farbe = GELB, deck = .3, raender = [LILA, "var(--gut)"], dick = 7 }) {
  const a = TAU / n, h = n / 2, sx = R * Math.sin(a / 2), sy = R * Math.cos(a / 2), l = mx - h * sx;
  for (let i = 0; i < n; i++) {
    const ob = i >= h, j = ob ? i - h : i, t = ob ? u2 : u1;
    const w = mix(ob ? Math.PI + (j + .5) * a : Math.PI - (j + .5) * a, ob ? 1.5 * Math.PI : .5 * Math.PI, t);
    const px = mix(cx, l + (2 * j + (ob ? 2 : 1)) * sx, t), py = mix(cy, ob ? oben + sy : oben, t), b = bogen(px, py, R, w - a / 2, w + a / 2);
    add(el("polygon", { points: punkte([[px, py], ...b]), fill: "var(--papier)" })); add(el("polygon", { points: punkte([[px, py], ...b]), fill: farbe, "fill-opacity": deck, stroke: "var(--text)", "stroke-width": n > 16 ? 1.2 : 2, "stroke-linejoin": "round" }));
    add(zug(b, { stroke: raender[ob ? 1 : 0], "stroke-width": dick }));
  }
  return { l, r: l + 2 * h * sx, t: oben, b: oben + sy, sx };
}
const SR = 120, SX = 360, SY = 134, SO = 292;
function stuecke(svg, { n, u, hoehe = null, unten = null, radius = null }) {
  const add = leer(svg, unten !== null ? 500 : 430), a = TAU / n;
  add(el("circle", { cx: SX, cy: SY, r: SR, fill: GELB, "fill-opacity": .12 }));
  for (let i = 0; i < n; i++) add(linie([SX, SY], [SX + SR * Math.cos(i * a), SY + SR * Math.sin(i * a)], { stroke: "var(--text)", "stroke-width": 1, opacity: .45 }));
  add(zug(bogen(SX, SY, SR, 0, Math.PI), { stroke: LILA, "stroke-width": 7 })); add(zug(bogen(SX, SY, SR, Math.PI, TAU), { stroke: "var(--gut)", "stroke-width": 7 }));
  const k = scheiben(add, { cx: SX, cy: SY, R: SR, mx: SX, oben: SO, n, u1: teil(u, 0, .5), u2: teil(u, .5, 1) });
  if (radius !== null) { add(linie([SX, SY], [SX + SR, SY], { stroke: ORANGE, "stroke-width": 7 })); add(schrift([SX + SR + 16, SY], radius, "t-klein", "start")); }
  if (u < 1) return { add, ...k };
  if (hoehe !== null) { const x = k.l - 24, f = hoehe === "?" ? "var(--text)" : ORANGE; add(linie([x, k.t], [x, k.b], { stroke: f, "stroke-width": 6 })); for (const y of [k.t, k.b]) add(linie([x - 11, y], [x + 11, y], { stroke: f, "stroke-width": 4 })); if (hoehe) add(schrift([x - 20, (k.t + k.b) / 2], hoehe, hoehe === "?" ? "" : "t-klein", "end")); }
  if (unten !== null) { const y = k.b + 30, f = unten === "?" ? "var(--text)" : LILA; add(linie([k.l, y], [k.r, y], { stroke: f, "stroke-width": 6 })); for (const x of [k.l, k.r]) add(linie([x, y - 11], [x, y + 11], { stroke: f, "stroke-width": 4 })); if (unten) add(schrift([SX, y + 34], unten, unten === "?" ? "" : "t-z")); }
  return { add, ...k };
}
function radiusWandert(svg, u) {
  if (u >= 1) return void stuecke(svg, { n: 12, u: 1, radius: "Radius", hoehe: "Radius" });
  const { add, l, t, b } = stuecke(svg, { n: 12, u: 1, radius: "Radius" }), p = teil(u, .1, .9), w = -p * Math.PI / 2, x = mix(SX + SR / 2, l - 24, p), y = mix(SY, (t + b) / 2, p), r = SR / 2;
  add(linie([x - r * Math.cos(w), y - r * Math.sin(w)], [x + r * Math.cos(w), y + r * Math.sin(w)], { stroke: ORANGE, "stroke-width": 9 }));
}
function randWandert(svg, u) {
  if (u >= 1) return void stuecke(svg, { n: 24, u: 1, unten: "half the circumference" });
  const { add, b } = stuecke(svg, { n: 24, u: 1, unten: null }); svg.setAttribute("viewBox", "0 0 720 500");
  const p = teil(u, .1, .9), kr = (1 - p) / SR, mx = SX, my = mix(SY + SR, b + 30, p), L = Math.PI * SR;
  add(zug(Array.from({ length: 41 }, (_, i) => { const q = (i / 40 - .5) * L; return kr < 1e-5 ? [mx + q, my] : [mx + Math.sin(q * kr) / kr, my - (1 - Math.cos(q * kr)) / kr]; }), { stroke: LILA, "stroke-width": 12 }));
}
function quadratPasst(svg, u) {
  const { add, l, r, t, b, sx } = stuecke(svg, { n: 40, u: Math.min(u / .4, 1), radius: "5 cm" }); svg.setAttribute("viewBox", "0 0 720 480");
  const q = (x, y, o = .35) => add(el("rect", { x, y, width: SR, height: SR, fill: ORANGE, "fill-opacity": o, stroke: ORANGE, "stroke-width": 5 }));
  q(SX, SY - SR, .25); add(schrift([SX + SR / 2, SY - SR / 2], "25 cm²", "t-klein"));
  for (let i = 0; i < 3; i++) { const p = teil(u, .42 + i * .17, .58 + i * .17); if (p > 0) { q(mix(SX, l + sx / 2 + i * SR, p), mix(SY - SR, t, p)); if (p === 1) add(schrift([l + sx / 2 + (i + .5) * SR, (t + b) / 2], String(i + 1), "t-klein")); } }
  if (u >= 1) { add(schrift([r + 24, (t + b) / 2], "rest", "", "start")); }
}
function torteOben(svg, { laenge = TAU, text = "2 m", bandText = null }) {
  const add = leer(svg, 380), x = 360, y = 190, R = 145, w = laenge / 2, s = -Math.PI / 2;
  add(el("rect", { width: 720, height: 380, fill: "#f3e3c3" })); add(el("circle", { cx: x, cy: y, r: R, fill: "#fff8ea", stroke: "#e7c98f", "stroke-width": 4 }));
  for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + .22; add(el("circle", { cx: x + 116 * Math.cos(a), cy: y + 116 * Math.sin(a), r: 11, fill: "#c81e3a" })); }
  const r = v => R + 10 + (Math.abs(v) > Math.PI ? 16 : 0), voll = Math.min(w, Math.PI);
  add(zug(bogen(x, y, R + 10, s - voll, s + voll), { stroke: BAND, "stroke-width": 17 }));
  if (w > Math.PI + .02) add(zug(bogen(x, y, r(9), s + Math.PI, s + 2 * w - Math.PI), { stroke: "#9c2417", "stroke-width": 15 }));
  add(linie([x - R, y], [x + R, y], { stroke: BLAU, "stroke-width": 6 })); add(schrift([x, y + 30], text, "t-gross"));
  if (bandText) { add(linie([x + 118, y - 102], [x + 158, y - 122], { stroke: BAND, "stroke-width": 3 })); const e = add(schrift([x + 168, y - 124], bandText, "", "start")); e.style.fill = "#a3240f"; }
}
const TORTE = { x: 330, y: 270, rx: 175, ry: 42, h: 120 };
function torteVorn(svg, { luecke = 1.14, schleife = false }) {
  const add = leer(svg, 470), { x, y, rx, ry, h } = TORTE;
  add(el("rect", { width: 720, height: 370, fill: "#fbe9d2" })); add(el("rect", { y: 370, width: 720, height: 100, fill: "#c99b6a" }));
  add(el("ellipse", { cx: x, cy: y + h + 6, rx: rx + 34, ry: ry + 12, fill: "#fff", stroke: "#cfc6b6", "stroke-width": 3 }));
  add(el("path", { d: `M${x - rx} ${y}V${y + h}A${rx} ${ry} 0 0 0 ${x + rx} ${y + h}V${y}Z`, fill: "#f6d9b0" }));
  const band = (a, b) => { const ps = Array.from({ length: 21 }, (_, i) => { const w = a + (b - a) * i / 20; return [x + rx * Math.sin(w), y + 48 + ry * Math.cos(w)]; }); add(el("polygon", { points: punkte([...ps, ...ps.map(p => [p[0], p[1] + 30]).reverse()]), fill: BAND })); };
  if (luecke < 1.56) { band(luecke, 1.5708); band(-1.5708, -luecke); }
  add(el("ellipse", { cx: x, cy: y, rx, ry, fill: "#fff8ea", stroke: "#e7c98f", "stroke-width": 3 }));
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + .26; add(el("circle", { cx: x + rx * .85 * Math.cos(a), cy: y + ry * .82 * Math.sin(a) - 5, r: 9, fill: "#c81e3a" })); }
  if (schleife) { const b = y + 48 + ry + 15; add(el("path", { d: `M${x} ${b}l-44-24v48zM${x} ${b}l44-24v48z`, fill: BAND, stroke: "#9c2417", "stroke-width": 3, "stroke-linejoin": "round" })); add(el("circle", { cx: x, cy: b, r: 10, fill: "#9c2417" })); }
  return add;
}
const PROF_GR = 1.35;
const profDazu = (svg, wie = "steht") => { const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); p.innerHTML = `<g transform="scale(${PROF_GR})">${profBild(wie)}</g>`; svg.append(p); return p; };
const spricht = (blase, t) => { blase.innerHTML = `<small>Professor Thumb:</small> ${t}`; blase.hidden = false; };
const FILMTEXT = "A huge cake sits on a turntable. It is 2 meters wide. Professor Thumb wonders: how long does the ribbon around the outside have to be? He lays a red ribbon across the cake, 2 meters there and 2 meters back. He thinks 4 meters will be enough. Then he puts the ribbon around the cake. It is too short, and there is a gap at the front. He turns the gap to the back. But the cake keeps turning, and the gap comes around to the front again. He stands in front of it with his arms wide open and walks along. Then you see two cards. Left: there and back is 4 meters. Right: around the outside is not 4 meters, but more. There the 4 meters are crossed out, with a question mark next to it. The question: the cake is 2 meters wide, so how long does the ribbon have to be?";
function szeneFest(u) {
  const z = $("szene-ende"); let svg = z.firstChild;
  if (!svg) { svg = el("svg", { role: "img", "aria-label": "The red ribbon goes all the way around the cake once and gets a bow. Professor Thumb stands proudly next to it." }); z.append(svg); }
  const add = torteVorn(svg, { luecke: 1.5708 * (1 - teil(u, .1, .8)), schleife: u >= .85 }), p = profDazu(svg, "stolz"); p.style.transform = ort(605, 440);
}
const mitPi = f => { const a = f(3.14), b = f(Math.PI); return { wert: (a + b) / 2, tol: Math.abs(a - b) / 2 + Math.min(.5, .01 * b) }; };
const irr = (f, text) => { const { wert } = mitPi(f); return { wert, tol: .011 * wert + .01, text }; };
const mal3 = (v, text = "You used 3 for π. That is a little too small. Use 3.14.") => ({ wert: v, tol: .004 * v + .01, text });
const eins = n => zahl(rund(n, 1), 1);
const noch = (id, f) => { const b = $(id + "-noch"); b.hidden = ruhig; b.onclick = f; };
const zeigBewegt = (id, ms, f, start) => { const los = () => lauf($(id), ms, f, start);
  if ($(id).closest(".seite").querySelector(".geloest")) $(id).closest(".rahmen").classList.add("klebt");
  los(); noch(id, los); };
function zweiSchritte(ziel, s1, s2) {
  const zwei = () => { s1.nach(); frag(ziel, { ...s2, frage: "Step 2 of 2: " + s2.frage }); };
  frag(ziel, { ...s1, ok: "", offen: true, frage: "Step 1 of 2: " + s1.frage, dann: () => { zwei(); ziel.querySelector("input").focus({ preventScroll: true }); } });
  ziel.querySelector("form").addEventListener("submit", ev => {
    const t = ziel.querySelector("input").value; if (!nahe(liesEn(t), s2.wert, s2.tol)) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); zwei(); ziel.querySelector("input").value = t; ziel.querySelector("form").requestSubmit(); }, true);
}
const taste = (f, e) => eins(f(3.14)) === eins(f(Math.PI)) ? "" : ` With the π key you get ${eins(f(Math.PI))} ${e}.`;
const fest = t => t.replace(/ ([×÷]) (?=\S)/g, "\u00a0$1\u00a0");
const frag = (ziel, o) => aufgabe(ziel, { ...o, ok: fest(o.ok), hilfen: o.hilfen.map(fest), fehler: o.fehler.map(f => ({ ...f, text: fest(f.text) })) });
const NUR_EINS = " Round to one decimal place.";
const fast = (l, sonst) => n => Math.abs(n - l) < .035 * l ? "Almost. Use 3.14 and only round at the very end." : sonst;
$("band").oninput = () => {
  const l = +$("band").value, t = $("band-text"), genau = Math.abs(l - TAU) < .06;
  torteOben($("t1"), { laenge: genau ? TAU : l });
  t.classList.toggle("gut", genau);
  t.textContent = genau ? "It fits! You will work out how many meters that is at the end. No trial and error needed." : l < TAU ? "Too short. There is still a gap at the bottom." : "Too long. A piece sticks out.";
  $("band").setAttribute("aria-valuetext", t.textContent);
  if (genau) fertigMit($("torte-1"));
};
$("band").oninput();
beimZeigen["torte-1"] = einmal(filmBuehne($("torte-1"), szeneFilm("kreis-1", FILMTEXT)));
const T2 = { R: 165, hoehe: 370, durch: ["Diameter", "18 cm"] };
kreis($("t2"), { ...T2, radius: ["Radius", "?"] });
const t2 = u => { kreis($("t2"), { ...T2, radius: ["Radius", "9 cm"] }); const R = T2.R;
  [[teil(u, .05, .45), -1], [teil(u, .55, .95), 1]].forEach(([p, s]) => { if (!p) return; const w = -Math.PI / 2 + s * p * Math.PI / 2; $("t2").append(linie([360, 185], [360 + R * Math.cos(w), 185 + R * Math.sin(w)], { stroke: ORANGE, "stroke-width": 13, opacity: .8 })); });
  if (u >= 1) for (const x of [-1, 1]) $("t2").append(schrift([360 + x * R * .55, 160], x < 0 ? "9 cm" : "", "t-klein")); };
frag($("a-t2"), { frage: "The diameter is 18 cm long. How long is the radius?", einheit: "cm", wert: 9,
  ok: "The radius only goes to the center. Look at the picture: it fits into the diameter exactly 2 times. So 18 ÷ 2 = 9.", dann: () => zeigBewegt("t2", 3200, t2, 500),
  fehler: [{ wert: 36, text: "You doubled it. Look at the picture: is the radius longer or shorter than the diameter?" }, { wert: 18, text: "18 cm is the diameter, so from edge to edge. The radius only goes from the center to the edge." }],
  sonst: "Compare the two line segments in the picture. How many times does the radius fit into the diameter?", hilfen: ["The diameter goes straight through the center.", "From the center to the edge is half of that.", "18 ÷ 2 = 9."] });
const w1 = u => { const add = leer($("w1"), 285); rolle(add, { D: 168, x0: 95, boden: 195, ...phasen(u) }); };
w1(1); beimZeigen["rollen-1"] = () => zeigBewegt("w1", 7500, w1, 500);
frag($("a-w1"), { frage: "Below the purple line is the blue diameter, again and again, end to end. How many whole times does it fit?", einheit: "times", wert: 3,
  ok: "It fits 3 whole times. Then a small piece is left over.",
  fehler: [{ wert: 4, text: "The piece left over is much shorter than the diameter. Count only the blue pieces." }, { wert: 3.14, tol: .03, text: "You don’t need to be that exact yet. Count only the whole blue pieces." }],
  sonst: "Count the blue pieces below the purple line.", hilfen: ["Each blue piece is one diameter.", "The piece left over is shorter. It does not count.", "There are 3 blue pieces."] });
const w2 = u => { const add = leer($("w2"), 420), g = phasen(u);
  rolle(add, { D: 82, x0: 62, boden: 105, u: 1, k: 4 });
  rolle(add, { D: 164, x0: 103, boden: 335, ...g }); if (u === 0) add(schrift([430, 270], "?", "t-gross")).style.fontSize = "60px"; };
w2(0);
auswahl($("a-w2"), { frage: "The bottom circle is twice as wide. It also rolls around once. How many times does its own diameter fit into its circumference?", antworten: [
  ["A little more than 6 times", false, "The circumference is twice as long, that is true. But the diameter you are fitting into it is also twice as long."],
  ["A little more than 3 times", true, "The circumference and the diameter are both twice as long. So the diameter fits a little more than 3 times again. That is true for every circle."],
  ["A little more than 1 time", false, "The big diameter is longer, that is true. But the big circle also rolls a longer distance."]], dann: () => zeigBewegt("w2", 6500, w2, 400) });
const W3 = { art: "teller", durch: "25 cm", rand: "78.5 cm" }; kreis($("w3"), W3);
frag($("a-w3"), { frage: "How many times does the diameter fit into the circumference? Be more exact than “a little more than 3 times.” Round to two decimal places.", einheit: "times", wert: 3.14, tol: .004,
  ok: "78.5 ÷ 25 = 3.14. You get about 3.14 for every circle, no matter how big it is.",
  fehler: [{ wert: 3, tol: .04, text: "Yes, 3 whole times. Here we want to be more exact, with two decimal places." }, { wert: 3.15, tol: .001, text: "Almost. 78.5 ÷ 25 is exactly 3.14. Calculate it again." }, { wert: 3.15, tol: .051, text: "Almost. Write down two decimal places." }, { wert: 1962.5, tol: 1, text: "You multiplied. For “how many times does it fit?” you divide." }, { wert: .318, tol: .01, text: "You divided the wrong way around. Divide the circumference by the diameter." }],
  sonst: "It has to be a little more than 3. Which operation tells you how many times something fits into something else?", hilfen: ["3 times 25 cm is 75 cm. There are still 3.5 cm left. So it is a little more than 3 times.", "For “how many times does it fit?” you divide: circumference divided by diameter.", "78.5 ÷ 25 = 3.14."] });
kreis($("u1"), { durch: "10 cm", rand: "C = ?", hoehe: 310, R: 125 });
$("heft-u").innerHTML = heftSchritte([["The diameter fits into the circumference π times. So we multiply.", "C = πd"], ["Put in the numbers: π is about 3.14. The diameter d is 10 cm. The sign ≈ means “is about.”", "C ≈ 3.14 × 10"], ["Work it out.", "C ≈ 31.4 cm"]]);
const ZEIG = (id, o) => () => kreis($(id), o);
const U2 = { art: "topf", durch: "20 cm" }; kreis($("u2"), { ...U2, rand: "?" });
frag($("a-u2"), { frage: "The pot has a diameter of 20 cm. How long is its rim, once all the way around?" + NUR_EINS, einheit: "cm", ...mitPi(p => p * 20),
  ok: "C ≈ 3.14 × 20 = 62.8.", dann: ZEIG("u2", { ...U2, rand: "62.8 cm" }),
  fehler: [irr(p => p * 40, "You doubled the diameter. But 20 cm is already the whole diameter."), irr(p => p * 10, "You used the radius. The circumference is π times the diameter."), irr(p => p * 100, "That is the area inside the pot. The question asks for the rim."), irr(p => p * 400, "You calculated 20 × 20. For the rim you only need π × 20."), mal3(60), { wert: 40, text: "40 cm is 2 times the diameter. But the diameter fits into the circumference π times." }],
  sonst: fast(62.8, "The diameter fits into the circumference π times. So π times the diameter."), hilfen: ["We want the rim, so the circumference: C = πd.", "d is the diameter, 20 cm here. For π, use 3.14.", "3.14 × 20 = 62.8."] });
const U3 = { art: "manege", radius: "6 m", R: 145 }; kreis($("u3"), { ...U3, durch: "?", rand: "" });
const U3_FALSCH = [irr(p => p * 6, "You calculated 3.14 × 6. But 6 m only goes from the center to the edge. That is the radius. C = πd needs the diameter."), irr(p => p * 36, "That is the area of the ring. But the horse runs along the edge."), mal3(36)];
zweiSchritte($("a-u3"), { frage: "How long is the diameter?", einheit: "m", wert: 12, nach: () => { kreis($("u3"), { ...U3, durch: "12 m", rand: "?" }); $("u3-stand").innerHTML = "<strong>Correct.</strong> The radius is 6 m long, and the diameter is 2 × 6 = 12 m."; },
    fehler: [{ wert: 6, text: "6 m is the radius. The diameter goes from edge to edge." }, { wert: 3, text: "You took half. But the diameter is longer than the radius." }, ...U3_FALSCH],
    sonst: "The diameter goes from edge to edge, through the center. How many times does the radius fit into it?", hilfen: ["The radius only goes to the center. It is just as far again to the other edge.", "2 × 6 = 12."] },
  { frage: "How far does the horse run?" + NUR_EINS, einheit: "m", ...mitPi(p => p * 12),
    ok: "C ≈ 3.14 × 12 ≈ 37.7. You will often see it as C = 2πr. That is the same thing, because 2r is the diameter.", dann: ZEIG("u3", { ...U3, durch: "12 m", rand: "37.7 m" }),
    fehler: [...U3_FALSCH, { wert: 12, text: "12 m is the diameter. But the horse runs around the outside. You still need π." }],
    sonst: fast(37.7, "The horse runs along the edge. We want the circumference: C = πd."), hilfen: ["The horse runs along the edge. We want the circumference: C = πd.", "3.14 × 12 = 37.68. Rounded, that is 37.7."] });
kreis($("u4"), { art: "eimer", durch: "d = ?", rand: "94.2 cm", hoehe: 310, R: 125 });
$("heft-d").innerHTML = heftSchritte([["The rule stays the same: circumference is π times diameter.", "C = πd"], ["Put in what you know. The circumference is 94.2 cm, and π is about 3.14.", "94.2 ≈ 3.14 × d"], ["There is a “3.14 ×” in front of the d. The opposite of multiplying is dividing. Divide both sides of the equation by 3.14.", "94.2 ÷ 3.14 ≈ d"], ["Work it out.", "d ≈ 30 cm"]]);
const U5 = { art: "saeule", rand: "314 cm" }; kreis($("u5"), { ...U5, durch: "?" });
frag($("a-u5"), { frage: "The circumference of the column is 314 cm. How long is its diameter? Round to the nearest centimeter.", einheit: "cm", ...mitPi(p => 314 / p),
  ok: "314 ÷ 3.14 = 100. So the column is 1 m thick.", dann: ZEIG("u5", { ...U5, durch: "100 cm" }),
  fehler: [irr(p => 314 * p, "You multiplied. But the diameter has to be much shorter than the circumference."), irr(p => 157 / p, "That is the radius. The question asks for the diameter, so from edge to edge."), { wert: 157, text: "You took half. But the diameter does not fit into the circumference 2 times, it fits π times." }, mal3(104.67)],
  sonst: n => n > 314 ? "The diameter has to be shorter than the circumference." : fast(100, "The diameter fits into the circumference π times. How do you get back from the circumference?")(n), hilfen: ["C = πd. You know C and want d.", "The opposite of multiplying is dividing: 314 divided by 3.14.", "314 ÷ 3.14 = 100."] });
const f1 = u => stuecke($("f1"), { n: 12, u, hoehe: "?", radius: "Radius" }), f2 = u => stuecke($("f2"), { n: 24, u, unten: "?" });
f1(1); f2(1); beimZeigen["flaeche-1"] = einmal(() => zeigBewegt("f1", 5600, f1, 900)); beimZeigen["flaeche-2"] = einmal(() => zeigBewegt("f2", 5600, f2, 900));
auswahl($("a-f1"), { frage: "How tall is the rectangle at the bottom of the picture?", antworten: [
  ["As long as the radius", true, "The point of each slice was the center of the circle. From there to the edge is one radius. Look at the picture: it fits exactly."],
  ["As long as the diameter", false, "The diameter goes across the whole circle. But one slice only reaches from the center to the edge."],
  ["As long as the circumference", false, "The circumference is the edge, once around. The question asks for the distance from the point to the edge."]],
  dann: () => zeigBewegt("f1", 2600, u => radiusWandert($("f1"), u)) });
auswahl($("a-f2"), { frage: "How long is the bottom side of the rectangle?", antworten: [
  ["As long as the whole circumference", false, "Only the purple part is at the bottom. The green part of the edge is at the top."],
  ["As long as the diameter", false, "The bottom is made of pieces of the edge, not the way straight across the circle."],
  ["As long as half the circumference", true, "One half of the edge is at the bottom, the other half at the top. Look at the picture: half of the edge straightens out and fits below."]],
  dann: () => zeigBewegt("f2", 3000, u => randWandert($("f2"), u)) });
stuecke($("f3"), { n: 40, u: 1, radius: "r", hoehe: "r", unten: "half the circumference" });
$("heft-f").innerHTML = heftSchritte([["Rectangle: length times width. Here that is half the circumference times the radius.", "A = half of C × r"], ["The whole circumference is πd. You take half of it.", "half of C = πd ÷ 2"], ["d ÷ 2 is half the diameter, so it is the radius r.", "half of C = πr"], ["Put that in above.", "A = π × r × r"], ["For r × r we write r² for short.", "A = πr²"]]);
const F4 = { R: 150, hoehe: 340, radius: "5 cm", raster: 5 }; kreis($("f4"), { ...F4, quadrat: "?" });
frag($("a-f4"), { frage: "What is the area of the orange square?", einheit: "cm²", wert: 25,
  ok: "r² = 5 × 5 = 25. Look at the picture: the square fits onto the circle slices a little more than 3 times, or exactly π times. That is why you calculate πr².", dann: () => zeigBewegt("f4", 7000, u => quadratPasst($("f4"), u), 1200),
  fehler: [{ wert: 10, text: "You calculated 5 × 2. But the small 2 means 5 times itself, so 5 × 5." }, { wert: 20, text: "20 cm is the distance around the square. The question asks how many small squares are inside it." }, irr(p => p * 25, "That is already the area of the whole circle. Here the question only asks for the orange square.")],
  sonst: "How many small squares are in one row? How many rows are there?", hilfen: ["There are 5 small squares in one row. There are 5 rows.", "So 5 × 5, not 5 × 2.", "5 × 5 = 25."] });
kreis($("f5"), { radius: "3 cm", flaeche: "A = ?", hoehe: 310, R: 130 });
$("heft-a").innerHTML = heftSchritte([["Write down the rule.", "A = πr²"], ["Put in the numbers: π is about 3.14. The radius is 3 cm.", "A ≈ 3.14 × 3²"], ["First the square: 3 × 3 = 9.", "A ≈ 3.14 × 9"], ["Then times 3.14. That is 28.26. Round to one decimal place.", "A ≈ 28.3 cm²"]]);
{ const add = leer($("s1"), 250);
  [[190, "Edge", "circumference"], [530, "Inside", "Area"]].forEach(([x, a, b], i) => { add(el("circle", { cx: x, cy: 98, r: 84, fill: i ? GELB : "none", "fill-opacity": .35, stroke: i ? "var(--leise)" : LILA, "stroke-width": i ? 2 : 11 })); add(schrift([x, 98], a, i ? "t-fl" : "t-z")); add(schrift([x, 218], b)); }); }
{ const offen = new Set();
  [["A fence goes around a round flower bed. How long will it be?", 0, "The fence only stands on the edge."],
   ["The top of a round table gets painted. How much paint do you need?", 1, "The paint goes on the whole top."],
   ["A wheel turns once. How far does it roll?", 0, "As it rolls, the edge unwinds."],
   ["A lawn sprinkler sprays all around. How much lawn gets wet?", 1, "Everything inside the circle gets wet, not just the edge."],
   ["Trim gets sewn around the outside of a round tablecloth. How much trim do you need?", 0, "Trim is a decorative ribbon. It only goes on the edge."]].forEach(([t, l, warum], i) => {
    const li = document.createElement("li"), p = document.createElement("p"), d = document.createElement("div"), s = document.createElement("small"); p.textContent = t; s.setAttribute("role", "status"); offen.add(i); li.append(p, d, s); $("sorten").append(li);
    ["circumference", "Area"].forEach((n, j) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; d.append(b);
      b.onclick = () => { if (!offen.has(i)) return;
        if (j !== l) { s.textContent = `Not yet. ${l ? "Is this only about the edge, or about everything inside?" : "Is this about everything inside, or only about the edge?"}`; return; }
        offen.delete(i); b.classList.add("stimmt"); b.textContent = "✓ " + n; s.textContent = warum;
        if (!offen.size) { const m = $("sorten-text"); m.className = "antwort ok"; m.innerHTML = "<p><strong>All correct.</strong> Ask yourself first: is it about the edge or about everything inside? Edge: circumference. Inside: area.</p>"; geloest($("sorten"), m); inSicht(m); } }; });
  }); }
const S2 = { art: "rasen", radius: "7 m", hoehe: 360, R: 150 }; kreis($("s2"), { ...S2, flaeche: "?" });
frag($("a-s2"), { frage: "How many square meters of lawn get wet?" + NUR_EINS, einheit: "m²", ...mitPi(p => p * 49),
  ok: "7 m is the radius. A ≈ 3.14 × 7 × 7 = 3.14 × 49 ≈ 153.9.", dann: ZEIG("s2", { ...S2, flaeche: "153.9 m²" }),
  fehler: [irr(p => p * 14, "You calculated 3.14 × 7 × 2. That is the circumference, so only the edge. For the area you need 7 × 7."), irr(p => p * 196, "You used the diameter. A = πr² needs the radius, 7 m here."), { wert: 49, text: "49 is 7 × 7. You still need π." }, irr(p => p * 7, "You multiplied by 7 only once. r² means 7 × 7."), irr(p => (p * 7) ** 2, "You squared π too. First calculate 7 × 7, then times 3.14."), mal3(147)],
  sonst: fast(153.9, "We want the area: A = πr²."), hilfen: ["Everything inside the circle gets wet. So we want the area: A = πr².", "7 m goes from the center to the edge. That is the radius. r² = 7 × 7 = 49.", "3.14 × 49 = 153.86. Rounded, that is 153.9."] });
function pizza(add, x, y, R, ringe) {
  add(el("circle", { cx: x, cy: y, r: R, fill: "#e0a458" })); add(el("circle", { cx: x, cy: y, r: R * .9, fill: "#ffd777" }));
  for (const [m, r, dreh] of ringe) for (let i = 0; i < m; i++) { const a = (i + dreh) * TAU / m; add(el("circle", { cx: x + r * R * Math.cos(a), cy: y + r * R * Math.sin(a), r: 11, fill: "#c4402b", opacity: .8 })); }
  add(linie([x, y], [x + R, y], { stroke: ORANGE, "stroke-width": 6 })); add(el("circle", { cx: x, cy: y, r: 6, fill: "#24221f" }));
}
const KLEIN = [[5, .6, .5]], GROSS = [[7, .38, .5], [13, .74, .5]];
const pizzaBoden = add => add(el("rect", { width: 720, height: 420, fill: "#f7f1e6" }));
function pizzen() {
  const add = leer($("s3"), 420); pizzaBoden(add); pizza(add, 140, 190, 80, KLEIN); pizza(add, 500, 175, 160, GROSS);
  add(schrift([140, 380], "radius 10 cm", "t-klein")); add(schrift([500, 380], "radius 20 cm", "t-klein"));
}
function pizzaPasst(u) {
  if (u === 0) return pizzen();
  const add = leer($("s3"), 420), R = 52, KX = 158, GX = 490, y = 118, t = 256, O = { farbe: "#ffc94d", deck: .9, raender: ["#c98a3c", "#c98a3c"], dick: 5, n: 24 }, p = teil(u, .05, .4);
  pizzaBoden(add); pizza(add, KX, y, R, KLEIN); pizza(add, GX, y, 2 * R, GROSS);
  if (p < 1) { if (p > 0) { scheiben(add, { ...O, cx: KX, cy: y, R, mx: KX, oben: t + R, u1: p, u2: p }); scheiben(add, { ...O, cx: GX, cy: y, R: 2 * R, mx: GX, oben: t, u1: p, u2: p }); } return; }
  const k = scheiben(add, { ...O, cx: 0, cy: 0, R, mx: KX, oben: t + R, u1: 1, u2: 1 }), g = scheiben(add, { ...O, cx: 0, cy: 0, R: 2 * R, mx: GX, oben: t, u1: 1, u2: 1 }), b = k.r - k.l, h = k.b - k.t;
  const umriss = (x, yy, attr) => add(el("polygon", { points: punkte([[x + k.sx, yy], [x + b + k.sx, yy], [x + b, yy + h], [x, yy + h]]), "stroke-linejoin": "round", ...attr }));
  umriss(k.l, k.t, { fill: "none", stroke: BLAU, "stroke-width": 4 });
  [[0, 1], [1, 1], [0, 0], [1, 0]].forEach(([s, z], i) => { const q = teil(u, .44 + i * .13, .56 + i * .13); if (!q) return;
    const x = mix(k.l, g.l + s * b + (z ? 0 : k.sx), q), yy = mix(k.t, g.t + z * h, q); umriss(x, yy, { fill: "#9cc6f0", "fill-opacity": .75, stroke: BLAU, "stroke-width": 4 }); if (q === 1) add(schrift([x + b / 2, yy + h / 2], String(i + 1), "t-gross")); });
  add(schrift([KX, 392], "314 cm²")); add(schrift([GX, 392], "1256 cm²"));
}
pizzen();
frag($("a-s3"), { frage: "How many small pizzas together have the same area as the big one?", einheit: "pizzas", wert: 4,
  ok: "Small: 3.14 × 10 × 10 = 314 cm². Big: 3.14 × 20 × 20 = 1256 cm². Look at the picture: each pizza turns into almost a rectangle. The small one fits into the big one exactly 4 times. Double the radius means four times the area.", dann: () => zeigBewegt("s3", 7500, pizzaPasst, 1000),
  fehler: [{ wert: 2, text: "The radius is twice as long. But the pizza gets bigger in both directions, across and up and down. Work out both areas." }, { wert: 3.14, tol: .15, text: "π says how many times the diameter fits into the circumference. Here you are comparing two areas. Work out both of them." }],
  sonst: "Work out the area of each pizza. How many times does the small area fit into the big one?", hilfen: ["The small pizza: 3.14 × 10 × 10 = 314 cm².", "The big pizza: 3.14 × 20 × 20 = 1256 cm².", "How many times does 314 fit into 1256? 1256 ÷ 314 = 4."] });
const RECHNE = { Ur: (p, r) => p * 2 * r, Ud: (p, r) => p * 2 * r, Ar: (p, r) => p * r * r, Ad: (p, r) => p * r * r };
const PLAN = [["Ur", true], ["dU", false], ["Ar", true], ["Ad", false], ["Ud", false]], GANZ = [3, 5, 6, 7, 8, 9, 11, 12, 15], KOMMA = [1.5, 2.5, 3.5, 4.5];
let richtig = 0, nr = 0, ub = null;
function irrwege(art, r, umf) {
  const d = 2 * r, z = n => zahl(n), alle = {
    Ur: [irr(p => p * r, `You used ${z(r)} as the diameter. But that is the radius. Double it first.`), irr(p => p * r * r, "That is the area. The question asks for the edge."), { wert: d, text: `${z(d)} is the diameter. You still need π.` }, irr(p => p * d * d, "For the circumference you only need the diameter once: πd."), mal3(3 * d)],
    Ud: [irr(p => p * r, "You used the radius. The circumference is π times the diameter."), irr(p => p * 2 * d, `You doubled it. But ${z(d)} is already the diameter.`), irr(p => p * r * r, "That is the area. The question asks for the edge."), irr(p => p * d * d, "For the circumference you only need the diameter once: πd."), mal3(3 * d)],
    Ar: [irr(p => p * d, `You calculated ${z(r)} times 2. That leads to the circumference. But r² means ${z(r)} × ${z(r)}.`), irr(p => p * d * d, "You used the diameter. A = πr² needs the radius."), { wert: r * r, text: `${z(r * r)} is r². You still need π.` }, irr(p => p * r, `You multiplied by ${z(r)} only once. r² means ${z(r)} × ${z(r)}.`), irr(p => (p * r) ** 2, "You squared π too. First calculate r × r, then times 3.14."), mal3(3 * r * r)],
    Ad: [irr(p => p * d * d, `You used the diameter. A = πr² needs the radius. Take half of ${z(d)} first.`), irr(p => p * d, "That is the circumference, so the edge. The question asks for the area inside: π × r × r."), { wert: r * r, text: `${z(r * r)} is r². You still need π.` }, irr(p => p * r, `You multiplied by ${z(r)} only once. r² means ${z(r)} × ${z(r)}.`), mal3(3 * r * r)],
    dU: [irr(p => umf * p, "You multiplied. But the diameter has to be shorter than the circumference."), { wert: r, tol: .02 * r, text: "That is the radius. The question asks for the diameter, from edge to edge." }, { wert: umf / 2, text: "You took half. But the diameter fits into the circumference π times, not 2 times." }, mal3(umf / 3)]
  }[art];
  return alle;
}
function loesung() { const { art, r, umf } = ub; return art === "dU" ? mitPi(p => umf / p) : mitPi(p => RECHNE[art](p, r)); }
function ueben() {
  const [art, gefuehrt] = PLAN[nr] || [wuerfel(["Ur", "Ud", "dU", "Ar", "Ad"]), false], e = wuerfel(["cm", "m"]), alt = ub?.r; let r;
  do r = wuerfel(nr >= 5 && Math.random() < .35 && art !== "dU" ? KOMMA : GANZ); while (r === alt); nr++;
  const d = 2 * r, umf = rund(3.14 * d, 2), z = n => zahl(n), f = RECHNE[art], fl = art[0] === "A", E = fl ? e + "²" : e; ub = { art, r, umf };
  const bild = (x, zwischen = null) => kreis($("s7"), { R: 135, hoehe: 330, radius: art[1] === "r" ? `${z(r)} ${e}` : null, durch: art[1] === "d" ? `${z(d)} ${e}` : art === "dU" ? x : art === "Ur" ? zwischen : null, rand: art[0] === "U" ? x : art === "dU" ? `${z(umf)} ${e}` : null, flaeche: fl ? x : null, quadrat: art === "Ar" ? zwischen : null });
  gefuehrt ? bild("", "?") : bild("?"); $("ueb-neu").classList.remove("haupt");
  const ges = fl ? "We want the area." : art === "dU" ? "We want the diameter." : "We want the circumference.";
  const geg = { r: `The radius is ${z(r)} ${e} long.`, d: `The diameter is ${z(d)} ${e} long.`, U: `The circumference is ${z(umf)} ${e} long.` }[art[1]] + " " + ges;
  $("ueb-gegeben").textContent = geg; $("s7").setAttribute("aria-label", "A circle. " + geg);
  const v314 = art === "dU" ? d : f(3.14, r), genau = zahl(v314, 3), ger = eins(v314), runden = genau === ger ? "" : ` Rounded: ${ger}.`;
  const zeile = art === "dU" ? `${z(umf)} ÷ 3.14 ≈ ${z(d)}.` : fl ? `3.14 × ${z(r * r)} = ${genau}.${runden}` : `3.14 × ${z(d)} = ${genau}.${runden}`;
  const vor = { Ur: [`The diameter is twice as long as the radius: 2 × ${z(r)} = ${z(d)}.`], Ud: ["Circumference is π times diameter: C = πd."], Ar: [`First r²: ${z(r)} × ${z(r)} = ${z(r * r)}.`],
    Ad: [`The rule A = πr² needs the radius. It is half as long as the diameter: ${z(d)} ÷ 2 = ${z(r)}.`, `r² = ${z(r)} × ${z(r)} = ${z(r * r)}.`], dU: ["C = πd. You know C and want d.", `The opposite of multiplying is dividing: ${z(umf)} divided by 3.14.`] }[art];
  const hilfen = [...(art === "Ur" ? ["C = πd. d is the diameter."] : art === "Ar" ? ["The area is A = πr²."] : []), ...(gefuehrt ? [] : vor), zeile];
  const { wert, tol } = loesung(), was = fl ? "What is the area?" : art === "dU" ? "How long is the diameter?" : "How long is the circumference?";
  const okText = (gefuehrt || art === "Ud" || art === "dU" ? "" : vor.join(" ") + " ") + zeile + (art === "dU" ? "" : taste(p => f(p, r), E));
  const irrw = irrwege(art, r, umf).filter(i => Math.abs(i.wert - wert) > tol + .01);
  const letzte = { offen: true, frage: was + (art === "dU" || genau === ger ? "" : NUR_EINS), einheit: E, wert, tol, ok: okText, hilfen, fehler: irrw,
    sonst: fast(wert, fl ? "Area is π times r²." : art === "dU" ? "The diameter fits into the circumference π times. How do you get back?" : "Circumference is π times diameter."),
    dann: (versuche, stufe) => {
      bild((art === "dU" ? z(d) : ger) + " " + E, gefuehrt ? (art === "Ur" ? `${z(d)} ${e}` : `${z(r * r)} ${E}`) : null);
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } };
  if (!gefuehrt) return frag($("a-ueben"), letzte);
  const s1 = art === "Ur" ? { frage: "How long is the diameter?", einheit: e, wert: d, ok: "", hilfen: ["The radius only goes to the center.", vor[0]], sonst: "The diameter is twice as long as the radius.",
      fehler: [{ wert: r, text: "That is the radius. The diameter goes from edge to edge." }, { wert: r / 2, text: "You took half. But the diameter is longer than the radius." }] }
    : { frage: "What is r², the area of the orange square?", einheit: E, wert: r * r, ok: "", hilfen: ["r² means r times r.", vor[0]], sonst: "r² means r times r.", fehler: [{ wert: d, text: `You calculated ${z(r)} × 2. But r² means ${z(r)} × ${z(r)}.` }] };
  zweiSchritte($("a-ueben"), { ...s1, fehler: [...s1.fehler, ...irrw.filter(i => !s1.fehler.some(j => Math.abs(i.wert - j.wert) < .1) && Math.abs(i.wert - s1.wert) > .1)], nach: () => { bild("?", art === "Ur" ? `${z(d)} ${e}` : `${z(r * r)} ${E}`);
    $("ueb-gegeben").innerHTML = `${geg} <strong>${art === "Ur" ? `The diameter is ${z(d)} ${e} long.` : `r² = ${z(r)} × ${z(r)} = ${z(r * r)}.`}</strong>`; } }, letzte);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { const t = $("a-ueben").querySelector(".aufgabe>p").textContent; return /^Step 1/.test(t) ? (ub.art === "Ur" ? 2 * ub.r : ub.r ** 2) : rund(loesung().wert, 1); };
const E1 = { art: "tanz", durch: "8 m" }; for (const i of ["e1", "e2"]) kreis($(i), { ...E1, flaeche: "?" });
erwisch([["We want the area: A = πr².", "This line is right. Square meters measure an area."], ["The radius is 8 m ÷ 2 = 4 m.", "This line is right. The radius is half as long as the diameter."], ["r² = (4 m)² = 8 m²", null], ["A ≈ 3.14 × 8 m² ≈ 25.1 m²", "The answer is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "r² = 4 m × 4 m = 16 m²", 4: "" }, tipp: "What does the small 2 mean?", ok: "He calculated 4 × 2. But the small 2 means 4 times itself." });
frag($("a-erwisch"), { frage: "How many square meters is the dance floor?" + NUR_EINS, einheit: "m²", ...mitPi(p => p * 16),
  ok: "r² = 4 × 4 = 16. A ≈ 3.14 × 16 ≈ 50.2." + taste(p => p * 16, "m²"), dann: ZEIG("e2", { ...E1, flaeche: "50.2 m²" }),
  fehler: [irr(p => p * 8, "That is his answer. He calculated 4 × 2 instead of 4 × 4."), irr(p => p * 64, "You used the diameter. A = πr² needs the radius, so 4 m."), { wert: 16, text: "16 is 4 × 4. You still need π." }, mal3(48)],
  sonst: fast(50.2, "First the radius, then r times r, then times π."), hilfen: ["The radius is half as long as the diameter: 8 ÷ 2 = 4 m.", "r² means r times r: 4 × 4 = 16.", "3.14 × 16 = 50.24. Rounded, that is 50.2."] });
torteOben($("z1"), { bandText: "?" });
frag($("a-ende"), { frage: "How long is the edge of the cake, once all the way around? Round to two decimal places.", ...mitPi(p => p * 2),
  ok: "C ≈ 3.14 × 2 = 6.28. With 4 m of ribbon it could never work.",
  fehler: [{ wert: 4, text: "The professor had 4 m: straight across and back once. The edge is longer." }, irr(p => p * 4, "You doubled it. But 2 m is already the diameter."), irr(p => p, "You used the radius. The circumference is π times the diameter."), mal3(6)],
  sonst: fast(6.28, "The ribbon goes on the edge. So we want the circumference."), hilfen: ["The ribbon goes on the edge. We want the circumference: C = πd.", "The diameter is 2 m. So 3.14 × 2.", "3.14 × 2 = 6.28."],
  dann: () => { $("ende-merke").hidden = false;
    if (profAn) { $("z1").style.display = "none"; $("szene-ende").hidden = false; zeigBewegt("z1", 3000, szeneFest, 400); spricht($("blase-ende"), "“The ribbon fits. Now the cake can spin.”"); }
    else zeigBewegt("z1", 3000, u => torteOben($("z1"), { laenge: TAU * Math.max(.01, teil(u, .05, .9)), bandText: u < 1 ? null : "6.28 m" }), 400); } });
woerterAntippen({ pi: ["The digits of π go on forever after the decimal point: 3.14159… For calculating, 3.14 is enough. The π key on a calculator uses more digits. That is why answers can be a tiny bit different.", ""] });
nachAntwort("a-u5", { satz: "“I gave it a hug. My arms don’t reach all the way around.”" });
nachHilfe("a-f4", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“25 m². Half the guests would have been dancing outside.”" });
starten();

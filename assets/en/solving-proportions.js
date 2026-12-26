/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const X = "x", xb = '<span class="x">x</span>';
const neu = (svg, h, oben = 0) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const nb = s => s.replace(/(\w) ([·:]) (?=\w)/g, "$1\u00a0$2\u00a0");
const zahlFrage = (ziel, o) => aufgabe(ziel, { ...o, ok: nb(o.ok), hilfen: o.hilfen.map(nb), fehler: o.fehler.map(f => ({ ...f, text: nb(f.text) })) });
const TOEPFE = { gruen: { p: "Blue", q: "Yellow", fp: "#1450b4", fq: "#fad728", mitte: "#1e8c46" }, rosa: { p: "Red", q: "White", fp: "#cd1e32", fq: "#fff8f2", mitte: "#e88f98" } };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function mischung(art, p, q) {
  const a = TOEPFE[art], u = p / (p + q), [v, n, w] = u < .5 ? [a.fq, a.mitte, u * 2] : [a.mitte, a.fp, u * 2 - 1];
  return `rgb(${misch(rgb(v), rgb(n), w).map(Math.round).join(",")})`;
}
const becher = (x, y, f, attr = {}) => el("path", { d: `M${x - 17} ${y}h34l-5 34h-24z`, fill: f, stroke: "var(--text)", "stroke-width": 2.5, "stroke-linejoin": "round", ...attr });
function eimer(ziel, x, y, f, frage = "", mass = 1) {
  const g = ziel(el("g", { transform: `translate(${x} ${y + 104}) scale(${mass}) translate(${-x} ${-y - 104})` })), add = e => (g.append(e), e);
  add(el("path", { d: `M${x - 70} ${y + 6}C${x - 60} ${y - 46} ${x + 60} ${y - 46} ${x + 70} ${y + 6}`, fill: "none", stroke: "var(--leise)", "stroke-width": 5 }));
  add(el("path", { d: `M${x - 74} ${y}h148l-16,104h-116z`, fill: f || "var(--papier)", stroke: "var(--text)", "stroke-width": 4, "stroke-linejoin": "round", ...(f ? {} : { "stroke-dasharray": "10 8" }) }));
  if (frage) add(gross(schrift([x, y + 54], frage, "t-z")));
}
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
function zweiEimer(svg, l, r, titel = ["Recipe", "new bucket"], oben = 0, unten = null) {
  const zp = Math.max(l.zp || 1, r.zp || 1), zq = Math.max(l.zq || 1, r.zq || 1), h = 24 + 44 + 2 * 58 + (zp + zq) * 42 + 22 + 116, add = neu(svg, h + (unten ? 44 : 0), oben);
  if (unten) unten.forEach((t, i) => add(schrift([180 + 360 * i, h + 16], t, i ? "t-z" : "")));
  spalte(add, 180, titel[0], { ...l, zp, zq }); spalte(add, 540, titel[1], { ...r, zp, zq });
}
const einfuellen = (svg, l, r, titel, von = 0, unten = null) => bewegung(svg, 2600, t => zweiEimer(svg, l, { ...r, ab: von, u: weich(t, 200, 1300), farbe: t > 1500 ? (() => { const u = weich(t, 1500, 900), z = mischung(r.art, r.p, r.q).match(/\d+/g).map(Number), w = [255, 255, 255]; return `rgb(${misch(w, z, u).map(Math.round).join(",")})`; })() : false }, titel, 0, unten && (t > 2400 ? unten : ["", ""])), 50);
function bruchBild(add, x, y, o, u, { px = 60, b = 74, ko = "", ku = "" } = {}) {
  add(linie([x - b / 2, y], [x + b / 2, y], { stroke: "var(--text)", "stroke-width": 4 }));
  const t = [[o, y - px * .62, ko], [u, y + px * .72, ku]].map(([s, yy, k]) => add(gross(schrift([x, yy], s, String(s) === X ? "t-z" : k), px)));
  return t;
}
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
function mengen(svg, l, r, art) {
  const add = neu(svg, 280), y = 140;
  [[185, l], [535, r]].forEach(([x, w]) => {
    add(linie([x - 145, y], [x + 145, y], { stroke: "var(--text)", "stroke-width": 4 }));
    w.forEach((n, i) => { const yy = y + (i ? 66 : -66), g = add(el("g", { transform: `translate(${x - 112} ${yy})` })); g.innerHTML = DING[art[i][1]];
      const wort = n === 1 && art[i][2] || art[i][0], frei = typeof n === "string"; add(el("text", { x: x - 72, y: yy, "text-anchor": "start", "dominant-baseline": "middle", class: frei ? "t-z" : "" }, `${frei ? n : zahl(n)} ${wort}`)); });
  });
  add(gross(schrift([360, y], "="), 48));
}
const KAKAO = [["spoons", "loeffel"], ["mugs", "tasse"]], TEIG = [["spoons", "loeffel"], ["pancakes", "pfannkuchen"]], LIMO = [["lemons", "zitrone"], ["glasses", "glas"]], WAFFEL = [["eggs", "ei"], ["waffles", "waffel"]], ZUCKER = [["spoons", "loeffel"], ["muffins", "muffin"]];
function karte(svg, burg = "x cm") {
  const add = neu(svg, 400), t = (x, y, s, f = "#24221f", a = "start") => { const e = schrift([x, y], s, "", a); e.style.fill = f; e.style.stroke = "#fff"; return add(e); };
  add(el("rect", { width: 720, height: 400, fill: "#dcebc4" })); add(el("path", { d: "M0 330Q180 290 330 345T720 320V400H0Z", fill: "#c4dba2" }));
  for (const [x, y] of [[560, 60], [610, 85], [655, 50], [30, 215], [66, 235]]) add(el("path", { d: `M${x} ${y - 24}l17 34h-34z`, fill: "#4f8f53" }));
  const weg = (x, y, l) => { add(linie([x, y], [x + l, y], { stroke: "#b84a00", "stroke-width": 7, "stroke-dasharray": "2 14" })); for (const q of [x, x + l]) add(el("circle", { cx: q, cy: y, r: 9, fill: "#fff", stroke: "#24221f", "stroke-width": 4 })); };
  weg(110, 105, 200); add(el("ellipse", { cx: 370, cy: 105, rx: 46, ry: 24, fill: "#5aa6d8" })); t(432, 105, "Lake");
  t(110, 58, "4 cm on the map", "#1259a8"); t(110, 154, "6 km in real life");
  weg(110, 280, 500); add(el("path", { d: "M622 296v-52h12v12h10v-12h12v12h10v-12h12v52z", fill: "#8b8f98", stroke: "#4a4d55", "stroke-width": 3 })); t(650, 222, "Castle", "#24221f", "middle");
  t(110, 233, burg + " on the map", "#8a1660"); t(110, 329, "15 km in real life");
}
function dreiecke(svg, a, b, k, text, spiegel = false) {
  const m = Math.min(400 / (a * (1 + k)), 230 / (b * Math.max(1, k))), H = b * Math.max(1, k) * m, h = H + 120, add = neu(svg, Math.round(h)), y = H + 40; let x = 50;
  [[1, "klein", 0], [k, "gross", 2]].forEach(([f, c, i]) => {
    const B = a * f * m, T = b * f * m, xk = x + B; if (i) x += 0;
    add(el("polygon", { points: punkte([[x, y], [xk, y], [xk, y - T]]), fill: `var(--${c})`, "fill-opacity": .2, stroke: `var(--${c})`, "stroke-width": 6, "stroke-linejoin": "round" }));
    add(schrift([x + B / 2, y + 36], text[i], /^x/.test(text[i]) ? "t-z" : "t-" + c)); add(schrift([xk + 14, y - T / 2], text[i + 1], /^x/.test(text[i + 1]) ? "t-z" : "t-" + c, "start"));
    x = xk + 130;
  });
}
const FILM = (() => {
  const GUT = mischung("gruen", 2, 5), ROH = "#f7f1e4", GRAU = "#c9a57a", BLAU = TOEPFE.gruen.fp, GELB = TOEPFE.gruen.fq, OCKER = "#7d5a00", LILA = "#8a1660", RAND = "#3b2c21", TINTE = "#24221f";
  const gruppe = (attr, ...teile) => { const g = el("g", attr); g.append(...teile.filter(Boolean)); return g; };
  const flaeche = (d, fill, mehr = {}) => el("path", { d, fill, ...mehr }), kasten = (x, y, b, h, fill, mehr = {}) => el("rect", { x, y, width: b, height: h, fill, ...mehr });
  const zug = (d, stroke = RAND, w = 2, mehr = {}) => el("path", { d, fill: "none", stroke, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...mehr });
  const wort = (x, y, t, gr = 16, farbe = TINTE) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${farbe};stroke:none`; return e; };
  const lauf = (t, ab, ms) => Math.min(Math.max((t - ab) / ms, 0), 1);
  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; return {
    augenhoch: a(-9.8) + a(3.8) + '<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>' + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7) }; })());
  function professor({ x, y, gr = 150, wie = "steht", greift, greift2, spiegel = false, ...mehr }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG[wie], ...mehr }, arm = (z, sx) => { const dx = (z[0] - x) / m * (spiegel ? -1 : 1) - sx, dy = (z[1] - y) / m + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
    if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
    const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = PROFFIGUR.profBild(["steht", o]); return g;
  }
  const glas = (x, y, f, b = 18, mehr = {}) => flaeche(`M${x - b / 2} ${y - b}h${b}l${-b * .15} ${b}h${-b * .7}z`, f, { stroke: TINTE, "stroke-width": Math.max(1.2, b * .08), "stroke-linejoin": "round", ...mehr });
  const reihe = (x, y, n, f, { b = 18, weite = b * 1.15, je = 99, hoch = b * 1.25 } = {}) => gruppe({}, ...Array.from({ length: n }, (_, i) => glas(x + (i % je) * weite, y + Math.floor(i / je) * hoch, f, b)));
  const kuebel = (x, y, f, m = 1) => gruppe({ transform: `translate(${x} ${y}) scale(${m})` }, zug("M-23-38C-20-58 20-58 23-38", "#625d55", 2.5), flaeche("M-25-40h50l-5 40h-40z", f, { stroke: TINTE, "stroke-width": 2.5, "stroke-linejoin": "round" }));
  const karte = (x, y, b, h) => kasten(x, y, b, h, "#fff", { rx: 8, stroke: TINTE, "stroke-width": 2.5 });
  const wand = (b, ...teile) => { let x = 0; b(kasten(0, 0, 390, 216, ROH)); for (const [w, f] of teile) { b(kasten(x, 0, w + (x + w < 390 ? .5 : 0), 216, f)); x += w; } b(kasten(0, 226, 390, 34, "#b98a5a")); b(kasten(-2, 214, 394, 13, "#fff", { stroke: "#c9c2b4", "stroke-width": 1.5 })); };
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
  function geschafft(ziel) {
    const svg = ziel.appendChild(el("svg", { class: "hell", viewBox: "0 0 390 260", role: "img", "aria-label": "The whole wall is now the same light green. The chameleon sits in front of it, and you can only see its eyes. Professor Thumb is looking for it." })), b = e => svg.append(e);
    wand(b, [390, GUT]); b(karte(8, 10, 134, 94)); b(wort(27, 34, "8", 26, BLAU)); b(reihe(52, 43, 8, BLAU, { b: 9, weite: 10.4 })); b(wort(30, 76, "20", 26, OCKER)); b(reihe(58, 74, 20, GELB, { b: 7, weite: 8.2, je: 10, hoch: 11 }));
    b(chamaeleon({ x: 146, y: 236, m: 1.5, vorn: GUT, versteckt: .93, mund: "froh", blick: [.9, -.3] })); b(kuebel(364, 253, GUT, .85)); b(professor({ x: 300, y: 254, gr: 160, arm: [98, 168, 1.05], arm2: [-22, -8], hals: "rotate(-7 -1 -92)", vorn: true }));
  }
  return { geschafft };
})();
FILM.geschafft($("szene-ende")); $("blase-ende").textContent = "Professor Thumb: “The color matches exactly. But where is the chameleon?”"; $("blase-ende").hidden = false;
const G = (p, q, mehr = {}) => ({ art: "gruen", p, q, ...mehr }), R = (p, q, mehr = {}) => ({ art: "rosa", p, q, ...mehr }), KL = { mass: .7 };
$("blau").oninput = () => {
  const n = +$("blau").value, t = $("blau-text"), passt = n === 4;
  zweiEimer($("f1"), G(2, 5, { zp: 2, mass: .7 }), G(n, 10, { zp: 2, zq: 2 }), undefined, 100); $("blau").setAttribute("aria-valuetext", n + " cups of blue");
  t.classList.toggle("gut", passt);
  t.textContent = passt ? "4 cups of blue. The two colors are exactly the same. There are 5 more cups of yellow than in the recipe, but only 2 more cups of blue." : n < 4 ? "The new bucket is still too yellow." : "The new bucket is too blue.";
  if (passt) fertigMit($("farbe-1"));
};
$("blau").oninput();
beimZeigen["farbe-1"] = einmal(filmBuehne($("farbe-1"), szeneFilm("verhaeltnisgleichungen-1", "A corner of the wall is painted light green: 2 cups of blue and 5 cups of yellow. An orange chameleon walks in front of it and turns just as green; you can only see its eye. A child points at the whole wall. Professor Thumb wonders: 20 cups of yellow, how much blue? He keeps adding one cup of blue and one cup of yellow until he has 17 blue and 20 yellow. He goes on painting with that, but this green is much darker. Now the chameleon is light at the front and dark at the back and gives him an angry look. He thinks the two colors are the same. The question is still open.")));
zweiEimer($("f2"), G(2, 5, KL), G(null, 10, { zp: 2, zq: 2 }), undefined, 0, ["", ""]);
zahlFrage($("a-plus"), { frage: "How many cups of blue does the professor use if he figures it this way?", einheit: "cups", wert: 7,
  ok: "2 + 5 = 7. Compare the buckets: 7 to 10 is far too blue; the right green is on the left. Adding the same amount of both colors doesn’t work.", dann: () => einfuellen($("f2"), G(2, 5, KL), G(7, 10, { zp: 2, zq: 2 }), ["Recipe", "Professor"], 2, ["right green", "too blue"]),
  fehler: [{ wert: 4, text: "With 4 cups the color is right. But the question is what the professor gets: 5 cups more than in the recipe." }, { wert: 5, text: "5 cups are added. How many cups of blue were already in the recipe?" }, { wert: 15, text: "You counted from the yellow. For blue, the recipe says 2 cups." }],
  sonst: "The recipe has 2 cups of blue. He uses 5 more.", hilfen: ["The recipe has 2 cups of blue.", "The professor uses 5 cups more.", "2 + 5 = 7."] });
function portionen(svg, t = null) {
  const add = neu(svg, 440), a = TOEPFE.gruen, reihe = (y, von, bis, f) => { for (let i = von; i < bis; i++) add(becher(70 + i * 62 + (i > 1 ? 80 : 0), y, f)); };
  add(schrift([40, 22], "Recipe", "", "start")); add(schrift([40, 62], "2 blue", "", "start")); add(schrift([274, 62], "5 yellow", "", "start")); reihe(88, 0, 2, a.fp); reihe(88, 2, 7, a.fq);
  add(linie([30, 146], [690, 146], { stroke: "var(--linie)", "stroke-width": 4 }));
  add(schrift([40, 180], t !== null && t > 3000 ? "6 blue" : "? blue", "t-z", "start")); add(schrift([274, 180], "15 yellow", "", "start"));
  for (let r = 0; r < 3; r++) reihe(216 + r * 70, 2, 7, a.fq);
  if (t === null) { add(el("circle", { cx: 100, cy: 304, r: 50, fill: "none", stroke: "var(--z)", "stroke-width": 4, "stroke-dasharray": "10 8" })); return void add(gross(schrift([100, 306], "?", "t-z"), 60)); }
  for (let r = 0; r < 3; r++) { const u = weich(t, 300 + r * 900, 750); if (t > 300 + r * 900) reihe(88 + (128 + r * 70) * u, 0, 2, a.fp); if (u === 1) add(el("rect", { x: 40, y: 208 + r * 70, width: 646, height: 52, rx: 12, fill: "none", stroke: "var(--klein)", "stroke-width": 4 })); }
}
portionen($("f3"));
zahlFrage($("a-portion"), { frage: "How many cups of blue belong in the big batch?", einheit: "cups", wert: 6,
  ok: "15 cups of yellow is 3 times 5 cups. So it is 3 times the recipe, and that means 3 times as much blue: 3 · 2 = 6.", dann: () => bewegung($("f3"), 3300, t => portionen($("f3"), t), 91),
  fehler: [{ wert: 12, text: "You added 10, like the professor. That makes it too blue. How many times does the recipe fit into the big batch?" }, { wert: 3, text: "The recipe fits in 3 times. How many cups of blue is that in all?" }, { wert: 2, text: "2 cups are only enough for 5 cups of yellow." }, { wert: 4, text: "4 cups are enough for 10 cups of yellow. Here there are 15." }],
  sonst: "How many times do the recipe’s 5 cups of yellow fit into 15 cups?", hilfen: ["One row has 5 cups of yellow, just like the recipe. There are 3 rows.", "Every row gets 2 cups of blue.", "3 · 2 = 6."] });
const einBruch = b => bruch(...b.split("/").map(z => z === X ? xb : z));
const bruchText = s => s.replace(/\w+\/\w+( = \w+\/\w+)?/g, g => `<span class="nowrap">${g.split(" = ").map(einBruch).join(" = ")}</span>`);
const brueche = ziel => ziel.querySelectorAll(".auswahl button").forEach(b => { b.innerHTML = bruchText(b.textContent); });
function rosaBild(t = null) {
  const add = neu($("f4"), 590), y = 520, paar = (x, p, q) => { add(gross(schrift([x - 62, y], `${p}\u00a0\u003A\u00a0${q}`), 48)); return bruchBild(add, x + 72, y, String(p), String(q), { px: 52, b: 64 }); };
  spalte(add, 180, "Green", G(2, 5)); spalte(add, 540, "Pink", R(3, 4)); add(schrift([180, 440], "Blue to yellow")); add(schrift([540, 440], "Red to white", "t-z"));
  paar(180, 2, 5); if (t === null) return void add(gross(schrift([540, y], "?", "t-z"), 60));
  const [o, u] = paar(540, 3, 4); nameFliegt(o, t, 300, [540, 112]); nameFliegt(u, t, 1200, [540, 212]);
}
rosaBild();
auswahl($("a-verh"), { frage: "What is the ratio of red to white as a fraction?", dann: () => bewegung($("f4"), 2300, rosaBild, 50), antworten: [
  ["3/4", true, "3 cups of red to 4 cups of white: 3 : 4, or as a fraction three fourths. What is named first goes on top."], ["4/3", false, "That is white to red. Red is named first, so red goes on top."],
  ["3/7", false, "7 is all the cups together. Here you compare red with white, not red with everything."]] });
brueche($("a-verh"));
gleichung($("f5"), ["2", "5"], ["6", "15"], { pfeil: ["· 3", "· 3"], namen: ["Blue", "Yellow"] });
gleichung($("g1"), ["3", "4"], [X, "12"], { namen: ["Red", "White"] });
zahlFrage($("a-hoch"), { frage: "What is x? This many cups of red belong in the big bucket:", einheit: "cups", wert: 9,
  ok: "On the bottom, 4 becomes 12, so times 3. Do the same on top: 3 · 3 = 9.", dann: () => bewegung($("g1"), 2900, t => gleichung($("g1"), ["3", "4"], [t > 2300 ? "9" : X, "12"], { namen: ["Red", "White"], pfeil: ["· 3", "· 3"], u: [weich(t, 1500, 800), weich(t, 300, 800)] })),
  fehler: [{ wert: 11, text: "You added 8. That makes the pink too red. On the bottom, 4 becomes 12: times what?" }, { wert: 3, text: "Times 3 is right. Now multiply the 3 cups of red by 3, too." }, { wert: 16, text: "You took the 4 on top and the 3 on the bottom. Red is on top, and the recipe has 3 cups of it." }],
  sonst: "On the bottom, 4 times what number is 12? Use the same number on top.", hilfen: ["Look at the cups of white on the bottom: 4 becomes 12. That is times 3.", "Do the same on top: 3 cups of red times 3.", "3 · 3 = 9."] });
const um = t => `<span class="um">| ${t}</span>`;
mengen($("g2"), [X, 6], [12, 4], KAKAO);
$("heft-1").innerHTML = heftSchritte([
  ["Write the spoons on top and the mugs on the bottom, the same way on the left and right.", `${bruch(xb, 6)} = ${bruch(12, 4)}`],
  ["The fraction bar means divided by: x is divided by 6. The opposite is times 6. Do that to both sides of the equation.", `${xb} ÷ 6 = ${bruch(12, 4)}` + um("· 6")],
  ["On the left, x is left alone, because “divided by 6” and “times 6” cancel. On the right there is now times 6.", `${xb} = ${bruch(12, 4)} · 6`],
  ["12 fourths times 6 is 12 · 6 fourths. So you may write the 6 on top next to the 12.", `${xb} = ${bruch("12 · 6", 4)}`],
  ["Work out the top: 12 · 6 = 72. Then divide by 4.", `${xb} = ${bruch(72, 4)} = 18`],
  ["Check: 18 spoons for 6 mugs is 3 spoons per mug. So is 12 spoons for 4 mugs. It works.", "18 ÷ 6 = 12 ÷ 4"]]);
mengen($("g3"), [X, 8], [9, 6], TEIG);
zahlFrage($("a-oben"), { frage: "How many spoons of flour do you need for 8 pancakes?", einheit: "spoons", wert: 12, dann: () => mengen($("g3"), ["12", 8], [9, 6], TEIG),
  ok: "Multiply both sides of the equation by 8: x = 9 · 8 ÷ 6 = 72 ÷ 6 = 12.",
  fehler: [{ wert: 11, text: "You added 2, because it is 2 more pancakes. But each pancake needs more than 1 spoon of flour." }, { wert: 72, text: "9 · 8 = 72 is right. Now you still have to divide by 6." }, { wert: 6.75, text: "You worked out 9 · 6 ÷ 8. But more pancakes need more flour. The 8 is under the x, so multiply by 8." }, { wert: 48, text: "You worked out 6 · 8. But the number on the top right is 9." }],
  sonst: "x is divided by 8. What is the opposite?", hilfen: ["x is divided by 8. Multiply both sides of the equation by 8.", "Then the right side has 9 · 8 = 72 on top and 6 on the bottom.", "72 ÷ 6 = 12."] });
gleichung($("g4"), ["15", X], ["3", "4"], { namen: ["Red", "White"] });
auswahl($("a-dreh"), { frage: "Which equation describes the same color, with white on top and red on the bottom?", dann: () => gleichung($("g4"), [X, "15"], ["4", "3"], { namen: ["White", "Red"] }), antworten: [
  ["x/15 = 3/4", false, "Now white is on top on the left, but red is still on top on the right. Flip both fractions, not just one."],
  ["15/x = 4/3", false, "Red is still on top on the left, but white is on top on the right. Flip both fractions, not just one."],
  ["x/15 = 4/3", true, nb("Both fractions are flipped. Now x is on top. Multiply both sides by 15: x = 4 · 15 ÷ 3 = 20. That is 20 cups of white.")]] });
brueche($("a-dreh"));
const wegK = [false, false];
function kreuzBild(t = null, extra = "") {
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
  if (wegK[0] && wegK[1]) { m.className = "antwort ok"; m.innerHTML = "<p><strong>You did it.</strong> No more fractions: 3 · 12 = 4 · 9, both are 36. Look at the picture: you multiply crosswise.</p>"; geloest(m, m); bewegung($("k1"), 3400, kreuzBild, 91); }
  else { m.className = "antwort hinweis"; m.innerHTML = i ? "<p>The right side said “divided by 12.” Times 12 cancels that, so 9 stays there. On the left, the 12 goes on top. The left side is still a fraction.</p>" : "<p>The left side said “divided by 4.” Times 4 cancels that, so 3 stays there. On the right, the 4 goes on top. The right side is still a fraction.</p>"; kreuzBild(); }
  inSicht(m);
}; });
$("mal-3").onclick = () => {
  if (wegK[0] && wegK[1]) return; const m = $("kreuz-text"), offen = wegK[0] ? "the fraction with 12 on the right" : wegK[1] ? "the fraction with 4 on the left" : "";
  kreuzBild(null, " · 3"); m.className = "antwort hinweis"; inSicht(m);
  m.innerHTML = `<p>The equation is still true. ${offen ? `But ${offen} is still there` : "But both fractions are still there"}, only the numbers on top are bigger. So times 3 doesn’t help, and we take it away again. What number are you dividing by? The opposite of that gets rid of the fraction.</p>`;
};
{ const add = neu($("k2"), 300), y = 105;
  [[180, "3", "4", "9", "12"], [540, "a", "b", "c", "d"]].forEach(([m, a, b, c, d]) => { const xl = m - 95, xr = m + 95;
    add(linie([xl + 26, y - 26], [xr - 28, y + 32], { stroke: "var(--klein)", "stroke-width": 6, opacity: .75 })); add(linie([xl + 26, y + 32], [xr - 28, y - 26], { stroke: "var(--gross)", "stroke-width": 6, opacity: .75 }));
    bruchBild(add, xl, y, a, b, { px: 52, b: 64, ko: "t-klein", ku: "t-gross" }); bruchBild(add, xr, y, c, d, { px: 52, b: 64, ko: "t-gross", ku: "t-klein" }); add(gross(schrift([m, y], "="), 52));
    add(gross(schrift([xl + 4, 245], `${a} · ${d}`, "t-klein"), 48)); add(gross(schrift([m + 4, 245], "="), 48)); add(gross(schrift([xr + 4, 245], `${b} · ${c}`, "t-gross"), 48)); });
  add(linie([360, 30], [360, 270], { stroke: "var(--linie)", "stroke-width": 4 })); }
mengen($("k3"), [6, X], [4, 10], LIMO);
$("heft-2").innerHTML = heftSchritte([
  ["Write the lemons on top and the glasses on the bottom, the same way on the left and right.", `${bruch(6, xb)} = ${bruch(4, 10)}`],
  ["Cross multiply: top left times bottom right, bottom left times top right.", `6 · 10 = ${xb} · 4`],
  ["Calculate. x · 4 is the same as 4x.", `60 = 4${xb}` + um("÷ 4")],
  ["x is multiplied by 4. Divide both sides of the equation by 4.", `15 = ${xb}`],
  ["Check: put 15 in for x and cross multiply. Both sides are 60. It works.", "6 · 10 = 15 · 4"]]);
mengen($("k4"), [9, X], [6, 8], WAFFEL);
zahlFrage($("a-kreuz"), { frage: "How many waffles do 9 eggs make?", einheit: "waffles", wert: 12, dann: () => mengen($("k4"), [9, "12"], [6, 8], WAFFEL),
  ok: "Cross multiply: 9 · 8 = x · 6, so 72 = 6x. And 72 ÷ 6 = 12.",
  fehler: [{ wert: 11, text: "You added 3, because it is 3 more eggs. But one egg makes more than one waffle." }, { wert: 72, text: "9 · 8 = 72 is right. The other side of the equation is 6x. You still have to divide by 6." }, { wert: 6.75, text: "You worked out 9 · 6 ÷ 8. Cross multiplying means top left times bottom right, so 9 · 8." }],
  sonst: "Cross multiply: 9 times 8 on one side of the equation, x times 6 on the other.", hilfen: ["Cross multiply: 9 · 8 = x · 6.", "9 · 8 = 72. So 72 = 6x.", "Divide by 6: 72 ÷ 6 = 12."] });
karte($("t1")); karte($("t2"));
auswahl($("a-karte"), { frage: "Which equation fits?", antworten: [
  ["4/6 = 15/x", false, "The cm are on top on the left, but the km are on top on the right. That doesn’t match. Like things belong in like places."],
  ["4/x = 15/6", false, "The left side has only cm, the right side only km. But the lake is on top on the left and the castle on the right. Something is switched here, too."],
  ["4/6 = x/15", true, "Both times, the cm on the map are on top and the km in real life are on the bottom. The lake is on the left, the castle on the right."]] });
brueche($("a-karte"));
zahlFrage($("a-weg"), { frage: "How long is the trail to the castle on the map?", einheit: "cm", wert: 10, dann: () => karte($("t2"), "10 cm"),
  ok: "Cross multiply: 4 · 15 = 6 · x, so 60 = 6x. And 60 ÷ 6 = 10.",
  fehler: [{ wert: 13, text: "You added 9. But 9 km more is not 9 cm more on the map." }, { wert: 60, text: "4 · 15 = 60 is right. Now you still have to divide by 6." }, { wert: 22.5, tol: .06, text: "Something is switched here. 15 km belongs on the bottom, because the km are on the bottom." }, { wert: 1.6, text: "You worked out 4 · 6 ÷ 15. But the trail to the castle is longer than the one to the lake." }],
  sonst: "Cross multiply: 4 times 15 and 6 times x.", hilfen: ["Cross multiply: 4 · 15 = 6 · x.", "4 · 15 = 60. So 60 = 6x.", "Divide by 6: 60 ÷ 6 = 10."] });
const D3 = ["10 cm", "6 cm", "15 cm"]; dreiecke($("t3"), 10, 6, 1.5, [...D3, X]);
zahlFrage($("a-dreieck"), { frage: "How tall is the blue triangle?", einheit: "cm", wert: 9, dann: () => dreiecke($("t3"), 10, 6, 1.5, [...D3, "9 cm"]),
  ok: `Height on top, base on the bottom: ${bruch(xb, 15)} = ${bruch(6, 10)}. Cross multiply: 10x = 90, so x = 9.`,
  fehler: [{ wert: 11, text: "You added 5 cm. Then the blue triangle would be steeper than the orange one. But the shape should stay the same." }, { wert: 25, text: "Something is switched here. In the orange triangle, the height is shorter than the base. It has to be that way in the blue one, too." }, { wert: 90, text: "6 · 15 = 90 is right. Now you still have to divide by 10." }, { wert: 4, text: "You worked out 6 · 10 ÷ 15. But the blue triangle is bigger than the orange one." }],
  sonst: "Set up an equation: height on top and base on the bottom in both fractions.", hilfen: ["Height on top, base on the bottom. For the blue triangle that is x to 15, for the orange one 6 to 10.", `${bruch(xb, 15)} = ${bruch(6, 10)}. Cross multiply: x · 10 = 15 · 6 = 90.`, "Divide by 10: 90 ÷ 10 = 9."] });
const T4 = ["big bucket", "small bucket"]; zweiEimer($("t4"), R(12, 20, { zp: 3, zq: 4 }), R(null, 5, { mass: .55 }), T4);
zahlFrage($("a-zurueck"), { frage: "How many cups of red belong in the small bucket?", einheit: "cups", wert: 3, dann: () => einfuellen($("t4"), R(12, 20, { zp: 3, zq: 4 }), R(3, 5, { mass: .55 }), T4),
  ok: `${bruch(xb, 5)} = ${bruch(12, 20)}. Cross multiply: 20x = 60, so x = 3. Or shorter: 20 ÷ 4 = 5, so also 12 ÷ 4 = 3.`,
  fehler: [{ wert: 48, text: "You multiplied by 4. But the small bucket needs less than the big one." }, { wert: 60, text: "12 · 5 = 60 is right. Now you still have to divide by 20." }, { wert: 4, text: "The big bucket holds 4 times as much as the small one. What does that mean for the 12 cups of red?" }, { wert: 8, text: "8 is the difference between 12 and 20. What matters is multiplying, not the difference." }],
  sonst: "Write red on top and white on the bottom, for both buckets.", hilfen: [`Red on top, white on the bottom: ${bruch(xb, 5)} = ${bruch(12, 20)}.`, "Cross multiply: x · 20 = 5 · 12 = 60.", "Divide by 20: 60 ÷ 20 = 3."] });
const DINGE = [
  { art: LIMO, o: "lemons", satz: (a, b) => `${a} lemons make ${b} glasses of lemonade. It should always taste the same.`, will: d => `You want to make ${d} glasses.`, hast: c => `You have ${c} lemons. x is the number of glasses of lemonade you get.`, r: [[1, 2], [2, 3], [2, 5], [1, 3]] },
  { art: WAFFEL, o: "eggs", satz: (a, b) => `${a} eggs make ${b} waffles. The recipe stays the same.`, will: d => `You want to make ${d} waffles.`, hast: c => `You have ${c} eggs. x is the number of waffles you get.`, r: [[2, 3], [3, 4], [1, 2], [2, 5]] },
  { art: ZUCKER, o: "spoons of sugar", satz: (a, b) => `For ${b} muffins you need ${a} spoons of sugar. All muffins should be equally sweet.`, will: d => `You want to bake ${d} muffins.`, hast: c => `You have ${c} spoons of sugar. x is the number of muffins you can make with that.`, r: [[2, 3], [3, 4], [3, 5], [4, 5]] },
  { art: KAKAO, o: "spoons of cocoa", satz: (a, b) => `For ${b} mugs you need ${a} spoons of cocoa. It should always taste the same.`, will: d => `You want to make ${d} mugs.`, hast: c => `You have ${c} spoons of cocoa. x is the number of mugs you can make with that.`, r: [[3, 1], [3, 2], [5, 2], [2, 1]] }];
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const PLAN = ["oben", "unten"], UEBEN = sortenZiel({ dreieck: "Triangles", oben: "x is on top", rueck: "Number missing in the recipe", unten: "x is on the bottom" });
function stelle(art) {
  if (art === "dreieck") {
    const [p, q] = wuerfel([[3, 4], [2, 3], [3, 5], [2, 5], [4, 5]]), [m, n] = wuerfel([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6]]), h = Math.random() < .5;
    const kl = [q * m, p * m], gr = [q * n, p * n], P = h ? kl[1] : kl[0], S = h ? gr[0] : gr[1], R = h ? kl[0] : kl[1];
    return { P, S, R, x: h ? gr[1] : gr[0], einheit: "cm", frage: h ? "How tall is the blue triangle?" : "How long is the base of the blue triangle?", text: `The blue triangle is the orange one, only enlarged. The ratio of height to base is the same in both. x is the ${h ? "height" : "base"} of the blue triangle.`,
      auf: `Both fractions have the ${h ? "height" : "base"} on top and the ${h ? "base" : "height"} on the bottom: `, gl: [[X, S], [P, R]],
      malen: x => dreiecke($("s7"), kl[0], kl[1], n / m, [kl[0] + " cm", kl[1] + " cm", h ? gr[0] + " cm" : x ? x + " cm" : X, h ? (x ? x + " cm" : X) : gr[1] + " cm"]) };
  }
  const D = wuerfel(DINGE), [p, q] = wuerfel(D.r); let [m, n] = wuerfel([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [4, 6], [3, 2], [5, 3]]);
  if (art === "zurueck" && n > m) [m, n] = [n, m];
  let a = p * m, b = q * m, c = p * n, d = q * n; const [o, u] = [D.art[0][0], D.art[1][0]];
  if (art === "komma") {
    const k = wuerfel([[6, 4, 5], [6, 4, 7], [5, 10, 7], [9, 6, 5], [10, 4, 3], [7, 2, 5]]); [a, b, d] = k; c = a * d / b; const Z = DINGE[3];
    return { P: a, S: d, R: b, x: c, einheit: "spoons", frage: `How many spoons of cocoa do you need for ${d} mugs? Half spoons are allowed.`, text: `${Z.satz(a, b)} ${Z.will(d)} x is the number of spoons of cocoa for that.`, auf: "Spoons on top, mugs on the bottom: ", gl: [[X, d], [a, b]], malen: x => mengen($("s7"), [x ? zahl(x) : X, d], [a, b], KAKAO) };
  }
  if (art === "rueck") return { P: c, S: b, R: d, x: a, rueck: true, einheit: o, frage: "Which number belongs where the question mark is?", text: `This time you already know x: x = ${c} ${D.o} for ${d} ${u}. Instead, a number is missing in the recipe: How many ${D.o} do you need there for ${b} ${u}? The two ratios are equal.`, auf: "Put in x: ", gl: [[c, d], ["?", b]],
    malen: x => mengen($("s7"), [`x = ${c}`, d], [x ? String(x) : "?", b], [["", D.art[0][1]], D.art[1]]) };
  const oben = art === "oben" || (art !== "unten" && Math.random() < .5);
  return { P: oben ? a : b, S: oben ? d : c, R: oben ? b : a, x: oben ? c : d, einheit: oben ? o : u, frage: `How many ${oben ? D.o : u} is x?`, text: `${D.satz(a, b)} ${oben ? `${D.will(d)} x is the number of ${D.o} for that.` : D.hast(c)}`, auf: `Put ${o} on top and ${u} on the bottom: `, gl: oben ? [[X, d], [a, b]] : [[c, X], [a, b]],
    malen: x => mengen($("s7"), oben ? [x ? String(x) : X, d] : [c, x ? String(x) : X], [a, b], D.art) };
}
function irrwege({ P, S, R, x }) {
  const alle = [[P + S - R, "You added or subtracted. But a ratio is about multiplying."], [P * S, `${P} · ${S} = ${P * S} is right. Now you still have to divide by ${R}.`], [P * R / S, "You did not cross multiply. Which two known numbers are diagonally across from each other?"], [R * S / P, "Something is switched here. Like things belong in like places."], [S / R, "That is only the “times how much.” Now multiply the right number by it."]];
  return alle.filter(([w], i) => w > 0 && Math.abs(w - x) > .1 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < 1e-6)).map(([wert, text]) => ({ wert, text, tol: .05 }));
}
let nr = 0, fig = null;
function ueben() {
  const art = PLAN[nr] || UEBEN.naechste() || wuerfel(["oben", "unten", "rueck", "dreieck", "zurueck", ...(nr > 5 ? ["komma"] : [])]), gefuehrt = nr < 2, vorher = fig?.x; nr++;
  do fig = { ...stelle(art), schritt: 0 }; while (fig.x === vorher || [fig.P, fig.S, fig.R].includes(fig.x) || fig.P === fig.S || fig.R === fig.S || fig.P === fig.R || fig.P * fig.S === fig.x);
  const f = fig, N = f.P * f.S, glHtml = f.gl.map(b => bruch(...b.map(z => z === X ? xb : z))).join(" = "), name = f.rueck ? "?" : X, z = zahl(f.x);
  f.malen(); $("s7").setAttribute("aria-label", f.text + " " + f.frage); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = f.text;
  const S1 = [`${f.auf}${glHtml}.`, `Cross multiply: ${name} · ${f.R} = ${f.P} · ${f.S} = ${N}.`], ende = `Divide by ${f.R}: ${N} ÷ ${f.R} = ${z}.`;
  const fertigDann = (hilfen, stufe) => {
    f.malen(f.x);
    UEBEN.erledigt(art, { gefuehrt });
  };
  const lang = () => { const hilfen = f.schritt ? [`${name} is multiplied by ${f.R}. What is the opposite?`, ende] : [...S1, ende];
    zahlFrage($("a-ueben"), { offen: true, frage: (f.schritt ? "Step 2 of 2: " : "") + f.frage, einheit: f.einheit, wert: f.x, tol: .004, ok: `${S1[1]} ${ende}`, hilfen, fehler: irrwege(f), sonst: f.schritt ? `${N} equals ${f.R} times ${name}.` : "Set up the equation and cross multiply.", dann: (_, stufe) => fertigDann(hilfen, stufe) }); };
  if (!gefuehrt) return lang();
  f.schritt = 1; const ziel = $("a-ueben");
  zahlFrage(ziel, { offen: true, einheit: "", wert: N, auch: f.x, tol: .004, frage: `Step 1 of 2: Cross multiply. One side of the equation is then <span class="nowrap">${f.R} · ${xb}.</span> What number is on the other side?`, ok: `${S1[1]} ${ende}`, hilfen: [S1[0], `Multiply the two numbers that are diagonally across from each other: ${f.P} and ${f.S}.`, `${f.P} · ${f.S} = ${N}.`],
    fehler: [{ wert: f.R * f.S, text: `${f.R} and ${f.S} are not diagonally across from each other.` }, { wert: f.P * f.R, text: `${f.P} and ${f.R} are in the same fraction. Cross multiplying means one number from each fraction.` }, { wert: f.P + f.S, text: "You added. To cross multiply, you multiply." }].filter(e => e.wert !== N), sonst: `Which two numbers are diagonally across from each other, not counting ${xb}?`,
    dann: () => {
      if (nahe(liesEn(ziel.querySelector("input").value), f.x, .006)) return fertigDann([1], 0);
      f.schritt = 2; $("ueb-gegeben").innerHTML = `${f.text}<br><strong>Correct.</strong> Now you have: <b class="nowrap">${f.R} · ${xb} = ${N}</b>`; lang(); ziel.querySelector("input").focus({ preventScroll: true });
    } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.schritt === 1 ? fig.P * fig.S : fig.x;
function zettel(svg, x = X) {
  const add = neu(svg, 250);
  [[70, "Recipe", ["15 muffins", "muffin"], ["10 spoons", "loeffel"]], [395, "New", ["24 muffins", "muffin"], [`${x} spoons`, "loeffel"]]].forEach(([l, t, ...z], i) => {
    add(el("rect", { x: l - 40, y: 14, width: 300, height: 222, rx: 12, fill: "none", stroke: "var(--linie)", "stroke-width": 4 })); add(schrift([l + 110, 48], t));
    z.forEach(([s, d], j) => { const y = 112 + j * 78, g = add(el("g", { transform: `translate(${l + 6} ${y})` })); g.innerHTML = DING[d]; add(schrift([l + 48, y], s, i && j ? "t-z" : "", "start")); });
  });
}
zettel($("e1")); zettel($("e2"));
const ZEILEN = [["For 15 muffins you need 10 spoons. The ratio of spoons to muffins is 10/15.", "This line is right. The spoons are on top, the muffins on the bottom."], ["I want 24 muffins. So 10/15 = 24/x.", null], ["Cross multiply: 10 · x = 15 · 24 = 360.", "Here he went on correctly from the line before. But something is wrong earlier."], ["I need 36 spoons of sugar.", "36 is wrong, yes. But there is a mistake in an earlier line."]];
erwisch(ZEILEN, { form: t => bruchText(nb(t)), richtig: { 2: (t => bruchText(nb(t)))("I want 24 muffins. The spoons go on top again: 10/15 = x/24."), 3: "", 4: "" }, tipp: "Say for each number whether it is spoons or muffins.", ok: `On the left the spoons are on top, on the right the muffins. Like things belong in like places: ${bruch(10, 15)} = ${bruch(xb, 24)}.` });
zahlFrage($("a-erwisch"), { frage: "This is how many spoons of sugar he needs for 24 muffins:", einheit: "spoons", wert: 16, dann: () => zettel($("e2"), "16"),
  ok: `${bruch(10, 15)} = ${bruch(xb, 24)}. Cross multiply: 10 · 24 = 15 · x, so 240 = 15x. And 240 ÷ 15 = 16.`,
  fehler: [{ wert: 36, text: "That is his result. In both fractions, write the spoons on top and the muffins on the bottom." }, { wert: 19, text: "You added 9, because it is 9 more muffins. Then they would be too sweet." }, { wert: 240, text: "10 · 24 = 240 is right. Now you still have to divide by 15." }, { wert: 6.25, tol: .06, text: "You worked out 10 · 15 ÷ 24. But for more muffins he needs more sugar." }],
  sonst: "Spoons on top, muffins on the bottom, in both fractions. Then cross multiply.", hilfen: [`Spoons on top, muffins on the bottom: ${bruch(10, 15)} = ${bruch(xb, 24)}.`, "Cross multiply: 10 · 24 = 15 · x. So 240 = 15x.", "Divide by 15: 240 ÷ 15 = 16. You may use a calculator."] });
const W = [G(2, 5, { zp: 2, mass: .7 }), { zp: 2, zq: 4 }]; zweiEimer($("w1"), W[0], G(null, 20, W[1]));
zahlFrage($("a-wand"), { frage: "How many cups of blue give the same color as in the recipe?", einheit: "cups", wert: 8, dann: () => einfuellen($("w1"), W[0], G(8, 20, W[1])),
  ok: `${bruch(2, 5)} = ${bruch(xb, 20)}. Cross multiply: 2 · 20 = 5 · x, so 40 = 5x and x = 8. Look at the buckets: the color is exactly the same.`,
  fehler: [{ wert: 17, text: "That is what the professor used. He added 15. Use the ratio." }, { wert: 40, text: "2 · 20 = 40 is right. Now you still have to divide by 5." }, { wert: 50, text: "Something is switched here. There has to be less blue than yellow, as in the recipe." }, { wert: 4, text: "It is 4 times the recipe. How many cups of blue is that?" }],
  sonst: "Write blue on top and yellow on the bottom, for both buckets.", hilfen: [`Blue on top, yellow on the bottom: ${bruch(2, 5)} = ${bruch(xb, 20)}.`, "Cross multiply: 2 · 20 = 5 · x. So 40 = 5x.", "Divide by 5: 40 ÷ 5 = 8."] });
nachAntwort("a-oben", { satz: "“12 spoons of flour. Two of them are in my hair.”" });
nachHilfe("a-kreuz", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“36 spoons of sugar. Now I’m stuck to the oven, too.”" });
starten();

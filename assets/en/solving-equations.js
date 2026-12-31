/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const LILA = "var(--z)", BLAU = "var(--gross)";
const TELLER = 125, BODEN = 345;
const gewicht = (s, o) => (s.x || 0) * o.wert + (s.k || 0) + (s.viertel || 0) * o.wert / 4 + (s.sack ? o.sackwert : 0);
const neigung = d => Math.abs(d) < .001 ? 0 : Math.sign(d) * Math.min(13, 4 + 3 * Math.abs(d));
function term(s, o) {
  const t = [], n = o.einsetzen;
  if (s.x) t.push([n != null ? (s.x === 1 ? zahl(n) : `${s.x} · ${zahl(n)}`) : (s.x === 1 ? "" : s.x) + "x", "t-z"]);
  if (s.viertel) t.push([n != null ? zahl(s.viertel === 4 ? n : n / 4) : s.viertel === 4 ? "x" : "x ÷ 4", "t-z"]);
  if (s.sack) t.push([s.sack, "t-klein"]);
  if (s.k || !t.length) t.push([zahl(s.k || 0), "t-gross"]);
  return t;
}
const alsText = (s, o) => term(s, o).map(a => a[0]).join(" + ");
function stapel(g, s, o, mx, my) {
  const n = s.x || 0, k = s.k || 0, kb = 56, kh = 48, bb = 26, bh = 22;
  const sp = n ? Math.min(n, k || s.sack ? 2 : 3) : 0, bs = k ? Math.min(Math.ceil(k), n > 1 ? 4 : 5) : 0;
  const bw = bs * (bb + 3), kw = sp * (kb + 3), sw = s.sack ? 66 : 0, vw = s.viertel ? 128 : 0, luecke = (kw || vw) && (bw || sw) ? 8 : 0;
  let x = mx - (kw + bw + sw + vw + luecke) / 2;
  for (let i = 0; i < n; i++) {
    const X = x + (i % sp) * (kb + 3), Y = my - kh - Math.floor(i / sp) * (kh + 2);
    g.append(el("rect", { x: X, y: Y, width: kb, height: kh, rx: 4, fill: "#c99a5b", stroke: "#6b4720", "stroke-width": 3 }), el("rect", { x: X + 7, y: Y + 7, width: kb - 14, height: kh - 14, rx: 3, fill: "#fff" }));
    const t = schrift([X + kb / 2, Y + kh / 2 + 1], o.kiste ?? "x"); t.style.cssText = `font-size:${String(o.kiste ?? "x").length > 2 ? 19 : 32}px;fill:#8a1660;stroke:none`; g.append(t);
  }
  if (s.viertel) {
    const r = 62, cx = x + r, cy = my - r - 2;
    for (let i = 0; i < 4; i++) {
      const w = (90 + i * 90) * Math.PI / 180, v = w + Math.PI / 2, da = i < s.viertel, d = da && s.viertel === 4 ? 0 : 0;
      g.append(el("path", { d: `M${cx + d} ${cy}L${cx + r * Math.cos(w)} ${cy + r * Math.sin(w)}A${r} ${r} 0 0 1 ${cx + r * Math.cos(v)} ${cy + r * Math.sin(v)}Z`, fill: da ? "#ffd34d" : "none", stroke: da ? "#8a6a00" : "var(--leise)", "stroke-width": da ? 3 : 2, ...(da ? {} : { "stroke-dasharray": "5 6" }) }));
    }
  }
  x += kw + vw + luecke;
  if (s.sack) {
    g.append(el("path", { d: `M${x + 20} ${my - 60}h22l-4 10q24 14 22 38q0 12-10 12h-38q-10 0-10-12q-2-24 22-38z`, fill: "#e0c9a0", stroke: "#6b4720", "stroke-width": 3 }));
    const t = schrift([x + 31, my - 24], s.sack); t.style.cssText = "font-size:34px;fill:#8a3800;stroke:none"; g.append(t); x += sw;
  }
  for (let i = 0; i < k; i++) {
    const b = Math.min(1, k - i) * bb;
    const X = x + (i % bs) * (bb + 3), Y = my - bh - Math.floor(i / bs) * (bh + 3), weg = i >= k - (s.weg || 0);
    g.append(el("rect", { x: X, y: Y, width: b, height: bh, rx: 3, fill: "#3b7fc4", stroke: "#123f70", "stroke-width": 2, opacity: weg ? .3 : 1 }));
    if (weg) g.append(linie([X + 1, Y + bh - 1], [X + b - 1, Y + 1], { stroke: "var(--klein)", "stroke-width": 5 }));
  }
}
function zeichneWaage(svg, o, w) {
  svg._w = w; svg.replaceChildren(); svg.classList.toggle("hell", !!o.zimmer);
  const unten = o.gleichung === false ? (o.zimmer ? 396 : 362) : o.rand ? 470 : 420, oben = o.zimmer ? -75 : 4;
  svg.setAttribute("viewBox", `0 ${oben} 720 ${unten - oben}`);
  const add = e => svg.append(e), a = w * Math.PI / 180, L = [360 - 210 * Math.cos(a), 62 - 210 * Math.sin(a)], R = [360 + 210 * Math.cos(a), 62 + 210 * Math.sin(a)];
  if (o.zimmer) { add(el("rect", { y: oben, width: 720, height: 410, fill: "#f6e7c9" })); add(el("rect", { y: 330, width: 720, height: 200, fill: "#d9b98c" })); add(el("rect", { y: 324, width: 720, height: 8, fill: "#b98f5c" })); }
  else add(linie([20, BODEN], [700, BODEN], { stroke: "var(--leise)", "stroke-width": 3 }));
  o.vor?.(svg);
  add(el("path", { d: `M352 62L354 332H366L368 62Z`, fill: "#7d6a55" })); add(el("rect", { x: 305, y: 330, width: 110, height: 14, rx: 5, fill: "#7d6a55" }));
  add(linie(L, R, { stroke: "#7d6a55", "stroke-width": 12 })); add(el("circle", { cx: 360, cy: 62, r: 12, fill: "#d99a00" }));
  for (const [p, s] of [[L, o.l], [R, o.r]]) {
    const y = p[1] + 222;
    add(el("path", { d: `M${p[0] - TELLER + 6} ${y}L${p[0]} ${p[1]}L${p[0] + TELLER - 6} ${y}`, fill: "none", stroke: "#a89a86", "stroke-width": 3 }));
    stapel(svg, s, o, p[0], y);
    add(el("path", { d: `M${p[0] - TELLER} ${y}H${p[0] + TELLER}L${p[0] + TELLER - 22} ${y + 13}H${p[0] - TELLER + 22}Z`, fill: "#d99a00", stroke: "#7a5600", "stroke-width": 2 }));
  }
  if (o.halt) for (const x of [80, 220, 500, 640]) add(el("rect", { x: x - 16, y: 298, width: 32, height: 47, rx: 3, fill: "#9aa0aa", stroke: "#4c525c", "stroke-width": 2 }));
  const gleich = Math.abs(gewicht(o.l, o) - gewicht(o.r, o)) < .001;
  if (o.gleichung !== false) {
    const seite = (x, t) => { const e = schrift([x, 386], ""); e.classList.add("gl"); t.forEach(([s, kl], i) => { if (i) e.append(el("tspan", {}, " + ")); e.append(el("tspan", { class: kl }, s)); }); add(e); };
    const eigen = Array.isArray(o.gleichung);
    seite(150, eigen ? [[o.gleichung[0], "t-z"]] : term(o.l, o)); seite(570, eigen ? [[o.gleichung[1], "t-gross"]] : term(o.r, o));
    if (!eigen) { const e = schrift([360, 386], "=", gleich ? "" : "t-klein"); e.classList.add("gl"); add(e); if (!gleich) add(linie([350, 402], [370, 368], { stroke: "var(--klein)", "stroke-width": 5 })); }
  }
  if (o.rand) o.rand.forEach((t, i) => { const e = schrift([i ? 570 : 150, 440], t, "t-klein"); e.classList.add("gl"); add(e); });
  o.nach?.(svg);
  const was = s => [s.x && (s.x === 1 ? "1 box" : s.x + " boxes"), s.viertel && (s.viertel === 4 ? "a whole cheese" : "a quarter of the cheese"), s.sack && "a sack of unknown weight", s.k && (s.k === 1 ? "1 block" : zahl(s.k) + " blocks") + " of 1 kg each"].filter(Boolean).join(" and ") || "nichts";
  if (!o.stumm) svg.setAttribute("aria-label", `Scale. Left: ${was(o.l)}. Right: ${was(o.r)}. ${o.halt ? "Stoppers are holding it in place." : gleich ? "It is level." : w > 0 ? "It tips to the right." : "It tips to the left."}`);
}
function waage(svg, o) {
  o = { wert: 1, ...o }; const ziel = o.halt ? 0 : neigung(gewicht(o.r, o) - gewicht(o.l, o)), von = svg._w, lauf = svg._lauf = (svg._lauf || 0) + 1;
  if (von == null || ruhig || Math.abs(von - ziel) < .01) return zeichneWaage(svg, o, ziel);
  const t0 = performance.now();
  (function s(t) { if (svg._lauf !== lauf) return; const u = Math.min(Math.max((t - t0) / 900, 0), 1); zeichneWaage(svg, o, u < 1 ? ziel + (von - ziel) * Math.exp(-5 * u) * Math.cos(9 * u) * (1 - u) : ziel); if (u < 1) requestAnimationFrame(s); })(t0);
}
const SCHRITT = 2300;
function waagenTeile(svg, o) {
  const alle = [...svg.children], k = alle.flatMap((e, i) => e.getAttribute("fill") === "#c99a5b" ? [alle.slice(i, i + 3)] : []), b = alle.filter(e => e.getAttribute("fill") === "#3b7fc4").map(e => [e]);
  const ort = a => ({ a, x: +a[0].getAttribute("x"), y: +a[0].getAttribute("y") }), lx = o.l.x || 0, lk = o.l.k || 0;
  return [k.slice(0, lx), k.slice(lx), b.slice(0, lk), b.slice(lk)].map(g => g.map(ort));
}
function umformen(svg, o, schritte) {
  const stand = [{ wert: 1, ...o }, ...schritte.map(([s]) => ({ wert: 1, ...o, ...s }))], ziele = stand.map(s => { const h = el("svg"); zeichneWaage(h, s, 0); return waagenTeile(h, s); });
  bewegung(svg, 300 + schritte.length * SCHRITT, t => {
    svg._lauf = (svg._lauf || 0) + 1; const n = Math.floor((t - 300) / SCHRITT), v = t - 300 - n * SCHRITT;
    if (n < 0 || n >= schritte.length) return zeichneWaage(svg, stand[n < 0 ? 0 : n], 0);
    const s = stand[n], tun = schritte[n][1]; zeichneWaage(svg, { ...s, gleichung: ["", ""] }, 0);
    [[s.l, 150], [s.r, 570]].forEach(([seite, x]) => { const e = schrift([x, 386], ""); e.classList.add("gl"); term(seite, s).forEach(([a, kl], i) => { if (i) e.append(el("tspan", {}, " + ")); e.append(el("tspan", { class: kl }, a)); }); e.append(el("tspan", { class: "t-klein" }, " " + tun)); svg.append(e); });
    const gleich = schrift([360, 386], "="); gleich.classList.add("gl"); svg.append(gleich);
    const weg = weich(v, 600, 900), rueck = weich(v, 1500, 600);
    waagenTeile(svg, s).forEach((gruppe, g) => gruppe.forEach((q, i) => {
      const z = ziele[n + 1][g][i];
      for (const e of q.a) if (z) e.setAttribute("transform", `translate(${(z.x - q.x) * rueck} ${(z.y - q.y) * rueck})`); else { e.setAttribute("transform", `translate(0 ${-120 * weg})`); e.setAttribute("opacity", 1 - weg); }
    }));
  });
}
function probieren(ziel, svg, o) {
  const f = ziel.querySelector("form"), ding = o.ding || (Math.max(o.l.x || 0, o.r.x || 0) > 1 ? "each box" : "the box"); let anders = false;
  f.addEventListener("submit", () => {
    const n = liesEn(f.querySelector("input").value); if (ziel.querySelector(".geloest") || isNaN(n) || n < 0 || n > 999) return;
    const p = { wert: 1, ...o, wert: n, kiste: zahl(n), einsetzen: n }; anders = true; waage(svg, p);
    ziel.querySelector(".antwort").insertAdjacentHTML("beforeend", `<p>Try it on the scale: if ${ding} weighed ${zahl(n)} kg, there would be ${zahl(gewicht(p.l, p))} kg on the left and ${zahl(gewicht(p.r, p))} kg on the right. The scale tips.</p>`);
  });
  f.querySelector("input").addEventListener("input", () => { if (anders) { anders = false; waage(svg, o); } });
}
function waagenAufgabe(id, bild, o, a) {
  waage($(bild), o);
  aufgabe($(id), { einheit: "kg", tol: .04, ...a, dann: () => a.schritte ? umformen($(bild), o, a.schritte) : waage($(bild), a.nachher) }); probieren($(id), $(bild), o);
}
function kette(svg, { start = "x", schritte, ende, zurueck }) {
  const n = schritte.length, d = 520 / n, px = i => 100 + i * d, y = 135;
  svg.setAttribute("viewBox", "0 0 720 270"); svg.replaceChildren(); svg.classList.remove("hell"); svg._w = null;
  const add = e => svg.append(e), pf = (a, b, yy, h, f) => {
    add(el("path", { d: `M${a} ${yy}Q${(a + b) / 2} ${yy + h} ${b} ${yy}`, fill: "none", stroke: f, "stroke-width": 5 }));
    const v = Math.atan2(-h, (b - a) / 2), s = w => `L${b - 20 * Math.cos(v + w)} ${yy - 20 * Math.sin(v + w)}`; add(el("path", { d: `M${b} ${yy}${s(.5)}M${b} ${yy}${s(-.5)}`, stroke: f, "stroke-width": 5, "stroke-linecap": "round" }));
  };
  for (let i = 0; i < n; i++) {
    pf(px(i) + 18, px(i + 1) - 18, y - 44, -44, "var(--text)"); add(schrift([(px(i) + px(i + 1)) / 2, y - 94], schritte[i]));
    pf(px(i + 1) - 18, px(i) + 18, y + 44, 44, "var(--klein)"); add(schrift([(px(i) + px(i + 1)) / 2, y + 100], zurueck[i], "t-klein"));
  }
  for (let i = 0; i <= n; i++) {
    const rand = i === 0 || i === n, f = i ? BLAU : LILA;
    add(el("rect", { x: px(i) - 48, y: y - 38, width: 96, height: 76, rx: 12, fill: "var(--papier)", stroke: rand ? f : "var(--leise)", "stroke-width": 4, ...(rand ? {} : { "stroke-dasharray": "7 7" }) }));
    if (rand) { const e = schrift([px(i), y + 2], i ? ende : start, i ? "t-gross" : "t-z"); e.classList.add("gl"); add(e); }
  }
}
const GROSS = 1.15;
const mitProf = ({ x = 330, y = 380, w = 0, wie = "steht" } = {}) => svg => {
  const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.style.transform = ort(x, y, w); g.innerHTML = `<g transform="scale(${GROSS})">${profBild(wie)}</g>`; svg.append(g);
};
const abgelegt = n => svg => { for (let i = 0; i < n; i++) svg.append(el("rect", { x: 190 + i * 30, y: 352, width: 26, height: 22, rx: 3, fill: "#3b7fc4", stroke: "#123f70", "stroke-width": 2 })); };
const denkText = (g, x, y, t, px = 60, f = "#24221f") => { const e = schrift([x, y], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; g.append(e); };
const denkBlase = (svg, kasten, bild) => { const g = gedankenblase(e => svg.append(e), kasten); bild(g); return g; };
const denkBlende = (g, von, nach) => g.animate([{ opacity: von }, { opacity: nach }], { duration: von < nach ? 300 : 200, fill: "both" }).finished;
const denkKiste = (g, x, y, s) => g.append(el("rect", { x: x - s / 2, y: y - s / 2, width: s, height: s * .86, rx: 5, fill: "#c99a5b", stroke: "#6b4720", "stroke-width": 4 }), el("rect", { x: x - s * .36, y: y - s * .36, width: s * .72, height: s * .58, rx: 3, fill: "#fff" }));
const W_KASTEN = { x: 60, y: -196, b: 460, h: 186, kopf: [306, 232] }, wieSchwer = g => { denkKiste(g, 170, -98, 88); denkText(g, 262, -102, "=", 66); denkText(g, 325, -102, "?", 84, "#8a1660"); denkText(g, 402, -100, "kg", 58); };
async function szeneGerade(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="A big balance scale is level. On the left are a box and 3 blocks, on the right 8 blocks. Professor Thumb wonders: How many kg does the box weigh? He takes the 3 blocks off the left side. The right pan sinks. He thinks about his question again."></svg>';
  const svg = ziel.firstChild, erschrocken = ["steht", { gesicht: "erschrocken" }];
  const bild = (k, w, p) => { const m = mitProf(p), weg = abgelegt(3 - k); zeichneWaage(svg, { wert: 5, kiste: "?", l: { x: 1, k }, r: { k: 8 }, gleichung: false, zimmer: true, stumm: true, nach: s => { weg(s); m(s); } }, w); svg.setAttribute("viewBox", "0 -200 720 596"); svg.prepend(el("rect", { y: -200, width: 720, height: 130, fill: "#f6e7c9" })); };
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  bild(3, 0, { wie: ["steht", { arm: [40, 150] }] }); await warte(700); if (alt()) return;
  const g = denkBlase(svg, W_KASTEN, wieSchwer); await denkBlende(g, 0, 1); await warte(2800); if (alt()) return; await denkBlende(g, 1, 0); g.remove(); if (alt()) return;
  sag("“Away with those 3 blocks.”"); bild(3, 0); await warte(500); if (alt()) return;
  for (const k of [2, 1, 0]) {
    const von = k === 2 ? 0 : neigung(2 - k), nach = neigung(3 - k);
    await zeit(350, u => bild(k, von + (nach - von) * u * u, { w: -5 * Math.sin(u * Math.PI), wie: ["steht", { arm: [14 + 60 * Math.sin(u * Math.PI), 2 + 80 * Math.sin(u * Math.PI)] }] })); if (alt()) return;
    await warte(110); if (alt()) return;
  }
  bild(0, 13, { wie: erschrocken }); sag("“Oops! Now it’s tilted.”"); await warte(900); if (alt()) return;
  await denkBlende(denkBlase(svg, W_KASTEN, wieSchwer), 0, 1); await warte(1500); if (!alt()) fertig();
}
function szeneKiste() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "The scale is level. The box stands alone on the left, and there are 5 blocks on the right. Professor Thumb stands proudly next to it and does not touch the scale." }));
  zeichneWaage(svg, { wert: 5, kiste: "5", l: { x: 1 }, r: { k: 5 }, gleichung: false, zimmer: true, stumm: true, nach: mitProf({ wie: "stolz" }) }, 0);
  $("blase-ende").textContent = "“The box from the beginning weighs 5 kg. And I’m not touching anything!”"; $("blase-ende").hidden = false;
}
let links = 0;
function waagenStand() {
  const d = 3 - links, m = mitProf({ wie: d ? ["steht", { gesicht: "erschrocken" }] : "stolz" }), rest = abgelegt(d), t = $("waage-text");
  waage($("w1"), { wert: 5, kiste: "?", l: { x: 1, k: links }, r: { k: 8 }, zimmer: true, gleichung: false, nach: s => { rest(s); m(s); } });
  t.classList.toggle("gut", !d); $("l-hin").hidden = !d;
  t.innerHTML = !d ? "The scale is level, and nobody is pushing on it.<br>Nobody knows yet how heavy the box is. First you will learn how to work it out. At the end you will solve it." : links ? `The right side is still heavier. ${d === 1 ? "One block is" : `${d} blocks are`} still missing on the left.` : "The right side is heavier.";
  if (!d) { fertigMit($("waage-1")); inSicht(t); }
}
$("l-hin").onclick = () => { if (links < 3) { links++; waagenStand(); } };
waagenStand();
beimZeigen["waage-1"] = einmal(filmBuehne($("waage-1"), szeneFilm("gleichungen-1", "A scale is level. On the left there is a box and 3 blocks, on the right 8 blocks of 1 kg each. Professor Thumb wonders how many kg the box weighs. He takes the 3 blocks off the left, and the right side goes down. He pushes down on the left with all his strength until the scale looks level. When he lets go, it is tilted again. He sits down on the box on the left, and the 8 blocks fly up into the air. He puts the last one back on the right pan. He still doesn’t know how heavy the box is.", szeneGerade)));
const W2 = { wert: 7, l: { x: 1, k: 2 }, r: { k: 9 } };
waage($("w2"), { ...W2, gleichung: false });
auswahl($("a-schreiben"), { frage: "Which line says the same thing as the picture?", antworten: [
  ["x + 2 = 9", true, "The box and 2 kg on the left, 9 kg on the right. There is an = in between, because both sides are equally heavy. A line like this is called an equation."],
  ["2x = 9", false, "2x means 2 times x, so two boxes. But on the left there is only one box and 2 blocks."],
  ["x = 9 + 2", false, "That says the box alone is as heavy as 11 kg. Look at which side the 2 blocks are on."]],
  dann: () => bewegung($("w2"), 4300, t => {
    const svg = $("w2"); zeichneWaage(svg, { ...W2, rand: ["", ""] }, 0); const [l, r, ist] = [...svg.querySelectorAll(".gl")].filter(e => e.textContent);
    nameFliegt(l, t, 300, [150, 250]); nameFliegt(r, t, 1100, [570, 250]); nameFliegt(ist, t, 1900, [360, 62], [svg.querySelector("circle")]);
    const u = weich(t, 2800, 500), name = schrift([360, 444], "Equation"); name.classList.add("gl"); if (u) svg.append(linie([360 - 280 * u, 414], [360 + 280 * u, 414], { stroke: "var(--text)", "stroke-width": 3 }));
    svg.append(name); nameFliegt(name, t, 3100, [360, 250]);
  }) });
const GRIFFE = [["Take 2 kg off the left", -2, 0], ["Take 2 kg off both sides", -2, -2], ["Take 2 kg off the right", 0, -2], ["Add 3 kg to both sides", 3, 3]], gefunden = new Set();
waage($("w3"), W2);
GRIFFE.forEach(([text, l, r], i) => {
  const b = document.createElement("button"); b.type = "button"; b.textContent = text;
  b.onclick = () => {
    waage($("w3"), { wert: 7, l: { x: 1, k: 2 + l }, r: { k: 9 + r } }); const t = $("griffe-text"), gut = l === r;
    if (gut) { gefunden.add(i); b.classList.add("war"); }
    t.className = "antwort " + (gut ? "ok" : "hinweis");
    t.innerHTML = `<p>${gut ? (gefunden.size < 2 ? "<strong>The scale stays level.</strong> There is one more move that works. It starts again from x + 2 = 9." : "<strong>The scale stays level.</strong> You found both. Both times you did the same thing to the left and the right.") : `The scale tips. You took something off the ${l ? "left" : "right"} side only. The = below is now crossed out. That means: is not equal to.`}</p>`;
    if (gefunden.size === 2) geloest($("griffe"), t); inSicht(t);
  };
  $("griffe").append(b);
});
waage($("w4"), { ...W2, l: { x: 1, k: 2, weg: 2 }, r: { k: 9, weg: 2 }, rand: ["− 2", "− 2"] });
waagenAufgabe("a-plus", "s1", { wert: 7, l: { x: 1, k: 4 }, r: { k: 11 } }, { frage: "Solving equations: How heavy is the box?", wert: 7, schritte: [[{ l: { x: 1 }, r: { k: 7 } }, "− 4"]],
  ok: "You take 4 kg off both sides. The box stays on the left, and 11 − 4 = 7 kg stay on the right. So x = 7.",
  fehler: [{ wert: 15, text: "You worked out 11 + 4. But the 4 blocks have to come off the left, so take them off the right too." }, { wert: 11, text: "11 kg is the box and the 4 blocks together. You took the 4 kg off the left side only." }, { wert: 4, text: "4 kg is the weight of the blocks next to the box. We want the box." }],
  sonst: "What has to come off the left so that the box is alone? Do the same on the right.", hilfen: ["The 4 blocks on the left are in the way. Take them off.", "Take 4 blocks off the right too.", "11 − 4 = 7."] });
waagenAufgabe("a-mal", "s2", { wert: 5, l: { x: 2 }, r: { k: 10 } }, { frage: "How heavy is one box?", wert: 5, schritte: [[{ l: { x: 1 }, r: { k: 5 } }, "÷ 2"]],
  ok: "Two equal boxes weigh 10 kg together. One weighs half of that: 10 ÷ 2 = 5. You divided both sides by 2.",
  fehler: [{ wert: 8, text: "You worked out 10 − 2, as if it said 2 + x. But 2x means 2 times x: two boxes." }, { wert: 20, text: "You worked out 10 · 2. But 10 kg is already the weight of both boxes together." }, { wert: 10, text: "10 kg is the weight of both boxes together. We want just one." }, { wert: 12, text: "You worked out 10 + 2. But 2x means 2 times x: two boxes." }],
  sonst: "Two equally heavy boxes weigh 10 kg together. How much is that for each one?", hilfen: ["Both boxes weigh the same.", "Share the 10 blocks equally between 2 boxes.", "10 ÷ 2 = 5."] });
waagenAufgabe("a-geteilt", "s3", { wert: 12, l: { viertel: 1 }, r: { k: 3 }, ding: "the whole cheese" }, { frage: "How heavy is the whole cheese?", wert: 12, nachher: { wert: 12, l: { viertel: 4 }, r: { k: 12 } },
  ok: "One piece weighs 3 kg, and the whole cheese has 4 of these pieces: 3 · 4 = 12. You multiplied both sides by 4.",
  fehler: [{ wert: 7, text: "You worked out 3 + 4. But the 4 tells you how many pieces the whole cheese has. Each one weighs 3 kg." }, { wert: .75, text: "You divided again. But the whole cheese has to be heavier than one piece." }, { wert: 3, text: "3 kg is the weight of one piece. The whole cheese has 4 of these pieces." }, { wert: 9, text: "9 kg is the weight of the 3 missing pieces. The piece on the scale is part of the cheese too." }, { wert: 1, text: "You worked out 4 − 3. But the whole cheese has to be heavier than one piece." }],
  sonst: "One piece weighs 3 kg. How many of these pieces does the whole cheese have?", hilfen: ["The whole cheese has 4 equal pieces.", "Each piece weighs 3 kg: 3 + 3 + 3 + 3.", "3 · 4 = 12."] });
kette($("s4"), { schritte: ["− 6"], ende: "9", zurueck: ["?"] });
auswahl($("a-gegenteil"), { frage: "Which calculation takes you from 9 back to x?", antworten: [
  ["− 6", false, "That subtracts 6 a second time. But you want to go back, and 6 was already subtracted on the way there."],
  ["÷ 6", false, "Dividing undoes multiplying. But here 6 was subtracted."],
  ["+ 6", true, "First take away 6, then add 6: that brings you back. 9 + 6 = 15, so x = 15. Adding and subtracting are opposites. Multiplying and dividing are opposites too."]],
  dann: () => kette($("s4"), { start: "15", schritte: ["− 6"], ende: "9", zurueck: ["+ 6"] }) });
const Z = { wert: 4, l: { x: 2, k: 3 }, r: { k: 11 } };
waage($("z1"), Z);
auswahl($("a-zuerst"), { frage: "You want only the 2 boxes left on the left side, and the scale has to stay level. What do you do?", antworten: [
  ["Take 3 kg off the left only", false, "Now only the boxes are on the left. But the scale tips, because you did nothing on the right."],
  ["Take 3 kg off both sides", true, "Now 2x = 8. Next you can share the 8 blocks between 2 boxes. That is why the single blocks come off first, and then you divide."],
  ["Halve the boxes and the 11 kg, but leave the 3 blocks", false, "The 3 blocks are still on the left, and the scale tips. If you divide first, you have to divide the 3 blocks too."]] });
{ let zu = false; const bilder = [{ x: 2, k: 0, r: 11 }, { x: 2, k: 0, r: 8 }, { x: 1, k: 3, r: 5.5 }];
  $("a-zuerst").querySelectorAll(".auswahl button").forEach((b, i) => b.addEventListener("click", () => { if (zu) return; zu = i === 1; const s = bilder[i]; waage($("z1"), { wert: 4, l: { x: s.x, k: s.k }, r: { k: s.r } }); })); }
waagenAufgabe("a-zwei", "z2", { wert: 4, l: { x: 3, k: 2 }, r: { k: 14 } }, { frage: "How heavy is one box?", wert: 4, schritte: [[{ l: { x: 3 }, r: { k: 12 } }, "− 2"], [{ l: { x: 1 }, r: { k: 4 } }, "÷ 3"]],
  ok: "First take 2 kg off both sides: 3x = 12. Then divide both sides by 3: x = 4.",
  fehler: [{ wert: 12, text: "12 kg is the weight of all 3 boxes together. You still have to divide." }, { wert: 5.33, tol: .05, text: "You added the 2 kg on the right. You take them off the left, so take them off the right too." }, { wert: 16, text: "You added the 2 kg on the right. You take them off the left, so take them off the right too." }, { wert: 4.67, tol: .05, text: "You worked out 14 ÷ 3. But the 14 kg also include the 2 blocks next to the boxes. Take them off first." }, { wert: 2.67, tol: .05, text: "You worked out 14 ÷ 3 first and then subtracted 2. Take the 2 blocks off first and divide after that." }, { wert: 9, text: "You read 3x as 3 + x. But 3x means 3 times x: three boxes." }],
  sonst: "First take the single blocks off. Then share what is left between the 3 boxes.", hilfen: ["There are 2 single blocks on the left. Take 2 kg off both sides.", "14 − 2 = 12 kg are left on the right for 3 boxes.", "12 ÷ 3 = 4."] });
waage($("z3"), Z);
const um = t => `<span class="um">| ${t}</span>`;
$("heft-1").innerHTML = heftSchritte([
  ["The + 3 on the left is in the way. The opposite of plus 3 is minus 3. Write it after the line.", "2x + 3 = 11" + um("− 3")],
  ["2x stays on the left, and 11 − 3 = 8 stays on the right. 2x means 2 times x. The opposite of multiplying by 2 is dividing by 2.", "2x = 8" + um("÷ 2")],
  ["8 divided by 2 is 4. Now x is alone.", "x = 4"],
  ["Check: put 4 in for x in the first line. 2 · 4 = 8, and 8 + 3 = 11. The right side is 11 too. So x = 4 is right.", "2 · 4 + 3 = 11"]]);
const P = { wert: 6, kiste: "6", l: { x: 3, k: 2 }, r: { k: 17 } };
waage($("z4"), { ...P, halt: true, gleichung: ["? kg", "17 kg"] });
aufgabe($("a-probe"), { frage: "Put 6 in for x. What is 3x + 2 then?", einheit: "kg", wert: 20, dann: () => waage($("z4"), { ...P, einsetzen: 6 }),
  ok: "3 · 6 + 2 = 20. But there are 17 kg on the right. Without the stoppers the scale tips. So x = 6 is not right. x = 5 works: 3 · 5 + 2 = 17.",
  fehler: [{ wert: 38, text: "You worked out 36 + 2. But 3x means 3 times x, so 3 · 6." }, { wert: 11, text: "You worked out 3 + 6 + 2. But 3x means 3 times x." }, { wert: 18, text: "18 kg is the weight of the 3 boxes. There are also 2 blocks on the left." }, { wert: 24, text: "You worked out 6 + 2 first and then multiplied by 3. But the 2 blocks are there only once." }, { wert: 17, text: "There are 17 kg on the right. How much is on the left if each box weighs 6 kg?" }],
  sonst: "On the left there are 3 boxes of 6 kg each and 2 single blocks.", hilfen: ["3x means 3 times x. Put 6 in for x: 3 · 6 = 18.", "Then add the 2 single blocks.", "18 + 2 = 20."] });
let B = { lx: 5, lk: 2, rx: 3, rk: 10 };
function beideStand(meldung) {
  const o = { wert: 4, l: { x: B.lx, k: B.lk }, r: { x: B.rx, k: B.rk } }, t = $("beide-text"), geschafft = !B.rx && !B.lk; waage($("b1"), o);
  t.classList.toggle("gut", geschafft);
  t.textContent = geschafft ? "Done: 2x = 8. Two boxes weigh 8 kg, so one weighs 4 kg. So x = 4." : meldung || "";
  if (geschafft) { fertigMit($("beide-1")); inSicht(t); }
}
$("b-kiste").onclick = () => { if (!B.rx) return beideStand("There are no boxes left on the right. You can’t take one off there."); B.lx--; B.rx--; beideStand(B.rx ? `There ${B.rx === 1 ? "is still 1 box" : `are still ${B.rx} boxes`} on the right.` : "There are no boxes left on the right. There are still blocks on the left."); };
$("b-block").onclick = () => { if (!B.lk) return beideStand("There are no blocks left on the left side. You can’t take one off there."); B.lk--; B.rk--; beideStand(B.lk ? "There is still 1 block on the left." : "There are no blocks left on the left side. There are still boxes on the right."); };
$("b-neu").onclick = () => { B = { lx: 5, lk: 2, rx: 3, rk: 10 }; beideStand("You are back at the start."); };
beideStand();
waagenAufgabe("a-beide", "b2", { wert: 6, l: { x: 3, k: 4 }, r: { x: 1, k: 16 } }, { frage: "How heavy is one box?", wert: 6, nachher: { wert: 6, l: { x: 1 }, r: { k: 6 } },
  ok: "Take one box off both sides: 2x + 4 = 16. Take 4 kg off both sides: 2x = 12. Divide both sides by 2: x = 6.",
  fehler: [{ wert: 12, text: "12 kg is the weight of two boxes together. You still have to divide." }, { wert: 4, text: "You worked out 12 ÷ 3. But there is a box on the right too. Take one box off both sides." }, { wert: 3, text: "You divided by 4, so you added the box from the right to the left side. Take it off both sides instead." }, { wert: 10, text: "You added the 4 kg on the right. You take them off the left, so take them off the right too." }, { wert: 5, text: "Two signs are mixed up: the box and the blocks have to come off both sides, not be added." }, { wert: 8, text: "You worked out 16 ÷ 2. But there are still 4 blocks next to the boxes on the left. Take them off first." }],
  sonst: "First take the box off the right, and one off the left too.", hilfen: ["Take one box off both sides: 2x + 4 = 16.", "Take 4 kg off both sides: 2x = 12.", "12 ÷ 2 = 6."] });
waage($("b3"), { wert: 4, l: { x: 5, k: 2 }, r: { x: 3, k: 10 } });
$("heft-2").innerHTML = heftSchritte([
  ["We want x only on the left. So take 3x off the right, and off the left too.", "5x + 2 = 3x + 10" + um("− 3x")],
  ["5 boxes minus 3 boxes is 2 boxes. Now the + 2 on the left is still in the way.", "2x + 2 = 10" + um("− 2")],
  ["2x stays on the left, and 10 − 2 = 8 stays on the right. The opposite of multiplying by 2 is dividing by 2.", "2x = 8" + um("÷ 2")],
  ["Now x is alone.", "x = 4"],
  ["Check, left side: put 4 in for x. 5 · 4 = 20, and 20 + 2 = 22.", "5 · 4 + 2 = 22"],
  ["Check, right side: 3 · 4 = 12, and 12 + 10 = 22. Both sides are equal. So x = 4 is right.", "3 · 4 + 10 = 22"]]);
function tintenheft(svg, { zeilen, tun, zurueck = [], trocken = 0, sag }) {
  const n = zeilen.length, Y = i => 62 + i * 104, H = Y(n - 1) + 58, add = e => (svg.append(e), e); svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren(); svg.setAttribute("aria-label", sag);
  const gl = (x, y, t, kl, anker) => { const e = add(schrift([x, y], t, kl, anker)); e.classList.add("gl"); return e; };
  const klecks = (x, y, rx, ry, frage, deck = 1) => { const ps = Array.from({ length: 48 }, (_, i) => { const w = i * Math.PI / 24, k = 1 + .07 * Math.sin(5 * w + x) + .05 * Math.sin(9 * w + y); return [x + rx * k * Math.cos(w), y + ry * k * Math.sin(w)]; }); const g = add(el("g", { opacity: deck }));
    g.append(el("polygon", { points: punkte(ps), fill: "#27457a" }), el("circle", { cx: x + rx + 20, cy: y + ry * .5, r: 7, fill: "#27457a" }), ...(rx > 60 ? [el("circle", { cx: x - rx - 16, cy: y - ry * .4, r: 5, fill: "#27457a" })] : [])); if (frage) { const e = schrift([x, y + 2], "?"); e.classList.add("gl"); e.style.cssText = "fill:#fff;stroke:none"; g.append(e); } };
  add(el("rect", { x: 12, y: 6, width: 696, height: H - 12, rx: 8, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3 })); for (let i = 0; i < n; i++) add(linie([30, Y(i) + 34], [690, Y(i) + 34], { stroke: "var(--leise)", "stroke-width": 1.5, opacity: .5 }));
  zeilen.forEach(([l, r], i) => {
    const y = Y(i); if (tun[i]) gl(560, y, "| " + tun[i], "t-klein", "start");
    if (l !== null && l !== "?") { gl(322, y, l, "t-z", "end"); gl(350, y, "="); if (r !== "?") gl(378, y, r, "t-gross", "start"); }
    if (l === null || l === "?") klecks(370, y, 138, 36, l === "?"); else if (r === "?") klecks(428, y, 38, 34, true); else if (i === 0 && trocken < 1) klecks(370, y, 138, 36, false, 1 - trocken);
    if (zurueck[i]) { const a = Y(i + 1) - 18, b = y + 18; add(el("path", { d: `M58 ${a}Q30 ${(a + b) / 2} 58 ${b}M58 ${b}l-19 7M58 ${b}l2 20`, fill: "none", stroke: "var(--klein)", "stroke-width": 5, "stroke-linecap": "round" })); gl(72, (a + b) / 2, zurueck[i], "t-klein", "start"); }
  });
}
{ const svg = $("b-tinte"), z = $("a-tinte"), T = ["− 5", "÷ 3"], EINS = "A notebook with three lines. At the bottom it says x = 6. In the middle it says 3x = and then ink, followed by: divided by 3. The top line is under the ink, followed by: minus 5.";
  const weiter = (ja, los) => { los(); z.insertAdjacentHTML("afterbegin", `<p class="gut">${ja}</p>`); z.querySelector("input,.auswahl button").focus({ preventScroll: true }); inSicht(z); };
  const drei = (o = {}) => tintenheft(svg, { zeilen: [["?", ""], ["2x", "10"], ["x", "5"]], tun: ["− 3x", "÷ 2"], sag: "A notebook with three lines. At the bottom it says x = 5, above it 2x = 10 and divided by 2. The top line is under the ink, followed by: minus 3x. We are looking for the top equation.", ...o });
  const dritte = () => { drei(); $("tinte-text").innerHTML = `This is a different notebook. Here you can still read the bottom two lines. Only the top equation is under the ink. After the line <b class="um" style="margin:0">|</b> you see what was done to both sides.`;
    auswahl(z, { frage: "Step 3 of 3: 3x was taken away from both sides of the top equation. After that it said: 2x = 10. Which equation was at the very top?", antworten: [
      ["5x = 10", false, "You added 3x on the left. It is missing on the right. Add 3x to both sides."],
      ["2x = 3x + 10", false, "You added 3x on the right. It is missing on the left. Add 3x to both sides."],
      ["5x = 3x + 10", true, "The opposite of − 3x is + 3x. Left: 2x + 3x = 5x. On the right, 3x joins the 10. Check with x = 5: The left side is 5 · 5 = 25, the right side is 3 · 5 + 10 = 25."],
      ["5x = 13x", false, "The left side is right. On the right you can’t add 3x and 10 together: 3x is three boxes, 10 is blocks. Leave them separate."]],
      dann: () => { $("tinte-merke").hidden = false; bewegung(svg, 2600, t => drei({ zeilen: [["5x", "3x + 10"], ["2x", "10"], ["x", "5"]], zurueck: [t > 500 ? "+ 3x" : "", "· 2"], trocken: weich(t, 1100, 1200), sag: "The ink is gone. The top says 5x = 3x + 10, below it 2x = 10, at the bottom x = 5." }), 28); } }); };
  const zweite = () => { tintenheft(svg, { zeilen: [["3x + 5", "?"], ["3x", "18"], ["x", "6"]], tun: T, zurueck: ["", "· 3"], sag: "The middle now says 3x = 18. The top says 3x + 5 = and then ink, followed by: minus 5. We are looking for the number at the top right." });
    aufgabe(z, { frage: "Step 2 of 3: The top left said 3x + 5. What number was at the top right?", einheit: "", wert: 23, tol: .04, offen: true, ok: "", dann: () => weiter("Correct: 18 + 5 = 23. The top line was 3x + 5 = 23. Check with x = 6: 3 · 6 + 5 = 23.", dritte),
      fehler: [{ wert: 13, text: "You took away 5 again. Going up works the other way around. What is the opposite of − 5?" }, { wert: 18, text: "18 is one line further down. There the 5 is already gone. Undo that." }, { wert: 11, text: "You used the 6 from the bottom line. Go up just one line: Start with the 18." }, { wert: 90, text: "You multiplied by 5. But it says − 5. The opposite of minus is plus." }, { wert: 5, text: "5 was taken away. We are looking for the number that was on the right before that." }],
      sonst: "Start with the 18. What do you have to do to undo − 5?", hilfen: ["5 was taken away from both sides. After that, the right side was 18.", "Put the 5 back: 18 + 5.", "18 + 5 = 23."] }); };
  tintenheft(svg, { zeilen: [[null, null], ["3x", "?"], ["x", "6"]], tun: T, sag: EINS + " We are looking for the number in the middle." });
  aufgabe(z, { frage: "Step 1 of 3: Start at the bottom and go up one line. What number was there under the ink?", einheit: "", wert: 18, tol: .04, offen: true, ok: "", dann: () => weiter("Correct: 6 · 3 = 18. The middle line was 3x = 18.", zweite),
    fehler: [{ wert: 2, text: "You divided by 3 again. Going up works the other way around. What is the opposite of ÷ 3?" }, { wert: 9, text: "You worked out 6 + 3. But it says ÷ 3. The opposite of dividing is multiplying." }, { wert: 3, text: "It was divided by 3. We are looking for the number that was on the right before that." }, { wert: 6, text: "6 is already in the bottom line. 3x became x. The right side was divided by 3, too. What number was there before?" }, { wert: 23, text: "That is already the number at the very top. First we are looking for the number in the middle." }],
    sonst: "Both sides were divided by 3, and then the right side was 6. What number was there before?", hilfen: ["The middle line was divided by 3. The opposite is times 3.", "After dividing, the right side was 6. Work out 6 · 3.", "6 · 3 = 18."] }); }
function karte(svg, zeilen, summe) {
  const h = 50 + zeilen.length * 58 + (summe ? 78 : 0); svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); const add = e => svg.append(e);
  add(el("rect", { x: 70, y: 12, width: 580, height: h - 24, rx: 8, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3 }));
  zeilen.forEach(([a, b, f = "", g = ""], i) => { const y = 56 + i * 58; add(schrift([100, y], a, f, "start")); add(schrift([620, y], b, g || f, "end")); });
  if (summe) { const y = 56 + zeilen.length * 58; add(linie([100, y - 22], [620, y - 22], { stroke: "var(--text)", "stroke-width": 3 })); add(schrift([100, y + 16], summe[0], "", "start")); add(schrift([620, y + 16], summe[1], "t-gross", "end")); }
}
const bowling = n => karte($(n[0]), [["Shoe rental", "€3", "", "t-gross"], [n[1], "€4 each", "t-z", "t-gross"]], ["total", "€15"]);
bowling(["t1", "x games"]); bowling(["t2", "x games"]);
auswahl($("a-text"), { frage: "x is the number of games. Which equation fits?", antworten: [
  ["3x + 4 = 15", false, "Then each game would cost €3 and the shoes €4. It is the other way around."],
  ["7x = 15", false, "Then you would pay for the shoes again with every game. But you rent them only once."],
  ["4x + 3 = 15", true, "4x is €4 for each game. Add €3 once for the shoes. Together that makes €15."],
  ["x + 4 + 3 = 15", false, "This counts the €4 only once. But you pay it for every game, so 4 times x."]] });
aufgabe($("a-bowling"), { frage: "How many games did you play?", einheit: "games", wert: 3, tol: .04, dann: () => bowling(["t2", "3 games"]),
  ok: "4x + 3 = 15. Subtract 3 from both sides: 4x = 12. Divide both sides by 4: x = 3. Check: 3 games cost €12, with shoes €15.",
  fehler: [{ wert: 12, text: "€12 is the cost of all the games together. One game costs €4." }, { wert: 4.5, text: "You added the €3. But it is already part of the €15, so subtract it." }, { wert: 3.75, text: "You worked out 15 ÷ 4. But the €15 also includes the shoes." }, { wert: 18, text: "You added the €3. But it is already part of the €15, so subtract it." }, { wert: 8, text: "You subtracted the €4 only once. But you pay it for every game." }],
  sonst: "How much money is left for the games once the shoes are paid for?", hilfen: ["First take away the shoes: 15 − 3 = 12. So 4x = 12.", "Each game costs €4. Divide the 12 by 4.", "12 ÷ 4 = 3."] });
const hallen = (id, n) => karte($(id), [["Gym A: monthly fee", "€15", "", "t-gross"], ["plus per visit", "€5", "", "t-gross"], ["Gym B: per visit", "€8", "", "t-gross"]], ["same price at", n + " visits"]);
hallen("t3", "x"); hallen("t4", "x");
auswahl($("a-preise"), { frage: "Both gyms should cost the same: price A = price B. Which equation fits?", antworten: [
  ["15x + 5 = 8x", false, "Then you would pay the monthly fee with every visit and the €5 only once. It is the other way around."],
  ["5x + 15 = 8", false, "The right side has only one single visit to gym B. But you go there x times too."],
  ["5x + 15 = 8x", true, "Gym A costs €5 times x visits plus €15 once. Gym B costs €8 times x visits. The prices are the same, so there is an = in between."]] });
aufgabe($("a-hallen"), { frage: "At how many visits per month do both gyms cost the same?", einheit: "visits", wert: 5, tol: .04, dann: () => hallen("t4", "5"),
  ok: "Subtract 5x from both sides: 15 = 3x. Divide both sides by 3: x = 5. Check: gym A costs 5 · 5 + 15 = €40, gym B costs 8 · 5 = €40.",
  fehler: [{ wert: 3, text: "One visit to gym B costs €3 more than one to gym A. After how many visits does that add up to €15?" }, { wert: 1.15, text: "You added 5x and 8x. But they are on different sides. Subtract 5x from both sides." }, { wert: 1.88, text: "You worked out 15 ÷ 8. But each visit to gym A costs something too: €5." }, { wert: 15, text: "€15 is the monthly fee. The question asks for the number of visits." }, { wert: 40, text: "€40 is what both gyms cost then. The question asks for the number of visits." }],
  sonst: "x is on the left and on the right. Subtract 5x from both sides.", hilfen: ["We want x on one side only. Subtract 5x from both sides.", "15 stays on the left, and 8x − 5x = 3x is on the right. So 15 = 3x.", "15 ÷ 3 = 5."] });
const mx = (a, n = null) => n != null ? (a === 1 ? zahl(n) : `${a} · ${zahl(n)}`) : (a === 1 ? "" : a) + "x";
const plusminus = b => b < 0 ? ` − ${-b}` : b ? ` + ${b}` : "";
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const F_SIGN = "Check plus and minus: if there is a + on the left, subtract from both sides. If there is a − on the left, add to both sides.", F_EINZELN = "You divided but did not deal with the single number. Undo it first and divide after that.", F_REST = "Almost. That is not a single x yet. You still have to divide.";
const ARTEN = {
  zwei() { const a = zf(2, 4), x = zf(2, a === 4 ? 4 : 5), b = zf(1, 5), c = a * x + b; return { doppelt: a === b || a === x, ...linear(a, b, 0, c, x), vor: { frage: `You take ${b} off the left. The scale has to stay level. Which number is on the right then?`, wert: c - b, ok: `${c} − ${b} = ${c - b}.`, neu: `${mx(a)} = ${c - b}`, hilfen: [`You take ${b} off both sides.`, `The right side is ${c}. Work out ${c} − ${b}.`, `${c} − ${b} = ${c - b}.`], fehler: [{ wert: c + b, text: F_SIGN }, { wert: x, text: "That is already x. First we want the number on the right." }, { wert: c, text: "You take something off the left. Do the same on the right." }] } }; },
  beide() { const c = zf(1, 2), a = c + zf(2, 3), x = zf(2, 5), b = zf(1, 4), d = (a - c) * x + b; return { doppelt: a === b || b === c, ...linear(a, b, c, d, x), vor: { frage: `You take ${mx(c)} off the right. The scale has to stay level. How many x’s are on the left then?`, wert: a - c, ok: `${mx(a)} − ${mx(c)} = ${mx(a - c)}.`, neu: `${mx(a - c)}${plusminus(b)} = ${d}`, hilfen: [`There are ${a} boxes on the left.`, `You take ${c === 1 ? "one of them" : `${c} of them`} off the left.`, `${a} − ${c} = ${a - c}.`], fehler: [{ wert: a + c, text: "You added. But the boxes have to come off both sides." }, { wert: a, text: "You take boxes off the right. Do the same on the left." }, { wert: x, text: "That is already x. First we want to know how many boxes stay on the left." }] } }; },
  plus() { const x = zf(3, 14), b = zf(2, 6); return linear(1, b, 0, x + b, x); },
  mal() { const a = zf(2, 5), x = zf(3, 4); return linear(a, 0, 0, a * x, x); },
  minus() { const x = zf(9, 30), b = zf(2, 8); return linear(1, -b, 0, x - b, x); },
  zweiminus() { const a = zf(2, 6), x = zf(3, 9), b = zf(1, 9); return linear(a, -b, 0, a * x - b, x); },
  geteilt() { const a = zf(2, 6), b = zf(2, 9), x = a * b; return { x, gl: n => `${n != null ? zahl(n) : "x"} ÷ ${a} = ${b}`, li: n => n / a, re: () => b, ok: `The opposite of dividing is multiplying: ${b} · ${a} = ${x}.`, hilfen: [`x was divided by ${a}. What is the opposite?`, `Multiply both sides by ${a}.`, `${b} · ${a} = ${x}.`],
    fehler: [{ wert: b / a, text: "You divided again. The opposite of dividing is multiplying." }, { wert: a + b, text: "You added. The opposite of dividing is multiplying." }, { wert: b - a, text: "You subtracted. The opposite of dividing is multiplying." }], kette: g => ({ start: g ? String(x) : "x", schritte: [`: ${a}`], ende: String(b), zurueck: [g ? `· ${a}` : "?"] }) }; },
  rueck() { const a = zf(2, 4), n = zf(2, a === 4 ? 3 : 4), b = zf(1, 6), c = a * n + b; return { x: b, doppelt: a === n || a === b || b === n, rueck: true, n, gl: v => `${mx(a, v != null ? n : null)} + ${v != null ? zahl(v) : "?"} = ${c}`, li: v => a * n + v, re: () => c, ok: `${a} · ${n} = ${a * n}. That leaves ${b} to get to ${c}. Check: ${a} · ${n} + ${b} = ${c}.`, hilfen: [`${mx(a)} means ${a} times x. Put ${n} in for x.`, `${a} · ${n} = ${a * n}. How much is missing to get to ${c}?`, `${c} − ${a * n} = ${b}.`],
    fehler: [{ wert: c - n, text: `You subtracted only one box. But there are ${a} boxes on the left.` }, { wert: c - a - n, text: `You read ${mx(a)} as ${a} + x. It means ${a} times x.` }, { wert: a * n, text: "That is how heavy the boxes are together. How much is still missing?" }, { wert: c + a * n, text: "You added. But the sack is only what is still missing next to the boxes." }],
    waage: g => ({ wert: n, kiste: String(n), sackwert: b, l: g ? { x: a, k: b } : { x: a, sack: "?" }, r: { k: c } }) }; }
};
function linear(a, b, c, d, x) {
  const n = a - c, B = Math.abs(b), rest = d - b, h = [], o = [];
  if (c) { h.push(`Subtract ${mx(c)} from both sides: ${mx(n)}${plusminus(b)} = ${d}.`); o.push(`Subtract ${mx(c)} from both sides: ${mx(n)}${plusminus(b)} = ${d}.`); }
  if (b) { h.push(b > 0 ? `The + ${B} on the left is in the way. Subtract ${B} from both sides.` : `The − ${B} on the left is in the way. Add ${B} to both sides.`, `${d} ${b > 0 ? "−" : "+"} ${B} = ${rest}. So ${mx(n)} = ${rest}.`); o.push(`${d} ${b > 0 ? "−" : "+"} ${B} = ${rest}.`); }
  if (n > 1) { if (!b) h.push(`${mx(n)} means ${n} times x. Divide both sides by ${n}.`); h.push(`${rest} ÷ ${n} = ${x}.`); o.push(`${rest} ÷ ${n} = ${x}.`); }
  const f = [[(d + b) / n, F_SIGN], ...(n > 1 ? [[rest, F_REST], [d + b, F_SIGN], [d / n, b ? F_EINZELN : ""], [d / n - b, F_EINZELN], [rest - n, `${mx(n)} means ${n} times x, not ${n} + x.`]] : [[d, "You undo the single number on the left. You have to do the same on the right."]]),
    ...(c ? [[rest / a, "There is still an x on the right too. Subtract it from both sides."], [rest / (a + c), "You added the x’s from the left and the right. Subtract them from both sides instead."]] : []), ...(n > 1 && !b ? [[rest * n, "You multiplied. The opposite of multiplying is dividing."]] : [])];
  return { x, gl: v => `${mx(a, v)}${plusminus(b)} = ${c ? mx(c, v) + " + " : ""}${d}`, li: v => a * v + b, re: v => c * v + d, ok: o.join(" ") + ` So x = ${x}.`, hilfen: h, fehler: f.filter(e => e[1]).map(([wert, text]) => ({ wert, text })),
    ...(b < 0 ? { kette: g => ({ start: g ? String(x) : "x", schritte: [...(n > 1 ? [`· ${n}`] : []), `− ${B}`], ende: String(d), zurueck: [...(n > 1 ? [g ? `: ${n}` : "?"] : []), g ? `+ ${B}` : "?"] }) } : { waage: g => g ? { wert: x, l: { x: 1 }, r: { k: x } } : { wert: x, l: { x: a, k: b }, r: { x: c, k: d } } }) };
}
const PLAN = ["zwei", "beide"], UEBEN = sortenZiel({ rueck: "Find another number", zwei: "x on one side", beide: "x on both sides", geteilt: "x divided" });
let nr = 0, fig = null;
function ueben() {
  const vorher = fig?.gl(), art = PLAN[nr] || UEBEN.naechste() || wuerfel(Object.keys(ARTEN)), gefuehrt = nr < 2; nr++;
  do fig = ARTEN[art](); while (fig.gl() === vorher || (gefuehrt && fig.vor.wert === fig.x) || fig.doppelt);
  const a = fig, s = $("s7"), malen = g => a.waage ? waage(s, a.waage(g)) : (s._lauf = (s._lauf || 0) + 1, kette(s, a.kette(g))); s._w = null; malen(false);
  if (a.kette) s.setAttribute("aria-label", `Arrows from x to the right: ${a.kette().schritte.join(", then ")}, which gives ${a.kette().ende}. Below, arrows with question marks go back to x.`);
  $("ueb-neu").classList.remove("haupt");
  $("ueb-gegeben").innerHTML = a.rueck ? `This time you already know x: <span class="nowrap">x = ${a.n}.</span> Another number is missing instead. Each block weighs 1 kg.` : a.waage ? "Each block weighs 1 kg. All boxes weigh the same." : "The top shows what was done to x. The bottom takes you back.";
  $("ueb-gleichung").textContent = a.gl();
  const irr = a.fehler.filter((f, i) => f.wert >= 0 && Math.abs(f.wert - a.x) > .1 && !a.fehler.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6)).map(f => ({ ...f, tol: .05 }));
  const lang = () => {
    const ziel = $("a-ueben"), hilfen = a.hilfen.slice(a.weiter || 0);
    aufgabe(ziel, { frage: a.rueck ? "Which number belongs in place of the question mark?" : "What is x?", einheit: "", offen: true, wert: a.x, tol: .004, ok: a.ok, hilfen, fehler: irr, sonst: a.rueck ? "First put the number you know in for x." : "What is still in the way next to the x? Undo it with the opposite, on both sides.",
      dann: (versuche, stufe) => {
        malen(true);
        UEBEN.erledigt(art, { gefuehrt, stufe });
      } });
    const f = ziel.querySelector("form"), i = f.querySelector("input"); i.setAttribute("aria-label", a.rueck ? "Missing number" : "x"); let anders = false;
    f.addEventListener("submit", () => {
      const n = liesEn(i.value); if (ziel.querySelector(".geloest") || isNaN(n) || n < 0 || n > 999) return;
      ziel.querySelector(".antwort").insertAdjacentHTML("beforeend", `<p>Check with ${zahl(n)}: the left side comes to ${zahl(a.li(n))}, the right side to ${zahl(a.re(n))}. They are not equal.</p>`);
      if (a.waage) { anders = true; waage(s, { ...a.waage(false), ...(a.rueck ? { sackwert: n, l: { ...a.waage(false).l, sack: zahl(n) } } : { wert: n, kiste: zahl(n), einsetzen: n }) }); }
    });
    i.addEventListener("input", () => { if (anders) { anders = false; malen(false); } });
  };
  a.erst = gefuehrt;
  if (!gefuehrt) return lang();
  aufgabe($("a-ueben"), { offen: true, einheit: "", tol: .004, sonst: "Do the same thing on the left and the right.", ...a.vor, fehler: a.vor.fehler.filter(f => Math.abs(f.wert - a.vor.wert) > .1),
    dann: () => { $("ueb-gleichung").innerHTML = `${a.gl()}<br>${a.vor.neu}`; $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> ${a.vor.ok} Now the line below is true.`; a.erst = false; a.weiter = art === "zwei" ? 2 : 1; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
  $("a-ueben").querySelector("input").setAttribute("aria-label", "Your answer");
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.vor.wert : fig.x;
const E = { wert: 6, l: { x: 4, k: 3 }, r: { x: 2, k: 15 } };
waage($("e1"), E);
erwisch([["Subtract 2x from both sides: 2x + 3 = 15", "This line is correct. 4x − 2x = 2x, and the 15 stays on the right."], ["Subtract 3 from both sides: 2x = 18", null], ["Divide both sides by 2: x = 9", "x = 9 is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 2: "Subtract 3 from both sides: 2x = 12", 3: "" }, tipp: "For each line, work out what the right side should be.", ok: "He subtracted 3 on the left, but added 3 on the right. The same thing has to happen on both sides." });
waagenAufgabe("a-erwisch", "e2", E, { frage: "How heavy is one box?", wert: 6, nachher: { wert: 6, l: { x: 1 }, r: { k: 6 } },
  ok: "2x + 3 = 15. Subtract 3 from both sides: 2x = 12. Divide both sides by 2: x = 6. Check: 4 · 6 + 3 = 27 and 2 · 6 + 15 = 27.",
  fehler: [{ wert: 9, text: "That is his answer. He added 3 on the right instead of subtracting it." }, { wert: 12, text: "12 kg is the weight of two boxes together. You still have to divide." }, { wert: 7.5, text: "You worked out 15 ÷ 2. But there are still 3 blocks next to the boxes on the left. Take them off first." }, { wert: 3, text: "You worked out 12 ÷ 4. But there are boxes on the right too. Take 2 boxes off both sides." }, { wert: 2, text: "You added all the boxes together. Take 2 boxes off both sides instead." }],
  sonst: "First take 2 boxes off both sides.", hilfen: ["Take 2 boxes off both sides: 2x + 3 = 15.", "Take 3 kg off both sides: 15 − 3 = 12. So 2x = 12.", "12 ÷ 2 = 6."] });
const K = { wert: 5, zimmer: true, l: { x: 1, k: 3 }, r: { k: 8 } };
waagenAufgabe("a-kiste", "k1", K, { frage: "How heavy is the box from the beginning?", wert: 5, nachher: { ...K, l: { x: 1 }, r: { k: 5 } },
  ok: "Subtract 3 from both sides: x = 8 − 3 = 5. Check: 5 + 3 = 8.",
  fehler: [{ wert: 11, text: "You worked out 8 + 3. But the 3 blocks have to come off the left, so take them off the right too." }, { wert: 8, text: "8 kg is the box and the 3 blocks together. The professor also took them off the left side only, and the scale tipped." }, { wert: 3, text: "3 kg is the weight of the blocks next to the box. We want the box." }],
  sonst: "The 3 blocks on the left are in the way. What do you do to both sides?", hilfen: ["The 3 blocks on the left are in the way. Take 3 kg off both sides.", "8 − 3 blocks are left on the right.", "8 − 3 = 5."] });
szeneKiste();
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=≠]) (?=[\dx?])/g, "\u00a0$1\u00a0").replace(/(\d) (?=kg|€)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachHilfe("a-probe", { seite: "links" });
nachAntwort("a-bowling", { satz: "“€3 for the shoes. I fell over in my socks.”" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“With 9 kg the scale tips. Unless I hold on to it.”" });
starten();

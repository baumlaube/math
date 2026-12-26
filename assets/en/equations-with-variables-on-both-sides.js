/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const LILA = "var(--z)", BLAU = "var(--gross)", BRAUN = "#c99a5b", BLOCK = "#3b7fc4";
const mx = a => (a < 0 ? "−" : "") + (Math.abs(a) === 1 ? "" : Math.abs(a)) + "x";
const pm = b => b < 0 ? ` − ${zahl(-b)}` : b ? ` + ${zahl(b)}` : "";
const lin = (a, b) => a ? mx(a) + pm(b) : zahl(b);
const neg = n => n < 0 ? `(${zahl(n)})` : zahl(n);
function farbig(e, text) { String(text).split(/(\d*x|\?|[\d.]+)/).forEach(t => { if (t) e.append(el("tspan", { class: t === "?" ? "t-klein" : /x$/.test(t) ? "t-z" : /^[\d.]+$/.test(t) ? "t-gross" : "" }, t)); }); return e; }
const gl = (p, text, anker = "middle", gr = 44) => { const e = farbig(schrift(p, "", "", anker), text); e.classList.add("gl"); e.style.fontSize = gr + "px"; return e; };
const um = t => `<span class="um">| ${t}</span>`;
function paket(add, x, y, b, h, text = "x") {
  add(el("rect", { x, y, width: b, height: h, rx: 4, fill: BRAUN, stroke: "#6b4720", "stroke-width": 3 })); add(el("rect", { x: x + 6, y: y + 6, width: b - 12, height: h - 12, rx: 3, fill: "#fff" }));
  const t = schrift([x + b / 2, y + h / 2 + 1], text); t.style.cssText = `font-size:${String(text).length > 2 ? 26 : 30}px;fill:#8a1660;stroke:none`; add(t);
}
const block = (add, x, y, b = 26, h = 22) => add(el("rect", { x, y, width: b, height: h, rx: 3, fill: BLOCK, stroke: "#123f70", "stroke-width": 2 }));
function tuete(add, x, my, k, inhalt = "x", b = 116) {
  const h = 104, y = my - h; let z = `M${x} ${y + 9}`; for (let i = 1; i <= 8; i++) z += `L${x + i * b / 8} ${y + (i % 2 ? 0 : 9)}`;
  add(el("path", { d: `${z}V${my}H${x}Z`, fill: "#efdfbd", stroke: "#8a6a3e", "stroke-width": 3, "stroke-linejoin": "round" }));
  if (inhalt === null) return; paket(add, x + 11, my - 60, 56, 50, inhalt); for (let i = 0; i < k; i++) block(add, x + b - 38, my - 32 - i * 25);
}
function blatt(svg, zeilen, { platz = zeilen.length, ist = 350, gr = 44, neu = 0, t = 1e6 } = {}) {
  svg.setAttribute("viewBox", `0 0 720 ${platz * 66 + 24}`); svg.replaceChildren(); svg.closest(".rahmen")?.classList.add("papier");
  zeilen.forEach(([l, r, u], i) => {
    const g = el("g", { opacity: i < neu ? 1 : weich(t, 300 + (i - neu) * 1300, 500) }), y = 46 + i * 66; svg.append(g);
    g.append(gl([ist - 24, y], l, "end", gr), gl([ist, y], "=", "middle", gr), gl([ist + 24, y], r, "start", gr));
    if (u) { const e = schrift([708, y], "| " + u, "t-klein", "end"); e.classList.add("gl"); e.style.fontSize = gr + "px"; if (i >= neu) e.setAttribute("opacity", weich(t, 800 + (i - neu) * 1300, 400)); g.append(e); }
  });
  svg.setAttribute("aria-label", "Work: " + zeilen.map(([l, r, u]) => `${l} = ${r}${u ? ", on both sides " + u : ""}`).join("; "));
}
const blattWeiter = (svg, zeilen, neu, o = {}) => bewegung(svg, 700 + (zeilen.length - neu) * 1300, t => blatt(svg, zeilen, { ...o, neu, t }));
function loesung(a, b, c, d) {
  const z = []; let l = [a, b], r = [c, d]; const s = () => [lin(...l), lin(...r)];
  if (a > c) {
    if (c) { z.push([...s(), (c > 0 ? "− " : "+ ") + mx(Math.abs(c))]); l = [a - c, b]; r = [0, d]; }
    if (b) { z.push([...s(), (b > 0 ? "− " : "+ ") + Math.abs(b)]); l = [a - c, 0]; r = [0, d - b]; }
    if (a - c > 1) { z.push([...s(), `: ${a - c}`]); }
    z.push(["x", zahl((d - b) / (a - c))]);
  } else {
    if (a) { z.push([...s(), (a > 0 ? "− " : "+ ") + mx(Math.abs(a))]); l = [0, b]; r = [c - a, d]; }
    if (d) { z.push([...s(), (d > 0 ? "− " : "+ ") + Math.abs(d)]); l = [0, b - d]; r = [c - a, 0]; }
    if (c - a > 1) { z.push([...s(), `: ${c - a}`]); }
    z.push([zahl((b - d) / (c - a)), "x"]);
  }
  return z;
}
function wahl(ziel, { frage, antworten, letzt, dann }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (letzt) geloest(ziel, aus); dann(rueck); }
    };
    box.querySelector(".auswahl").append(b);
  });
}
function folge(ziel, schritte, { ende = null, zeig = () => {}, offen = false, dann = () => {} } = {}) {
  const n = schritte.length, los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Step ${i + 1} of ${n}</span>` : "") + s.frage;
    zeig(i);
    const weiter = ok => { los(i + 1, ok); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel); };
    if (s.antworten) return wahl(ziel, { ...s, frage, letzt: letzt && !offen, dann: ok => letzt ? (zeig(n), dann(0, 0, s)) : weiter(ok) });
    aufgabe(ziel, { einheit: "", tol: .004, auch: ende ?? s.wert, ...s, frage, offen: offen || !letzt, dann: (v, h) => {
      const z = liesEn(ziel.querySelector("input").value), frueh = !letzt && !nahe(z, s.wert, .004);
      if (!letzt && !frueh) return s.dann?.(v, h), weiter(s.ok);
      if (frueh) { const aus = ziel.querySelector(".antwort"); aus.innerHTML = `<p><strong>Correct, and that is already the final answer.</strong> ${schritte[n - 1].ok}</p>`; if (!offen) geloest(ziel, aus); }
      zeig(n); dann(v, h, s);
    } });
    ziel.querySelector("input").setAttribute("aria-label", "Your answer");
  };
  los(0);
}
const TELLER = 125, BODEN = 345;
const gewicht = (s, w) => s.t ? s.t * (w + s.k) : (s.x || 0) * w + (s.k || 0);
const neigung = d => Math.abs(d) < .001 ? 0 : Math.sign(d) * Math.min(13, 4 + 3 * Math.abs(d));
function stapel(add, s, o, mx0, my) {
  if (s.t) { for (let i = 0; i < s.t; i++) tuete(add, mx0 + (i - s.t / 2) * 121 + 2, my, s.k, o.text); return; }
  const n = s.x || 0, k = s.k || 0, kb = 56, kh = 48, bb = 26, bh = 22, sp = n ? Math.min(n, k ? 2 : 3) : 0, bs = k ? Math.min(k, n > 1 ? 4 : 5) : 0;
  const kw = sp * (kb + 3), luecke = kw && bs ? 8 : 0; let x = mx0 - (kw + bs * (bb + 3) + luecke) / 2;
  const h = o.hoch || 0;
  for (let i = 0; i < n; i++) paket(e => { if (h) { e.setAttribute("transform", `translate(0 ${-130 * h})`); e.setAttribute("opacity", 1 - h); } add(e); }, x + (i % sp) * (kb + 3), my - kh - Math.floor(i / sp) * (kh + 2), kb, kh, o.text);
  x += kw + luecke;
  for (let i = 0; i < k; i++) block(add, x + (i % bs) * (bb + 3), my - bh - Math.floor(i / bs) * (bh + 3));
}
function zeichneWaage(svg, o, w = 0) {
  svg.replaceChildren(); svg.setAttribute("viewBox", "0 4 720 416");
  const add = e => (svg.append(e), e), a = w * Math.PI / 180, L = [360 - 210 * Math.cos(a), 62 - 210 * Math.sin(a)], R = [360 + 210 * Math.cos(a), 62 + 210 * Math.sin(a)];
  add(linie([20, BODEN], [700, BODEN], { stroke: "var(--leise)", "stroke-width": 3 }));
  add(el("path", { d: "M352 62L354 332H366L368 62Z", fill: "#7d6a55" })); add(el("rect", { x: 305, y: 330, width: 110, height: 14, rx: 5, fill: "#7d6a55" }));
  add(linie(L, R, { stroke: "#7d6a55", "stroke-width": 12 })); add(el("circle", { cx: 360, cy: 62, r: 12, fill: "#d99a00" }));
  for (const [p, s] of [[L, o.l], [R, o.r]]) {
    const y = p[1] + 222; add(el("path", { d: `M${p[0] - TELLER + 6} ${y}L${p[0]} ${p[1]}L${p[0] + TELLER - 6} ${y}`, fill: "none", stroke: "#a89a86", "stroke-width": 3 }));
    stapel(add, s, o, p[0], y);
    add(el("path", { d: `M${p[0] - TELLER} ${y}H${p[0] + TELLER}L${p[0] + TELLER - 22} ${y + 13}H${p[0] - TELLER + 22}Z`, fill: "#d99a00", stroke: "#7a5600", "stroke-width": 2 }));
  }
  if (o.halt) for (const x of [80, 220, 500, 640]) add(el("rect", { x: x - 16, y: 298, width: 32, height: 47, rx: 3, fill: "#9aa0aa", stroke: "#4c525c", "stroke-width": 2 }));
  if (o.gleichung) { add(gl([150, 386], o.gleichung[0])); add(gl([570, 386], o.gleichung[1])); add(gl([360, 386], o.halt ? "=?" : "=")); if (o.ungleich) add(linie([350, 402], [370, 368], { stroke: "var(--klein)", "stroke-width": 5 })); }
  const was = s => s.t ? `${s.t} bags, each with a package and ${s.k} blocks` : [s.x && (s.x === 1 ? "1 package" : s.x + " packages"), s.k && (s.k === 1 ? "1 block" : s.k + " blocks") + " of 1 kg each"].filter(Boolean).join(" and ") || "nothing";
  svg.setAttribute("aria-label", `Balance scale. Left: ${was(o.l)}. Right: ${was(o.r)}. ${o.halt ? "Stoppers hold it in place." : !w ? "It is level." : w > 0 ? "It tips to the right." : "It tips to the left."}`);
}
function paketeWeg(svg, vor, nach, tun = "") {
  const o = s => ({ text: "x", ...s }), teile = s => { const h = el("svg"); zeichneWaage(h, s); return sammeln(h, s); };
  const sammeln = (h, s) => { const alle = [...h.children], k = alle.flatMap((e, i) => e.getAttribute("fill") === BRAUN ? [alle.slice(i, i + 3)] : []), b = alle.filter(e => e.getAttribute("fill") === BLOCK).map(e => [e]);
    return [k.slice(0, s.l.x || 0), k.slice(s.l.x || 0), b.slice(0, s.l.k || 0), b.slice(s.l.k || 0)].map(g => g.map(a => ({ a, x: +a[0].getAttribute("x"), y: +a[0].getAttribute("y") }))); };
  const ziele = teile(o(nach));
  bewegung(svg, 2600, t => {
    if (t >= 2500) return zeichneWaage(svg, o(nach));
    zeichneWaage(svg, o({ ...vor, gleichung: vor.gleichung.map(s => s + tun) })); const weg = weich(t, 700, 900), rueck = weich(t, 1600, 700);
    sammeln(svg, vor).forEach((gruppe, g) => gruppe.forEach((q, i) => { const z = ziele[g][i]; for (const e of q.a) if (z) e.setAttribute("transform", `translate(${(z.x - q.x) * rueck} ${(z.y - q.y) * rueck})`); else { e.setAttribute("transform", `translate(0 ${-120 * weg})`); e.setAttribute("opacity", 1 - weg); } }));
  });
}
const TU = 21, TB = 76, TBODEN = 452, TX = [282, 362], TL = "kkkz", TR = "zzzzzzzk", PM = 1.5;
const teilHoch = t => t === "k" ? 3 * TU : TU;
function turmTeil(add, t, x, y) {
  const h = teilHoch(t); add(el("rect", { x: x + 1, y: y - h + 1, width: TB - 2, height: h - 2, rx: 3, fill: t === "k" ? "#a06abf" : "#d9783f", stroke: t === "k" ? "#5a2f74" : "#74380f", "stroke-width": 2.5 }));
  if (t === "k") { const e = schrift([x + TB / 2, y - h / 2 + 1], "x"); e.style.cssText = "font-size:40px;fill:#fff;stroke:none"; add(e); }
}
function beinZu(n, fx, fy) {
  const hx = (n ? 7 : -7) * .74, hy = -42, g = 17, w = 19, dx = fx - hx, dy = fy - 6 - hy, d = Math.min(Math.hypot(dx, dy), g + w - .1), grad = (x, y) => Math.atan2(-x, y) * 180 / Math.PI;
  const mitte = Math.atan2(dy, dx), auf = Math.acos((g * g + d * d - w * w) / (2 * g * d)), knie = [mitte - auf, mitte + auf].map(q => [Math.cos(q) * g, Math.sin(q) * g]).sort((p, q) => n ? q[0] - p[0] : p[0] - q[0])[0];
  return [grad(...knie), grad(dx - knie[0], dy - knie[1]), 0];
}
function tuerme(svg, { l = TL, r = TR, weg = {}, ziel = {}, links = "", rechts = "", boden = null, gesicht = "freundlich", arm = null, linieAn = true, eng = 0 } = {}) {
  svg.setAttribute("viewBox", `0 0 720 ${boden ? 540 : 480}`); svg.setAttribute("role", "img"); svg.classList.add("hell"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  add(el("rect", { x: -400, width: 1520, height: TBODEN, fill: "#cfe0d6" })); add(el("rect", { x: -400, y: TBODEN, width: 1520, height: 28, fill: "#c79a63" })); if (boden) add(el("rect", { x: -400, y: 480, width: 1520, height: 60, fill: "#fff" }));
  const oben = [l, r].map((turm, n) => { const w = weg[n ? "r" : "l"] || {}, z = ziel[n ? "r" : "l"] || {}; let y = TBODEN; const raus = [];
    [...turm].forEach((t, i) => { const u = w[i] || 0; if (!u) turmTeil(add, t, TX[n], y); else raus.push([t, i, u, y]); y -= teilHoch(t) * (1 - weich(u, .45, .55)); });
    for (const [t, i, u, y0] of raus) { const v = weich(u, 0, z[i] ? 1 : .6), [zx, zy] = z[i] || [TX[n] + (n ? 130 : -130), y0], g = add(el("g", { opacity: z[i] ? 1 : 1 - weich(u, .35, .3) })); if (z[i] || u < 1) turmTeil(e => g.append(e), t, TX[n] + (zx - TX[n]) * v, y0 + (zy - y0) * v * v); }
    return y; });
  if (linieAn) { const gleich = Math.abs(oben[0] - oben[1]) < 1; for (const n of gleich ? [0] : [0, 1]) add(el("path", { d: gleich ? `M250 ${oben[0]}H470` : n ? `M${TX[1]} ${oben[1]}H470` : `M250 ${oben[0]}H${TX[0] + TB}`, stroke: "#24221f", "stroke-width": 3, "stroke-dasharray": "9 7" })); }
  const mx0 = (TX[0] + TX[1] + TB) / 2, fuss = [0, 1].map(n => (TX[n] + TB / 2 - mx0) * (1 - eng) / PM + (n ? 7 : -7) * eng), tief = Math.max(...oben), quer = Math.abs(fuss[0]) - 5.2, hoch = Math.sqrt(35.4 ** 2 - quer ** 2) + 6, y0 = tief - (hoch - 42) * PM;
  const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${mx0} ${y0}) scale(${PM})` })), bein = n => beinZu(n, fuss[n], (oben[n] - y0) / PM);
  p.innerHTML = profBild(["steht", { gesicht, bein1: bein(0), bein2: bein(1), ...(arm || {}) }]);
  if (links) { add(el("path", { d: `M272 ${TBODEN - 32}H236M250 ${TBODEN - 44}L236 ${TBODEN - 32}L250 ${TBODEN - 20}`, fill: "none", stroke: "#24221f", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round" })); add(schrift([224, TBODEN - 31], links, "", "end")).style.fontSize = "34px"; }
  if (rechts) { const e = add(schrift([454, TBODEN - 31], rechts, "t-z", "start")); e.style.fontSize = "42px"; }
  if (boden) add(gl([360, 511], boden));
  const n = t => `${[...t].filter(q => q === "k").length} boxes and ${[...t].filter(q => q === "z").length} bricks`, h = oben.map(y => Math.round((TBODEN - y) / TU));
  svg.setAttribute("aria-label", h[0] + h[1] ? `Professor Thumb stands on two towers, one foot on each. At the start: ${n(l)} on the left, ${n(r)} on the right. ${h[0] === h[1] ? "Both towers are the same height." : "Now the left tower is lower than the right one. He stands crooked."}${boden ? ` It says below: ${boden}.` : ""}` : "Professor Thumb stands with both feet on the ground. Next to him lie the boxes and bricks from both towers.");
}
const FILMTEXT = "Professor Thumb stands with one foot on each of two towers of the same height. On the left are 3 boxes and 1 brick, on the right 1 box and 7 bricks. He wants to get down and thinks: 1 off the left, 1 off the right, that is the same amount. With a pole he pulls a box out on the left and a brick on the right. He does this three times. Now he stands very crooked: one foot is almost on the ground, and the other knee is up at his chest. A card says: That is wrong, a box is taller than 1 brick. At the end the towers are back the way they started. 1 box should come off the left. What has to come off the right?";
beimZeigen["tuerme-1"] = einmal(filmBuehne($("tuerme-1"), szeneFilm("x-beidseitig-1", FILMTEXT)));
{ const T1 = $("b-tuerme-1"), G = [["1 brick", [0], "Now a whole box is missing on the left, but only a brick on the right. He stands crooked, because a box is taller than a brick. What is sure to be exactly as tall as a box?"],
    ["3 bricks", [0, 1, 2], "That works too, he stands level. You can count it in the picture: one box is as tall as 3 bricks. <strong>But what if you don’t know the height of a box?</strong> Then what do you take off the right?"],
    ["1 box", [7], "Now 1 box is gone on each side. All boxes are the same height, so he stands level again. You don’t need to know how tall a box is for that. You will work it out at the end."]];
  let zu = false; tuerme(T1, { links: "1 box off", rechts: "? off" });
  G.forEach(([t, raus, rueck], i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; $("griffe").append(b);
    b.onclick = () => { if (zu) return; const m = $("griffe-text"), gut = i === 2; $("tuerme-1").querySelector(".rahmen").classList.add("klebt");
      const ms = 1900, bild = v => tuerme(T1, { weg: { l: { 0: weich(v, 100, 800) }, r: Object.fromEntries(raus.map(q => [q, weich(v, 900, 800)])) }, gesicht: i === 0 && v > 1500 ? "verlegen" : "freundlich" });
      const lauf = (laeufe.get(T1) || 0) + 1; laeufe.set(T1, lauf); if (ruhig) bild(ms); else { const t0 = performance.now(); (function s(z) { if (laeufe.get(T1) !== lauf) return; const v = Math.min(Math.max(z - t0, 0), ms); bild(v); if (v < ms) requestAnimationFrame(s); })(t0); }
      m.className = "nur-stab antwort " + (i ? "ok" : "hinweis"); m.innerHTML = `<p>${gut ? "<strong>Correct.</strong> " : ""}${rueck}</p>`;
      if (gut) { zu = true; b.style.borderColor = "var(--gut)"; geloest($("griffe"), m); } inSicht(m); }; });
}
const V = { l: { x: 5, k: 1 }, r: { x: 2, k: 13 }, gleichung: ["5x + 1", "2x + 13"] }, V2 = { l: { x: 3, k: 1 }, r: { k: 13 }, gleichung: ["3x + 1", "13"] };
folge($("a-weg"), [
  { frage: "You take the same number of packages off both sides until none are left on the right. How many packages are left on the left?", einheit: "packages", wert: 3, ok: "2 packages come off the right, so 2 come off the left too. 3 of the 5 are left.",
    fehler: [{ wert: 5, text: "You only took packages off the right. Then the scale tips. The same number has to come off the left." }, { wert: 2, text: "2 packages come off each side. The question asks how many are left on the left." }, { wert: 7, text: "You moved the 2 packages from the right over to the left. Then the left gets heavier and the right gets lighter." }, { wert: 0, text: "There are only 2 packages on the right. If you take all 5 off the left, the scale tips." }],
    sonst: "You take 2 packages off the right. What do you do on the left so the scale stays level?", hilfen: ["There are 2 packages on the right. Those should go.", "Take 2 packages off the left as well.", "5 − 2 = 3."] },
  { frage: "After the line | you write what you do to both sides. What goes here: 5x + 1 = 2x + 13&nbsp;&nbsp;|&nbsp;?", antworten: [
    ["− 2x", true, "2 packages are 2x. On the left, 5x − 2x = 3x is left. On the right, only the 13 stays. From 3x + 1 = 13 you go on as usual: 3x = 12, so x = 4."],
    ["− 2", false, "− 2 means: take away 2 kg. But you took away 2 packages, and each one weighs x kg."],
    ["+ 2x", false, "That means: add 2 packages to both sides. Then there are 7 on the left and 4 on the right. But you want to get rid of them."]] }],
  { zeig: i => i === 0 ? zeichneWaage($("b-weg"), { ...V, text: "x" }) : i === 1 ? paketeWeg($("b-weg"), V, V2) : paketeWeg($("b-weg"), V, V2, " − 2x") });
function streifen(svg, u) {
  svg.setAttribute("viewBox", "0 0 720 190"); svg.replaceChildren(); const add = e => (svg.append(e), e), X = 86, E = 30, y = 40, h = 44, x0 = 24;
  const st = (x, yy) => { add(el("rect", { x, y: yy, width: X, height: h, fill: LILA, "fill-opacity": .22, stroke: LILA, "stroke-width": 3 })); add(schrift([x + X / 2, yy + h / 2 + 1], "x", "t-z")); };
  for (let i = 0; i < 3; i++) st(x0 + i * X, y);
  const kx = x0 + 3 * X + 2 * X * u; for (let i = 0; i < 4; i++) add(el("rect", { x: kx + i * E, y, width: E, height: h, fill: BLOCK, stroke: "#123f70", "stroke-width": 2 }));
  const zx = x0 + 3 * X + 4 * E * (1 - u); for (let i = 0; i < 2; i++) st(zx + i * X, y - (u > 0 && u < 1 ? 34 * Math.sin(u * Math.PI) : 0));
  const kl = (a, b, t, op = 1) => { const g = add(el("g", { opacity: op })); g.append(el("path", { d: `M${a + 5} 98v12H${b - 5}v-12`, fill: "none", stroke: "var(--leise)", "stroke-width": 3 }), gl([(a + b) / 2, 142], t)); };
  if (u < 1) { kl(x0, x0 + 3 * X, "3x", 1 - u); kl(x0 + 3 * X, x0 + 3 * X + 4 * E, "4", 1 - u); kl(x0 + 3 * X + 4 * E, x0 + 5 * X + 4 * E, "2x", 1 - u); }
  if (u > .6) { const o = (u - .6) / .4; kl(x0, x0 + 5 * X, "5x", o); kl(x0 + 5 * X, x0 + 5 * X + 4 * E, "4", o); }
  svg.setAttribute("aria-label", u < 1 ? "Three strips of length x, then four squares of length 1, then two more strips of length x, all in one row." : "Five strips of length x lie side by side, followed by four squares of length 1.");
}
folge($("a-gleich"), [{ frage: "How can you write 3x + 4 + 2x in a shorter way?", antworten: [
  ["9x", false, "For that, each blue square would have to be as long as x. Try x = 10: 30 + 4 + 20 = 54, but 9 · 10 = 90."],
  ["6x + 4", false, "You worked out 3 times 2. But the strips are end to end, so you add them: 3 + 2."],
  ["5x + 4", true, "x strips go with x strips: 3x + 2x = 5x. The 4 squares are something else and stay separate. It can’t get any shorter."]] }],
  { zeig: i => i ? bewegung($("b-gleich"), 1900, t => streifen($("b-gleich"), weich(t, 400, 1300)), 90) : streifen($("b-gleich"), 0) });
function dreiTueten(svg, t) {
  svg.setAttribute("viewBox", "0 0 720 350"); svg.replaceChildren(); const add = e => (svg.append(e), e), my = 128, fx = [20, 230, 440], b = 140, leer = t >= 0;
  fx.forEach(x => { tuete(add, x, my, 2, leer ? null : "x", b); add(gl([x + b / 2, 162], "x + 2", "middle", 36)); });
  if (!leer) { add(gl([360, 270], "in all ?")); return svg.setAttribute("aria-label", "Three equal bags. Each holds a package of x kg and 2 blocks of 1 kg each. We want to know what it all adds up to."); }
  fx.forEach((x, i) => {
    const u = weich(t, 300 + i * 350, 900), a = [x + 11, my - 60], z = [108 + i * 62, 222]; paket(add, a[0] + (z[0] - a[0]) * u, a[1] + (z[1] - a[1]) * u, 56, 50);
    for (let j = 0; j < 2; j++) { const v = weich(t, 1700 + i * 350 + j * 120, 900), p = [x + b - 38, my - 32 - j * 25], q = [402 + (i * 2 + j) * 29, 250]; block(add, p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v); }
  });
  const o = [weich(t, 1500, 400), weich(t, 3500, 400)]; const e = [gl([200, 314], "3x"), gl([345, 314], "+"), gl([489, 314], "6")]; e[0].setAttribute("opacity", o[0]); e[1].setAttribute("opacity", o[1]); e[2].setAttribute("opacity", o[1]); e.forEach(add);
  svg.setAttribute("aria-label", "What was in the three bags is now sorted: 3 packages, which is 3x, and 6 blocks.");
}
folge($("a-tueten"), [{ frage: "How many kg do the contents of all three bags weigh together?", antworten: [
  ["3x + 2", false, "There are 2 blocks in every bag, not just in one. Count all the blocks."],
  ["x + 6", false, "You only multiplied the blocks by 3. But every bag also has a package."],
  ["3x + 6", true, "3 packages are 3x, and 3 times 2 blocks is 6. So 3 · (x + 2) = 3x + 6."]] }],
  { zeig: i => i ? bewegung($("b-tueten"), 4100, t => dreiTueten($("b-tueten"), t), 90) : dreiTueten($("b-tueten"), -1) });
function boegen(svg, s, t = 1e6) {
  svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e), y = 130, xs = { a: 170, m: 215, k: 256, b: 316, p: 400, c: 482, z: 522 };
  for (const [k, w] of [["a", "4"], ["m", "·"], ["k", "("], ["b", "2x"], ["p", "+"], ["c", "3"], ["z", ")"]]) add(gl([xs[k], y], w, "middle", 58));
  const bogen = (nach, hoch, f, u, text) => { const L = Math.PI * 200, d = `M${xs.a} 96Q${(xs.a + nach) / 2} ${96 - hoch} ${nach} 96`; const e = add(el("path", { d, fill: "none", stroke: f, "stroke-width": 5, "stroke-dasharray": L, "stroke-dashoffset": L * (1 - u) })); if (u === 1) { e.setAttribute("stroke-dasharray", "none"); const v = Math.atan2(hoch, (nach - xs.a) / 2), q = w => `M${nach} 96L${nach - 18 * Math.cos(v + w)} ${96 - 18 * Math.sin(v + w)}`; add(el("path", { d: q(.5) + q(-.5), stroke: f, "stroke-width": 5, "stroke-linecap": "round" })); } };
  const teil = (x, w, f, da, dran) => { const h = 62, b = 100; if (!da) add(el("rect", { x: x - b / 2, y: 246 - h / 2, width: b, height: h, rx: 8, fill: "none", stroke: dran ? "var(--klein)" : "var(--leise)", "stroke-width": dran ? 4 : 3, "stroke-dasharray": "8 8" })); if (da || dran) { const e = gl([x, 247], da ? w : "?", "middle", 54); if (da) nameFliegt(e, da === 1 ? t : 1e6, 900, [x, y]); add(e); } };
  bogen(xs.b, 70, LILA, s > 0 ? (s === 1 ? weich(t, 200, 700) : 1) : 0); bogen(xs.c, 140, BLAU, s > 1 ? weich(t, 200, 700) : 0);
  add(gl([215, 247], "=", "middle", 58)); teil(316, "8x", LILA, s === 1 ? 1 : s > 1 ? 2 : 0, s === 0); add(gl([400, 247], "+", "middle", 58)); teil(482, "12", BLAU, s > 1 ? 1 : 0, s === 1);
  svg.setAttribute("aria-label", `4 times the quantity 2x plus 3, equals ${s ? "8x" : "question mark"} plus ${s > 1 ? "12" : s ? "question mark" : "still empty"}`);
}
folge($("a-jedes"), [
  { frage: "4 times 2x: How many x’s is that?", einheit: "x", wert: 8, ok: "4 · 2x = 8x.", fehler: [{ wert: 6, text: "You worked out 4 + 2. The number in front of the parentheses means times." }, { wert: 2, text: "There are 2x inside the parentheses. You have that 4 times." }], sonst: "You have 4 groups of 2x. How many x’s is that in all?", hilfen: ["2x + 2x + 2x + 2x: that is how many times the 2x shows up.", "4 · 2 = 8, so 8x."] },
  { frage: "Which number goes after the plus?", wert: 12, ok: "4 · 3 = 12. So 4 · (2x + 3) = 8x + 12. Both terms get multiplied by 4.", fehler: [{ wert: 3, text: "The 3 is inside the parentheses too. So it also gets multiplied by 4. This is the step people forget most often." }, { wert: 7, text: "You worked out 4 + 3. The number in front of the parentheses means times." }], sonst: "The second term gets multiplied by 4 too.", hilfen: ["The second term inside the parentheses is 3.", "4 · 3 = 12."] }],
  { zeig: i => i ? bewegung($("b-jedes"), 1900, t => boegen($("b-jedes"), i, t)) : boegen($("b-jedes"), 0) });
function geld(svg, { preis, voll, rest, ort: wo }, t = -1) {
  svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e), x0 = 30, m = 26, B = 12 * m, G = 3 * m, h = 50;
  const balken = (x, y, b, f, text, kl, art = {}) => { add(el("rect", { x, y, width: b, height: h, fill: f, "fill-opacity": .25, stroke: f, "stroke-width": 3, ...art })); if (text) add(gl([x + b / 2, y + h / 2 + 1], text, "middle", 34)); };
  balken(x0, 8, 20 * m, BLAU, "€20"); add(el("rect", { x: x0, y: 116, width: B, height: h, fill: LILA, "fill-opacity": .2, stroke: LILA, "stroke-width": 3 }));
  add(gl([x0 + B / 2, 84], preis, "middle", 34)); add(el("path", { d: `M${x0 + 2} 112v-9H${x0 + B - 2}v9`, fill: "none", stroke: "var(--leise)", "stroke-width": 3 })); add(el("rect", { x: x0 + B - G, y: 116, width: G, height: h, fill: "var(--papier)", stroke: LILA, "stroke-width": 3, "stroke-dasharray": "7 6" })); if (t < 900) add(gl([x0 + B - G / 2, 142], "€3", "middle", 34));
  add(schrift([x0 + B + 14, 142], "coupon", "t-klein", "start"));
  if (t < 0) { add(el("rect", { x: x0 + B - G, y: 194, width: 8 * m + G, height: h, fill: "none", stroke: "var(--klein)", "stroke-width": 4, "stroke-dasharray": "9 8" })); add(gl([x0 + B - G + (8 * m + G) / 2, 220], "?")); add(schrift([x0 + B - G - 16, 220], "you keep", "", "end")); }
  else {
    const a = weich(t, 200, 500), v = weich(t, 1300, 900), g = add(el("g", { opacity: a })), r = el("rect", { x: x0 + B, y: 194, width: 8 * m, height: h, fill: "var(--gut)", "fill-opacity": .22, stroke: "var(--gut)", "stroke-width": 3 }); g.append(r, gl([x0 + B + 4 * m, 220], voll, "middle", 34));
    const plus = add(el("rect", { x: x0 + B - G, y: 116 + 78 * v, width: G, height: h, fill: "var(--gut)", "fill-opacity": .22, stroke: "var(--gut)", "stroke-width": 3 })); add(gl([x0 + B - G / 2, 142 + 78 * v], v ? "+ 3" : "€3", "middle", 34));
    add(schrift([x0 + B - G - 16, 220], "you keep", "", "end")); rest.forEach((s, i) => { if (!s) return; const e = add(gl([wo[i], 292], s, "middle", 42)); if (i === 1) nameFliegt(e, t, 2900, [x0 + B + 4 * m, 220], [r]); else if (i === 2) nameFliegt(e, t, 4100, [x0 + B - G / 2, 220], [plus]); else e.setAttribute("opacity", weich(t, i ? 5200 : 2300, 400)); });
  }
  svg.setAttribute("aria-label", `On top is a bar for €20. Below it is the price of the shirt, and €3 of it is free with the coupon. ${t < 0 ? "The question is how much money is left." : `Left over: ${rest.join(" ")}.`}`);
}
const G12 = { preis: "Shirt €12", voll: "20 − 12", rest: ["", "20 − 12", "+ 3", "= 11"], ort: [0, 210, 330, 425] }, GX = { preis: "Shirt €x", voll: "20 − x", rest: ["20 − (x − 3) =", "20 − x", "+ 3", ""], ort: [195, 415, 520, 0] };
folge($("a-geld"), [{ frage: "How much money do you have left?", einheit: "€", wert: 11, ok: "You pay 12 − 3 = €9, so you have 20 − (12 − 3) = €11 left. There is another way: pay the full €12 and get €3 back: 20 − 12 + 3 = 11. The discount comes back to you.",
  fehler: [{ wert: 5, text: "You worked out 20 − 12 − 3. Then you would have paid another €3 for the coupon. But it makes the shirt cheaper." }, { wert: 8, text: "That is what is left without a coupon. With the coupon you pay €3 less." }, { wert: 9, text: "€9 is what the shirt costs with the coupon. How much of your €20 is left?" }],
  sonst: "First work out what you pay. Then subtract that from €20.", hilfen: ["With the coupon the shirt costs 12 − 3 = €9.", "20 − 9 = 11."] }], { zeig: i => i ? bewegung($("b-geld"), 5800, t => geld($("b-geld"), G12, t), 90) : geld($("b-geld"), G12) });
folge($("a-geld-x"), [{ frage: "Which line says the same thing as 20 − (x − 3)?", antworten: [
  ["20 − x + 3", true, "If you pay the full price x, the big green piece is left: 20 − x. Add the small green piece: + 3, because you get €3 back. The − 3 inside the parentheses becomes + 3."],
  ["20 − x − 3", false, "Here you subtract the price and then another €3. You would be paying for the coupon."],
  ["20 + x − 3", false, "Here, the more the shirt costs, the more money you would have left. You have to subtract the price."]] }],
  { zeig: i => i ? bewegung($("b-geld-x"), 5800, t => geld($("b-geld-x"), GX, t), 90) : geld($("b-geld-x"), GX) });
function vorzeichen(svg, t = -1) {
  svg.setAttribute("viewBox", "0 0 720 270"); svg.replaceChildren(); const add = e => (svg.append(e), e), gr = 58, x = [130, 214, 266, 330, 412, 482, 522], da = t >= 0;
  [["9x", 0], ["−", 1], ["(", 2], ["2x", 3], ["+", 4], ["4", 5], [")", 6]].forEach(([w, i]) => add(gl([x[i], 66], w, "middle", gr)));
  add(gl([x[0], 200], "9x", "middle", gr)); add(gl([x[3], 200], "2x", "middle", gr)); add(gl([x[5], 200], "4", "middle", gr));
  for (const [i, ab, von] of [[1, 300, [x[1], 66]], [4, 1300, [x[1], 66]]]) {
    if (!da) { add(el("rect", { x: x[i] - 27, y: 170, width: 54, height: 60, rx: 8, fill: "none", stroke: "var(--klein)", "stroke-width": 4, "stroke-dasharray": "8 7" })); add(gl([x[i], 201], "?", "middle", 46)); }
    else { const e = gl([x[i], 200], "−", "middle", gr); e.style.fill = "var(--klein)"; nameFliegt(e, t, ab, von); add(e); }
  }
  svg.setAttribute("aria-label", da ? "9x minus the quantity 2x plus 4. Below it: 9x minus 2x minus 4." : "9x minus the quantity 2x plus 4. Below it: 9x, 2x and 4, with the two signs missing.");
}
folge($("a-minus"), [{ frage: "Which signs go in the boxes? 9x − (2x + 4) is the same as …", antworten: [
  ["9x − 2x + 4", false, "Here you only subtract 2x and you add 4. But 2x and 4 are inside the parentheses together, so both should be taken away."],
  ["9x + 2x − 4", false, "The minus before the parentheses takes away the 2x too. Here the 2x would be added."],
  ["9x − 2x − 4", true, "You subtract everything in the parentheses, the 2x and also the 4. The + 4 becomes − 4. Simplified: 7x − 4."]] }],
  { zeig: i => i ? bewegung($("b-minus"), 2400, t => vorzeichen($("b-minus"), t)) : vorzeichen($("b-minus")) });
function terme(svg, zeilen, neu = zeilen.length, t = 1e6) {
  svg.setAttribute("viewBox", "0 0 720 250"); svg.replaceChildren();
  zeilen.forEach((z, i) => { const e = gl([170, 48 + i * 76], z, "start", 52); if (i >= neu) e.setAttribute("opacity", weich(t, 300 + (i - neu) * 900, 600)); svg.append(e); });
  svg.setAttribute("aria-label", zeilen.join(", then below: ").replace(/\?/g, "question mark"));
}
folge($("a-malminus"), [
  { frage: "Just multiply by the 2: 2 · (x − 3) = 2x − ?", wert: 6, ok: "2 · 3 = 6. Keep the parentheses for now, because the minus in front applies to everything inside.", fehler: [{ wert: 3, text: "The 3 is inside the parentheses too. It also gets multiplied by 2." }, { wert: 5, text: "You worked out 2 + 3. The number in front of the parentheses means times." }], sonst: "The 2 multiplies every term inside the parentheses.", hilfen: ["The second term inside the parentheses is 3.", "2 · 3 = 6."] },
  { frage: "Which line says the same thing as 40 − (2x − 6)?", antworten: [
    ["40 − 2x − 6", false, "Only the first sign is flipped. Here the coupon would cost you €6."],
    ["40 + 2x − 6", false, "Here, the more the shirts cost, the more money you would have left. The sign before 2x flips too."],
    ["40 − 2x + 6", true, "Both signs inside the parentheses flip. The discount of 2 · 3 = €6 comes back to you. Simplified: 46 − 2x."]] }],
  { zeig: i => { const svg = $("b-malminus"), Z = ["40 − 2 · (x − 3)", "40 − (2x − 6)", "40 − 2x + 6"]; if (i < 2) terme(svg, i ? [Z[0], Z[1], "?"] : [Z[0], "40 − (2x − ?)"]); else bewegung(svg, 1100, t => terme(svg, Z, 2, t)); } });
{ const svg = $("b-heft"), S = ["Remove parentheses", "zusammenfassen", "x on one side only", "Remove the number next to x", "teilen", "Check"]; svg.setAttribute("viewBox", "0 0 720 400"); svg.setAttribute("aria-label", "The steps: " + S.map((s, i) => `${i + 1} ${s}`).join(", "));
  svg.append(linie([90, 40], [90, 360], { stroke: "var(--linie)", "stroke-width": 6 })); S.forEach((s, i) => { const y = 40 + i * 64; svg.append(el("circle", { cx: 90, cy: y, r: 25, fill: "var(--papier)", stroke: BLAU, "stroke-width": 4 }), schrift([90, y + 2], String(i + 1), "t-gross"), schrift([136, y + 1], s, "", "start")); }); }
$("heft-1").innerHTML = heftSchritte([
  ["<strong>Remove parentheses:</strong> 3 · x = 3x and 3 · 2 = 6.", "3x + 6 + x = 2x + 14"],
  ["<strong>Combine like terms:</strong> 3x + x = 4x. After the line is what you do to both sides next: take away 2x.", "4x + 6 = 2x + 14" + um("− 2x")],
  ["<strong>x on one side:</strong> 4x − 2x = 2x. The right side stays 14. Next, the 6 on the left has to go.", "2x + 6 = 14" + um("− 6")],
  ["<strong>Remove the number next to x:</strong> take 6 off both sides: 14 − 6 = 8. 2x means 2 times x, so next you divide by 2.", "2x = 8" + um("÷ 2")],
  ["<strong>Divide:</strong> 8 ÷ 2 = 4.", "x = 4"],
  ["<strong>Check:</strong> plug 4 into the original equation at the very top. That way you also catch mistakes from removing the parentheses. The left side is on top, the right side below. Both come out to 22, so x = 4 is correct.", "3 · (4 + 2) + 4 = 22<br>2 · 4 + 14 = 22"]]);
{ const svg = $("b-selbst"), A = ["4 · (x + 3) + 2x", "3x + 27"], o = { platz: 6, ist: 420, gr: 40 };
  const Z = [A, ["4x + 12 + 2x", "3x + 27"], ["6x + 12", "3x + 27", "− 3x"], ["3x + 12", "27", "− 12"], ["3x", "15", "÷ 3"], ["x", "5"]];
  const B = [[A, ["4x + ? + 2x", "3x + 27"]], [...Z.slice(0, 2), ["?x + 12", "3x + 27"]], [...Z.slice(0, 3), ["?x + 12", "27"]], [...Z.slice(0, 4), ["x", "?"]]];
  folge($("a-selbst"), [
    { frage: "Remove the parentheses: 4 · (x + 3) = 4x + ?", wert: 12, ok: "4 · 3 = 12.", fehler: [{ wert: 3, text: "The 3 is inside the parentheses too. It also gets multiplied by 4." }, { wert: 7, text: "You worked out 4 + 3. The number in front of the parentheses means times." }], sonst: "The 4 in front of the parentheses multiplies x and also 3.", hilfen: ["The second term inside the parentheses is 3.", "4 · 3 = 12."] },
    { frage: "Combine on the left. How many x’s are 4x + 2x?", einheit: "x", wert: 6, ok: "4x + 2x = 6x. The 12 stays separate.", fehler: [{ wert: 18, text: "The 12 is a number without x. Add only 4x and 2x." }, { wert: 8, text: "You multiplied. But there is a plus between the two." }], sonst: "Add only the terms with x.", hilfen: ["On the left there are 4x and 2x.", "4 + 2 = 6."] },
    { frage: "Take 3x off both sides. How many x’s are left on the left?", einheit: "x", wert: 3, ok: "6x − 3x = 3x. The right side stays 27.", fehler: [{ wert: 9, text: "You added 3x. The 3x should come off the right, so take it off the left too." }, { wert: 6, text: "Take 3x off the left side too, not just the right." }], sonst: "There are 6x on the left, and you take 3x away.", hilfen: ["There are 6x on the left.", "6 − 3 = 3."] },
    { frage: "Now you have 3x + 12 = 27. What is x?", wert: 5, ok: "27 − 12 = 15 and 15 ÷ 3 = 5. Check in the first line: 4 · (5 + 3) + 2 · 5 = 42 and 3 · 5 + 27 = 42.", fehler: [{ wert: 15, text: "15 is 3x. You still have to divide." }, { wert: 13, text: "You added the 12 on the right. You take it off the left, so take it off the right too." }, { wert: 39, text: "You added the 12 on the right. Take it away from both sides." }, { wert: 9, text: "You worked out 27 ÷ 3. Get rid of the 12 first." }], sonst: "Get rid of the 12 first, then divide.", hilfen: ["Take 12 off both sides: 3x = 15.", "15 ÷ 3 = 5."] }],
    { ende: 5, zeig: i => i < 4 ? blatt(svg, B[i], o) : blattWeiter(svg, Z, 4, o) }); }
function zweiWege(svg, t) {
  svg.setAttribute("viewBox", "0 0 720 400"); svg.replaceChildren(); svg.closest(".rahmen").classList.add("papier"); const add = e => (svg.append(e), e), gr = 34;
  add(gl([360, 40], "2x + 11 = 5x + 2")); add(linie([360, 84], [360, 326], { stroke: "var(--leise)", "stroke-width": 2 }));
  [[180, "| − 2x", ["11 = 3x + 2", "9 = 3x", "3 = x"], 300], [540, "| − 5x", ["−3x + 11 = 2", "−3x = −9", "x = 3"], 2800]].forEach(([x, u, z, ab]) => {
    const k = add(schrift([x, 104], u, "t-klein")); k.style.fontSize = gr + "px"; k.setAttribute("opacity", weich(t, ab, 400)); z.forEach((s, i) => { const e = add(gl([x, 168 + i * 60], s, "middle", 38)); e.setAttribute("opacity", weich(t, ab + 500 + i * 600, 400)); }); });
  const e = add(schrift([360, 366], "both ways: x = 3", "")); e.setAttribute("opacity", weich(t, 5300, 400));
  svg.setAttribute("aria-label", "2x + 11 = 5x + 2. First way, minus 2x: 11 = 3x + 2, 9 = 3x, 3 = x. Second way, minus 5x: −3x + 11 = 2, −3x = −9, x = 3.");
}
folge($("a-seite"), [{ frage: "After which first step is x on only one side of the equation, with no minus in front of it?", antworten: [
  ["| − 2x", true, "On the right, 5x − 2x = 3x is left, with no minus. The other way also leads to x = 3, just with minus signs. Tip: take the smaller number of x’s off both sides. And 3 = x means the same as x = 3."],
  ["| − 5x", false, "That is allowed, and x disappears on the right. But then the left side has 2x − 5x = −3x, so there is a minus in front of the x."],
  ["| + 2x", false, "Then there are 4x on the left and 7x on the right. x is still on both sides."]] }],
  { zeig: i => i ? bewegung($("b-seite"), 5900, t => zweiWege($("b-seite"), t)) : blatt($("b-seite"), [["2x + 11", "5x + 2", "?"]]) });
function einZug(id, zeilen, a, o) {
  const svg = $("b-" + id), start = [zeilen[0].slice(0, 2), ["x", "?"]]; folge($("a-" + id), [{ frage: "What is x?", ...a }], { zeig: i => i ? blattWeiter(svg, zeilen, 1, o) : blatt(svg, start, { platz: zeilen.length, ...o }) });
}
einZug("negativ", loesung(4, 9, 2, 3), { wert: -3, ok: "2x = 3 − 9 = −6, and dividing by 2 gives −3. Check: 4 · (−3) + 9 = −3 and 2 · (−3) + 3 = −3.",
  fehler: [{ wert: 3, text: "Almost. Check the sign: 3 − 9 is less than 0." }, { wert: 6, text: "You added the 9 on the right. You take it off the left, so take it off the right too." }, { wert: -6, text: "−6 is 2x. You still have to divide." }, { wert: -1, text: "You added 4x and 2x. Take 2x off both sides." }, { wert: 2, text: "Two signs are switched: the 2x and the 9 have to be taken off both sides, not added." }],
  sonst: "First take 2x off both sides, then 9.", hilfen: ["Take 2x off both sides: 2x + 9 = 3.", "Take 9 off both sides: 3 − 9 = −6. So 2x = −6.", "−6 ÷ 2 = −3."] });
{ const z = loesung(5, 1, 1, 4); z[z.length - 1] = ["x", "3/4 = 0.75"];
  einZug("bruch", z, { wert: .75, ok: `4x = 3. Divide both sides by 4: x = 3 ÷ 4, which is ${bruch(3, 4)} or 0.75. Check: 5 · 0.75 + 1 = 4.75 and 0.75 + 4 = 4.75.`,
    fehler: [{ wert: 1.33, tol: .01, text: "You worked out 4 ÷ 3. But in 4x = 3 you divide by the number in front of x, so 3 ÷ 4." }, { wert: 3, text: "3 is 4x. You still have to divide." }, { wert: .5, text: "You added 5x and x. Take one x off both sides." }, { wert: .6, text: "You divided by 5. But there is also an x on the right. Take it off both sides first." }, { wert: 1.25, text: "You added the 1 on the right. Take it away from both sides." }],
    sonst: "First take one x off both sides, then 1.", hilfen: ["Take one x off both sides: 4x + 1 = 4.", "Take 1 off both sides: 4x = 3.", "Divide by 4: x = 3 ÷ 4 = 3/4 = 0.75."] }); }
const K0 = { text: "x", l: { x: 1, k: 3 }, r: { x: 1, k: 5 }, gleichung: ["x + 3", "x + 5"] };
folge($("a-keine"), [{ frage: "For which number x is the equation true?", antworten: [
  ["For x = 2", false, "Plug in 2: the left side is 2 + 3 = 5, the right side is 2 + 5 = 7. They are not equal."],
  ["For every number", false, "Try one, for example x = 1: the left side is 4, the right side is 6. They are not equal."],
  ["For no number", true, "The same package is on both sides, but the right side always has 2 more blocks. If you take x off both sides, you get 3 = 5. That is never true. The equation has no solution."]] }],
  { zeig: i => i ? bewegung($("b-keine"), 3600, t => { const w = neigung(2) * weich(t, 300, 800), h = weich(t, 1900, 1000), fort = h === 1; zeichneWaage($("b-keine"), { ...K0, hoch: h, ...(fort ? { l: { k: 3 }, r: { k: 5 }, gleichung: ["3", "5"] } : {}), halt: t < 300, ungleich: t > 1100 }, w); }) : zeichneWaage($("b-keine"), { ...K0, halt: true }) });
const J0 = { text: "x", l: { t: 2, k: 3 }, r: { x: 2, k: 6 }, gleichung: ["2 · (x + 3)", "2x + 6"] };
folge($("a-jede"), [{ frage: "For which number x is the equation true?", antworten: [
  ["For every number", true, "Without parentheses, the left side is also 2x + 6. So both sides are the same. If you take 2x off both sides, you get 6 = 6. That is always true. The equation has infinitely many solutions."],
  ["For no number", false, "Try one, for example x = 1: the left side is 2 · 4 = 8, the right side is 2 + 6 = 8. They are equal."],
  ["Only for x = 3", false, "x = 3 works: the left side is 2 · 6 = 12, the right side is 6 + 6 = 12. But try another number too, for example x = 1."]] }],
  { zeig: i => i ? mitTipp($("b-jede"), [[1, "Try x = 5"], [5, "Try x = 10"], [10, "Back to x"], [null, ""]].map(([n, w]) => [100, () => zeichneWaage($("b-jede"), { ...J0, text: n ?? "x", gleichung: n ? [2 * (n + 3) + " kg", 2 * n + 6 + " kg"] : ["2x + 6", "2x + 6"] }), w])) : zeichneWaage($("b-jede"), { ...J0, halt: true }) });
function shirts(svg, a, b, summe) {
  svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  [[14, "Store A", 3, a, "#d6402b"], [380, "Store B", 5, b, "#2f9c57"]].forEach(([x, name, n, preis, f]) => {
    add(el("rect", { x, y: 12, width: 326, height: 306, rx: 12, fill: "none", stroke: "var(--leise)", "stroke-width": 3 })); add(schrift([x + 163, 46], name)); const w = n > 3 ? 60 : 84, br = n > 3 ? 1 : 1.35;
    for (let i = 0; i < n; i++) add(el("path", { transform: `translate(${x + 163 + (i - (n - 1) / 2) * w} 118) scale(${br})`, d: "M-10-24Q0-16 10-24L27-14L20 2L13-2V26H-13V-2L-20 2L-27-14Z", fill: f, stroke: "#24221f", "stroke-width": 2, "stroke-linejoin": "round" }));
    add(schrift([x + 163, 196], "each shirt")); add(gl([x + 163, 238], preis, "middle", 40)); if (summe) add(gl([x + 163, 288], summe[+(n > 3)], "middle", 32));
  });
  add(el("rect", { x: 334, y: 90, width: 52, height: 56, rx: 8, fill: "var(--papier)" })); add(gl([360, 118], "=", "middle", 56));
  svg.setAttribute("aria-label", `3 shirts from Store A, at ${a} each, cost exactly as much as 5 shirts from Store B, at ${b} each.`);
}
folge($("a-shirts"), [
  { frage: "Which equation fits?", antworten: [
    ["3x = 5 · (x − 4)", true, "A shirt at Store B costs x − 4 euros. You buy 5 of those, so you need the parentheses."],
    ["3x = 5x − 4", false, "Here €4 is subtracted only once. But at Store B, each of the 5 shirts is €4 cheaper."],
    ["3 · (x − 4) = 5x", false, "Here the shirts at Store A would be cheaper. In the problem it is Store B."]] },
  { frage: `<span class="nowrap">3x = 5 · (x − 4)</span><br>How much does a shirt cost at Store A?`, einheit: "€", wert: 10, ok: "Remove parentheses: 3x = 5x − 20. Take 3x off both sides: 0 = 2x − 20. Add 20 to both sides: 20 = 2x, so x = 10. Check: 3 · 10 = €30 and 5 · 6 = €30.",
    fehler: [{ wert: 6, text: "€6 is what a shirt costs at Store B. The question asks about Store A." }, { wert: 2, text: "You only multiplied x by 5. The 4 inside the parentheses gets multiplied by 5 too." }, { wert: 20, text: "20 is 2x. You still have to divide." }, { wert: -10, text: "Check the sign. A price can’t be less than 0." }, { wert: 2.5, text: "You added 3x and 5x. Take 3x off both sides." }, { wert: 30, text: "€30 is what all 3 shirts cost together. The question asks about one." }],
    sonst: "Remove the parentheses first: 5 · x and 5 · 4.", hilfen: ["Remove parentheses: 3x = 5x − 20.", "Take 3x off both sides: 0 = 2x − 20.", "Add 20 to both sides: 20 = 2x. Then 20 ÷ 2 = 10."] }],
  { zeig: i => i < 2 ? shirts($("b-shirts"), "€x", i ? "€(x − 4)" : "€4 less") : shirts($("b-shirts"), "€10", "€6", ["3 · 10 = €30", "5 · 6 = €30"]) });
function raetsel(svg, w) {
  svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e), X = [80, 350, 620];
  [[80, ["+ 4", "· 3"], w[0]], [250, ["· 5", "− 2"], w[1]]].forEach(([y, s, z]) => {
    s.forEach((t, i) => { const a = X[i] + 56, b = X[i + 1] - 58; add(linie([a, y], [b, y], { stroke: "var(--text)", "stroke-width": 5 })); add(el("path", { d: `M${b - 16} ${y - 12}L${b} ${y}L${b - 16} ${y + 12}`, fill: "none", stroke: "var(--text)", "stroke-width": 5, "stroke-linecap": "round" })); add(gl([(a + b) / 2, y - 34], t, "middle", 40)); });
    z.forEach((t, i) => { add(el("rect", { x: X[i] - 48, y: y - 38, width: 96, height: 76, rx: 12, fill: "var(--papier)", stroke: i ? BLAU : LILA, "stroke-width": 4, ...(t ? {} : { "stroke-dasharray": "7 7" }) })); if (t) add(gl([X[i], y + 2], t)); });
  });
  add(schrift([X[2], 165], "same")); add(schrift([32, 165], "same number", "", "start"));
  svg.setAttribute("aria-label", "Two paths start at the same number x and end at the same result. The top one adds 4, then multiplies by 3. The bottom one multiplies by 5, then subtracts 2.");
}
folge($("a-raetsel"), [
  { frage: "Which equation fits?", antworten: [
    ["3x + 4 = 5x − 2", false, "Here you multiply by 3 first and add 4 after that. The puzzle does it the other way around."],
    ["3 · (x + 4) = 5 · (x − 2)", false, "Here the right side subtracts 2 first. In the puzzle you multiply by 5 first and then subtract 2."],
    ["3 · (x + 4) = 5x − 2", true, "First + 4, then everything times 3: that takes parentheses. On the right, first times 5, then − 2: no parentheses needed."]] },
  { frage: `<span class="nowrap">3 · (x + 4) = 5x − 2</span><br>Which number was I thinking of?`, wert: 7, ok: "Remove parentheses: 3x + 12 = 5x − 2. Take 3x off both sides: 12 = 2x − 2. Add 2 to both sides: 14 = 2x, so x = 7. Check in the picture: both paths lead to 33.",
    fehler: [{ wert: 3, text: "You only multiplied x by 3. The 4 inside the parentheses gets multiplied by 3 too." }, { wert: 5, text: "The right side has − 2. To get rid of it, you add 2 to both sides." }, { wert: 14, text: "14 is 2x. You still have to divide." }, { wert: -7, text: "Check the sign: 12 + 2 = 14, and there is no minus on 2x." }, { wert: 1.75, text: "You added 3x and 5x. Take 3x off both sides." }, { wert: 33, text: "33 is the result at the end of both paths. The question asks for the number at the start." }],
    sonst: "Remove the parentheses first: 3 · x and 3 · 4.", hilfen: ["Remove parentheses: 3x + 12 = 5x − 2.", "Take 3x off both sides: 12 = 2x − 2.", "Add 2 to both sides: 14 = 2x. Then 14 ÷ 2 = 7."] }],
  { zeig: i => i < 2 ? raetsel($("b-raetsel"), i ? [["?", "", ""], ["?", "", ""]] : [["x", "", ""], ["x", "", ""]]) : raetsel($("b-raetsel"), [["7", "11", "33"], ["7", "35", "33"]]) });
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), SVG7 = $("b-ueben");
const F_SIGN = "Check plus and minus: if the number has a plus, you subtract it from both sides. If it has a minus, you add it to both sides.", F_TEILEN = "Almost. You still have to divide.", F_XPLUS = "You added the x terms from both sides together. Take them away from both sides instead.", F_VZ = "Almost. Check the sign.";
const F_ERSTES = "You only multiplied the first term in the parentheses. The number after it gets multiplied too.", F_MINUS = "Watch the minus before the parentheses: it also changes the second sign inside.";
function gleichung(a, b, c, d, { vor = [], extra = [], li = n => a * n + b, re = n => c * n + d, hilfe = [] }) {
  const n = a - c, x = (d - b) / n, z = [...vor, ...loesung(a, b, c, d)], h = [...hilfe], g = loesung(a, b, c, d), s = [];
  g.slice(0, -1).forEach(([, , u], i) => { const m = u.slice(2), z2 = `${g[i + 1][0]} = ${g[i + 1][1]}`; h.push(`${u[0] === "÷" ? `Divide both sides by ${m}` : u[0] === "−" ? `Take ${m} off both sides` : `Add ${m} to both sides`}: ${z2}.`); });
  const roh = [...extra, [d - b, F_TEILEN], [b - d, F_TEILEN], [(d + b) / n, F_SIGN], [-(d + b) / n, F_SIGN], [(d - b) / (a + c), F_XPLUS], [-x, F_VZ], [(d + b) / (a + c), "Two signs are switched here. Whatever you want gone from one side, you take away from both sides."]];
  roh.forEach(([w, text]) => { if (isFinite(w) && Math.abs(w - x) > .1 && !s.some(e => Math.abs(e.wert - w) < .1)) s.push({ wert: w, tol: .05, text }); });
  return { a, b, c, d, x, zeilen: z, li, re, letzter: { frage: "What is x?", wert: x, ok: `${h.slice(-Math.min(3, h.length)).join(" ")} Check in the first line: both the left and right sides come to ${zahl(li(x))}.`, fehler: s, sonst: "Go in order: remove parentheses, combine like terms, take the same number of x’s off both sides, take the same number off both sides, divide.", hilfen: h } };
}
const ARTEN = {
  klammer(gefuehrt) { const a = zf(2, 4), b = zf(1, 6), c = zf(1, a - 1), x = zf(2, 7), d = (a - c) * x + a * b; if (gefuehrt && a - c < 2) return null;
    const erste = [`${a} · (x + ${b})`, lin(c, d)], A = gleichung(a, a * b, c, d, { vor: [erste], li: n => a * (n + b), extra: [[(d - b) / (a - c), F_ERSTES]], hilfe: [`Remove parentheses: ${a} · x = ${a}x and ${a} · ${b} = ${a * b}. So ${lin(a, a * b)} = ${lin(c, d)}.`] });
    if (gefuehrt) A.vor = { frage: `Remove the parentheses: ${a} · (x + ${b}) = ${a}x + ?`, wert: a * b, ok: `${a} · ${b} = ${a * b}. Now you have ${lin(a, a * b)} = ${lin(c, d)}.`, bild: [erste, [`${a}x + ?`, lin(c, d)]], fehler: [{ wert: b, text: F_ERSTES }, { wert: a + b, text: `You worked out ${a} + ${b}. The number in front of the parentheses means times.` }], sonst: "The number in front of the parentheses multiplies every term inside.", hilfen: [`The second term inside the parentheses is ${b}.`, `${a} · ${b} = ${a * b}.`] };
    return A; },
  minus(gefuehrt) { const b = zf(2, 4), a = b + zf(2, 4), k = zf(1, 8), c = zf(1, a - b - 1), x = zf(2, 7), vz = gefuehrt ? -1 : wuerfel([1, -1]), B = -vz * k, d = (a - b - c) * x + B; if (d <= 0) return null;
    const erste = [`${a}x − (${lin(b, vz * k)})`, lin(c, d)], zweite = [`${a}x − ${b}x${pm(B)}`, lin(c, d)], A = gleichung(a - b, B, c, d, { vor: [erste, zweite], li: n => a * n - (b * n + vz * k), extra: [[(d + B) / (a - b - c), F_MINUS]], hilfe: [`Remove parentheses, and both signs change: ${a}x − ${b}x${pm(B)}.`, `Combine like terms: ${lin(a - b, B)} = ${lin(c, d)}.`] });
    if (gefuehrt) A.vor = { frage: `Remove the parentheses on the left and combine like terms. How many x’s are there then?`, einheit: "x", wert: a - b, ok: `${a}x − ${b}x = ${mx(a - b)}. The − ${k} in the parentheses becomes + ${k}. Now you have ${lin(a - b, B)} = ${lin(c, d)}.`, bild: [erste, [`?x + ${k}`, lin(c, d)]], fehler: [{ wert: a + b, text: "You added. But there is a minus before the parentheses." }, { wert: a, text: `You still have to subtract the ${b}x from the parentheses.` }], sonst: `There are ${a}x on the left, and ${b}x are taken away.`, hilfen: [`${a}x − (${lin(b, -k)}) becomes ${a}x − ${b}x + ${k}.`, `${a} − ${b} = ${a - b}.`] };
    return A; },
  malminus(gefuehrt) { const k = zf(2, 4), a = k + zf(2, 4), b = zf(2, 6), c = zf(1, a - k - 1), x = zf(2, 7), vz = gefuehrt ? -1 : wuerfel([1, -1]), B = -vz * k * b, d = (a - k - c) * x + B; if (d <= 0) return null;
    const erste = [`${a}x − ${k} · (x${pm(vz * b)})`, lin(c, d)], zweite = [`${a}x − (${lin(k, vz * k * b)})`, lin(c, d)], A = gleichung(a - k, B, c, d, { vor: [erste, zweite, [`${a}x − ${k}x${pm(B)}`, lin(c, d)]], li: n => a * n - k * (n + vz * b), extra: [[(d + B) / (a - k - c), F_MINUS], [(d + vz * b) / (a - k - c), F_ERSTES]],
      hilfe: [`Multiply by ${k} and keep the parentheses: ${zweite[0]}.`, `Remove parentheses, and both signs flip: ${a}x − ${k}x${pm(B)}.`, `Combine like terms: ${lin(a - k, B)} = ${lin(c, d)}.`] });
    if (gefuehrt) A.vor = { frage: `Just multiply by the ${k}: ${k} · (x − ${b}) = ${k}x − ?`, wert: k * b, ok: `${k} · ${b} = ${k * b}. Keep the parentheses for now: ${zweite[0]}.`, bild: [erste, [`${a}x − (${k}x − ?)`, lin(c, d)]], weiter: 2, fehler: [{ wert: b, text: F_ERSTES }, { wert: k + b, text: `You worked out ${k} + ${b}. The number in front of the parentheses means times.` }], sonst: "The number in front of the parentheses multiplies every term inside.", hilfen: [`The second term inside the parentheses is ${b}.`, `${k} · ${b} = ${k * b}.`] };
    return A; },
  anzahl: () => ARTEN[wuerfel(["keine", "jede", "eine"])](),
  keine() { const a = zf(2, 5), b = zf(1, 6), d = a * b + wuerfel([-1, 1]) * zf(1, 5); return d > 0 ? anzahl(a, b, a, d) : null; },
  jede() { const a = zf(2, 5), b = zf(1, 6); return anzahl(a, b, a, a * b); },
  eine() { const a = zf(3, 5), b = zf(1, 6), c = zf(1, a - 1), x = zf(2, 6); return anzahl(a, b, c, (a - c) * x + a * b); },
  rueck() { const a = zf(2, 5), b = zf(1, 5), c = zf(1, a - 1), n = zf(2, 6), li = a * (n + b), f = li - c * n; if (n === f || n === b) return null;
    const l = `${a} · (x + ${b})`; return { x: f, rueck: true, n, zeilen: [[l, `${mx(c)} + ${f}`], [`${a} · (${n} + ${b})`, `${c === 1 ? n : `${c} · ${n}`} + ${f}`], [String(li), String(li)]], start: [[l, `${mx(c)} + ?`], ["x", String(n)]], letzter: { frage: `x = ${n} is supposed to be the solution. Which number goes where the ? is?`, wert: f, ok: `The left side gives ${a} · ${n + b} = ${li}. The right side already has ${c * n}, so it is short by ${li} − ${c * n} = ${f}.`,
      fehler: [{ wert: li, text: `${li} is the value of the whole left side. But the right side also has ${mx(c)}.` }, { wert: a * n + b - c * n, text: F_ERSTES }, { wert: li + c * n, text: `${mx(c)} is already on the right. We only want what is missing to reach ${li}.` }, { wert: li - c, text: `You have to plug in ${n} for x on the right too.` }].filter((e, i, l2) => e.wert !== f && !l2.slice(0, i).some(q => q.wert === e.wert)), sonst: `Plug in ${n} for x, starting on the left.`, hilfen: [`Plug in ${n} for x on the left: ${a} · (${n} + ${b}) = ${li}.`, `The right side has to come to ${li} too. There, ${mx(c)} is ${c * n}.`, `${li} − ${c * n} = ${f}.`] } }; },
  beide() { const c = zf(2, 5), a = c + zf(2, 4), x = zf(2, 9), b = zf(1, 9) * wuerfel([1, -1]), d = (a - c) * x + b; return d > 0 ? gleichung(a, b, c, d, {}) : null; },
  rechts() { const a = zf(2, 4), c = a + zf(2, 4), x = zf(2, 7), d = zf(1, 9) * wuerfel([1, -1]), b = (c - a) * x + d; return b > 0 ? gleichung(a, b, c, d, {}) : null; },
  negativ() { const c = zf(1, 4), a = c + zf(2, 4), x = -zf(1, 6), d = zf(1, 9), b = d - (a - c) * x; return gleichung(a, b, c, d, {}); },
  zwei() { const c = zf(2, 4), a = c + zf(1, 3), x = zf(2, 8), b = zf(1, 4), q = a * (x + b); if (q % c) return null; const d = q / c - x; if (d <= b || d > 15) return null;
    return gleichung(a, a * b, c, c * d, { vor: [[`${a} · (x + ${b})`, `${c} · (x + ${d})`]], li: n => a * (n + b), re: n => c * (n + d), extra: [[(d - b) / (a - c), F_ERSTES]], hilfe: [`Remove both sets of parentheses: ${lin(a, a * b)} = ${lin(c, c * d)}.`] }); }
};
function anzahl(a, b, c, d) {
  const erste = [`${a} · (x + ${b})`, lin(c, d)], ab = a * b, fall = a !== c ? 1 : ab === d ? 2 : 0, x = a !== c ? (d - ab) / (a - c) : null, p = x === 1 ? 2 : 1, li = a * (p + b), re = c * p + d;
  const probe = `Try plugging in ${p} for x: the left side gives ${li}, the right side gives ${re}.`, weg = `Remove the parentheses, then take ${mx(c)} off both sides. Is there an x left?`;
  const zeilen = [erste, ...(fall === 1 ? loesung(a, ab, c, d) : [[lin(a, ab), lin(c, d), "− " + mx(c)], [String(ab), String(d)]])];
  const ok = `Remove parentheses: ${lin(a, ab)} = ${lin(c, d)}. ` + (fall === 1 ? `Take ${mx(c)} off both sides: ${lin(a - c, ab)} = ${d}. One x term is left, and you get x = ${x}.` : `Take ${mx(c)} off both sides: ${ab} = ${d}. ${fall ? "That is always true, so every number works." : "That is never true, so no number works."}`);
  return { zeilen, start: [erste], anzahl: fall, letzter: { frage: "How many solutions does this equation have?", hilfen: [], antworten: [
    ["None", fall === 0, fall === 0 ? ok : fall === 2 ? `${probe} They are equal, so there is at least one solution.` : weg], ["Exactly one", fall === 1, fall === 1 ? ok : weg], ["Infinitely many", fall === 2, fall === 2 ? ok : `${probe} They are not equal, so not every number works.`]] } };
}
const PLAN = ["klammer", "malminus"], UEBEN = sortenZiel({ rechts: "More x on the right", klammer: "With parentheses", anzahl: "How many solutions?", malminus: "A minus before the parentheses" }), WEG = ["3 · (x + 2)|x + 14", "5x + 1|2x + 13", "4x + 9|2x + 3", "2x + 11|5x + 2", "2 · (x + 3)|2x + 6", "3 · (x + 2)|3x + 6"];
let nr = 0, akt = null, soll = 0;
function ueben() {
  const art = PLAN[nr] || UEBEN.naechste() || wuerfel(Object.keys(ARTEN)), gefuehrt = nr < 2; let a;
  do a = ARTEN[art](gefuehrt); while (!a || (akt && a.zeilen[0].join() === akt.zeilen[0].join()) || WEG.includes(a.zeilen[0].slice(0, 2).join("|")) || (a.vor && (a.vor.wert === a.x || a.vor.fehler.some(f => f.wert === a.x || f.wert === a.vor.wert)))); akt = a; nr++;
  const o = { platz: a.zeilen.length, ist: 400, gr: 38 }, schritte = a.vor ? [a.vor, a.letzter] : [a.letzter]; let verraten = false;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.rueck ? "This time you already know x. Instead, a number is missing from the equation." : a.anzahl !== undefined ? "A solution is a number for x that makes the equation true." : a.vor ? "We’ll help you with the first step. Then you finish on your own." : "Work it out on paper, line by line. Then type in x.";
  schritte.forEach(s => { const h = s.hilfen.length || 99; s.dann = (v, stufe) => { if (stufe >= h) verraten = true; }; });
  folge($("a-ueben"), schritte, { ende: a.x ?? null, offen: true,
    zeig: i => { if (i < schritte.length) soll = schritte[i].wert; if (i === schritte.length) blattWeiter(SVG7, a.zeilen, 1, o); else blatt(SVG7, a.vor && i === 0 ? a.vor.bild : a.start || [...(a.vor ? a.zeilen.slice(0, a.zeilen.length - loesung(a.a, a.b, a.c, a.d).length + 1 - (a.vor.weiter ? 2 : 0)).map(z => z.slice(0, 2)) : [a.zeilen[0].slice(0, 2)]), ["x", "?"]], o); },
    dann: (v, stufe, s) => {
      if (s.hilfen.length && stufe >= s.hilfen.length) verraten = true;
      UEBEN.erledigt(art, { gefuehrt });
    } });
}
$("a-ueben").addEventListener("submit", e => {
  const n = liesEn(e.target.querySelector("input").value), aus = $("a-ueben").querySelector(".antwort"); if (!akt.li || soll !== akt.x || isNaN(n) || Math.abs(n) > 999 || !aus.classList.contains("hinweis") || $("a-ueben").querySelector(".geloest")) return;
  aus.insertAdjacentHTML("beforeend", `<p>Check with ${zahl(n)}: the left side gives ${zahl(akt.li(n))}, the right side gives ${zahl(akt.re(n))}. They are not equal.</p>`);
});
$("ueb-neu").onclick = () => { ueben(); SVG7.closest(".rahmen").classList.remove("klebt"); SVG7.scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll;
const E1 = ["3 · (x + 4) − (x − 2)", "x + 20"], EO = { ist: 480, gr: 38 };
blatt($("b-erwisch-1"), [E1], EO);
erwisch([["3x + 12 − (x − 2) = x + 20", "This line is right. 3 · x = 3x and 3 · 4 = 12. The second set of parentheses is still there."], ["3x + 12 − x − 2 = x + 20", null], ["2x + 10 = x + 20", "Wrong, yes. But there is a mistake in an earlier line."], ["x = 10", "x = 10 is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 2: "3x + 12 − x + 2 = x + 20", 3: "", 4: "" }, tipp: "Look at what happens to the signs when parentheses disappear.", ok: "There is a minus before (x − 2). So both signs change: the − 2 becomes + 2." });
{ const z = [E1, ["3x + 12 − x + 2", "x + 20"], ["2x + 14", "x + 20"], ["x + 14", "20"], ["x", "6"]], svg = $("b-erwisch-2");
  folge($("a-erwisch"), [{ frage: "What is x?", wert: 6, ok: "3x + 12 − x + 2 = x + 20. Combined: 2x + 14 = x + 20. Take x and 14 off both sides: x = 6. Check: 3 · 10 − 4 = 26 and 6 + 20 = 26.",
    fehler: [{ wert: 10, text: "That is his answer. He did not turn the − 2 in the parentheses into + 2." }, { wert: 14, text: F_ERSTES }, { wert: 34, text: "You added the 14 on the right. Take it away from both sides." }, { wert: 2, text: "You added the x terms from both sides together. Take them away from both sides instead." }, { wert: -6, text: F_VZ }],
    sonst: "Remove both sets of parentheses first. Watch the minus before the second one.", hilfen: ["Remove parentheses: 3x + 12 − x + 2 = x + 20.", "Combine like terms: 2x + 14 = x + 20.", "Take x off both sides: x + 14 = 20.", "20 − 14 = 6."] }],
    { zeig: i => i ? blattWeiter(svg, z, 1, EO) : blatt(svg, [E1, ["x", "?"]], { platz: 5, ...EO }) }); }
{ const svg = $("b-tuerme-2");
  folge($("a-tuerme"), [{ frage: "How tall is one box?", einheit: "bricks", wert: 3, ok: "Take one box off both sides: 2x + 1 = 7. Take one brick off both sides: 2x = 6. Divide by 2: x = 3. Check: 3 · 3 + 1 = 10 and 3 + 7 = 10.",
    fehler: [{ wert: 6, text: "6 bricks are as tall as 2 boxes together. You still have to divide." }, { wert: 2, text: "There is a box on the right too. Take one box off both sides. Then 2 boxes are left on the left." }, { wert: 4, text: "You added the brick. You take it off the left, so take it off the right too." }, { wert: 8, text: "You added the brick. Take it away from both sides. After that you still have to divide." }, { wert: 3.5, text: "There is still a brick on the left. Take one brick off both sides before you divide." }, { wert: 1.5, text: "You added x and 3x. Take one box off both sides." }, { wert: 7, text: "On the right there are 7 bricks and a box. First take one box off both sides." }, { wert: 10, text: "10 bricks is the height of the whole tower. The question asks about one box." }],
    sonst: "Which side has fewer x’s? Take that many off both sides.", hilfen: ["Take one box off both sides: 2x + 1 = 7.", "Take one brick off both sides: 2x = 6.", "6 ÷ 2 = 3."] }],
    { zeig: i => i ? bewegung(svg, 5200, t => tuerme(svg, { weg: { l: { 0: weich(t, 300, 900), 3: weich(t, 2000, 900) }, r: { 7: weich(t, 300, 900), 0: weich(t, 2000, 900) } }, boden: t > 3900 ? "x = 3" : t > 2700 ? "2x = 6" : t > 1000 ? "2x + 1 = 7" : "3x + 1 = x + 7" })) : tuerme(svg, { boden: "3x + 1 = x + 7" }) }); }
beimZeigen.ende = () => {
  const ziel = $("szene-ende"), blase = $("blase-ende"); ziel.innerHTML = "<svg></svg>"; const svg = ziel.firstChild, B = TBODEN, K = 3 * TU, ZIEL = { l: { 0: [8, B], 1: [90, B], 2: [172, B], 3: [8, B - K] }, r: { 7: [636, B], 0: [636, B - K], 1: [472, B], 2: [472, B - TU], 3: [472, B - 2 * TU], 4: [554, B], 5: [554, B - TU], 6: [554, B - 2 * TU] } };
  const AB = { l: { 0: 600, 3: 2000, 1: 3400, 2: 4800 }, r: { 7: 600, 0: 2000, 1: 3400, 2: 3400, 3: 3400, 4: 4800, 5: 4800, 6: 4800 } }, MS = 6600; blase.hidden = true;
  const bild = t => tuerme(svg, { ziel: ZIEL, weg: Object.fromEntries(["l", "r"].map(q => [q, Object.fromEntries(Object.entries(AB[q]).map(([i, ab]) => [i, weich(t, ab, 900)]))])), linieAn: t < 5000, eng: weich(t, 5700, 500), gesicht: t > 6200 ? "stolz" : "freundlich" });
  spieleEnde(svg, MS, bild, () => { blase.textContent = "“This time both feet got down at the same time.”"; blase.hidden = false; });
};
function spieleEnde(svg, ms, bild, danach) {
  if (ruhig) { bild(ms); return danach(); } const t0 = performance.now(); bild(0);
  requestAnimationFrame(function s(t) { if (!svg.isConnected) return; const v = svg.getBoundingClientRect().height ? Math.min(Math.max(t - t0, 0), ms) : ms; bild(v); v < ms ? requestAnimationFrame(s) : danach(); });
}
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=|]) (?=[\dx?(−])/g, "\u00a0$1\u00a0").replace(/(\d) (?=kg|€)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachHilfe("a-shirts", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen" });
starten();

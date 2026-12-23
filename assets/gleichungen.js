"use strict";
/* Lektion Gleichungen: die Waage. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend: x und Kisten lila, Zahlen und 1-kg-Blöcke blau. */
const LILA = "var(--z)", BLAU = "var(--gross)";

/* ---------- Die Waage ----------
   l, r: { x: Kisten, k: Blöcke, viertel: Käsestücke, sack: Text }. wert = Gewicht einer Kiste, kiste = Text darauf.
   gleichung: true = aus l und r, false = keine, [links, rechts] = eigener Text. rand: [links, rechts] darunter.
   zimmer: helle Farben, vor/nach: zeichnen hinter/vor der Waage. */
const TELLER = 125, BODEN = 345;
const gewicht = (s, o) => (s.x || 0) * o.wert + (s.k || 0) + (s.viertel || 0) * o.wert / 4 + (s.sack ? o.sackwert : 0);
const neigung = d => Math.abs(d) < .001 ? 0 : Math.sign(d) * Math.min(13, 4 + 3 * Math.abs(d));
function term(s, o) { // [[Text, Farbe], …]
  const t = [], n = o.einsetzen;
  if (s.x) t.push([n != null ? (s.x === 1 ? zahl(n) : `${s.x} · ${zahl(n)}`) : (s.x === 1 ? "" : s.x) + "x", "t-z"]);
  if (s.viertel) t.push([n != null ? zahl(s.viertel === 4 ? n : n / 4) : s.viertel === 4 ? "x" : "x : 4", "t-z"]);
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
    const b = Math.min(1, k - i) * bb; // ein halber Block ist halb so breit
    const X = x + (i % bs) * (bb + 3), Y = my - bh - Math.floor(i / bs) * (bh + 3), weg = i >= k - (s.weg || 0); // weg: blass und durchgestrichen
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
    if (!eigen) { const e = schrift([360, 386], "=", gleich ? "" : "t-klein"); e.classList.add("gl"); add(e); if (!gleich) add(linie([350, 402], [370, 368], { stroke: "var(--klein)", "stroke-width": 5 })); /* nicht jede Schrift hat ein sauberes ≠ */ }
  }
  if (o.rand) o.rand.forEach((t, i) => { const e = schrift([i ? 570 : 150, 440], t, "t-klein"); e.classList.add("gl"); add(e); });
  o.nach?.(svg);
  const was = s => [s.x && (s.x === 1 ? "1 Kiste" : s.x + " Kisten"), s.viertel && (s.viertel === 4 ? "ein ganzer Käse" : "ein Viertel vom Käse"), s.sack && "ein Sack mit unbekanntem Gewicht", s.k && (s.k === 1 ? "1 Block" : zahl(s.k) + " Blöcke") + " mit je 1 kg"].filter(Boolean).join(" und ") || "nichts";
  if (!o.stumm) svg.setAttribute("aria-label", `Waage. Links: ${was(o.l)}. Rechts: ${was(o.r)}. ${o.halt ? "Klötze halten sie fest." : gleich ? "Sie steht gerade." : w > 0 ? "Sie kippt nach rechts." : "Sie kippt nach links."}`);
}
/* Neuer Stand: Die Waage schwingt sichtbar in die neue Lage. */
function waage(svg, o) {
  o = { wert: 1, ...o }; const ziel = o.halt ? 0 : neigung(gewicht(o.r, o) - gewicht(o.l, o)), von = svg._w, lauf = svg._lauf = (svg._lauf || 0) + 1;
  if (von == null || ruhig || Math.abs(von - ziel) < .01) return zeichneWaage(svg, o, ziel);
  const t0 = performance.now();
  (function s(t) { if (svg._lauf !== lauf) return; const u = Math.min(Math.max((t - t0) / 900, 0), 1); zeichneWaage(svg, o, u < 1 ? ziel + (von - ziel) * Math.exp(-5 * u) * Math.cos(9 * u) * (1 - u) : ziel); if (u < 1) requestAnimationFrame(s); })(t0);
}

/* Umformen als Bewegung: Auf beiden Seiten geht gleichzeitig dasselbe weg, der Rest rückt zusammen. Die Waage bleibt dabei gerade.
   schritte: [[{ l, r } danach, "− 4"], …], der Text steht so lange hinter beiden Seiten der Gleichung. */
const SCHRITT = 2300;
function waagenTeile(svg, o) { // erst links, dann rechts: Kisten (je 3 Teile), Blöcke
  const alle = [...svg.children], k = alle.flatMap((e, i) => e.getAttribute("fill") === "#c99a5b" ? [alle.slice(i, i + 3)] : []), b = alle.filter(e => e.getAttribute("fill") === "#3b7fc4").map(e => [e]);
  const ort = a => ({ a, x: +a[0].getAttribute("x"), y: +a[0].getAttribute("y") }), lx = o.l.x || 0, lk = o.l.k || 0;
  return [k.slice(0, lx), k.slice(lx), b.slice(0, lk), b.slice(lk)].map(g => g.map(ort));
}
function umformen(svg, o, schritte) {
  const stand = [{ wert: 1, ...o }, ...schritte.map(([s]) => ({ wert: 1, ...o, ...s }))], ziele = stand.map(s => { const h = el("svg"); zeichneWaage(h, s, 0); return waagenTeile(h, s); });
  bewegung(svg, 300 + schritte.length * SCHRITT, t => {
    svg._lauf = (svg._lauf || 0) + 1; const n = Math.floor((t - 300) / SCHRITT), v = t - 300 - n * SCHRITT; // _lauf: ein altes Schwingen hört auf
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

/* Aufgabe an einer Waage: Eine falsche Zahl wird aufgelegt, dann kippt die Waage sichtbar. Beim Tippen geht sie zurück. */
function probieren(ziel, svg, o) {
  const f = ziel.querySelector("form"), ding = o.ding || (Math.max(o.l.x || 0, o.r.x || 0) > 1 ? "jede Kiste" : "die Kiste"); let anders = false;
  f.addEventListener("submit", () => {
    const n = lies(f.querySelector("input").value); if (ziel.querySelector(".geloest") || isNaN(n) || n < 0 || n > 999) return;
    const p = { wert: 1, ...o, wert: n, kiste: zahl(n), einsetzen: n }; anders = true; waage(svg, p);
    ziel.querySelector(".antwort").insertAdjacentHTML("beforeend", `<p>Probier es an der Waage: Wäre ${ding} ${zahl(n)} kg schwer, dann wären links ${zahl(gewicht(p.l, p))} kg und rechts ${zahl(gewicht(p.r, p))} kg. Die Waage kippt.</p>`);
  });
  f.querySelector("input").addEventListener("input", () => { if (anders) { anders = false; waage(svg, o); } });
}
function waagenAufgabe(id, bild, o, a) {
  waage($(bild), o);
  aufgabe($(id), { einheit: "kg", tol: .04, ...a, dann: () => a.schritte ? umformen($(bild), o, a.schritte) : waage($(bild), a.nachher) }); probieren($(id), $(bild), o);
}

/* Hin und zurück: x, dann Rechenschritte bis zum Ergebnis. zurueck: Text an den unteren Pfeilen. */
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

/* ---------- Professor ---------- */
/* Er steht in der Mitte und schaut nach links. Sein Schal liegt hinter ihm auf dem Boden, genau unter der rechten Schale. */
const SCHAL = (d, svg) => { for (const [f, w, s] of [["#7a5600", 15, ""], ["#f2b705", 11, ""], ["#1d6b34", 11, "9 17"]]) svg.append(el("path", { d, fill: "none", stroke: f, "stroke-width": w, "stroke-linecap": s ? "butt" : "round", "stroke-linejoin": "round", ...(s ? { "stroke-dasharray": s } : {}) })); };
const GROSS = 1.15;
/* wie: Haltung. Zieht der Schal, greift er sich an den Hals */
const WUERGT = ["steht", { arm: [40, -150], arm2: [-40, 150], gesicht: "erschrocken" }];
function mitProf({ x = 330, y = 380, w = 0, straff = false, zu = null, wie = straff ? WUERGT : "steht" }) {
  const a = w * Math.PI / 180, hals = [x + 101 * Math.sin(a), y - 101 * Math.cos(a)];
  const d = zu || (straff ? `M${hals}L452 351H640` : `M${hals}C${hals[0] + 55} ${hals[1] + 12} ${hals[0] + 38} 352 ${hals[0] + 100} 352H640`);
  return {
    vor: svg => { if (!zu) SCHAL(d, svg); },
    nach: svg => {
      const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.style.transform = ort(x, y, w); g.innerHTML = `<g transform="scale(${GROSS})">${profBild(wie)}</g>`; svg.append(g);
      if (zu) SCHAL(zu, svg); const k = [Math.cos(a), Math.sin(a)]; SCHAL(`M${hals[0] - 15 * k[0]} ${hals[1] - 15 * k[1]}L${hals[0] + 15 * k[0]} ${hals[1] + 15 * k[1]}`, svg);
    }
  };
}
const abgelegt = n => svg => { for (let i = 0; i < n; i++) svg.append(el("rect", { x: 190 + i * 30, y: 352, width: 26, height: 22, rx: 3, fill: "#3b7fc4", stroke: "#123f70", "stroke-width": 2 })); };
/* ---------- Denkblase im Film: erst die Mathefrage, dann sein Denkfehler ---------- */
/* Die Blase ist auch im Dunkelmodus weiß, darum stehen hier feste Farben. bild(g) zeichnet den Inhalt in die Gruppe g */
const denkText = (g, x, y, t, px = 60, f = "#24221f") => { const e = schrift([x, y], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; g.append(e); };
const denkBlase = (svg, kasten, bild) => { const g = gedankenblase(e => svg.append(e), kasten); bild(g); return g; };
const denkBlende = (g, von, nach) => g.animate([{ opacity: von }, { opacity: nach }], { duration: von < nach ? 300 : 200, fill: "both" }).finished;
async function denkAblauf(svg, alt, kasten, frage, irrtum) {
  for (const [bild, ms] of [[frage, 2800], [irrtum, 1700]]) { const g = denkBlase(svg, kasten, bild); await denkBlende(g, 0, 1); await warte(ms); if (alt()) return; await denkBlende(g, 1, 0); g.remove(); }
}
const denkKiste = (g, x, y, s) => g.append(el("rect", { x: x - s / 2, y: y - s / 2, width: s, height: s * .86, rx: 5, fill: "#c99a5b", stroke: "#6b4720", "stroke-width": 4 }), el("rect", { x: x - s * .36, y: y - s * .36, width: s * .72, height: s * .58, rx: 3, fill: "#fff" }));
const W_KASTEN = { x: 60, y: -196, b: 460, h: 186, kopf: [306, 232] }, wieSchwer = g => { denkKiste(g, 170, -98, 88); denkText(g, 262, -102, "=", 66); denkText(g, 325, -102, "?", 84, "#8a1660"); denkText(g, 402, -100, "kg", 58); }; // Mathefrage: Wie schwer ist die Kiste?
const bleibtGerade = g => { // sein Denkfehler: Die Kiste steht allein da, und die Waage bleibt gerade
  const f = { stroke: "#7d6a55", "stroke-width": 7 }, d = { stroke: "#a89a86", "stroke-width": 3 }; g.append(linie([180, -156], [400, -156], f), linie([290, -156], [290, -42], f), linie([258, -42], [322, -42], f));
  for (const x of [180, 400]) g.append(linie([x, -156], [x - 48, -66], d), linie([x, -156], [x + 48, -66], d), linie([x - 54, -64], [x + 54, -64], { stroke: "#d99a00", "stroke-width": 8 }));
  denkKiste(g, 180, -88, 42); for (let i = 0; i < 8; i++) g.append(el("rect", { x: 362 + i % 4 * 19, y: -85 - Math.floor(i / 4) * 17, width: 17, height: 15, rx: 2, fill: "#3b7fc4", stroke: "#123f70", "stroke-width": 2 }));
};
async function szeneSchal(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Eine große Waage steht gerade. Links liegen eine Kiste und 3 Blöcke, rechts 8 Blöcke. Professor Daumen fragt sich: Wie viele kg wiegt die Kiste? Er denkt: Steht die Kiste allein da, bleibt die Waage gerade. Er nimmt links die 3 Blöcke weg. Da sinkt die rechte Schale auf den Boden und klemmt seinen langen Schal ein. Er zieht und kommt nicht weg. Er denkt wieder an seine Frage."></svg>';
  const svg = ziel.firstChild;
  const bild = (k, w, p = {}) => { const m = mitProf(p), weg = abgelegt(3 - k); zeichneWaage(svg, { wert: 5, kiste: "?", l: { x: 1, k }, r: { k: 8 }, gleichung: false, zimmer: true, stumm: true, vor: m.vor, nach: s => { weg(s); m.nach(s); } }, w); svg.setAttribute("viewBox", "0 -200 720 596"); svg.prepend(el("rect", { y: -200, width: 720, height: 130, fill: "#f6e7c9" })); }; // oben Platz für die Denkblase
  const klemmt = "„Mein Schal klemmt! Ich komme nicht mehr weg.“";
  if (ruhig) { bild(0, 13, { straff: true, w: -10 }); denkBlase(svg, W_KASTEN, wieSchwer); sag(klemmt); return fertig(); }
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  bild(3, 0, { wie: ["steht", { arm: [40, 150] }] }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, W_KASTEN, wieSchwer, bleibtGerade); if (alt()) return;
  sag("„Weg mit den 3 Blöcken.“"); bild(3, 0); await warte(500); if (alt()) return;
  for (const k of [2, 1, 0]) {
    const von = k === 2 ? 0 : neigung(2 - k), nach = neigung(3 - k);
    await zeit(350, u => bild(k, von + (nach - von) * u * u, { w: -5 * Math.sin(u * Math.PI), wie: ["steht", { arm: [14 + 60 * Math.sin(u * Math.PI), 2 + 80 * Math.sin(u * Math.PI)] }] })); if (alt()) return;
    await warte(110); if (alt()) return;
  }
  blase.hidden = true; await warte(300); if (alt()) return;
  await zeit(700, u => bild(0, 13, { x: 330 - 26 * Math.sin(u * Math.PI / 2), straff: true, w: -4, wie: ["steht", { schritt: u * 8.4 }] })); if (alt()) return; // er will gehen, der Schal hält ihn
  await zeit(260, u => bild(0, 13, { x: 304 + 30 * u, straff: true, w: -4 + 20 * u })); if (alt()) return;
  sag("„Huch! Was hält mich da fest?“"); await zeit(500, u => bild(0, 13, { x: 334 - 4 * u, straff: true, w: 16 - 16 * u })); await warte(400); if (alt()) return;
  await zeit(900, u => bild(0, 13, { x: 330, straff: true, w: -10 * Math.abs(Math.sin(u * 4.71)), wie: ["steht", { ...WUERGT[1], schritt: u * 14 }] })); if (alt()) return;
  sag(klemmt); bild(0, 13, { x: 330, straff: true, w: -10 }); await denkBlende(denkBlase(svg, W_KASTEN, wieSchwer), 0, 1); await warte(1500); if (!alt()) fertig();
}
function szeneKiste() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "Links steht die Kiste allein auf der Waage, rechts liegen 5 Blöcke. Der Schal von Professor Daumen steckt jetzt im Deckel der Kiste. Die Kiste ist dadurch ein bisschen schwerer." }));
  const m = mitProf({ wie: ["steht", { gesicht: "verlegen" }], zu: "M330 279C290 305 270 190 205 205Q172 214 166 250" });
  zeichneWaage(svg, { wert: 5, kiste: "5", l: { x: 1 }, r: { k: 5 }, gleichung: false, zimmer: true, stumm: true, ...m }, -4);
  $("blase-ende").textContent = "„Die Kiste vom Anfang wiegt 5 kg. Plus Schal. Er klemmt im Deckel.“"; $("blase-ende").hidden = false;
}

/* ---------- 1 Die Waage ---------- */
let links = 0;
function schalStand() {
  const d = 3 - links, m = mitProf({ straff: d >= 3, w: d >= 3 ? -10 : 0, wie: d >= 3 ? WUERGT : d ? ["steht", { gesicht: "erschrocken" }] : "stolz" }), rest = abgelegt(d), t = $("waage-text");
  waage($("w1"), { wert: 5, kiste: "?", l: { x: 1, k: links }, r: { k: 8 }, zimmer: true, gleichung: false, vor: m.vor, nach: s => { rest(s); m.nach(s); } });
  t.classList.toggle("gut", !d); $("l-hin").hidden = !d;
  t.innerHTML = !d ? "Die Waage steht gerade, der Schal ist frei.<br>Wie schwer die Kiste ist, weiß noch niemand. Erst lernst du, wie man so etwas ausrechnet. Am Ende löst du es." : links ? `Die rechte Seite ist noch schwerer. ${d === 1 ? "Ein Block fehlt" : `${d} Blöcke fehlen`} links noch.` : "Die rechte Seite ist schwerer und drückt auf den Schal.";
  if (!d) { fertigMit($("waage-1")); inSicht(t); }
}
$("l-hin").onclick = () => { if (links < 3) { links++; schalStand(); } };
schalStand();
beimZeigen["waage-1"] = einmal(filmBuehne($("waage-1"), szeneSchal));

const W2 = { wert: 7, l: { x: 1, k: 2 }, r: { k: 9 } };
waage($("w2"), { ...W2, gleichung: false });
auswahl($("a-schreiben"), { frage: "Welche Zeile sagt dasselbe wie das Bild?", antworten: [
  ["2x = 9", false, "2x heißt: 2 mal x, also zwei Kisten. Links stehen aber nur eine Kiste und 2 Blöcke."],
  ["x + 2 = 9", true, "Links die Kiste und 2 kg, rechts 9 kg. Dazwischen steht =, denn beide Seiten sind gleich schwer. So eine Zeile heißt Gleichung."],
  ["x = 9 + 2", false, "Das heißt: Die Kiste allein ist so schwer wie 11 kg. Schau, auf welcher Seite die 2 Blöcke liegen."]],
  dann: () => bewegung($("w2"), 4300, t => { // Jede Schale wird zu einer Seite der Gleichung, die gerade Waage zum =
    const svg = $("w2"); zeichneWaage(svg, { ...W2, rand: ["", ""] }, 0); const [l, r, ist] = [...svg.querySelectorAll(".gl")].filter(e => e.textContent);
    nameFliegt(l, t, 300, [150, 250]); nameFliegt(r, t, 1100, [570, 250]); nameFliegt(ist, t, 1900, [360, 62], [svg.querySelector("circle")]);
    const u = weich(t, 2800, 500), name = schrift([360, 444], "Gleichung"); name.classList.add("gl"); if (u) svg.append(linie([360 - 280 * u, 414], [360 + 280 * u, 414], { stroke: "var(--text)", "stroke-width": 3 }));
    svg.append(name); nameFliegt(name, t, 3100, [360, 250]);
  }) });

const GRIFFE = [["Links 2 kg wegnehmen", -2, 0], ["Auf beiden Seiten 2 kg wegnehmen", -2, -2], ["Rechts 2 kg wegnehmen", 0, -2], ["Auf beiden Seiten 3 kg dazulegen", 3, 3]], gefunden = new Set();
waage($("w3"), W2);
GRIFFE.forEach(([text, l, r], i) => {
  const b = document.createElement("button"); b.type = "button"; b.textContent = text;
  b.onclick = () => {
    waage($("w3"), { wert: 7, l: { x: 1, k: 2 + l }, r: { k: 9 + r } }); const t = $("griffe-text"), gut = l === r;
    if (gut) { gefunden.add(i); b.classList.add("war"); }
    t.className = "antwort " + (gut ? "ok" : "hinweis");
    t.innerHTML = `<p>${gut ? (gefunden.size < 2 ? "<strong>Die Waage bleibt gerade.</strong> Einen zweiten Handgriff gibt es noch. Er beginnt wieder bei x + 2 = 9." : "<strong>Die Waage bleibt gerade.</strong> Das waren beide. Beide Male hast du links und rechts dasselbe getan.") : `Die Waage kippt. Du hast nur ${l ? "links" : "rechts"} etwas weggenommen. Unten ist das = jetzt durchgestrichen. Das heißt: ist nicht gleich.`}</p>`;
    if (gefunden.size === 2) geloest($("griffe"), t); inSicht(t);
  };
  $("griffe").append(b);
});
waage($("w4"), { ...W2, l: { x: 1, k: 2, weg: 2 }, r: { k: 9, weg: 2 }, rand: ["− 2", "− 2"] });

/* ---------- 2 Ein Schritt ---------- */
waagenAufgabe("a-plus", "s1", { wert: 7, l: { x: 1, k: 4 }, r: { k: 11 } }, { frage: "Wie schwer ist die Kiste?", wert: 7, schritte: [[{ l: { x: 1 }, r: { k: 7 } }, "− 4"]],
  ok: "Du nimmst auf beiden Seiten 4 kg weg. Links bleibt die Kiste, rechts bleiben 11 − 4 = 7 kg. Also x = 7.",
  fehler: [{ wert: 15, text: "Du hast 11 + 4 gerechnet. Die 4 Blöcke sollen aber links weg, also auch rechts wegnehmen." }, { wert: 11, text: "11 kg wiegen die Kiste und die 4 Blöcke zusammen. Du hast die 4 kg nur links weggenommen." }, { wert: 4, text: "4 kg wiegen die Blöcke neben der Kiste. Gesucht ist die Kiste." }],
  sonst: "Was muss links weg, damit die Kiste allein steht? Dasselbe tust du rechts.", hilfen: ["Links stören die 4 Blöcke. Nimm sie weg.", "Rechts nimmst du auch 4 Blöcke weg.", "11 − 4 = 7."] });
waagenAufgabe("a-mal", "s2", { wert: 5, l: { x: 2 }, r: { k: 10 } }, { frage: "Wie schwer ist eine Kiste?", wert: 5, schritte: [[{ l: { x: 1 }, r: { k: 5 } }, ": 2"]],
  ok: "Zwei gleiche Kisten wiegen zusammen 10 kg. Eine wiegt die Hälfte: 10 : 2 = 5. Du hast beide Seiten durch 2 geteilt.",
  fehler: [{ wert: 8, text: "Du hast 10 − 2 gerechnet, als stünde da 2 + x. 2x heißt aber 2 mal x: zwei Kisten." }, { wert: 20, text: "Du hast 10 · 2 gerechnet. 10 kg wiegen aber schon beide Kisten zusammen." }, { wert: 10, text: "10 kg wiegen beide Kisten zusammen. Gesucht ist eine." }, { wert: 12, text: "Du hast 10 + 2 gerechnet. 2x heißt aber 2 mal x: zwei Kisten." }],
  sonst: "Zwei gleich schwere Kisten wiegen zusammen 10 kg. Wie viel ist das für jede?", hilfen: ["Beide Kisten sind gleich schwer.", "Verteil die 10 Blöcke gleich auf 2 Kisten.", "10 : 2 = 5."] });
waagenAufgabe("a-geteilt", "s3", { wert: 12, l: { viertel: 1 }, r: { k: 3 }, ding: "der ganze Käse" }, { frage: "Wie schwer ist der ganze Käse?", wert: 12, nachher: { wert: 12, l: { viertel: 4 }, r: { k: 12 } },
  ok: "Ein Stück wiegt 3 kg, der ganze Käse hat 4 solche Stücke: 3 · 4 = 12. Du hast beide Seiten mal 4 genommen.",
  fehler: [{ wert: 7, text: "Du hast 3 + 4 gerechnet. Die 4 sagt aber, wie viele Stücke der ganze Käse hat. Jedes wiegt 3 kg." }, { wert: .75, text: "Du hast noch einmal geteilt. Der ganze Käse muss aber schwerer sein als ein Stück." }, { wert: 3, text: "3 kg wiegt ein Stück. Der ganze Käse hat 4 solche Stücke." }, { wert: 9, text: "9 kg wiegen die 3 Stücke, die noch fehlen. Das Stück auf der Waage gehört auch zum Käse." }, { wert: 1, text: "Du hast 4 − 3 gerechnet. Der ganze Käse muss aber schwerer sein als ein Stück." }],
  sonst: "Ein Stück wiegt 3 kg. Wie viele solche Stücke hat der ganze Käse?", hilfen: ["Der ganze Käse hat 4 gleiche Stücke.", "Jedes Stück wiegt 3 kg: 3 + 3 + 3 + 3.", "3 · 4 = 12."] });
kette($("s4"), { schritte: ["− 6"], ende: "9", zurueck: ["?"] });
auswahl($("a-gegenteil"), { frage: "Welche Rechnung bringt dich von 9 zurück zu x?", antworten: [
  ["− 6", false, "Damit ziehst du noch einmal 6 ab. Du willst aber zurück, und auf dem Hinweg wurden 6 schon abgezogen."],
  [": 6", false, "Geteilt macht ein Mal rückgängig. Hier wurden aber 6 abgezogen."],
  ["+ 6", true, "Erst 6 weg, dann 6 dazu: So kommst du zurück. 9 + 6 = 15, also x = 15. Plus und Minus sind Gegenteile. Mal und Geteilt sind auch Gegenteile."]],
  dann: () => kette($("s4"), { start: "15", schritte: ["− 6"], ende: "9", zurueck: ["+ 6"] }) });

/* ---------- 3 Zwei Schritte ---------- */
const Z = { wert: 4, l: { x: 2, k: 3 }, r: { k: 11 } };
waage($("z1"), Z);
auswahl($("a-zuerst"), { frage: "Links sollen nur noch die 2 Kisten stehen, und die Waage soll gerade bleiben. Was tust du?", antworten: [
  ["Nur links 3 kg wegnehmen", false, "Links stehen jetzt nur noch die Kisten. Aber die Waage kippt, denn rechts hast du nichts getan."],
  ["Auf beiden Seiten 3 kg wegnehmen", true, "Jetzt gilt 2x = 8. Die 8 Blöcke kannst du danach auf 2 Kisten verteilen. Darum kommen zuerst die einzelnen Blöcke weg und dann wird geteilt."],
  ["Die Kisten und die 11 kg halbieren, die 3 Blöcke liegen lassen", false, "Links liegen immer noch die 3 Blöcke, und die Waage kippt. Wer zuerst teilt, muss auch die 3 Blöcke teilen."]] });
{ let zu = false; const bilder = [{ x: 2, k: 0, r: 11 }, { x: 2, k: 0, r: 8 }, { x: 1, k: 3, r: 5.5 }];
  $("a-zuerst").querySelectorAll(".auswahl button").forEach((b, i) => b.addEventListener("click", () => { if (zu) return; zu = i === 1; const s = bilder[i]; waage($("z1"), { wert: 4, l: { x: s.x, k: s.k }, r: { k: s.r } }); })); }
waagenAufgabe("a-zwei", "z2", { wert: 4, l: { x: 3, k: 2 }, r: { k: 14 } }, { frage: "Wie schwer ist eine Kiste?", wert: 4, schritte: [[{ l: { x: 3 }, r: { k: 12 } }, "− 2"], [{ l: { x: 1 }, r: { k: 4 } }, ": 3"]],
  ok: "Zuerst auf beiden Seiten 2 kg weg: 3x = 12. Dann beide Seiten durch 3: x = 4.",
  fehler: [{ wert: 12, text: "12 kg wiegen alle 3 Kisten zusammen. Jetzt fehlt noch das Teilen." }, { wert: 5.33, tol: .05, text: "Du hast die 2 kg rechts dazugelegt. Links nimmst du sie weg, also auch rechts wegnehmen." }, { wert: 16, text: "Du hast die 2 kg rechts dazugelegt. Links nimmst du sie weg, also auch rechts wegnehmen." }, { wert: 4.67, tol: .05, text: "Du hast 14 : 3 gerechnet. In den 14 kg stecken aber auch die 2 Blöcke neben den Kisten. Nimm sie zuerst weg." }, { wert: 2.67, tol: .05, text: "Du hast zuerst 14 : 3 gerechnet und dann 2 abgezogen. Nimm zuerst die 2 Blöcke weg und teil danach." }, { wert: 9, text: "Du hast 3x wie 3 + x gelesen. 3x heißt aber 3 mal x: drei Kisten." }],
  sonst: "Nimm zuerst die einzelnen Blöcke weg. Dann verteil den Rest auf die 3 Kisten.", hilfen: ["Links liegen 2 einzelne Blöcke. Nimm auf beiden Seiten 2 kg weg.", "Rechts bleiben 14 − 2 = 12 kg für 3 Kisten.", "12 : 3 = 4."] });
waage($("z3"), Z);
const um = t => `<span class="um">| ${t}</span>`;
$("heft-1").innerHTML = heftSchritte([
  ["Links stört die + 3. Das Gegenteil von plus 3 ist minus 3. Schreib es hinter den Strich.", "2x + 3 = 11" + um("− 3")],
  ["Links bleibt 2x, rechts bleibt 11 − 3 = 8. 2x heißt 2 mal x. Das Gegenteil von mal 2 ist geteilt durch 2.", "2x = 8" + um(": 2")],
  ["8 geteilt durch 2 ist 4. Jetzt steht x allein.", "x = 4"],
  ["Probe: Setz in der ersten Zeile 4 für x ein. 2 · 4 = 8, und 8 + 3 = 11. Rechts steht auch 11. Also stimmt x = 4.", "2 · 4 + 3 = 11"]]);
const P = { wert: 6, kiste: "6", l: { x: 3, k: 2 }, r: { k: 17 } };
waage($("z4"), { ...P, halt: true, gleichung: ["? kg", "17 kg"] });
aufgabe($("a-probe"), { frage: "Setz 6 für x ein. Wie viel ist 3x + 2 dann?", einheit: "kg", wert: 20, dann: () => waage($("z4"), { ...P, einsetzen: 6 }),
  ok: "3 · 6 + 2 = 20. Rechts liegen aber 17 kg. Ohne die Klötze kippt die Waage. x = 6 stimmt also nicht. Mit x = 5 passt es: 3 · 5 + 2 = 17.",
  fehler: [{ wert: 38, text: "Du hast 36 + 2 gerechnet. 3x heißt aber 3 mal x, also 3 · 6." }, { wert: 11, text: "Du hast 3 + 6 + 2 gerechnet. 3x heißt aber 3 mal x." }, { wert: 18, text: "18 kg wiegen die 3 Kisten. Links liegen noch 2 Blöcke." }, { wert: 24, text: "Du hast erst 6 + 2 gerechnet und dann mal 3. Die 2 Blöcke gibt es aber nur einmal." }, { wert: 17, text: "17 kg liegen rechts. Wie viel liegt links, wenn jede Kiste 6 kg wiegt?" }],
  sonst: "Links stehen 3 Kisten mit je 6 kg und 2 einzelne Blöcke.", hilfen: ["3x heißt 3 mal x. Für x setzt du 6 ein: 3 · 6 = 18.", "Dazu kommen die 2 einzelnen Blöcke.", "18 + 2 = 20."] });

/* ---------- 4 x auf beiden Seiten ---------- */
let B = { lx: 5, lk: 2, rx: 3, rk: 10 };
function beideStand(meldung) {
  const o = { wert: 4, l: { x: B.lx, k: B.lk }, r: { x: B.rx, k: B.rk } }, t = $("beide-text"), geschafft = !B.rx && !B.lk; waage($("b1"), o);
  t.classList.toggle("gut", geschafft);
  t.textContent = geschafft ? "Geschafft: 2x = 8. Zwei Kisten wiegen 8 kg, eine wiegt 4 kg. Also x = 4." : meldung || "";
  if (geschafft) { fertigMit($("beide-1")); inSicht(t); }
}
$("b-kiste").onclick = () => { if (!B.rx) return beideStand("Rechts steht keine Kiste mehr. Du kannst dort keine wegnehmen."); B.lx--; B.rx--; beideStand(B.rx ? `Rechts ${B.rx === 1 ? "steht noch 1 Kiste" : `stehen noch ${B.rx} Kisten`}.` : "Rechts stehen keine Kisten mehr. Links liegen noch Blöcke."); };
$("b-block").onclick = () => { if (!B.lk) return beideStand("Links liegt kein Block mehr. Du kannst dort keinen wegnehmen."); B.lk--; B.rk--; beideStand(B.lk ? "Links liegt noch 1 Block." : "Links liegen keine Blöcke mehr. Rechts stehen noch Kisten."); };
$("b-neu").onclick = () => { B = { lx: 5, lk: 2, rx: 3, rk: 10 }; beideStand("Du bist wieder am Anfang."); };
beideStand();
waagenAufgabe("a-beide", "b2", { wert: 6, l: { x: 3, k: 4 }, r: { x: 1, k: 16 } }, { frage: "Wie schwer ist eine Kiste?", wert: 6, nachher: { wert: 6, l: { x: 1 }, r: { k: 6 } },
  ok: "Auf beiden Seiten eine Kiste weg: 2x + 4 = 16. Auf beiden Seiten 4 kg weg: 2x = 12. Beide Seiten durch 2: x = 6.",
  fehler: [{ wert: 12, text: "12 kg wiegen zwei Kisten zusammen. Jetzt fehlt noch das Teilen." }, { wert: 4, text: "Du hast 12 : 3 gerechnet. Rechts steht aber auch eine Kiste. Nimm auf beiden Seiten eine Kiste weg." }, { wert: 3, text: "Du hast durch 4 geteilt, also die Kiste von rechts links dazugestellt. Nimm sie lieber auf beiden Seiten weg." }, { wert: 10, text: "Du hast die 4 kg rechts dazugelegt. Links nimmst du sie weg, also auch rechts wegnehmen." }, { wert: 5, text: "Zwei Vorzeichen sind vertauscht: Kiste und Blöcke müssen auf beiden Seiten weg, nicht dazu." }, { wert: 8, text: "Du hast 16 : 2 gerechnet. Links liegen aber noch 4 Blöcke neben den Kisten. Nimm sie zuerst weg." }],
  sonst: "Räum zuerst die Kiste rechts weg, und links auch eine.", hilfen: ["Nimm auf beiden Seiten eine Kiste weg: 2x + 4 = 16.", "Nimm auf beiden Seiten 4 kg weg: 2x = 12.", "12 : 2 = 6."] });
waage($("b3"), { wert: 4, l: { x: 5, k: 2 }, r: { x: 3, k: 10 } });
$("heft-2").innerHTML = heftSchritte([
  ["x soll nur noch links stehen. Darum rechts 3x weg, und links auch.", "5x + 2 = 3x + 10" + um("− 3x")],
  ["5 Kisten weniger 3 Kisten sind 2 Kisten. Jetzt stört links noch die + 2.", "2x + 2 = 10" + um("− 2")],
  ["Links bleibt 2x, rechts 10 − 2 = 8. Das Gegenteil von mal 2 ist geteilt durch 2.", "2x = 8" + um(": 2")],
  ["Jetzt steht x allein.", "x = 4"],
  ["Probe, linke Seite: Setz 4 für x ein. 5 · 4 = 20, und 20 + 2 = 22.", "5 · 4 + 2 = 22"],
  ["Probe, rechte Seite: 3 · 4 = 12, und 12 + 10 = 22. Beide Seiten sind gleich. Also stimmt x = 4.", "3 · 4 + 10 = 22"]]);

/* ---------- 5 Im Alltag ---------- */
function karte(svg, zeilen, summe) {
  const h = 50 + zeilen.length * 58 + (summe ? 78 : 0); svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); const add = e => svg.append(e);
  add(el("rect", { x: 70, y: 12, width: 580, height: h - 24, rx: 8, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3 }));
  zeilen.forEach(([a, b, f = "", g = ""], i) => { const y = 56 + i * 58; add(schrift([100, y], a, f, "start")); add(schrift([620, y], b, g || f, "end")); });
  if (summe) { const y = 56 + zeilen.length * 58; add(linie([100, y - 22], [620, y - 22], { stroke: "var(--text)", "stroke-width": 3 })); add(schrift([100, y + 16], summe[0], "", "start")); add(schrift([620, y + 16], summe[1], "t-gross", "end")); }
}
const bowling = n => karte($(n[0]), [["Schuhe leihen", "3 €", "", "t-gross"], [n[1], "je 4 €", "t-z", "t-gross"]], ["zusammen", "15 €"]);
bowling(["t1", "x Spiele"]); bowling(["t2", "x Spiele"]);
auswahl($("a-text"), { frage: "x ist die Anzahl der Spiele. Welche Gleichung passt?", antworten: [
  ["3x + 4 = 15", false, "Hier würde jedes Spiel 3 € kosten und die Schuhe 4 €. Es ist andersherum."],
  ["7x = 15", false, "Hier würdest du die Schuhe bei jedem Spiel neu bezahlen. Du leihst sie aber nur einmal."],
  ["4x + 3 = 15", true, "4x sind 4 € für jedes Spiel. Dazu kommen einmal 3 € für die Schuhe. Zusammen sind es 15 €."],
  ["x + 4 + 3 = 15", false, "Hier zählst du die 4 € nur einmal. Du bezahlst sie aber für jedes Spiel, also 4 mal x."]] });
aufgabe($("a-bowling"), { frage: "Wie viele Spiele hast du gemacht?", einheit: "Spiele", wert: 3, tol: .04, dann: () => bowling(["t2", "3 Spiele"]),
  ok: "4x + 3 = 15. Auf beiden Seiten 3 weg: 4x = 12. Beide Seiten durch 4: x = 3. Probe: 3 Spiele kosten 12 €, mit Schuhen 15 €.",
  fehler: [{ wert: 12, text: "12 € kosten alle Spiele zusammen. Ein Spiel kostet 4 €." }, { wert: 4.5, text: "Du hast die 3 € dazugezählt. Sie stecken schon in den 15 €, also abziehen." }, { wert: 3.75, text: "Du hast 15 : 4 gerechnet. In den 15 € stecken aber auch die Schuhe." }, { wert: 18, text: "Du hast die 3 € dazugezählt. Sie stecken schon in den 15 €, also abziehen." }, { wert: 8, text: "Du hast die 4 € nur einmal abgezogen. Du bezahlst sie aber für jedes Spiel." }],
  sonst: "Wie viel Geld bleibt für die Spiele, wenn die Schuhe bezahlt sind?", hilfen: ["Zuerst die Schuhe weg: 15 − 3 = 12. Also 4x = 12.", "Jedes Spiel kostet 4 €. Teil die 12 durch 4.", "12 : 4 = 3."] });
const hallen = (id, n) => karte($(id), [["Halle A: Grundpreis", "15 €", "", "t-gross"], ["dazu je Besuch", "5 €", "", "t-gross"], ["Halle B: je Besuch", "8 €", "", "t-gross"]], ["gleich teuer bei", n + " Besuchen"]);
hallen("t3", "x"); hallen("t4", "x");
auswahl($("a-preise"), { frage: "Beide Hallen sollen gleich viel kosten: Preis A = Preis B. Welche Gleichung passt?", antworten: [
  ["15x + 5 = 8x", false, "Hier würdest du den Grundpreis bei jedem Besuch bezahlen und die 5 € nur einmal. Es ist andersherum."],
  ["5x + 15 = 8x", true, "Halle A kostet 5 € mal x Besuche und einmal 15 €. Halle B kostet 8 € mal x Besuche. Bei gleichem Preis steht = dazwischen."],
  ["5x + 15 = 8", false, "Rechts steht nur ein einziger Besuch in Halle B. Du gehst aber auch dort x-mal hin."]] });
aufgabe($("a-hallen"), { frage: "Bei wie vielen Besuchen im Monat kosten beide Hallen gleich viel?", einheit: "Besuche", wert: 5, tol: .04, dann: () => hallen("t4", "5"),
  ok: "Auf beiden Seiten 5x weg: 15 = 3x. Beide Seiten durch 3: x = 5. Probe: Halle A kostet 5 · 5 + 15 = 40 €, Halle B kostet 8 · 5 = 40 €.",
  fehler: [{ wert: 3, text: "3 € kostet ein Besuch in Halle B mehr als in Halle A. Nach wie vielen Besuchen sind das 15 €?" }, { wert: 1.15, text: "Du hast 5x und 8x zusammengezählt. Sie stehen aber auf verschiedenen Seiten. Nimm auf beiden Seiten 5x weg." }, { wert: 1.88, text: "Du hast 15 : 8 gerechnet. In Halle A kostet aber auch jeder Besuch etwas, nämlich 5 €." }, { wert: 15, text: "15 € ist der Grundpreis. Gefragt ist die Anzahl der Besuche." }, { wert: 40, text: "40 € kosten dann beide Hallen. Gefragt ist die Anzahl der Besuche." }],
  sonst: "x steht links und rechts. Nimm auf beiden Seiten 5x weg.", hilfen: ["x soll nur auf einer Seite stehen. Nimm auf beiden Seiten 5x weg.", "Links bleibt 15, rechts 8x − 5x = 3x. Also 15 = 3x.", "15 : 3 = 5."] });

/* ---------- 6 Üben ---------- */
const mx = (a, n = null) => n != null ? (a === 1 ? zahl(n) : `${a} · ${zahl(n)}`) : (a === 1 ? "" : a) + "x";
const plusminus = b => b < 0 ? ` − ${-b}` : b ? ` + ${b}` : "";
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const F_SIGN = "Prüf plus und minus: Steht links +, nimmst du auf beiden Seiten weg. Steht links −, zählst du auf beiden Seiten dazu.", F_EINZELN = "Du hast geteilt, aber die einzelne Zahl nicht beachtet. Bring sie zuerst weg und teil danach.", F_REST = "Fast. Das ist noch nicht ein x. Es fehlt das Teilen.";
/* Jede Art liefert: gl(n) = Gleichung mit x oder Zahl n, li/re(n) = Wert der Seiten, x, hilfen, ok, fehler, bild(gelöst) */
const ARTEN = {
  zwei() { const a = zf(2, 4), x = zf(2, a === 4 ? 4 : 5), b = zf(1, 5), c = a * x + b; return { doppelt: a === b || a === x, ...linear(a, b, 0, c, x), vor: { frage: `Du nimmst links ${b} weg. Die Waage soll gerade bleiben. Welche Zahl steht dann rechts?`, wert: c - b, ok: `${c} − ${b} = ${c - b}.`, neu: `${mx(a)} = ${c - b}`, hilfen: [`Du nimmst auf beiden Seiten ${b} weg.`, `Rechts steht ${c}. Rechne ${c} − ${b}.`, `${c} − ${b} = ${c - b}.`], fehler: [{ wert: c + b, text: F_SIGN }, { wert: x, text: "Das ist schon x. Gefragt ist zuerst die Zahl rechts." }, { wert: c, text: "Links nimmst du etwas weg. Dasselbe tust du rechts." }] } }; },
  beide() { const c = zf(1, 2), a = c + zf(2, 3), x = zf(2, 5), b = zf(1, 4), d = (a - c) * x + b; return { doppelt: a === b || b === c, ...linear(a, b, c, d, x), vor: { frage: `Du nimmst rechts ${mx(c)} weg. Die Waage soll gerade bleiben. Wie viele x stehen dann links?`, wert: a - c, ok: `${mx(a)} − ${mx(c)} = ${mx(a - c)}.`, neu: `${mx(a - c)}${plusminus(b)} = ${d}`, hilfen: [`Links stehen ${a} Kisten.`, `Du nimmst links ${c === 1 ? "eine weg" : `${c} davon weg`}.`, `${a} − ${c} = ${a - c}.`], fehler: [{ wert: a + c, text: "Du hast zusammengezählt. Die Kisten sollen aber auf beiden Seiten weg." }, { wert: a, text: "Rechts nimmst du Kisten weg. Dasselbe tust du links." }, { wert: x, text: "Das ist schon x. Gefragt ist zuerst, wie viele Kisten links bleiben." }] } }; },
  plus() { const x = zf(3, 14), b = zf(2, 6); return linear(1, b, 0, x + b, x); },
  mal() { const a = zf(2, 5), x = zf(3, 4); return linear(a, 0, 0, a * x, x); },
  minus() { const x = zf(9, 30), b = zf(2, 8); return linear(1, -b, 0, x - b, x); },
  zweiminus() { const a = zf(2, 6), x = zf(3, 9), b = zf(1, 9); return linear(a, -b, 0, a * x - b, x); },
  geteilt() { const a = zf(2, 6), b = zf(2, 9), x = a * b; return { x, gl: n => `${n != null ? zahl(n) : "x"} : ${a} = ${b}`, li: n => n / a, re: () => b, ok: `Das Gegenteil von geteilt ist mal: ${b} · ${a} = ${x}.`, hilfen: [`x wurde durch ${a} geteilt. Was ist das Gegenteil?`, `Nimm beide Seiten mal ${a}.`, `${b} · ${a} = ${x}.`],
    fehler: [{ wert: b / a, text: "Du hast noch einmal geteilt. Das Gegenteil von geteilt ist mal." }, { wert: a + b, text: "Du hast plus gerechnet. Das Gegenteil von geteilt ist mal." }, { wert: b - a, text: "Du hast minus gerechnet. Das Gegenteil von geteilt ist mal." }], kette: g => ({ start: g ? String(x) : "x", schritte: [`: ${a}`], ende: String(b), zurueck: [g ? `· ${a}` : "?"] }) }; },
  rueck() { const a = zf(2, 4), n = zf(2, a === 4 ? 3 : 4), b = zf(1, 6), c = a * n + b; return { x: b, doppelt: a === n || a === b || b === n, rueck: true, n, gl: v => `${mx(a, v != null ? n : null)} + ${v != null ? zahl(v) : "?"} = ${c}`, li: v => a * n + v, re: () => c, ok: `${a} · ${n} = ${a * n}. Bis ${c} fehlen noch ${b}. Probe: ${a} · ${n} + ${b} = ${c}.`, hilfen: [`${mx(a)} heißt ${a} mal x. Für x setzt du ${n} ein.`, `${a} · ${n} = ${a * n}. Wie viel fehlt bis ${c}?`, `${c} − ${a * n} = ${b}.`],
    fehler: [{ wert: c - n, text: `Du hast nur eine Kiste abgezogen. Links stehen aber ${a} Kisten.` }, { wert: c - a - n, text: `Du hast ${mx(a)} wie ${a} + x gelesen. Es heißt ${a} mal x.` }, { wert: a * n, text: "So schwer sind die Kisten zusammen. Wie viel fehlt noch?" }, { wert: c + a * n, text: "Du hast zusammengezählt. Der Sack ist aber nur der Rest, der neben den Kisten noch fehlt." }],
    waage: g => ({ wert: n, kiste: String(n), sackwert: b, l: g ? { x: a, k: b } : { x: a, sack: "?" }, r: { k: c } }) }; }
};
function linear(a, b, c, d, x) { // a·x + b = c·x + d
  const n = a - c, B = Math.abs(b), rest = d - b, h = [], o = [];
  if (c) { h.push(`Nimm auf beiden Seiten ${mx(c)} weg: ${mx(n)}${plusminus(b)} = ${d}.`); o.push(`Auf beiden Seiten ${mx(c)} weg: ${mx(n)}${plusminus(b)} = ${d}.`); }
  if (b) { h.push(b > 0 ? `Links stört + ${B}. Nimm auf beiden Seiten ${B} weg.` : `Links stört − ${B}. Zähl auf beiden Seiten ${B} dazu.`, `${d} ${b > 0 ? "−" : "+"} ${B} = ${rest}. Also ${mx(n)} = ${rest}.`); o.push(`${d} ${b > 0 ? "−" : "+"} ${B} = ${rest}.`); }
  if (n > 1) { if (!b) h.push(`${mx(n)} heißt ${n} mal x. Teile beide Seiten durch ${n}.`); h.push(`${rest} : ${n} = ${x}.`); o.push(`${rest} : ${n} = ${x}.`); }
  const f = [[(d + b) / n, F_SIGN], ...(n > 1 ? [[rest, F_REST], [d + b, F_SIGN], [d / n, b ? F_EINZELN : ""], [d / n - b, F_EINZELN], [rest - n, `${mx(n)} heißt ${n} mal x, nicht ${n} + x.`]] : [[d, "Links bringst du die einzelne Zahl weg. Dasselbe musst du rechts tun."]]),
    ...(c ? [[rest / a, "Rechts steht auch noch x. Nimm es auf beiden Seiten weg."], [rest / (a + c), "Du hast die x von links und rechts zusammengezählt. Nimm sie auf beiden Seiten weg."]] : []), ...(n > 1 && !b ? [[rest * n, "Du hast malgenommen. Das Gegenteil von mal ist geteilt."]] : [])];
  return { x, gl: v => `${mx(a, v)}${plusminus(b)} = ${c ? mx(c, v) + " + " : ""}${d}`, li: v => a * v + b, re: v => c * v + d, ok: o.join(" ") + ` Also x = ${x}.`, hilfen: h, fehler: f.filter(e => e[1]).map(([wert, text]) => ({ wert, text })),
    ...(b < 0 ? { kette: g => ({ start: g ? String(x) : "x", schritte: [...(n > 1 ? [`· ${n}`] : []), `− ${B}`], ende: String(d), zurueck: [...(n > 1 ? [g ? `: ${n}` : "?"] : []), g ? `+ ${B}` : "?"] }) } : { waage: g => g ? { wert: x, l: { x: 1 }, r: { k: x } } : { wert: x, l: { x: a, k: b }, r: { x: c, k: d } } }) };
}
const PLAN = ["zwei", "beide", "rueck", "zweiminus", "geteilt"];
let richtig = 0, nr = 0, fig = null;
function ueben() {
  const vorher = fig?.gl(), art = PLAN[nr] || wuerfel(Object.keys(ARTEN)), gefuehrt = nr < 2; nr++;
  do fig = ARTEN[art](); while (fig.gl() === vorher || (gefuehrt && fig.vor.wert === fig.x) || fig.doppelt);
  const a = fig, s = $("s7"), malen = g => a.waage ? waage(s, a.waage(g)) : (s._lauf = (s._lauf || 0) + 1, kette(s, a.kette(g))); s._w = null; malen(false);
  if (a.kette) s.setAttribute("aria-label", `Pfeile von x nach rechts: ${a.kette().schritte.join(", dann ")}, das ergibt ${a.kette().ende}. Darunter gehen Pfeile mit Fragezeichen zurück zu x.`);
  $("ueb-neu").classList.remove("haupt");
  $("ueb-gegeben").innerHTML = a.rueck ? `Diesmal kennst du x schon: <span class="nowrap">x = ${a.n}.</span> Dafür fehlt eine andere Zahl. Jeder Block wiegt 1 kg.` : a.waage ? "Jeder Block wiegt 1 kg. Alle Kisten sind gleich schwer." : "Oben siehst du, was mit x gerechnet wurde. Unten gehst du zurück.";
  $("ueb-gleichung").textContent = a.gl();
  const irr = a.fehler.filter((f, i) => f.wert >= 0 && Math.abs(f.wert - a.x) > .1 && !a.fehler.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .09)).map(f => ({ ...f, tol: .05 }));
  const lang = () => {
    const ziel = $("a-ueben"), hilfen = a.hilfen.slice(a.weiter || 0);
    aufgabe(ziel, { frage: a.rueck ? "Welche Zahl gehört an die Stelle vom Fragezeichen?" : "Wie groß ist x?", einheit: "", offen: true, wert: a.x, tol: .004, ok: a.ok, hilfen, fehler: irr, sonst: a.rueck ? "Setz zuerst die bekannte Zahl für x ein." : "Was stört noch neben dem x? Mach es mit dem Gegenteil weg, auf beiden Seiten.",
      dann: (versuche, stufe) => {
        malen(true);
        if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
        richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
        if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
      } });
    const f = ziel.querySelector("form"), i = f.querySelector("input"); i.setAttribute("aria-label", a.rueck ? "Fehlende Zahl" : "x"); let anders = false;
    f.addEventListener("submit", () => { // Probe mit der eingetippten Zahl, an der Waage auch sichtbar
      const n = lies(i.value); if (ziel.querySelector(".geloest") || isNaN(n) || n < 0 || n > 999) return;
      ziel.querySelector(".antwort").insertAdjacentHTML("beforeend", `<p>Probe mit ${zahl(n)}: Links kommt ${zahl(a.li(n))} heraus, rechts ${zahl(a.re(n))}. Das ist nicht gleich.</p>`);
      if (a.waage) { anders = true; waage(s, { ...a.waage(false), ...(a.rueck ? { sackwert: n, l: { ...a.waage(false).l, sack: zahl(n) } } : { wert: n, kiste: zahl(n), einsetzen: n }) }); }
    });
    i.addEventListener("input", () => { if (anders) { anders = false; malen(false); } });
  };
  a.erst = gefuehrt;
  if (!gefuehrt) return lang();
  aufgabe($("a-ueben"), { offen: true, einheit: "", tol: .004, sonst: "Tu links und rechts dasselbe.", ...a.vor, fehler: a.vor.fehler.filter(f => Math.abs(f.wert - a.vor.wert) > .1),
    dann: () => { $("ueb-gleichung").innerHTML = `${a.gl()}<br>${a.vor.neu}`; $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${a.vor.ok} Jetzt gilt die untere Zeile.`; a.erst = false; a.weiter = art === "zwei" ? 2 : 1; lang(); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
  $("a-ueben").querySelector("input").setAttribute("aria-label", "Deine Antwort");
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.vor.wert : fig.x; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
const E = { wert: 6, l: { x: 4, k: 3 }, r: { x: 2, k: 15 } };
waage($("e1"), E);
erwisch([["Auf beiden Seiten 2x weg: 2x + 3 = 15", "Diese Zeile stimmt. 4x − 2x = 2x, und rechts bleiben die 15."], ["Auf beiden Seiten 3 weg: 2x = 18", null], ["Beide Seiten durch 2 teilen: x = 9", "x = 9 ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { tipp: "Rechne bei jeder Zeile nach, was rechts herauskommt.", ok: "Links hat er 3 weggenommen, rechts aber 3 dazugezählt. Auf beiden Seiten muss dasselbe passieren." });
waagenAufgabe("a-erwisch", "e2", E, { frage: "Wie schwer ist eine Kiste?", wert: 6, nachher: { wert: 6, l: { x: 1 }, r: { k: 6 } },
  ok: "2x + 3 = 15. Auf beiden Seiten 3 weg: 2x = 12. Beide Seiten durch 2: x = 6. Probe: 4 · 6 + 3 = 27 und 2 · 6 + 15 = 27.",
  fehler: [{ wert: 9, text: "Das ist sein Ergebnis. Er hat rechts 3 dazugezählt, statt 3 wegzunehmen." }, { wert: 12, text: "12 kg wiegen zwei Kisten zusammen. Jetzt fehlt noch das Teilen." }, { wert: 7.5, text: "Du hast 15 : 2 gerechnet. Links liegen aber noch 3 Blöcke neben den Kisten. Nimm sie zuerst weg." }, { wert: 3, text: "Du hast 12 : 4 gerechnet. Rechts stehen aber auch Kisten. Nimm auf beiden Seiten 2 Kisten weg." }, { wert: 2, text: "Du hast alle Kisten zusammengezählt. Nimm lieber auf beiden Seiten 2 Kisten weg." }],
  sonst: "Nimm zuerst auf beiden Seiten 2 Kisten weg.", hilfen: ["Auf beiden Seiten 2 Kisten weg: 2x + 3 = 15.", "Auf beiden Seiten 3 kg weg: 15 − 3 = 12. Also 2x = 12.", "12 : 2 = 6."] });
const K = { wert: 5, zimmer: true, l: { x: 1, k: 3 }, r: { k: 8 } };
waagenAufgabe("a-kiste", "k1", K, { frage: "Wie schwer ist die Kiste vom Anfang?", wert: 5, nachher: { ...K, l: { x: 1 }, r: { k: 5 } },
  ok: "Auf beiden Seiten 3 weg: x = 8 − 3 = 5. Probe: 5 + 3 = 8.",
  fehler: [{ wert: 11, text: "Du hast 8 + 3 gerechnet. Die 3 Blöcke sollen aber links weg, also auch rechts wegnehmen." }, { wert: 8, text: "8 kg wiegen die Kiste und die 3 Blöcke zusammen. Der Professor hat auch nur links weggenommen, und die Waage ist gekippt." }, { wert: 3, text: "3 kg wiegen die Blöcke neben der Kiste. Gesucht ist die Kiste." }],
  sonst: "Links stören die 3 Blöcke. Was tust du auf beiden Seiten?", hilfen: ["Links stören die 3 Blöcke. Nimm auf beiden Seiten 3 kg weg.", "Rechts bleiben 8 − 3 Blöcke.", "8 − 3 = 5."] });
szeneKiste();
/* Gleichungen brechen nicht mitten in der Zeile um: feste Leerzeichen um die Rechenzeichen, auch in Hilfen und Rückmeldungen */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=≠]) (?=[\dx?])/g, "\u00a0$1\u00a0").replace(/(\d) (?=kg|€)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-probe", { seite: "links" });
nachAntwort("a-bowling", { satz: "„3 € für die Schuhe. Ich bin in Socken hingefallen.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Mit 9 kg kippt die Waage. Diesmal halte ich den Schal fest.“" });
starten();

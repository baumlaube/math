"use strict";
/* Lektion x auf beiden Seiten und Klammern. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: x und Pakete lila, Zahlen und 1-kg-Blöcke blau. */
const LILA = "var(--z)", BLAU = "var(--gross)", BRAUN = "#c99a5b", BLOCK = "#3b7fc4";
const mx = a => (a < 0 ? "−" : "") + (Math.abs(a) === 1 ? "" : Math.abs(a)) + "x";
const pm = b => b < 0 ? ` − ${zahl(-b)}` : b ? ` + ${zahl(b)}` : "";
const lin = (a, b) => a ? mx(a) + pm(b) : zahl(b); // ax + b, ohne überflüssige Nullen
const neg = n => n < 0 ? `(${zahl(n)})` : zahl(n); // negative Zahl beim Einsetzen in Klammern
/* Gleichung mit lila x und blauen Zahlen */
function farbig(e, text) { String(text).split(/(\d*x|\?|[\d,]+)/).forEach(t => { if (t) e.append(el("tspan", { class: t === "?" ? "t-klein" : /x$/.test(t) ? "t-z" : /^[\d,]+$/.test(t) ? "t-gross" : "" }, t)); }); return e; }
const gl = (p, text, anker = "middle", gr = 44) => { const e = farbig(schrift(p, "", "", anker), text); e.classList.add("gl"); e.style.fontSize = gr + "px"; return e; };
const um = t => `<span class="um">| ${t}</span>`;

/* ---------- Dinge ---------- */
function paket(add, x, y, b, h, text = "x") {
  add(el("rect", { x, y, width: b, height: h, rx: 4, fill: BRAUN, stroke: "#6b4720", "stroke-width": 3 })); add(el("rect", { x: x + 6, y: y + 6, width: b - 12, height: h - 12, rx: 3, fill: "#fff" }));
  const t = schrift([x + b / 2, y + h / 2 + 1], text); t.style.cssText = `font-size:${String(text).length > 2 ? 26 : 30}px;fill:#8a1660;stroke:none`; add(t);
}
const block = (add, x, y, b = 26, h = 22) => add(el("rect", { x, y, width: b, height: h, rx: 3, fill: BLOCK, stroke: "#123f70", "stroke-width": 2 }));
/* Papiertüte, der Inhalt ist zu sehen: ein Paket und k Blöcke daneben */
function tuete(add, x, my, k, inhalt = "x", b = 116) {
  const h = 104, y = my - h; let z = `M${x} ${y + 9}`; for (let i = 1; i <= 8; i++) z += `L${x + i * b / 8} ${y + (i % 2 ? 0 : 9)}`;
  add(el("path", { d: `${z}V${my}H${x}Z`, fill: "#efdfbd", stroke: "#8a6a3e", "stroke-width": 3, "stroke-linejoin": "round" }));
  if (inhalt === null) return; paket(add, x + 11, my - 60, 56, 50, inhalt); for (let i = 0; i < k; i++) block(add, x + b - 38, my - 32 - i * 25);
}

/* ---------- Blatt: die Rechnung, Zeile für Zeile, = genau untereinander ----------
   zeilen: [[links, rechts, Rechnung hinter dem Strich], …], platz: so viele Zeilen passen aufs Blatt, ist: Stelle vom =. */
function blatt(svg, zeilen, { platz = zeilen.length, ist = 350, gr = 44, neu = 0, t = 1e6 } = {}) {
  svg.setAttribute("viewBox", `0 0 720 ${platz * 66 + 24}`); svg.replaceChildren(); svg.closest(".rahmen")?.classList.add("papier");
  zeilen.forEach(([l, r, u], i) => {
    const g = el("g", { opacity: i < neu ? 1 : weich(t, 300 + (i - neu) * 1300, 500) }), y = 46 + i * 66; svg.append(g);
    g.append(gl([ist - 24, y], l, "end", gr), gl([ist, y], "=", "middle", gr), gl([ist + 24, y], r, "start", gr));
    if (u) { const e = schrift([708, y], "| " + u, "t-klein", "end"); e.classList.add("gl"); e.style.fontSize = gr + "px"; if (i >= neu) e.setAttribute("opacity", weich(t, 800 + (i - neu) * 1300, 400)); g.append(e); }
  });
  svg.setAttribute("aria-label", "Rechnung: " + zeilen.map(([l, r, u]) => `${l} = ${r}${u ? ", auf beiden Seiten " + u : ""}`).join("; "));
}
/* Nach der Antwort erscheinen die neuen Zeilen nacheinander */
const blattWeiter = (svg, zeilen, neu, o = {}) => bewegung(svg, 700 + (zeilen.length - neu) * 1300, t => blatt(svg, zeilen, { ...o, neu, t }));
/* Alle Zeilen von ax + b = cx + d bis zur Lösung. x bleibt dort, wo mehr davon steht. */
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

/* ---------- Fragen in Schritten ----------
   Jeder Schritt ist eine Eingabe oder eine Auswahl. Wer bei einem Zwischenschritt schon das Endergebnis eintippt (ende), ist fertig. zeig(i): Bild vor Schritt i, zeig(n): am Ende. */
function wahl(ziel, { frage, antworten, letzt, dann }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (letzt) geloest(ziel, aus); dann(rueck); }
    };
    box.querySelector(".auswahl").append(b);
  });
}
function folge(ziel, schritte, { ende = null, zeig = () => {}, offen = false, dann = () => {} } = {}) {
  const n = schritte.length, los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Schritt ${i + 1} von ${n}</span>` : "") + s.frage;
    zeig(i);
    const weiter = ok => { los(i + 1, ok); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel); };
    if (s.antworten) return wahl(ziel, { ...s, frage, letzt: letzt && !offen, dann: ok => letzt ? (zeig(n), dann(0, 0, s)) : weiter(ok) });
    aufgabe(ziel, { einheit: "", tol: .004, auch: ende ?? s.wert, ...s, frage, offen: offen || !letzt, dann: (v, h) => {
      const z = lies(ziel.querySelector("input").value), frueh = !letzt && !nahe(z, s.wert, .004);
      if (!letzt && !frueh) return s.dann?.(v, h), weiter(s.ok);
      if (frueh) { const aus = ziel.querySelector(".antwort"); aus.innerHTML = `<p><strong>Richtig, das ist schon das Endergebnis.</strong> ${schritte[n - 1].ok}</p>`; if (!offen) geloest(ziel, aus); }
      zeig(n); dann(v, h, s);
    } });
    ziel.querySelector("input").setAttribute("aria-label", "Deine Antwort");
  };
  los(0);
}

/* ---------- Die Waage (wie in der Lektion Gleichungen) ----------
   l, r: { x: Pakete, k: Blöcke, t: Tüten mit je einem Paket und k Blöcken }. wert = Gewicht von einem Paket, text = Aufschrift, gleichung = [links, rechts].
   halt: Klötze unter den Schalen, hoch: 0 bis 1, so weit sind die Pakete schon abgehoben. */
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
  const was = s => s.t ? `${s.t} Tüten, in jeder ein Paket und ${s.k} Blöcke` : [s.x && (s.x === 1 ? "1 Paket" : s.x + " Pakete"), s.k && (s.k === 1 ? "1 Block" : s.k + " Blöcke") + " mit je 1 kg"].filter(Boolean).join(" und ") || "nichts";
  svg.setAttribute("aria-label", `Waage. Links: ${was(o.l)}. Rechts: ${was(o.r)}. ${o.halt ? "Klötze halten sie fest." : !w ? "Sie steht gerade." : w > 0 ? "Sie kippt nach rechts." : "Sie kippt nach links."}`);
}
/* Auf beiden Seiten gehen gleichzeitig n Pakete weg, der Rest rückt zusammen. */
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

/* ---------- Die Wippe ----------
   links: Professor (70 kg) und außen sein Paket, rechts 4 Pakete und der Mehlsack, oben: Bildrand, im Film mit Platz für die Knöpfe. Beide Gewichte wirken gleich weit außen: 70 · 187 + 20 · 245 = 90 · 200.
   w: Neigung, prof: { d: Abstand von der Mitte, hub, dreh, bein } oder { x, y } am Boden, paketL: Weg des linken Pakets (0 = auf dem Brett, 1 = am Boden, null = fort), r: Pakete rechts, sack: true. */
const MITTE = 340, BRETT = 316, GRAS = 388, KIPP = 14.5, SCHRAEG = Math.PI / 180;
function wippe(svg, { w = 0, prof = { d: 187 }, paketL = 0, r = 4, sack = true, text = "x", kg = true, breit = 62, hoch = 0, wolke = 0, oben: rand = 26 }) {
  svg.setAttribute("viewBox", `-60 ${rand} 780 ${430 - rand}`); svg.classList.add("hell"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  add(el("rect", { x: -60, y: -60, width: 780, height: GRAS + 60, fill: "#cdeafc" })); add(el("rect", { x: -60, y: GRAS, width: 780, height: 60, fill: "#8cc36c" }));
  add(el("path", { d: `M${MITTE - 34} ${GRAS}L${MITTE} ${BRETT - 4}L${MITTE + 34} ${GRAS}Z`, fill: "#5d6b7d", stroke: "#33405a", "stroke-width": 3 }));
  const g = add(el("g", { transform: `rotate(${w} ${MITTE} ${BRETT})` })), gadd = e => (g.append(e), e), weg = (e, h) => { if (h) { e.setAttribute("transform", `translate(0 ${-150 * h})`); e.setAttribute("opacity", 1 - h); } return e; };
  gadd(el("rect", { x: MITTE - 278, y: BRETT - 6, width: 556, height: 13, rx: 5, fill: "#d6402b", stroke: "#7d1f12", "stroke-width": 2 })); add(el("circle", { cx: MITTE, cy: BRETT, r: 8, fill: "#f2b705", stroke: "#7a5600", "stroke-width": 2 }));
  const oben = BRETT - 7, b = breit, h = 50, ml = b > 70 ? 248 : 245, mr = b > 70 ? 196 : 200; // breite Pakete: 70 · 181 + 20 · 248 = 90 · 196
  for (let i = 0; i < r; i++) paket(e => gadd(weg(e, i === r - 1 ? hoch : 0)), MITTE + mr + (i % 2 ? 1 : -b - 1), oben - h - Math.floor(i / 2) * (h + 1), b, h, text);
  if (paketL !== null) for (let i = 0; i < 4 - r; i++) paket(add, 648, GRAS - h - i * (h + 1), b, h, text);
  const mehl = (f, x, y) => { f(el("path", { d: `M${x + 6} ${y - 64}Q${x + 55} ${y - 74} ${x + 104} ${y - 64}Q${x + 114} ${y - 33} ${x + 106} ${y - 2}Q${x + 55} ${y + 3} ${x + 4} ${y - 2}Q${x - 4} ${y - 33} ${x + 6} ${y - 64}Z`, fill: "#f4efe3", stroke: "#8f8672", "stroke-width": 3 })); for (const [w, dy, kl] of [["Mehl", 49, ""], ["10 kg", 20, "t-gross"]]) { const t = schrift([x + 55, y - dy], w, kl); t.style.cssText = "font-size:29px;stroke:none"; f(t); } };
  if (sack) mehl(gadd, MITTE + 145, oben - Math.ceil(r / 2) * (h + 1) - 1); else mehl(add, 604, GRAS);
  if (paketL !== null) { // rutscht nach links über die Kante, fällt dann ins Gras
    const u = Math.min(paketL / .45, 1), f = Math.max(0, (paketL - .45) / .55), x = MITTE - ml - b / 2 - 48 * u;
    if (!f) paket(e => gadd(weg(e, hoch)), x, oben - h, b, h, text); else { const y0 = oben - h, x1 = Math.max(x - 30 * f, -52); const p = add(el("g", { transform: `rotate(${-18 * Math.sin(f * Math.PI)} ${x1 + 31} ${y0 + 25 + (GRAS - oben) * f * f})` })); paket(e => p.append(e), x1, y0 + (GRAS - oben) * f * f, b, h, text); }
  }
  const p = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); p.innerHTML = `<g transform="scale(1.1)">${profBild(prof.wie || (prof.bein ? ["steht", { bein1: [prof.bein * 1.5, prof.bein], arm2: [-14, 4], gesicht: w > 2 ? "erschrocken" : "freundlich" }] : w > 5 && prof.x === undefined ? ["steht", { arm: [70, 96], arm2: [-116, -160], gesicht: "erschrocken" }] : "steht"))}</g>`; svg.append(p);
  let [x, y] = [prof.x, prof.y]; if (x === undefined) { const a = w * SCHRAEG, q = [-prof.d, -7]; x = MITTE + q[0] * Math.cos(a) - q[1] * Math.sin(a); y = BRETT + q[0] * Math.sin(a) + q[1] * Math.cos(a) - (prof.hub || 0); }
  p.style.transform = ort(x, y, prof.dreh ?? w * .5);
  if (kg) add(schrift([x + 88, y - 60], "70 kg", "t-gross"));
  if (wolke) { for (const [dx, dy, gr] of [[0, 0, 1], [-70, 12, .8], [66, 8, .85], [-34, -52, .75], [44, -58, .7], [-120, 40, .55], [105, 44, .5]]) add(el("circle", { cx: 530 + dx * (.4 + .6 * wolke), cy: 268 + dy * (.4 + .6 * wolke) - 14 * wolke, r: 62 * gr * wolke, fill: "#fbf3df", stroke: "#c9b98f", "stroke-width": 3, opacity: .9 }));
    if (wolke > .7) { const t = schrift([530, 262], "Mehl"); t.style.cssText = "font-size:40px;fill:#6b4720;stroke:none"; t.setAttribute("opacity", (wolke - .7) / .3); add(t); } }
  svg.setAttribute("aria-label", `Eine Wippe. Links steht Professor Daumen, 70 kg${paketL === null || paketL >= 1 ? ", sein Paket liegt daneben im Gras" : ", neben ihm ein Paket"}. Rechts ${r === 1 ? "liegt 1 Paket" : `liegen ${r} Pakete`}${sack ? " und ein Sack Mehl mit 10 kg" : ""}. ${!w ? "Die Wippe steht gerade." : w > 0 ? "Die rechte Seite ist unten, der Professor ist oben." : "Die linke Seite mit dem Professor ist unten."}`);
}
const zeit = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = ruhig ? 1 : Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
/* Aufprall: beschleunigt nach unten, dann zweimal kleines Nachfedern */
const aufprall = u => u < .55 ? (u / .55) ** 2 : 1 - .16 * Math.abs(Math.sin((u - .55) / .45 * 2 * Math.PI)) * (1 - u) / .45;
/* Denkblase: Wie schwer ist ein Paket? Am Schluss: links ein Paket weg, was muss rechts weg? */
const denkPaket = (g, x, y) => { const p = el("g", { transform: `translate(${x} ${y}) scale(1.3)` }); g.append(p); paket(e => (p.append(e), e), 0, 0, 62, 50, "x"); };
const wieSchwer = g => { denkPaket(g, 172, -114); denkText(g, 322, -82, "=", 84); denkText(g, 474, -82, "? kg", 92, DENKFRAGE); };
const nurMeins = g => { denkText(g, 262, -84, "−", 110, "#b84a00"); denkPaket(g, 324, -114); }; // sein Denkfehler: nur links etwas wegnehmen
const wasRechts = g => { g.append(el("path", { d: "M330 -26L358 18L302 18Z", fill: "#5d6b7d" }), el("rect", { x: 120, y: -36, width: 420, height: 11, rx: 5, fill: "#d6402b" })); denkText(g, 146, -74, "−", 84); denkPaket(g, 190, -106); denkText(g, 412, -74, "−", 84); denkText(g, 482, -86, "?", 104, DENKFRAGE); };
async function szeneWippe(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = '<svg role="img"></svg>'; const svg = ziel.firstChild, letzt = "„Und wie komme ich jetzt wieder herunter?“", LINKS = { d: 187 };
  const bild = o => { wippe(svg, { oben: -206, ...o }); svg.prepend(el("rect", { x: -60, y: -206, width: 780, height: 200, fill: "#cdeafc" })); svg.setAttribute("aria-label", "Eine Wippe steht gerade. Links stehen Professor Daumen, 70 kg, und ein Paket x. Rechts liegen 4 Pakete x und ein Sack Mehl mit 10 kg. In seiner Denkblase ist ein Paket: Wie viele kg? Dann denkt er: mein Paket weg. Er schiebt sein Paket von der Wippe. Jetzt kippt sie, die rechte Seite ist unten, der Professor ist oben. In der Denkblase ist eine gerade Wippe, links minus ein Paket, rechts minus Fragezeichen."); };
  const frage = () => denkBlase(svg, { x: 6, y: -200, b: 650, h: 250, kopf: [196, 104] }, wasRechts), ende = { w: KIPP, paketL: 1 };
  if (ruhig) { bild(ende); frage(); sag(letzt); return fertig(); }
  bild({ prof: { ...LINKS, wie: ["steht", { arm: [40, 150] }] } }); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, { x: 6, y: -200, b: 650, h: 236, kopf: [186, 146] }, wieSchwer, nurMeins); if (alt()) return;
  bild({}); sag("„Meins hier stört. Weg damit!“"); await warte(700); if (alt()) return;
  await zeit(260, u => bild({ prof: { d: 187, bein: 24 * u, dreh: 3 * u } }), alt); if (alt()) return;
  await zeit(420, u => bild({ paketL: .45 * u * u, prof: { d: 187, bein: 24 + 26 * u, dreh: 3 } }), alt); if (alt()) return;
  // Das Paket fällt, seine Seite wird leichter: Er schießt nach oben
  await zeit(900, u => { const w = KIPP * aufprall(Math.max(0, (u - .12) / .88)); bild({ w, paketL: .45 + .55 * Math.min(u * 1.7, 1), prof: { d: 187, bein: 50 * (1 - Math.min(u * 2, 1)), dreh: 3 + 12 * Math.sin(u * Math.PI), hub: 26 * Math.sin(Math.min(Math.max((u - .5) / .4, 0), 1) * Math.PI) } }); }, alt); if (alt()) return;
  sag("„Huch!“"); await zeit(1400, u => bild({ ...ende, prof: { d: 187, dreh: 7 + 13 * Math.sin(u * 16) * (1 - u) } }), alt); if (alt()) return;
  bild(ende); sag(letzt); await warte(500); if (alt()) return;
  await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}
/* Schluss: Er steigt ab, links fehlen 70 kg, rechts nicht. Der Mehlsack staubt */
let endeLauf = 0;
async function szeneEndeWippe() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight; ziel.innerHTML = '<svg role="img"></svg>'; const svg = ziel.firstChild, spruch = "„Links fehlen jetzt meine 70 kg. Rechts hätten auch 70 kg wegmüssen!“";
  const o = { text: "20 kg", breit: 80, paketL: 0, prof: { d: 181 }, kg: false }, schluss = u => wippe(svg, { ...o, w: KIPP, prof: { x: -8, y: GRAS + 14, dreh: 0, wie: "verlegen" }, wolke: u }); blase.hidden = true;
  if (!ruhig) {
    wippe(svg, o); await warte(1300); if (alt()) return;
    const a = [MITTE - 181, BRETT - 7], z = [-8, GRAS + 14];
    await zeit(750, u => wippe(svg, { ...o, w: KIPP * aufprall(Math.max(0, (u - .15) / .85)), prof: { x: a[0] + (z[0] - a[0]) * u, y: a[1] + (z[1] - a[1]) * u - 260 * u * (1 - u), dreh: -10 * Math.sin(u * Math.PI), wie: ["steht", { arm: [110, 140], arm2: [-110, -140], bein1: [50, -10], bein2: [10, -50, -20] }] }, wolke: Math.max(0, (u - .65) * 1.4) }), alt); if (alt()) return;
    await zeit(900, u => schluss(.5 + .5 * weich(u, 0, 1)), alt); if (alt()) return;
  }
  schluss(1); blase.textContent = spruch; blase.hidden = false;
}

/* ---------- 1 Auf beiden Seiten ---------- */
const W1 = $("b-wippe-1"); let schief = KIPP, wLauf = 0;
function wippeStell(o, ziel) { // von der letzten Lage in die neue
  const von = schief, lauf = ++wLauf; schief = ziel; if (ruhig || von === ziel) return wippe(W1, { oben: -50, ...o, w: ziel });
  zeit(800, u => { const f = ziel ? aufprall(u) : weich(u, 0, 1); wippe(W1, { oben: -50, ...o, w: von + (ziel - von) * f }); }, () => lauf !== wLauf);
}
wippe(W1, { oben: -50, w: KIPP, paketL: 1 });
{ const G = [["Den Sack Mehl", { r: 4, sack: false }, KIPP, "Die rechte Seite bleibt unten: Der Sack ist leichter als das Paket, das links fehlt. Was ist sicher genauso schwer wie dieses Paket?"],
    ["1 Paket", { r: 3 }, 0, "Links ist 1 Paket weg, rechts jetzt auch. Alle Pakete sind gleich schwer, also steht die Wippe wieder gerade. Dafür musst du nicht wissen, wie schwer ein Paket ist. Das rechnest du am Ende aus."],
    ["2 Pakete", { r: 2 }, -KIPP, "Jetzt ist rechts mehr weg als links. Der Professor saust nach unten. Links fehlt nur 1 Paket."]];
  let zu = false;
  G.forEach(([t, o, w, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; $("griffe").append(b);
    b.onclick = () => { if (zu) return; const m = $("griffe-text"), gut = !w; $("wippe-1").querySelector(".rahmen").classList.add("klebt"); wippeStell({ paketL: 1, ...o }, w); m.className = "nur-stab antwort " + (gut ? "ok" : "hinweis"); m.innerHTML = `<p>${gut ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`;
      if (gut) { zu = true; b.style.borderColor = "var(--gut)"; geloest($("griffe"), m); } inSicht(m); }; });
}
beimZeigen["wippe-1"] = einmal(filmBuehne($("wippe-1"), szeneWippe));

const V = { l: { x: 5, k: 1 }, r: { x: 2, k: 13 }, gleichung: ["5x + 1", "2x + 13"] }, V2 = { l: { x: 3, k: 1 }, r: { k: 13 }, gleichung: ["3x + 1", "13"] };
folge($("a-weg"), [
  { frage: "Du nimmst auf beiden Seiten gleich viele Pakete weg, bis rechts keins mehr steht. Wie viele Pakete bleiben links?", einheit: "Pakete", wert: 3, ok: "Rechts gehen 2 Pakete weg, also auch links 2. Von 5 bleiben 3.",
    fehler: [{ wert: 5, text: "Du hast nur rechts Pakete weggenommen. Dann kippt die Waage. Links müssen gleich viele weg." }, { wert: 2, text: "2 Pakete gehen auf jeder Seite weg. Gefragt ist, wie viele links übrig bleiben." }, { wert: 7, text: "Du hast die 2 Pakete von rechts links dazugestellt. Dann wird links schwerer und rechts leichter." }, { wert: 0, text: "Rechts stehen nur 2 Pakete. Nimmst du links alle 5 weg, kippt die Waage." }],
    sonst: "Rechts nimmst du 2 Pakete weg. Was tust du links, damit die Waage gerade bleibt?", hilfen: ["Rechts stehen 2 Pakete. Die sollen weg.", "Links nimmst du auch 2 Pakete weg.", "5 − 2 = 3."] },
  { frage: "Hinter den Strich | schreibst du, was du auf beiden Seiten tust. Was gehört hier hin: 5x + 1 = 2x + 13&nbsp;&nbsp;|&nbsp;?", antworten: [
    ["− 2", false, "− 2 heißt: 2 kg weg. Du hast aber 2 Pakete weggenommen, und jedes wiegt x kg."],
    ["− 2x", true, "2 Pakete sind 2x. Links bleibt 5x − 2x = 3x, rechts bleibt nur die 13. Ab 3x + 1 = 13 rechnest du weiter wie immer: 3x = 12, also x = 4."],
    ["+ 2x", false, "Das heißt: auf beiden Seiten 2 Pakete dazu. Dann stehen links 7 und rechts 4. Du willst sie aber loswerden."]] }],
  { zeig: i => i === 0 ? zeichneWaage($("b-weg"), { ...V, text: "x" }) : i === 1 ? paketeWeg($("b-weg"), V, V2) : paketeWeg($("b-weg"), V, V2, " − 2x") });

/* ---------- 2 Klammern ---------- */
/* Streifen: x als lila Streifen, 1 als blaues Kästchen. u: so weit ist 2x schon nach links zu 3x gerutscht. */
function streifen(svg, u) {
  svg.setAttribute("viewBox", "0 0 720 190"); svg.replaceChildren(); const add = e => (svg.append(e), e), X = 86, E = 30, y = 40, h = 44, x0 = 24;
  const st = (x, yy) => { add(el("rect", { x, y: yy, width: X, height: h, fill: LILA, "fill-opacity": .22, stroke: LILA, "stroke-width": 3 })); add(schrift([x + X / 2, yy + h / 2 + 1], "x", "t-z")); };
  for (let i = 0; i < 3; i++) st(x0 + i * X, y);
  const kx = x0 + 3 * X + 2 * X * u; for (let i = 0; i < 4; i++) add(el("rect", { x: kx + i * E, y, width: E, height: h, fill: BLOCK, stroke: "#123f70", "stroke-width": 2 }));
  const zx = x0 + 3 * X + 4 * E * (1 - u); for (let i = 0; i < 2; i++) st(zx + i * X, y - (u > 0 && u < 1 ? 34 * Math.sin(u * Math.PI) : 0));
  const kl = (a, b, t, op = 1) => { const g = add(el("g", { opacity: op })); g.append(el("path", { d: `M${a + 5} 98v12H${b - 5}v-12`, fill: "none", stroke: "var(--leise)", "stroke-width": 3 }), gl([(a + b) / 2, 142], t)); };
  if (u < 1) { kl(x0, x0 + 3 * X, "3x", 1 - u); kl(x0 + 3 * X, x0 + 3 * X + 4 * E, "4", 1 - u); kl(x0 + 3 * X + 4 * E, x0 + 5 * X + 4 * E, "2x", 1 - u); }
  if (u > .6) { const o = (u - .6) / .4; kl(x0, x0 + 5 * X, "5x", o); kl(x0 + 5 * X, x0 + 5 * X + 4 * E, "4", o); }
  svg.setAttribute("aria-label", u < 1 ? "Hintereinander liegen drei Streifen mit der Länge x, vier Kästchen mit der Länge 1 und noch zwei Streifen mit der Länge x." : "Fünf Streifen mit der Länge x liegen nebeneinander, dahinter vier Kästchen mit der Länge 1.");
}
folge($("a-gleich"), [{ frage: "Wie schreibst du 3x + 4 + 2x kürzer?", antworten: [
  ["9x", false, "Dafür müsste jedes blaue Kästchen so lang sein wie x. Probier es mit x = 10: 30 + 4 + 20 = 54, aber 9 · 10 = 90."],
  ["5x + 4", true, "x-Streifen gehören zu x-Streifen: 3x + 2x = 5x. Die 4 Kästchen sind etwas anderes und bleiben extra. Kürzer geht es nicht."],
  ["6x + 4", false, "Du hast 3 mal 2 gerechnet. Die Streifen liegen aber hintereinander, also zählst du sie zusammen: 3 + 2."]] }],
  { zeig: i => i ? bewegung($("b-gleich"), 1900, t => streifen($("b-gleich"), weich(t, 400, 1300)), 90) : streifen($("b-gleich"), 0) });

/* Drei Tüten: Der Inhalt wandert sortiert in eine Reihe */
function dreiTueten(svg, t) {
  svg.setAttribute("viewBox", "0 0 720 350"); svg.replaceChildren(); const add = e => (svg.append(e), e), my = 128, fx = [20, 230, 440], b = 140, leer = t >= 0;
  fx.forEach(x => { tuete(add, x, my, 2, leer ? null : "x", b); add(gl([x + b / 2, 162], "x + 2", "middle", 36)); });
  if (!leer) { add(gl([360, 270], "zusammen ?")); return svg.setAttribute("aria-label", "Drei gleiche Tüten. In jeder sind ein Paket mit x kg und 2 Blöcke mit je 1 kg. Gefragt ist, was alles zusammen ist."); }
  fx.forEach((x, i) => {
    const u = weich(t, 300 + i * 350, 900), a = [x + 11, my - 60], z = [108 + i * 62, 222]; paket(add, a[0] + (z[0] - a[0]) * u, a[1] + (z[1] - a[1]) * u, 56, 50);
    for (let j = 0; j < 2; j++) { const v = weich(t, 1700 + i * 350 + j * 120, 900), p = [x + b - 38, my - 32 - j * 25], q = [402 + (i * 2 + j) * 29, 250]; block(add, p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v); }
  });
  const o = [weich(t, 1500, 400), weich(t, 3500, 400)]; const e = [gl([200, 314], "3x"), gl([345, 314], "+"), gl([489, 314], "6")]; e[0].setAttribute("opacity", o[0]); e[1].setAttribute("opacity", o[1]); e[2].setAttribute("opacity", o[1]); e.forEach(add);
  svg.setAttribute("aria-label", "Der Inhalt der drei Tüten liegt sortiert da: 3 Pakete, also 3x, und 6 Blöcke.");
}
folge($("a-tueten"), [{ frage: "Wie viel kg wiegt der Inhalt von allen drei Tüten zusammen?", antworten: [
  ["3x + 2", false, "Die 2 Blöcke liegen in jeder Tüte, nicht nur in einer. Zähl alle Blöcke."],
  ["x + 6", false, "Du hast nur die Blöcke mal 3 genommen. In jeder Tüte ist aber auch ein Paket."],
  ["3x + 6", true, "3 Pakete sind 3x, und 3 mal 2 Blöcke sind 6. Also ist 3 · (x + 2) = 3x + 6."]] }],
  { zeig: i => i ? bewegung($("b-tueten"), 4100, t => dreiTueten($("b-tueten"), t), 90) : dreiTueten($("b-tueten"), -1) });

/* Bögen von der Zahl vor der Klammer zu jedem Glied. s: gelöste Schritte (0 bis 2), t: Zeit seit dem letzten */
function boegen(svg, s, t = 1e6) {
  svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e), y = 130, xs = { a: 170, m: 215, k: 256, b: 316, p: 400, c: 482, z: 522 };
  for (const [k, w] of [["a", "4"], ["m", "·"], ["k", "("], ["b", "2x"], ["p", "+"], ["c", "3"], ["z", ")"]]) add(gl([xs[k], y], w, "middle", 58));
  const bogen = (nach, hoch, f, u, text) => { const L = Math.PI * 200, d = `M${xs.a} 96Q${(xs.a + nach) / 2} ${96 - hoch} ${nach} 96`; const e = add(el("path", { d, fill: "none", stroke: f, "stroke-width": 5, "stroke-dasharray": L, "stroke-dashoffset": L * (1 - u) })); if (u === 1) { e.setAttribute("stroke-dasharray", "none"); const v = Math.atan2(hoch, (nach - xs.a) / 2), q = w => `M${nach} 96L${nach - 18 * Math.cos(v + w)} ${96 - 18 * Math.sin(v + w)}`; add(el("path", { d: q(.5) + q(-.5), stroke: f, "stroke-width": 5, "stroke-linecap": "round" })); } };
  const teil = (x, w, f, da, dran) => { const h = 62, b = 100; if (!da) add(el("rect", { x: x - b / 2, y: 246 - h / 2, width: b, height: h, rx: 8, fill: "none", stroke: dran ? "var(--klein)" : "var(--leise)", "stroke-width": dran ? 4 : 3, "stroke-dasharray": "8 8" })); if (da || dran) { const e = gl([x, 247], da ? w : "?", "middle", 54); if (da) nameFliegt(e, da === 1 ? t : 1e6, 900, [x, y]); add(e); } };
  bogen(xs.b, 70, LILA, s > 0 ? (s === 1 ? weich(t, 200, 700) : 1) : 0); bogen(xs.c, 140, BLAU, s > 1 ? weich(t, 200, 700) : 0);
  add(gl([215, 247], "=", "middle", 58)); teil(316, "8x", LILA, s === 1 ? 1 : s > 1 ? 2 : 0, s === 0); add(gl([400, 247], "+", "middle", 58)); teil(482, "12", BLAU, s > 1 ? 1 : 0, s === 1);
  svg.setAttribute("aria-label", `4 mal Klammer auf 2x plus 3 Klammer zu, gleich ${s ? "8x" : "Fragezeichen"} plus ${s > 1 ? "12" : s ? "Fragezeichen" : "noch leer"}`);
}
folge($("a-jedes"), [
  { frage: "4 mal 2x: Wie viele x sind das?", einheit: "x", wert: 8, ok: "4 · 2x = 8x.", fehler: [{ wert: 6, text: "Du hast 4 + 2 gerechnet. Vor der Klammer steht mal." }, { wert: 2, text: "2x stehen in der Klammer. Du hast sie 4-mal." }], sonst: "Du hast 4-mal 2x. Wie viele x sind das zusammen?", hilfen: ["2x + 2x + 2x + 2x: So oft stehen die 2x da.", "4 · 2 = 8, also 8x."] },
  { frage: "Welche Zahl kommt hinter das Plus?", wert: 12, ok: "4 · 3 = 12. Also ist 4 · (2x + 3) = 8x + 12. Beide Glieder werden mit 4 malgenommen.", fehler: [{ wert: 3, text: "Die 3 steht auch in der Klammer. Darum wird sie auch mit 4 malgenommen. Das wird am häufigsten vergessen." }, { wert: 7, text: "Du hast 4 + 3 gerechnet. Vor der Klammer steht mal." }], sonst: "Auch das zweite Glied wird mit 4 malgenommen.", hilfen: ["In der Klammer steht als zweites Glied die 3.", "4 · 3 = 12."] }],
  { zeig: i => i ? bewegung($("b-jedes"), 1900, t => boegen($("b-jedes"), i, t)) : boegen($("b-jedes"), 0) });

/* Geldstreifen: oben 20 €, darunter der Preis mit Gutschein-Stück, darunter der Rest. t < 0: Frage. */
function geld(svg, { preis, voll, rest, ort: wo }, t = -1) {
  svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e), x0 = 30, m = 26, B = 12 * m, G = 3 * m, h = 50;
  const balken = (x, y, b, f, text, kl, art = {}) => { add(el("rect", { x, y, width: b, height: h, fill: f, "fill-opacity": .25, stroke: f, "stroke-width": 3, ...art })); if (text) add(gl([x + b / 2, y + h / 2 + 1], text, "middle", 34)); };
  balken(x0, 8, 20 * m, BLAU, "20 €"); add(el("rect", { x: x0, y: 116, width: B, height: h, fill: LILA, "fill-opacity": .2, stroke: LILA, "stroke-width": 3 }));
  add(gl([x0 + B / 2, 84], preis, "middle", 34)); add(el("path", { d: `M${x0 + 2} 112v-9H${x0 + B - 2}v9`, fill: "none", stroke: "var(--leise)", "stroke-width": 3 })); add(el("rect", { x: x0 + B - G, y: 116, width: G, height: h, fill: "var(--papier)", stroke: LILA, "stroke-width": 3, "stroke-dasharray": "7 6" })); if (t < 900) add(gl([x0 + B - G / 2, 142], "3 €", "middle", 34));
  add(schrift([x0 + B + 14, 142], "Gutschein", "t-klein", "start"));
  if (t < 0) { add(el("rect", { x: x0 + B - G, y: 194, width: 8 * m + G, height: h, fill: "none", stroke: "var(--klein)", "stroke-width": 4, "stroke-dasharray": "9 8" })); add(gl([x0 + B - G + (8 * m + G) / 2, 220], "?")); add(schrift([x0 + B - G - 16, 220], "bleibt dir", "", "end")); }
  else {
    const a = weich(t, 200, 500), v = weich(t, 1300, 900), g = add(el("g", { opacity: a })), r = el("rect", { x: x0 + B, y: 194, width: 8 * m, height: h, fill: "var(--gut)", "fill-opacity": .22, stroke: "var(--gut)", "stroke-width": 3 }); g.append(r, gl([x0 + B + 4 * m, 220], voll, "middle", 34));
    const plus = add(el("rect", { x: x0 + B - G, y: 116 + 78 * v, width: G, height: h, fill: "var(--gut)", "fill-opacity": .22, stroke: "var(--gut)", "stroke-width": 3 })); add(gl([x0 + B - G / 2, 142 + 78 * v], v ? "+ 3" : "3 €", "middle", 34));
    add(schrift([x0 + B - G - 16, 220], "bleibt dir", "", "end")); rest.forEach((s, i) => { if (!s) return; const e = add(gl([wo[i], 292], s, "middle", 42)); if (i === 1) nameFliegt(e, t, 2900, [x0 + B + 4 * m, 220], [r]); else if (i === 2) nameFliegt(e, t, 4100, [x0 + B - G / 2, 220], [plus]); else e.setAttribute("opacity", weich(t, i ? 5200 : 2300, 400)); });
  }
  svg.setAttribute("aria-label", `Oben ein Streifen für 20 €. Darunter der Preis vom Shirt, davon sind 3 € mit dem Gutschein geschenkt. ${t < 0 ? "Gefragt ist, wie viel Geld übrig bleibt." : `Übrig bleibt: ${rest.join(" ")}.`}`);
}
const G12 = { preis: "Shirt 12 €", voll: "20 − 12", rest: ["", "20 − 12", "+ 3", "= 11"], ort: [0, 210, 330, 425] }, GX = { preis: "Shirt x €", voll: "20 − x", rest: ["20 − (x − 3) =", "20 − x", "+ 3", ""], ort: [195, 415, 520, 0] };
folge($("a-geld"), [{ frage: "Wie viel Geld bleibt dir?", einheit: "€", wert: 11, ok: "Du zahlst 12 − 3 = 9 €, also bleiben 20 − (12 − 3) = 11 €. Das geht auch anders: Zahl die vollen 12 € und bekomm 3 € zurück: 20 − 12 + 3 = 11. Der Rabatt kommt bei dir wieder dazu.",
  fehler: [{ wert: 5, text: "Du hast 20 − 12 − 3 gerechnet. Dann hättest du für den Gutschein noch 3 € bezahlt. Er macht das Shirt aber billiger." }, { wert: 8, text: "So viel bleibt ohne Gutschein. Mit Gutschein zahlst du 3 € weniger." }, { wert: 9, text: "9 € kostet das Shirt mit Gutschein. Wie viel bleibt dir von den 20 €?" }],
  sonst: "Rechne zuerst aus, was du bezahlst. Zieh das von 20 € ab.", hilfen: ["Mit Gutschein kostet das Shirt 12 − 3 = 9 €.", "20 − 9 = 11."] }], { zeig: i => i ? bewegung($("b-geld"), 5800, t => geld($("b-geld"), G12, t), 90) : geld($("b-geld"), G12) });
folge($("a-geld-x"), [{ frage: "Welche Zeile sagt dasselbe wie 20 − (x − 3)?", antworten: [
  ["20 − x − 3", false, "Hier ziehst du den Preis ab und dann noch einmal 3 €. Du würdest für den Gutschein bezahlen."],
  ["20 − x + 3", true, "Zahlst du den vollen Preis x, bleibt das große grüne Stück: 20 − x. Dazu kommt das kleine grüne Stück: + 3, denn 3 € bekommst du zurück. Aus − 3 in der Klammer wird + 3."],
  ["20 + x − 3", false, "Hier hättest du nach dem Kauf mehr Geld, je teurer das Shirt ist. Den Preis musst du abziehen."]] }],
  { zeig: i => i ? bewegung($("b-geld-x"), 5800, t => geld($("b-geld-x"), GX, t), 90) : geld($("b-geld-x"), GX) });

/* Vorzeichen in der Klammer: vorher und nachher untereinander */
function vorzeichen(svg, t = -1) {
  svg.setAttribute("viewBox", "0 0 720 270"); svg.replaceChildren(); const add = e => (svg.append(e), e), gr = 58, x = [130, 214, 266, 330, 412, 482, 522], da = t >= 0;
  [["9x", 0], ["−", 1], ["(", 2], ["2x", 3], ["+", 4], ["4", 5], [")", 6]].forEach(([w, i]) => add(gl([x[i], 66], w, "middle", gr)));
  add(gl([x[0], 200], "9x", "middle", gr)); add(gl([x[3], 200], "2x", "middle", gr)); add(gl([x[5], 200], "4", "middle", gr));
  for (const [i, ab, von] of [[1, 300, [x[1], 66]], [4, 1300, [x[1], 66]]]) {
    if (!da) { add(el("rect", { x: x[i] - 27, y: 170, width: 54, height: 60, rx: 8, fill: "none", stroke: "var(--klein)", "stroke-width": 4, "stroke-dasharray": "8 7" })); add(gl([x[i], 201], "?", "middle", 46)); }
    else { const e = gl([x[i], 200], "−", "middle", gr); e.style.fill = "var(--klein)"; nameFliegt(e, t, ab, von); add(e); }
  }
  svg.setAttribute("aria-label", da ? "9x minus Klammer auf 2x plus 4 Klammer zu. Darunter: 9x minus 2x minus 4." : "9x minus Klammer auf 2x plus 4 Klammer zu. Darunter: 9x, 2x und 4, die zwei Vorzeichen fehlen.");
}
folge($("a-minus"), [{ frage: "Welche Vorzeichen gehören in die Kästchen? 9x − (2x + 4) ist dasselbe wie …", antworten: [
  ["9x − 2x + 4", false, "Hier ziehst du nur 2x ab und zählst 4 dazu. In der Klammer stehen aber 2x und 4 zusammen, beides soll weg."],
  ["9x + 2x − 4", false, "Das Minus vor der Klammer zieht auch 2x ab. Hier kämen 2x dazu."],
  ["9x − 2x − 4", true, "Du ziehst die ganze Klammer ab, also 2x und auch die 4. Aus + 4 wird − 4. Zusammengefasst: 7x − 4."]] }],
  { zeig: i => i ? bewegung($("b-minus"), 2400, t => vorzeichen($("b-minus"), t)) : vorzeichen($("b-minus")) });

/* Zahl und Minus vor der Klammer: Zeile für Zeile, linksbündig */
function terme(svg, zeilen, neu = zeilen.length, t = 1e6) {
  svg.setAttribute("viewBox", "0 0 720 250"); svg.replaceChildren();
  zeilen.forEach((z, i) => { const e = gl([170, 48 + i * 76], z, "start", 52); if (i >= neu) e.setAttribute("opacity", weich(t, 300 + (i - neu) * 900, 600)); svg.append(e); });
  svg.setAttribute("aria-label", zeilen.join(", darunter: ").replace(/\?/g, "Fragezeichen"));
}
folge($("a-malminus"), [
  { frage: "Nimm nur mit der 2 mal: 2 · (x − 3) = 2x − ?", wert: 6, ok: "2 · 3 = 6. Die Klammer bleibt noch stehen, denn das Minus davor gilt für alles darin.", fehler: [{ wert: 3, text: "Die 3 steht auch in der Klammer. Sie wird auch mit 2 malgenommen." }, { wert: 5, text: "Du hast 2 + 3 gerechnet. Vor der Klammer steht mal." }], sonst: "Die 2 wird mit jedem Glied in der Klammer malgenommen.", hilfen: ["Das zweite Glied in der Klammer ist 3.", "2 · 3 = 6."] },
  { frage: "Welche Zeile sagt dasselbe wie 40 − (2x − 6)?", antworten: [
    ["40 − 2x − 6", false, "Nur das erste Vorzeichen ist umgedreht. Der Gutschein würde dich hier 6 € kosten."],
    ["40 − 2x + 6", true, "Beide Vorzeichen in der Klammer drehen sich um. Der Rabatt von 2 · 3 = 6 € kommt bei dir wieder dazu. Zusammengefasst: 46 − 2x."],
    ["40 + 2x − 6", false, "Hier hättest du mehr Geld, je teurer die Shirts sind. Auch vor 2x dreht sich das Vorzeichen um."]] }],
  { zeig: i => { const svg = $("b-malminus"), Z = ["40 − 2 · (x − 3)", "40 − (2x − 6)", "40 − 2x + 6"]; if (i < 2) terme(svg, i ? [Z[0], Z[1], "?"] : [Z[0], "40 − (2x − ?)"]); else bewegung(svg, 1100, t => terme(svg, Z, 2, t)); } });

/* ---------- 3 Der Ablauf ---------- */
{ const svg = $("b-heft"), S = ["Klammern weg", "zusammenfassen", "x nur auf einer Seite", "Zahl beim x weg", "teilen", "Probe"]; svg.setAttribute("viewBox", "0 0 720 400"); svg.setAttribute("aria-label", "Der Ablauf: " + S.map((s, i) => `${i + 1} ${s}`).join(", "));
  svg.append(linie([90, 40], [90, 360], { stroke: "var(--linie)", "stroke-width": 6 })); S.forEach((s, i) => { const y = 40 + i * 64; svg.append(el("circle", { cx: 90, cy: y, r: 25, fill: "var(--papier)", stroke: BLAU, "stroke-width": 4 }), schrift([90, y + 2], String(i + 1), "t-gross"), schrift([136, y + 1], s, "", "start")); }); }
$("heft-1").innerHTML = heftSchritte([
  ["<strong>Klammern weg:</strong> 3 · x = 3x und 3 · 2 = 6.", "3x + 6 + x = 2x + 14"],
  ["<strong>Zusammenfassen:</strong> 3x + x = 4x. Hinter dem Strich steht, was du als Nächstes auf beiden Seiten tust: 2x wegnehmen.", "4x + 6 = 2x + 14" + um("− 2x")],
  ["<strong>x auf eine Seite:</strong> 4x − 2x = 2x. Rechts bleibt 14. Als Nächstes kommt links die 6 weg.", "2x + 6 = 14" + um("− 6")],
  ["<strong>Zahl neben dem x weg:</strong> Nimm auf beiden Seiten 6 weg: 14 − 6 = 8. 2x heißt 2 mal x, also teilst du als Nächstes durch 2.", "2x = 8" + um(": 2")],
  ["<strong>Teilen:</strong> 8 : 2 = 4.", "x = 4"],
  ["<strong>Probe:</strong> Setz 4 in die Aufgabe ganz oben ein, dann findest du auch Fehler beim Auflösen der Klammer. Oben die linke Seite, darunter die rechte. Beide Male kommt 22 heraus, also stimmt x = 4.", "3 · (4 + 2) + 4 = 22<br>2 · 4 + 14 = 22"]]);

{ const svg = $("b-selbst"), A = ["4 · (x + 3) + 2x", "3x + 27"], o = { platz: 6, ist: 420, gr: 40 };
  const Z = [A, ["4x + 12 + 2x", "3x + 27"], ["6x + 12", "3x + 27", "− 3x"], ["3x + 12", "27", "− 12"], ["3x", "15", ": 3"], ["x", "5"]];
  const B = [[A, ["4x + ? + 2x", "3x + 27"]], [...Z.slice(0, 2), ["?x + 12", "3x + 27"]], [...Z.slice(0, 3), ["?x + 12", "27"]], [...Z.slice(0, 4), ["x", "?"]]];
  folge($("a-selbst"), [
    { frage: "Löse die Klammer auf: 4 · (x + 3) = 4x + ?", wert: 12, ok: "4 · 3 = 12.", fehler: [{ wert: 3, text: "Die 3 steht auch in der Klammer. Sie wird auch mit 4 malgenommen." }, { wert: 7, text: "Du hast 4 + 3 gerechnet. Vor der Klammer steht mal." }], sonst: "Die 4 vor der Klammer wird mit x und auch mit 3 malgenommen.", hilfen: ["Das zweite Glied in der Klammer ist 3.", "4 · 3 = 12."] },
    { frage: "Fass links zusammen. Wie viele x sind 4x + 2x?", einheit: "x", wert: 6, ok: "4x + 2x = 6x. Die 12 bleibt extra.", fehler: [{ wert: 18, text: "Die 12 ist eine Zahl ohne x. Zähl nur 4x und 2x zusammen." }, { wert: 8, text: "Du hast malgenommen. Zwischen den beiden steht aber plus." }], sonst: "Zähl nur die Glieder mit x zusammen.", hilfen: ["Links stehen 4x und 2x.", "4 + 2 = 6."] },
    { frage: "Auf beiden Seiten 3x weg. Wie viele x bleiben links?", einheit: "x", wert: 3, ok: "6x − 3x = 3x. Rechts bleibt 27.", fehler: [{ wert: 9, text: "Du hast 3x dazugezählt. Rechts sollen die 3x weg, also links auch wegnehmen." }, { wert: 6, text: "Links nimmst du auch 3x weg, nicht nur rechts." }], sonst: "Links stehen 6x, davon nimmst du 3x weg.", hilfen: ["Links stehen 6x.", "6 − 3 = 3."] },
    { frage: "Jetzt gilt 3x + 12 = 27. Wie groß ist x?", wert: 5, ok: "27 − 12 = 15 und 15 : 3 = 5. Probe in der ersten Zeile: 4 · (5 + 3) + 2 · 5 = 42 und 3 · 5 + 27 = 42.", fehler: [{ wert: 15, text: "15 ist 3x. Es fehlt noch das Teilen." }, { wert: 13, text: "Du hast die 12 rechts dazugezählt. Links nimmst du sie weg, also auch rechts wegnehmen." }, { wert: 39, text: "Du hast die 12 rechts dazugezählt. Nimm sie auf beiden Seiten weg." }, { wert: 9, text: "Du hast 27 : 3 gerechnet. Bring zuerst die 12 weg." }], sonst: "Bring zuerst die 12 weg, dann teile.", hilfen: ["Auf beiden Seiten 12 weg: 3x = 15.", "15 : 3 = 5."] }],
    { ende: 5, zeig: i => i < 4 ? blatt(svg, B[i], o) : blattWeiter(svg, Z, 4, o) }); }

/* Zwei Wege nebeneinander */
function zweiWege(svg, t) {
  svg.setAttribute("viewBox", "0 0 720 400"); svg.replaceChildren(); svg.closest(".rahmen").classList.add("papier"); const add = e => (svg.append(e), e), gr = 34;
  add(gl([360, 40], "2x + 11 = 5x + 2")); add(linie([360, 84], [360, 326], { stroke: "var(--leise)", "stroke-width": 2 }));
  [[180, "| − 2x", ["11 = 3x + 2", "9 = 3x", "3 = x"], 300], [540, "| − 5x", ["−3x + 11 = 2", "−3x = −9", "x = 3"], 2800]].forEach(([x, u, z, ab]) => {
    const k = add(schrift([x, 104], u, "t-klein")); k.style.fontSize = gr + "px"; k.setAttribute("opacity", weich(t, ab, 400)); z.forEach((s, i) => { const e = add(gl([x, 168 + i * 60], s, "middle", 38)); e.setAttribute("opacity", weich(t, ab + 500 + i * 600, 400)); }); });
  const e = add(schrift([360, 366], "beide Male x = 3", "")); e.setAttribute("opacity", weich(t, 5300, 400));
  svg.setAttribute("aria-label", "2x + 11 = 5x + 2. Erster Weg, minus 2x: 11 = 3x + 2, 9 = 3x, 3 = x. Zweiter Weg, minus 5x: −3x + 11 = 2, −3x = −9, x = 3.");
}
folge($("a-seite"), [{ frage: "Nach welchem Schritt steht x nur noch auf einer Seite der Gleichung und hat dort kein Minus davor?", antworten: [
  ["| − 5x", false, "Das ist erlaubt, und x verschwindet rechts. Links steht dann aber 2x − 5x = −3x, also ein Minus vor dem x."],
  ["| − 2x", true, "Rechts bleibt 5x − 2x = 3x, ohne Minus. Der andere Weg führt auch zu x = 3, nur mit Minuszeichen. Tipp: Nimm auf beiden Seiten die kleinere Anzahl x weg. Und 3 = x heißt dasselbe wie x = 3."],
  ["| + 2x", false, "Dann stehen links 4x und rechts 7x. x steht immer noch auf beiden Seiten."]] }],
  { zeig: i => i ? bewegung($("b-seite"), 5900, t => zweiWege($("b-seite"), t)) : blatt($("b-seite"), [["2x + 11", "5x + 2", "?"]]) });

function einZug(id, zeilen, a, o) { // eine Gleichung, eine Eingabe, danach wächst die ganze Rechnung
  const svg = $("b-" + id), start = [zeilen[0].slice(0, 2), ["x", "?"]]; folge($("a-" + id), [{ frage: "Wie groß ist x?", ...a }], { zeig: i => i ? blattWeiter(svg, zeilen, 1, o) : blatt(svg, start, { platz: zeilen.length, ...o }) });
}
einZug("negativ", loesung(4, 9, 2, 3), { wert: -3, ok: "2x = 3 − 9 = −6, geteilt durch 2 ist −3. Probe: 4 · (−3) + 9 = −3 und 2 · (−3) + 3 = −3.",
  fehler: [{ wert: 3, text: "Fast. Prüf das Vorzeichen: 3 − 9 ist kleiner als 0." }, { wert: 6, text: "Du hast die 9 rechts dazugezählt. Links nimmst du sie weg, also auch rechts wegnehmen." }, { wert: -6, text: "−6 ist 2x. Es fehlt noch das Teilen." }, { wert: -1, text: "Du hast 4x und 2x zusammengezählt. Nimm auf beiden Seiten 2x weg." }, { wert: 2, text: "Zwei Vorzeichen sind vertauscht: 2x und 9 müssen auf beiden Seiten weg, nicht dazu." }],
  sonst: "Nimm zuerst auf beiden Seiten 2x weg, danach 9.", hilfen: ["Auf beiden Seiten 2x weg: 2x + 9 = 3.", "Auf beiden Seiten 9 weg: 3 − 9 = −6. Also 2x = −6.", "−6 : 2 = −3."] });
{ const z = loesung(5, 1, 1, 4); z[z.length - 1] = ["x", "3/4 = 0,75"];
  einZug("bruch", z, { wert: .75, ok: `4x = 3. Teile beide Seiten durch 4: x = 3 : 4, das ist ${bruch(3, 4)} oder 0,75. Probe: 5 · 0,75 + 1 = 4,75 und 0,75 + 4 = 4,75.`,
    fehler: [{ wert: 1.33, tol: .01, text: "Du hast 4 : 3 gerechnet. Bei 4x = 3 teilst du aber durch die Zahl vor dem x, also 3 : 4." }, { wert: 3, text: "3 ist 4x. Es fehlt noch das Teilen." }, { wert: .5, text: "Du hast 5x und x zusammengezählt. Nimm auf beiden Seiten ein x weg." }, { wert: .6, text: "Du hast durch 5 geteilt. Rechts steht aber auch ein x. Nimm es zuerst auf beiden Seiten weg." }, { wert: 1.25, text: "Du hast die 1 rechts dazugezählt. Nimm sie auf beiden Seiten weg." }],
    sonst: "Nimm zuerst auf beiden Seiten ein x weg, danach 1.", hilfen: ["Auf beiden Seiten ein x weg: 4x + 1 = 4.", "Auf beiden Seiten 1 weg: 4x = 3.", "Teile durch 4: x = 3 : 4 = 3/4 = 0,75."] }); }

/* ---------- 4 Sonderfälle ---------- */
const K0 = { text: "x", l: { x: 1, k: 3 }, r: { x: 1, k: 5 }, gleichung: ["x + 3", "x + 5"] };
folge($("a-keine"), [{ frage: "Für welche Zahl x stimmt die Gleichung?", antworten: [
  ["Für x = 2", false, "Setz 2 ein: Links 2 + 3 = 5, rechts 2 + 5 = 7. Das ist nicht gleich."],
  ["Für jede Zahl", false, "Probier eine aus, zum Beispiel x = 1: Links 4, rechts 6. Das ist nicht gleich."],
  ["Für keine Zahl", true, "Auf beiden Seiten liegt das gleiche Paket, aber rechts sind immer 2 Blöcke mehr. Nimmst du auf beiden Seiten x weg, bleibt 3 = 5. Das stimmt nie. Die Gleichung hat keine Lösung."]] }],
  { zeig: i => i ? bewegung($("b-keine"), 3600, t => { const w = neigung(2) * weich(t, 300, 800), h = weich(t, 1900, 1000), fort = h === 1; zeichneWaage($("b-keine"), { ...K0, hoch: h, ...(fort ? { l: { k: 3 }, r: { k: 5 }, gleichung: ["3", "5"] } : {}), halt: t < 300, ungleich: t > 1100 }, w); }) : zeichneWaage($("b-keine"), { ...K0, halt: true }) });
const J0 = { text: "x", l: { t: 2, k: 3 }, r: { x: 2, k: 6 }, gleichung: ["2 · (x + 3)", "2x + 6"] };
folge($("a-jede"), [{ frage: "Für welche Zahl x stimmt die Gleichung?", antworten: [
  ["Für jede Zahl", true, "Ohne Klammer steht links auch 2x + 6. Auf beiden Seiten liegt also dasselbe. Nimmst du auf beiden Seiten 2x weg, bleibt 6 = 6. Das stimmt immer. Die Gleichung hat unendlich viele Lösungen."],
  ["Für keine Zahl", false, "Probier eine aus, zum Beispiel x = 1: Links 2 · 4 = 8, rechts 2 + 6 = 8. Das ist gleich."],
  ["Nur für x = 3", false, "x = 3 passt: Links 2 · 6 = 12, rechts 6 + 6 = 12. Probier aber auch eine andere Zahl aus, zum Beispiel x = 1."]] }],
  { zeig: i => i ? bewegung($("b-jede"), 5600, t => { const n = t < 500 || t >= 5000 ? null : [1, 5, 10][Math.min(2, Math.floor((t - 500) / 1500))]; zeichneWaage($("b-jede"), { ...J0, text: n ?? "x", gleichung: n ? [2 * (n + 3) + " kg", 2 * n + 6 + " kg"] : t < 500 ? J0.gleichung : ["2x + 6", "2x + 6"] }); }) : zeichneWaage($("b-jede"), { ...J0, halt: true }) });

/* ---------- 5 Im Alltag ---------- */
function shirts(svg, a, b, summe) {
  svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e);
  [[14, "Laden A", 3, a, "#d6402b"], [380, "Laden B", 5, b, "#2f9c57"]].forEach(([x, name, n, preis, f]) => {
    add(el("rect", { x, y: 12, width: 326, height: 306, rx: 12, fill: "none", stroke: "var(--leise)", "stroke-width": 3 })); add(schrift([x + 163, 46], name)); const w = n > 3 ? 60 : 84, br = n > 3 ? 1 : 1.35;
    for (let i = 0; i < n; i++) add(el("path", { transform: `translate(${x + 163 + (i - (n - 1) / 2) * w} 118) scale(${br})`, d: "M-10-24Q0-16 10-24L27-14L20 2L13-2V26H-13V-2L-20 2L-27-14Z", fill: f, stroke: "#24221f", "stroke-width": 2, "stroke-linejoin": "round" }));
    add(schrift([x + 163, 196], "jedes Shirt")); add(gl([x + 163, 238], preis, "middle", 40)); if (summe) add(gl([x + 163, 288], summe[+(n > 3)], "middle", 32));
  });
  add(el("rect", { x: 334, y: 90, width: 52, height: 56, rx: 8, fill: "var(--papier)" })); add(gl([360, 118], "=", "middle", 56));
  svg.setAttribute("aria-label", `3 Shirts aus Laden A, jedes ${a}, kosten genauso viel wie 5 Shirts aus Laden B, jedes ${b}.`);
}
folge($("a-shirts"), [
  { frage: "Welche Gleichung passt?", antworten: [
    ["3x = 5x − 4", false, "Hier wird nur ein einziges Mal 4 € abgezogen. In Laden B ist aber jedes der 5 Shirts 4 € billiger."],
    ["3x = 5 · (x − 4)", true, "Ein Shirt kostet in Laden B x − 4 Euro. Davon nimmst du 5, darum die Klammer."],
    ["3 · (x − 4) = 5x", false, "Hier wären die Shirts in Laden A billiger. Im Text ist es Laden B."]] },
  { frage: `<span class="nowrap">3x = 5 · (x − 4)</span><br>Wie viel kostet ein Shirt in Laden A?`, einheit: "€", wert: 10, ok: "Klammer weg: 3x = 5x − 20. Auf beiden Seiten 3x weg: 0 = 2x − 20. Auf beiden Seiten 20 dazu: 20 = 2x, also x = 10. Probe: 3 · 10 = 30 € und 5 · 6 = 30 €.",
    fehler: [{ wert: 6, text: "6 € kostet ein Shirt in Laden B. Gefragt ist Laden A." }, { wert: 2, text: "Du hast nur x mal 5 genommen. Die 4 in der Klammer wird auch mit 5 malgenommen." }, { wert: 20, text: "20 ist 2x. Es fehlt noch das Teilen." }, { wert: -10, text: "Prüf das Vorzeichen. Ein Preis kann nicht kleiner als 0 sein." }, { wert: 2.5, text: "Du hast 3x und 5x zusammengezählt. Nimm auf beiden Seiten 3x weg." }, { wert: 30, text: "30 € kosten alle 3 Shirts zusammen. Gefragt ist eins." }],
    sonst: "Löse zuerst die Klammer auf: 5 · x und 5 · 4.", hilfen: ["Klammer weg: 3x = 5x − 20.", "Auf beiden Seiten 3x weg: 0 = 2x − 20.", "Auf beiden Seiten 20 dazu: 20 = 2x. Dann 20 : 2 = 10."] }],
  { zeig: i => i < 2 ? shirts($("b-shirts"), "x €", i ? "(x − 4) €" : "4 € weniger") : shirts($("b-shirts"), "10 €", "6 €", ["3 · 10 = 30 €", "5 · 6 = 30 €"]) });

function raetsel(svg, w) { // zwei Rechenwege von derselben Zahl zum selben Ergebnis
  svg.setAttribute("viewBox", "0 0 720 330"); svg.replaceChildren(); const add = e => (svg.append(e), e), X = [80, 350, 620];
  [[80, ["+ 4", "· 3"], w[0]], [250, ["· 5", "− 2"], w[1]]].forEach(([y, s, z]) => {
    s.forEach((t, i) => { const a = X[i] + 56, b = X[i + 1] - 58; add(linie([a, y], [b, y], { stroke: "var(--text)", "stroke-width": 5 })); add(el("path", { d: `M${b - 16} ${y - 12}L${b} ${y}L${b - 16} ${y + 12}`, fill: "none", stroke: "var(--text)", "stroke-width": 5, "stroke-linecap": "round" })); add(gl([(a + b) / 2, y - 34], t, "middle", 40)); });
    z.forEach((t, i) => { add(el("rect", { x: X[i] - 48, y: y - 38, width: 96, height: 76, rx: 12, fill: "var(--papier)", stroke: i ? BLAU : LILA, "stroke-width": 4, ...(t ? {} : { "stroke-dasharray": "7 7" }) })); if (t) add(gl([X[i], y + 2], t)); });
  });
  add(schrift([X[2], 165], "gleich")); add(schrift([32, 165], "dieselbe Zahl", "", "start"));
  svg.setAttribute("aria-label", "Zwei Rechenwege beginnen bei derselben Zahl x und enden bei demselben Ergebnis. Oben plus 4, dann mal 3. Unten mal 5, dann minus 2.");
}
folge($("a-raetsel"), [
  { frage: "Welche Gleichung passt?", antworten: [
    ["3x + 4 = 5x − 2", false, "Hier wird zuerst mal 3 gerechnet und danach 4 dazugezählt. Im Rätsel ist es andersherum."],
    ["3 · (x + 4) = 5 · (x − 2)", false, "Rechts wird hier zuerst 2 abgezogen. Im Rätsel kommt zuerst mal 5 und danach minus 2."],
    ["3 · (x + 4) = 5x − 2", true, "Zuerst + 4, dann alles mal 3: Darum die Klammer. Rechts zuerst mal 5, dann − 2: Da braucht es keine."]] },
  { frage: `<span class="nowrap">3 · (x + 4) = 5x − 2</span><br>Welche Zahl habe ich mir gedacht?`, wert: 7, ok: "Klammer weg: 3x + 12 = 5x − 2. Auf beiden Seiten 3x weg: 12 = 2x − 2. Auf beiden Seiten 2 dazu: 14 = 2x, also x = 7. Probe im Bild: Beide Wege führen zu 33.",
    fehler: [{ wert: 3, text: "Du hast nur x mal 3 genommen. Die 4 in der Klammer wird auch mit 3 malgenommen." }, { wert: 5, text: "Rechts steht − 2. Um das wegzubringen, zählst du auf beiden Seiten 2 dazu." }, { wert: 14, text: "14 ist 2x. Es fehlt noch das Teilen." }, { wert: -7, text: "Prüf das Vorzeichen: 12 + 2 = 14, und 2x hat kein Minus." }, { wert: 1.75, text: "Du hast 3x und 5x zusammengezählt. Nimm auf beiden Seiten 3x weg." }, { wert: 33, text: "33 ist das Ergebnis am Ende der beiden Wege. Gefragt ist die Zahl am Anfang." }],
    sonst: "Löse zuerst die Klammer auf: 3 · x und 3 · 4.", hilfen: ["Klammer weg: 3x + 12 = 5x − 2.", "Auf beiden Seiten 3x weg: 12 = 2x − 2.", "Auf beiden Seiten 2 dazu: 14 = 2x. Dann 14 : 2 = 7."] }],
  { zeig: i => i < 2 ? raetsel($("b-raetsel"), i ? [["?", "", ""], ["?", "", ""]] : [["x", "", ""], ["x", "", ""]]) : raetsel($("b-raetsel"), [["7", "11", "33"], ["7", "35", "33"]]) });

/* ---------- 6 Üben ---------- */
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), SVG7 = $("b-ueben");
const F_SIGN = "Prüf plus und minus: Steht bei der Zahl ein Plus, nimmst du sie auf beiden Seiten weg. Steht ein Minus davor, zählst du sie auf beiden Seiten dazu.", F_TEILEN = "Fast. Es fehlt noch das Teilen.", F_XPLUS = "Du hast die x von beiden Seiten zusammengezählt. Nimm sie auf beiden Seiten weg.", F_VZ = "Fast. Prüf das Vorzeichen.";
const F_ERSTES = "Du hast nur das erste Glied in der Klammer malgenommen. Die Zahl dahinter kommt auch dran.", F_MINUS = "Achte auf das Minus vor der Klammer: Es ändert auch das zweite Vorzeichen in der Klammer.";
/* Ein Übungsblatt aus ax + b = cx + d. vor: Zeilen davor, extra: weitere Irrwege, li/re: Wert der beiden Seiten der ersten Zeile */
function gleichung(a, b, c, d, { vor = [], extra = [], li = n => a * n + b, re = n => c * n + d, hilfe = [] }) {
  const n = a - c, x = (d - b) / n, z = [...vor, ...loesung(a, b, c, d)], h = [...hilfe], g = loesung(a, b, c, d), s = [];
  g.slice(0, -1).forEach(([, , u], i) => { const m = u.slice(2), z2 = `${g[i + 1][0]} = ${g[i + 1][1]}`; h.push(`${u[0] === ":" ? `Teile beide Seiten durch ${m}` : u[0] === "−" ? `Auf beiden Seiten ${m} weg` : `Auf beiden Seiten ${m} dazu`}: ${z2}.`); });
  const roh = [...extra, [d - b, F_TEILEN], [b - d, F_TEILEN], [(d + b) / n, F_SIGN], [-(d + b) / n, F_SIGN], [(d - b) / (a + c), F_XPLUS], [-x, F_VZ], [(d + b) / (a + c), "Hier sind zwei Vorzeichen vertauscht. Was auf einer Seite weg soll, nimmst du auf beiden Seiten weg."]];
  roh.forEach(([w, text]) => { if (isFinite(w) && Math.abs(w - x) > .1 && !s.some(e => Math.abs(e.wert - w) < .1)) s.push({ wert: w, tol: .05, text }); });
  return { a, b, c, d, x, zeilen: z, li, re, letzter: { frage: "Wie groß ist x?", wert: x, ok: `${h.slice(-Math.min(3, h.length)).join(" ")} Probe in der ersten Zeile: Links und rechts kommt ${zahl(li(x))} heraus.`, fehler: s, sonst: "Geh der Reihe nach: Klammern weg, zusammenfassen, auf beiden Seiten gleich viele x weg, auf beiden Seiten dieselbe Zahl weg, teilen.", hilfen: h } };
}
const ARTEN = {
  klammer(gefuehrt) { const a = zf(2, 4), b = zf(1, 6), c = zf(1, a - 1), x = zf(2, 7), d = (a - c) * x + a * b; if (gefuehrt && a - c < 2) return null;
    const erste = [`${a} · (x + ${b})`, lin(c, d)], A = gleichung(a, a * b, c, d, { vor: [erste], li: n => a * (n + b), extra: [[(d - b) / (a - c), F_ERSTES]], hilfe: [`Klammer weg: ${a} · x = ${a}x und ${a} · ${b} = ${a * b}. Also ${lin(a, a * b)} = ${lin(c, d)}.`] });
    if (gefuehrt) A.vor = { frage: `Löse die Klammer auf: ${a} · (x + ${b}) = ${a}x + ?`, wert: a * b, ok: `${a} · ${b} = ${a * b}. Jetzt gilt ${lin(a, a * b)} = ${lin(c, d)}.`, bild: [erste, [`${a}x + ?`, lin(c, d)]], fehler: [{ wert: b, text: F_ERSTES }, { wert: a + b, text: `Du hast ${a} + ${b} gerechnet. Vor der Klammer steht mal.` }], sonst: "Die Zahl vor der Klammer wird mit jedem Glied in der Klammer malgenommen.", hilfen: [`Das zweite Glied in der Klammer ist ${b}.`, `${a} · ${b} = ${a * b}.`] };
    return A; },
  minus(gefuehrt) { const b = zf(2, 4), a = b + zf(2, 4), k = zf(1, 8), c = zf(1, a - b - 1), x = zf(2, 7), vz = gefuehrt ? -1 : wuerfel([1, -1]), B = -vz * k, d = (a - b - c) * x + B; if (d <= 0) return null;
    const erste = [`${a}x − (${lin(b, vz * k)})`, lin(c, d)], zweite = [`${a}x − ${b}x${pm(B)}`, lin(c, d)], A = gleichung(a - b, B, c, d, { vor: [erste, zweite], li: n => a * n - (b * n + vz * k), extra: [[(d + B) / (a - b - c), F_MINUS]], hilfe: [`Klammer weg, beide Vorzeichen ändern sich: ${a}x − ${b}x${pm(B)}.`, `Zusammenfassen: ${lin(a - b, B)} = ${lin(c, d)}.`] });
    if (gefuehrt) A.vor = { frage: `Löse links die Klammer auf und fass zusammen. Wie viele x sind es dann?`, einheit: "x", wert: a - b, ok: `${a}x − ${b}x = ${mx(a - b)}. Aus − ${k} in der Klammer wird + ${k}. Jetzt gilt ${lin(a - b, B)} = ${lin(c, d)}.`, bild: [erste, [`?x + ${k}`, lin(c, d)]], fehler: [{ wert: a + b, text: "Du hast zusammengezählt. Vor der Klammer steht aber ein Minus." }, { wert: a, text: `Die ${b}x aus der Klammer musst du noch abziehen.` }], sonst: `Links stehen ${a}x, davon gehen ${b}x weg.`, hilfen: [`Aus ${a}x − (${lin(b, -k)}) wird ${a}x − ${b}x + ${k}.`, `${a} − ${b} = ${a - b}.`] };
    return A; },
  malminus(gefuehrt) { const k = zf(2, 4), a = k + zf(2, 4), b = zf(2, 6), c = zf(1, a - k - 1), x = zf(2, 7), vz = gefuehrt ? -1 : wuerfel([1, -1]), B = -vz * k * b, d = (a - k - c) * x + B; if (d <= 0) return null;
    const erste = [`${a}x − ${k} · (x${pm(vz * b)})`, lin(c, d)], zweite = [`${a}x − (${lin(k, vz * k * b)})`, lin(c, d)], A = gleichung(a - k, B, c, d, { vor: [erste, zweite, [`${a}x − ${k}x${pm(B)}`, lin(c, d)]], li: n => a * n - k * (n + vz * b), extra: [[(d + B) / (a - k - c), F_MINUS], [(d + vz * b) / (a - k - c), F_ERSTES]],
      hilfe: [`Nimm mit ${k} mal, die Klammer bleibt stehen: ${zweite[0]}.`, `Klammer weg, beide Vorzeichen drehen sich um: ${a}x − ${k}x${pm(B)}.`, `Zusammenfassen: ${lin(a - k, B)} = ${lin(c, d)}.`] });
    if (gefuehrt) A.vor = { frage: `Nimm nur mit der ${k} mal: ${k} · (x − ${b}) = ${k}x − ?`, wert: k * b, ok: `${k} · ${b} = ${k * b}. Die Klammer bleibt noch stehen: ${zweite[0]}.`, bild: [erste, [`${a}x − (${k}x − ?)`, lin(c, d)]], weiter: 2, fehler: [{ wert: b, text: F_ERSTES }, { wert: k + b, text: `Du hast ${k} + ${b} gerechnet. Vor der Klammer steht mal.` }], sonst: "Die Zahl vor der Klammer wird mit jedem Glied in der Klammer malgenommen.", hilfen: [`Das zweite Glied in der Klammer ist ${b}.`, `${k} · ${b} = ${k * b}.`] };
    return A; },
  keine() { const a = zf(2, 5), b = zf(1, 6), d = a * b + wuerfel([-1, 1]) * zf(1, 5); return d > 0 ? anzahl(a, b, a, d) : null; },
  jede() { const a = zf(2, 5), b = zf(1, 6); return anzahl(a, b, a, a * b); },
  eine() { const a = zf(3, 5), b = zf(1, 6), c = zf(1, a - 1), x = zf(2, 6); return anzahl(a, b, c, (a - c) * x + a * b); },
  rueck() { const a = zf(2, 5), b = zf(1, 5), c = zf(1, a - 1), n = zf(2, 6), li = a * (n + b), f = li - c * n; if (n === f || n === b) return null;
    const l = `${a} · (x + ${b})`; return { x: f, rueck: true, n, zeilen: [[l, `${mx(c)} + ${f}`], [`${a} · (${n} + ${b})`, `${c === 1 ? n : `${c} · ${n}`} + ${f}`], [String(li), String(li)]], start: [[l, `${mx(c)} + ?`], ["x", String(n)]], letzter: { frage: `x = ${n} soll die Lösung sein. Welche Zahl muss für das ? stehen?`, wert: f, ok: `Links kommt ${a} · ${n + b} = ${li} heraus. Rechts sind es schon ${c * n}, es fehlen ${li} − ${c * n} = ${f}.`,
      fehler: [{ wert: li, text: `${li} ist der Wert der ganzen linken Seite. Rechts steht aber auch noch ${mx(c)}.` }, { wert: a * n + b - c * n, text: F_ERSTES }, { wert: li + c * n, text: `${mx(c)} steht schon rechts. Gesucht ist nur, was bis ${li} noch fehlt.` }, { wert: li - c, text: `Für x musst du rechts auch ${n} einsetzen.` }].filter((e, i, l2) => e.wert !== f && !l2.slice(0, i).some(q => q.wert === e.wert)), sonst: `Setz ${n} für x ein, zuerst links.`, hilfen: [`Setz links ${n} für x ein: ${a} · (${n} + ${b}) = ${li}.`, `Rechts muss auch ${li} herauskommen. ${mx(c)} ist dort ${c * n}.`, `${li} − ${c * n} = ${f}.`] } }; },
  beide() { const c = zf(2, 5), a = c + zf(2, 4), x = zf(2, 9), b = zf(1, 9) * wuerfel([1, -1]), d = (a - c) * x + b; return d > 0 ? gleichung(a, b, c, d, {}) : null; },
  rechts() { const a = zf(2, 4), c = a + zf(2, 4), x = zf(2, 7), d = zf(1, 9) * wuerfel([1, -1]), b = (c - a) * x + d; return b > 0 ? gleichung(a, b, c, d, {}) : null; },
  negativ() { const c = zf(1, 4), a = c + zf(2, 4), x = -zf(1, 6), d = zf(1, 9), b = d - (a - c) * x; return gleichung(a, b, c, d, {}); },
  zwei() { const c = zf(2, 4), a = c + zf(1, 3), x = zf(2, 8), b = zf(1, 4), q = a * (x + b); if (q % c) return null; const d = q / c - x; if (d <= b || d > 15) return null;
    return gleichung(a, a * b, c, c * d, { vor: [[`${a} · (x + ${b})`, `${c} · (x + ${d})`]], li: n => a * (n + b), re: n => c * (n + d), extra: [[(d - b) / (a - c), F_ERSTES]], hilfe: [`Beide Klammern weg: ${lin(a, a * b)} = ${lin(c, c * d)}.`] }); }
};
/* Wie viele Lösungen? a · (x + b) = cx + d */
function anzahl(a, b, c, d) {
  const erste = [`${a} · (x + ${b})`, lin(c, d)], ab = a * b, fall = a !== c ? 1 : ab === d ? 2 : 0, x = a !== c ? (d - ab) / (a - c) : null, p = x === 1 ? 2 : 1, li = a * (p + b), re = c * p + d;
  const probe = `Setz zum Beispiel ${p} für x ein: Links kommt ${li} heraus, rechts ${re}.`, weg = `Löse die Klammer auf und nimm dann auf beiden Seiten ${mx(c)} weg. Bleibt noch ein x übrig?`;
  const zeilen = [erste, ...(fall === 1 ? loesung(a, ab, c, d) : [[lin(a, ab), lin(c, d), "− " + mx(c)], [String(ab), String(d)]])];
  const ok = `Klammer weg: ${lin(a, ab)} = ${lin(c, d)}. ` + (fall === 1 ? `Auf beiden Seiten ${mx(c)} weg: ${lin(a - c, ab)} = ${d}. Es bleibt ein x übrig, und du bekommst x = ${x}.` : `Auf beiden Seiten ${mx(c)} weg: ${ab} = ${d}. ${fall ? "Das stimmt immer, also passt jede Zahl." : "Das stimmt nie, also passt keine Zahl."}`);
  return { zeilen, start: [erste], anzahl: fall, letzter: { frage: "Wie viele Lösungen hat diese Gleichung?", hilfen: [], antworten: [
    ["Keine", fall === 0, fall === 0 ? ok : fall === 2 ? `${probe} Das ist gleich, also gibt es mindestens eine Lösung.` : weg], ["Genau eine", fall === 1, fall === 1 ? ok : weg], ["Unendlich viele", fall === 2, fall === 2 ? ok : `${probe} Das ist nicht gleich, also passt nicht jede Zahl.`]] } };
}
const PLAN = ["klammer", "rueck", "keine", "minus", "malminus", "jede", "eine", "rechts", "negativ", "zwei"], WEG = ["3 · (x + 2)|x + 14", "5x + 1|2x + 13", "4x + 9|2x + 3", "2x + 11|5x + 2", "2 · (x + 3)|2x + 6", "3 · (x + 2)|3x + 6"];
let richtig = 0, nr = 0, akt = null, soll = 0;
function ueben() {
  const art = PLAN[nr] || wuerfel(Object.keys(ARTEN)), gefuehrt = nr < 5; let a;
  do a = ARTEN[art](gefuehrt); while (!a || (akt && a.zeilen[0].join() === akt.zeilen[0].join()) || WEG.includes(a.zeilen[0].slice(0, 2).join("|")) || (a.vor && (a.vor.wert === a.x || a.vor.fehler.some(f => f.wert === a.x || f.wert === a.vor.wert)))); akt = a; nr++;
  const o = { platz: a.zeilen.length, ist: 400, gr: 38 }, schritte = a.vor ? [a.vor, a.letzter] : [a.letzter]; let verraten = false;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.rueck ? "Diesmal kennst du x schon. Dafür fehlt eine Zahl in der Gleichung." : a.anzahl !== undefined ? "Eine Lösung ist eine Zahl für x, mit der die Gleichung stimmt." : a.vor ? "Beim ersten Schritt helfen wir dir. Danach rechnest du allein weiter." : "Rechne auf Papier, Zeile für Zeile. Tipp dann x ein.";
  schritte.forEach(s => { const h = s.hilfen.length || 99; s.dann = (v, stufe) => { if (stufe >= h) verraten = true; }; });
  folge($("a-ueben"), schritte, { ende: a.x ?? null, offen: true,
    zeig: i => { if (i < schritte.length) soll = schritte[i].wert; if (i === schritte.length) blattWeiter(SVG7, a.zeilen, 1, o); else blatt(SVG7, a.vor && i === 0 ? a.vor.bild : a.start || [...(a.vor ? a.zeilen.slice(0, a.zeilen.length - loesung(a.a, a.b, a.c, a.d).length + 1 - (a.vor.weiter ? 2 : 0)).map(z => z.slice(0, 2)) : [a.zeilen[0].slice(0, 2)]), ["x", "?"]], o); },
    dann: (v, stufe, s) => {
      if (s.hilfen.length && stufe >= s.hilfen.length) verraten = true;
      if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
}
/* Falsche Zahl für x: gleich die Probe zeigen */
$("a-ueben").addEventListener("submit", e => {
  const n = lies(e.target.querySelector("input").value), aus = $("a-ueben").querySelector(".antwort"); if (!akt.li || soll !== akt.x || isNaN(n) || Math.abs(n) > 999 || !aus.classList.contains("hinweis") || $("a-ueben").querySelector(".geloest")) return;
  aus.insertAdjacentHTML("beforeend", `<p>Probe mit ${zahl(n)}: Links kommt ${zahl(akt.li(n))} heraus, rechts ${zahl(akt.re(n))}. Das ist nicht gleich.</p>`);
});
$("ueb-neu").onclick = () => { ueben(); SVG7.closest(".rahmen").classList.remove("klebt"); SVG7.scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
const E1 = ["3 · (x + 4) − (x − 2)", "x + 20"], EO = { ist: 480, gr: 38 };
blatt($("b-erwisch-1"), [E1], EO);
erwisch([["3x + 12 − (x − 2) = x + 20", "Diese Zeile stimmt. 3 · x = 3x und 3 · 4 = 12. Die zweite Klammer steht noch da."], ["3x + 12 − x − 2 = x + 20", null], ["2x + 10 = x + 20", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."], ["x = 10", "x = 10 ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 2: "3x + 12 − x + 2 = x + 20", 3: "", 4: "" }, tipp: "Sieh dir an, was mit den Vorzeichen passiert, wenn eine Klammer verschwindet.", ok: "Vor der Klammer (x − 2) steht ein Minus. Darum ändern sich beide Vorzeichen: Aus − 2 wird + 2." });
{ const z = [E1, ["3x + 12 − x + 2", "x + 20"], ["2x + 14", "x + 20"], ["x + 14", "20"], ["x", "6"]], svg = $("b-erwisch-2");
  folge($("a-erwisch"), [{ frage: "Wie groß ist x?", wert: 6, ok: "3x + 12 − x + 2 = x + 20. Zusammengefasst: 2x + 14 = x + 20. Auf beiden Seiten x weg und 14 weg: x = 6. Probe: 3 · 10 − 4 = 26 und 6 + 20 = 26.",
    fehler: [{ wert: 10, text: "Das ist sein Ergebnis. Er hat aus − 2 in der Klammer kein + 2 gemacht." }, { wert: 14, text: F_ERSTES }, { wert: 34, text: "Du hast die 14 rechts dazugezählt. Nimm sie auf beiden Seiten weg." }, { wert: 2, text: "Du hast die x von beiden Seiten zusammengezählt. Nimm sie auf beiden Seiten weg." }, { wert: -6, text: F_VZ }],
    sonst: "Löse zuerst beide Klammern auf. Achte auf das Minus vor der zweiten.", hilfen: ["Klammern weg: 3x + 12 − x + 2 = x + 20.", "Zusammenfassen: 2x + 14 = x + 20.", "Auf beiden Seiten x weg: x + 14 = 20.", "20 − 14 = 6."] }],
    { zeig: i => i ? blattWeiter(svg, z, 1, EO) : blatt(svg, [E1, ["x", "?"]], { platz: 5, ...EO }) }); }

{ const svg = $("b-wippe-2"), t0 = { text: "x", breit: 80, prof: { d: 181 } };
  folge($("a-wippe"), [{ frage: "Wie schwer ist ein Paket?", einheit: "kg", wert: 20, ok: "Auf beiden Seiten ein Paket weg: 70 = 3x + 10. Auf beiden Seiten 10 weg: 60 = 3x. Durch 3: x = 20. Probe: 20 + 70 = 90 und 4 · 20 + 10 = 90.",
    fehler: [{ wert: 60, text: "60 kg wiegen 3 Pakete zusammen. Es fehlt noch das Teilen." }, { wert: 12, text: "Du hast x und 4x zusammengezählt. Nimm auf beiden Seiten ein Paket weg." }, { wert: 26.67, tol: .05, text: "Du hast die 10 dazugezählt. Rechts nimmst du sie weg, also auch links wegnehmen." }, { wert: 80, text: "Du hast die 10 dazugezählt. Rechts nimmst du sie weg, also auch links wegnehmen." }, { wert: 15, text: "Du hast durch 4 geteilt. Links liegt aber auch ein Paket. Nimm auf beiden Seiten eins weg." }, { wert: 17.5, text: "Du hast 70 : 4 gerechnet. Nimm zuerst auf beiden Seiten ein Paket weg, danach die 10 kg." }],
    sonst: "Wo stehen weniger x? Nimm so viele auf beiden Seiten weg.", hilfen: ["Auf beiden Seiten ein Paket weg: 70 = 3x + 10.", "Auf beiden Seiten 10 weg: 60 = 3x.", "60 : 3 = 20."] }],
    { zeig: i => i ? bewegung(svg, 2600, t => { const h = weich(t, 400, 1100); wippe(svg, h < 1 ? { ...t0, hoch: h } : { text: t > 2000 ? "20 kg" : "x", breit: 80, paketL: null, r: 3, prof: { d: 196 } }); }) : wippe(svg, t0) }); }
beimZeigen.ende = szeneEndeWippe;

/* Gleichungen brechen nicht mitten in der Zeile um: feste Leerzeichen um die Rechenzeichen, auch in Hilfen und Rückmeldungen */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=|]) (?=[\dx?(−])/g, "\u00a0$1\u00a0").replace(/(\d) (?=kg|€)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-shirts", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen" });
starten();

"use strict";
/* Lektion Diagramme und Durchschnitt: Zeichnungen und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben: Durchschnitt orange, Zentralwert lila, Säulen blau. Oben rechts bleibt in jedem Bild Platz für den Wiederholknopf (ab x = 610, bis y = 90). */
const ORANGE = "var(--klein)", BLAU = "var(--gross)", LILA = "var(--z)", TEXT = "var(--text)", LEISE = "var(--leise)", FEST = "\u00a0", MIO = "1\u00a0000\u00a0000\u00a0€";
const neuBild = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const wort = (add, p, t, px = 32, kl = "", anker = "middle") => add(gr(schrift(p, t, kl, anker), px));
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93);
/* Bewegung ohne Wiederholknopf, etwa beim Antippen */
const fahrt = (ms, f) => new Promise(g => { if (ruhig) { f(1); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u * u * (3 - 2 * u)); u < 1 ? requestAnimationFrame(s) : g(); })(t0); });
function tippbar(e, name, f) { e.setAttribute("role", "button"); e.setAttribute("tabindex", 0); e.setAttribute("aria-label", name); e.onclick = f; e.onkeydown = k => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); f(); } }; return e; }
const summe = a => a.reduce((s, v) => s + v, 0), sortiert = a => [...a].sort((x, y) => x - y), mittel = a => summe(a) / a.length;
const median = a => { const s = sortiert(a), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const geld = n => zahl(n).replace(/\B(?=(\d{3})+(?!\d))/g, FEST) + FEST + "€";
/* Kurze Rechnungen nicht umbrechen, lange nur vor einem Zeichen: erst vor =, dann vor + und − */
const enger = t => t.replace(/(\d|\)) ([·:+−=≈]) (?=[\d(])/g, `$1${FEST}$2${FEST}`).replace(/(\d) (?=[€%])/g, "$1" + FEST).replace(/(\d)-mal/g, "$1\u2011mal")
  .replace(/[\d(][\d(),·:+−=≈\u00a0]{17,}/g, k => k.split(/\u00a0(?=[=≈])/).map(q => q.length > 18 ? q.replace(/\u00a0(?=[+−])/g, " ") : q).join(" "));

/* ---------- Fragen nacheinander ----------
   schritte: { frage, wert, … } Zahl eintippen, { frage, antworten } Auswahl, { frage, tun(melde, fertig), hilfen } etwas im Bild tun.
   zeig(i): Bild vor Schritt i, zeig(n) nach dem letzten. ende: Wer gleich das Endergebnis eintippt, ist auch fertig. */
function folge(ziel, schritte, { zeig = () => {}, ende, offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  if (!ziel.dataset.liest) { ziel.dataset.liest = 1; ziel.addEventListener("submit", () => { // 200 008 und 200.008 lesen
    const f = ziel.querySelector("input"), v = f.value.trim().replace(/(\d)\s+(?=\d)/g, "$1"); f.value = +ziel.dataset.gross && /^\d{1,3}(\.\d{3})+(?!\d)/.test(v) ? v.replace(/\./g, "") : v; }, true); }
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Schritt ${i + 1} von ${n}</span>` : "") + enger(s.frage);
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (frueh) aus.innerHTML = `<p><strong>Richtig, das ist schon das Endergebnis.</strong> ${enger(schritte[n - 1].ok)}</p>`;
      if (letzt || frueh) { if (!offen) geloest(ziel, aus); zeig(n); dann(verraten); return; }
      los(i + 1, enger(s.ok)); if (schritte[i + 1].wert !== undefined && s.wert !== undefined) ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    ziel.hidden = false; zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, fertig });
    if (s.tun) return tun(ziel, { ...s, frage, fertig });
    ziel.dataset.gross = s.wert >= 1000 ? 1 : 0;
    aufgabe(ziel, { einheit: "", tol: .004, ...s, frage, ok: enger(s.ok), sonst: enger(s.sonst), hilfen: s.hilfen.map(enger), fehler: (s.fehler || []).filter(f => Math.abs(f.wert - s.wert) > .01).map(f => ({ ...f, text: enger(f.text) })), auch: ende ?? s.wert, offen: true,
      dann: (v, h) => { const n = lies(ziel.querySelector("input").value); fertig(ziel.querySelector(".antwort"), h, !letzt && ende !== undefined && !nahe(n, s.wert, s.tol ?? .004)); } });
  };
  los(0);
}
function wahl(ziel, { frage, antworten, fertig }) {
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${enger(rueck)}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); }
    };
  });
}
/* tun: Etwas im Bild tun. melde(Text) gibt einen Hinweis, fertig() meldet: geschafft. mehr: HTML zwischen Frage und Antwort */
function tun(ziel, { frage, mehr = "", ok, hilfen = [], tun: los, fertig }) {
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${mehr}${hilfen.length ? `<div class="knoepfe"><button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button></div>` : ""}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); let stufe = 0;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); };
  if (h) h.onclick = () => { stufe++; zeig(hilfen.slice(0, stufe).map(t => `<p>${enger(t)}</p>`).join(""), "hinweis"); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  los(t => box.classList.contains("geloest") || zeig(`<p>${enger(t)}</p>`, "hinweis"), () => {
    if (box.classList.contains("geloest")) return; box.classList.add("geloest"); h?.parentNode.remove(); zeig(`<p><strong>Richtig.</strong> ${enger(ok)}</p>`, "ok"); fertig(aus, stufe);
  }, box);
}

/* ---------- Diagramme ---------- */
/* Achsenkreuz. linie: Abstand der Linien, jede: an jeder wievielten steht eine Zahl. Gibt Y(Wert) zurück. */
function achsen(add, { titel, yName, von = 0, bis, linie: st, jede = 2, H = 410, x0 = 96, x1 = 700 }) {
  const oben = 118, unten = H - 62, Y = v => unten - (v - von) / (bis - von) * (unten - oben);
  wort(add, [14, 30], titel, 34, "", "start"); wort(add, [14, 80], yName, 30, "", "start").style.fill = LEISE;
  for (let v = Math.ceil(von / st - 1e-9) * st; v <= bis + 1e-9; v += st) {
    const z = Math.round(v / st) % jede === 0; add(linie([x0, Y(v)], [x1, Y(v)], { stroke: LEISE, "stroke-width": z ? 3 : 1.5, opacity: z ? .75 : .6 }));
    if (z) wort(add, [x0 - 12, Y(v)], zahl(v), 30, "", "end");
  }
  add(linie([x0, oben - 14], [x0, unten], { stroke: TEXT, "stroke-width": 3 })); add(linie([x0, unten], [x1, unten], { stroke: TEXT, "stroke-width": 3 }));
  return Y;
}
/* daten: [[Name, Wert, Farbe], …] */
function saeulen(svg, { daten, mehr, x0 = 96, ...o }) {
  const add = neuBild(svg, o.H || 410), Y = achsen(add, { ...o, x0 }), B = (696 - x0) / daten.length, X = i => x0 + B * (i + .5), b = Math.min(92, B * .62), u = (o.H || 410) - 62;
  daten.forEach(([n, w, f = BLAU], i) => { const y = Math.min(Y(w), u); if (y < u) add(kasten(X(i) - b / 2, y, b, u - y, { fill: f })); wort(add, [X(i), u + 32], n, 30); });
  mehr && mehr({ add, X, Y, b, u, x0 }); return { X, Y, b, u };
}
/* Vom oberen Rand einer Säule nach links zur Achse */
function ablesen({ add, X, Y, b, x0 }, i, w, u, t = zahl(w)) { const x = X(i) - b / 2; if (u > 0) add(linie([x, Y(w)], [x + (x0 - x) * u, Y(w)], { stroke: LILA, "stroke-width": 5, "stroke-dasharray": "11 9" })); if (u >= 1) wort(add, [X(i), Y(w) - 24], t, 38, "t-z"); }
const sektor = (x, y, r, a, b) => { if (b - a >= 359.9) b = a + 359.9; const p = w => `${(x + r * Math.sin(w * Math.PI / 180)).toFixed(1)} ${(y - r * Math.cos(w * Math.PI / 180)).toFixed(1)}`; return `M${x} ${y}L${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}Z`; };
/* Tabelle: oben die Werte, unten wie oft */
const TX = 236, TB = 116;
function tabelle(add, { oben, unten, werte, oft, y = 12 }) {
  const n = werte.length, b = TX + n * TB - 14; add(kasten(14, y, b, 136, { fill: "none", stroke: LEISE, "stroke-width": 2 })); add(linie([14, y + 68], [14 + b, y + 68], { stroke: LEISE, "stroke-width": 2 }));
  [[oben, y + 36], [unten, y + 104]].forEach(([w, m]) => { const z = w.split("|"); z.forEach((v, i) => wort(add, [28, m + (i - (z.length - 1) / 2) * 30], v, z.length > 1 ? 29 : 32, "", "start")); });
  werte.forEach((w, i) => { const x = TX + i * TB; add(linie([x, y], [x, y + 136], { stroke: LEISE, "stroke-width": 2 })); wort(add, [x + TB / 2, y + 36], zahl(w), 38, "t-gross"); wort(add, [x + TB / 2, y + 104], typeof oft[i] === "number" ? oft[i] + "-mal" : oft[i], 34); });
}
/* Zettel: Jeder Wert liegt so oft da, wie er vorkommt. t: Sie fliegen aus der Tabelle. */
function zettel(add, werte, oft, t, y = 172, ab = 200) {
  const alle = werte.flatMap((w, i) => Array(oft[i]).fill(0).map(() => [w, i])), p = Math.min(68, 692 / alle.length);
  alle.forEach(([w, i], k) => { const u = weich(t, ab + k * 130, 600); if (u <= 0) return; const [x, yy] = misch([TX + i * TB + TB / 2 - 28, 86], [14 + k * p, y], u); add(kasten(x, yy, p - 8, 72, { fill: "var(--papier)", stroke: BLAU, "stroke-width": 3, rx: 5 })); wort(add, [x + (p - 8) / 2, yy + 38], zahl(w), 36, "t-gross"); });
}
/* Karten in einer Reihe */
const KB = 86, kartenX = (n, i) => 360 + (i - (n - 1) / 2) * Math.min(98, 700 / n);
function karte(add, x, y, t, { rand = LEISE, dick = 3, matt = 1, fuell = "var(--papier)" } = {}) { const g = el("g", { opacity: matt }), b = kasten(x - KB / 2, y - 37, KB, 74, { fill: fuell, stroke: rand, "stroke-width": dick, rx: 8 }); g.append(b, gr(schrift([x, y + 2], zahl(t)), 38)); add(g); return b; }
const zeile1 = (add, t, y, px = 32) => wort(add, [14, y], t, px, "", "start");
/* Ordnen, von außen wegstreichen, Mitte zeigen. t < 0: nur die Karten, wie sie genannt wurden */
function mitteBild(svg, werte, t, titel) {
  const n = werte.length, add = neuBild(svg, t < 0 ? 150 : 338), ord = werte.map((w, i) => [w, i]).sort((a, b) => a[0] - b[0]), paare = Math.floor((n - 1) / 2), ab = 1500;
  zeile1(add, titel, 30);
  if (t < 0) { werte.forEach((w, i) => karte(add, kartenX(n, i), 96, w)); return; }
  zeile1(add, "Der Größe nach geordnet:", 178);
  ord.forEach(([w, i], k) => {
    const u = weich(t, 200 + k * 130, 700), [x, y] = misch([kartenX(n, i), 96], [kartenX(n, k), 250], u), rand = Math.min(k, n - 1 - k), weg = rand < paare && t > ab + rand * 500, mitte = rand >= paare && t > ab + paare * 500;
    karte(add, x, y, w, { rand: mitte ? LILA : LEISE, dick: mitte ? 7 : 3, matt: weg ? .4 : 1 }); if (weg) add(linie([x - 34, y + 28], [x + 34, y - 28], { stroke: TEXT, "stroke-width": 4 }));
  });
  if (n % 2 === 0 && t > ab + paare * 500 + 400) { const m = median(werte); add(linie([360, 206], [360, 292], { stroke: LILA, "stroke-width": 5 })); wort(add, [360, 312], zahl(m), 36, "t-z"); }
}

/* ---------- Türme ---------- */
const GOLD = "#f0c23c", GOLDRAND = "#7a5a00";
/* Türme aus gleichen Stücken. hoch: wie viele liegen fest. extra: [[x, y], …] fliegende Stücke. zahlen: Text unter dem Turm */
function tuerme(svg, { namen, hoch, zahlen, p = 22, H = 330, farbe = GOLD, extra = [], linieBei, mehr }) {
  const add = neuBild(svg, H), n = namen.length, X = i => 720 / n * (i + .5), b = Math.min(100, 720 / n * .66), u = H - 86, Y = k => u - (k + 1) * p, st = (x, y) => add(kasten(x - b / 2, y, b, p - 2, { fill: farbe, stroke: GOLDRAND, "stroke-width": 2, rx: Math.min(6, p / 3) }));
  add(linie([14, u], [706, u], { stroke: TEXT, "stroke-width": 3 }));
  namen.forEach((w, i) => { for (let k = 0; k < hoch[i]; k++) st(X(i), Y(k)); if (zahlen[i] !== null) wort(add, [X(i), u + 28], zahlen[i], 34); wort(add, [X(i), u + 66], w, 30).style.fill = LEISE; });
  extra.forEach(q => st(...q));
  if (linieBei) { add(linie([14, Y(linieBei - 1) - 1], [706, Y(linieBei - 1) - 1], { stroke: ORANGE, "stroke-width": 5, "stroke-dasharray": "12 9" })); }
  mehr && mehr({ add, X, Y, b, u }); return { X, Y, b, u };
}
/* Vom höchsten auf den niedrigsten legen, bis alle gleich sind: [[von, nach], …] */
function wege(hoch) { const h = [...hoch], r = []; for (;;) { const a = h.indexOf(Math.max(...h)), b = h.indexOf(Math.min(...h)); if (h[a] - h[b] < 2) return r; r.push([a, b]); h[a]--; h[b]++; } }
function ausgleich(svg, o, t, je = 480) {
  const h = [...o.hoch], w = wege(h), X = i => 720 / h.length * (i + .5), p = o.p || 22, Y = k => (o.H || 330) - 86 - (k + 1) * p, extra = [], ende = 300 + w.length * je;
  w.forEach(([a, b], i) => { const u = weich(t, 300 + i * je, je * .9); if (u <= 0) return; h[a]--; if (u >= 1) return h[b]++; const von = [X(a), Y(h[a])], nach = [X(b), Y(h[b])], q = misch(von, nach, u); q[1] -= 50 * Math.sin(u * Math.PI); extra.push(q); });
  tuerme(svg, { ...o, hoch: h, extra, zahlen: t >= ende ? h.map(v => v + (o.einheit || "")) : o.zahlen, linieBei: t >= ende ? h[0] : null }); return ende;
}

/* ---------- Der Bus ----------
   Von der Seite, aufgeschnitten. Boden bei y = 312. mil: Stelle vom Millionär oder null. */
const BODEN = 312, SITZ = [62, 158, 254, 350], EISF = ["#7a4b2a", "#f6e2a0", "#e98aa2", "#a9d39a", "#f6e2a0"], LEUTE = [["#5a3a22", "#f0c39c", "#2f7f8f"], ["#d8b04a", "#f7d3b4", "#a8486a"], ["#2b2420", "#9a6642", "#5b8a3c"], ["#9a9a9a", "#e8b893", "#6a5aa8"]];
const kugel = (x, y, i, r = 15) => el("circle", { cx: x, cy: y, r, fill: EISF[i % 5], stroke: "#3b2c21", "stroke-width": 2 });
function waffel(add, x, y, n, { r = 15 } = {}) { add(el("path", { d: `M${x - r * .8} ${y}h${r * 1.6}L${x} ${y + r * 2.4}Z`, fill: "#d9a254", stroke: "#3b2c21", "stroke-width": 2 })); for (let i = 0; i < n; i++) { const h = r * .5 + i * r * 1.45; add(kugel(x, y - h, i, r)); } }
function sitzt(add, i) {
  const x = SITZ[i], [haar, haut, hemd] = LEUTE[i], g = el("g", { transform: `translate(${x} ${BODEN}) scale(.92)`, stroke: "#3b2c21", "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" });
  g.innerHTML = `<path d="M-34-96h10v58h52v12h-62z" fill="#8a5a5a"/><path d="M-10-44H20Q26-44 26-36V-4H14V-28H-10Z" fill="#3a4a66"/><path d="M12-8h20q4 0 4 8H12z" fill="#2b2725"/><path d="M-18-40V-78Q-18-92-4-92H4Q16-92 16-78V-40Z" fill="${hemd}"/><path d="M0-76L10-54L28-58" fill="none" stroke="#3b2c21" stroke-width="12"/><path d="M0-76L10-54L28-58" fill="none" stroke="${hemd}" stroke-width="8"/><circle cx="29" cy="-58" r="5" fill="${haut}"/><circle cx="0" cy="-110" r="19" fill="${haut}"/><path d="${i % 2 ? "M-19-108Q-26-84-20-78L-10-84Q-14-104-6-118Q8-114 17-118Q12-132-2-132Q-19-130-19-108Z" : "M-19-106Q-22-131 0-132Q18-132 18-118Q4-116-8-121Q-12-112-19-106Z"}" fill="${haar}"/><circle cx="9" cy="-111" r="2" fill="#1d1a19" stroke="none"/><path d="M4-100q5 3 10 0" fill="none"/>`;
  add(g);
}
function reicher(add, x) {
  const g = el("g", { transform: `translate(${x} ${BODEN})`, stroke: "#3b2c21", "stroke-width": 2, "stroke-linejoin": "round", "stroke-linecap": "round" });
  g.innerHTML = `<path d="M-13-50H13L11-4H2L0-40L-2-4H-11Z" fill="#3c3c46"/><path d="M-20 0q0-7 9-7h7v7zM-3 0q0-7 9-7h7v7z" fill="#1d1a19"/><path d="M-18-46L-15-88Q-14-98 0-98Q14-98 15-88L18-46Z" fill="#2b2b36"/><path d="M-6-97L0-78L6-97Z" fill="#fff"/><path d="M-4-93l8 5v-5l-8 5z" fill="#c22a22"/><circle cx="0" cy="-113" r="17" fill="#f0c39c"/><path d="M-22-124H20V-128H14V-152H-16V-128H-22Z" fill="#1d1a19"/><path d="M-16-105q5-6 9-1q5-4 9 1q-9 4-18 0z" fill="#6b6b6b"/><circle cx="-8" cy="-116" r="2" fill="#1d1a19" stroke="none"/>` + `<path d="M10-86L26-48" stroke-width="11"/><path d="M10-86L26-48" stroke="#2b2b36" stroke-width="8"/><path d="M20-44v-6h16v6" fill="none" stroke-width="3"/><rect x="6" y="-44" width="44" height="34" rx="4" fill="#b98a2e"/>`;
  add(g);
}
function schild(add, x, y, t, b, { rand = "#24221f", px = 31, dick = 2, tipp } = {}) { const r = add(kasten(x - b / 2, y - 21, b, 42, { fill: "#fff", stroke: rand, "stroke-width": dick, rx: 8 })), e = wort(add, [x, y + 2], t, px); e.style.fill = "#24221f"; e.style.stroke = "none"; e.style.pointerEvents = "none"; return r; }
const GELD4 = [4, 8, 12, 16];
function bus(svg, { mil = null, H = 400 } = {}) {
  const add = neuBild(svg, H); svg.classList.add("hell"); svg.setAttribute("viewBox", `0 -44 720 ${H + 44}`); // oben Himmel für die Knöpfe
  add(kasten(0, -44, 720, 444, { fill: "#cdeafc" })); add(kasten(0, 372, 720, 28, { fill: "#a9a49b" }));
  add(el("path", { d: "M8 352V84Q8 58 34 58H686Q712 58 712 84V130H700V312H712V352Q712 360 704 360H16Q8 360 8 352Z", fill: "#e9b93a", stroke: "#3b2c21", "stroke-width": 3 }));
  add(kasten(20, 74, 680, BODEN - 74, { fill: "#fbf3e2" })); for (const x of [30, 150, 270, 390, 530]) add(kasten(x, 142, x === 530 ? 140 : 100, 74, { fill: "#d9effb", stroke: "#c9b98f", "stroke-width": 3, rx: 8 }));
  add(kasten(20, BODEN, 692, 8, { fill: "#8d7a55" }));
  for (const x of [110, 610]) { add(el("circle", { cx: x, cy: 362, r: 26, fill: "#2b2725" })); add(el("circle", { cx: x, cy: 362, r: 11, fill: "#c9c5ba" })); }
  const s = wort(add, [360, 341], "1 Eis: 2 €", 34); s.style.fill = "#24221f"; s.style.stroke = "none";
  SITZ.forEach((_, i) => sitzt(add, i)); if (mil !== null) reicher(add, mil);
  GELD4.forEach((g, i) => schild(add, SITZ[i], 108, geld(g), 84)); if (mil !== null) schild(add, mil - 44, 108, MIO, 200);
  return add;
}
const MX = 640;
/* ---------- 1 Der leere Teller ---------- */
const TEIG = "#e3a94f", ESSER = ["Kind", "Kind", "Kind", "Prof.", "Ente"];
/* Der Stapel links wird reihum auf fünf Teller verteilt. t < 0: noch alles auf dem Stapel */
function stapelBild(svg, t = -1) {
  const p = 14, H = 330, u0 = H - 86, X = i => 120 * (i + .5), Y = k => u0 - (k + 1) * p, hoch = [15, 0, 0, 0, 0, 0], extra = [], fertig = t > 300 + 15 * 170;
  for (let k = 0; k < 15; k++) { const u = weich(t, 300 + k * 170, 420), z = k % 5 + 1; if (u <= 0) break; hoch[0]--; if (u >= 1) { hoch[z]++; continue; } const q = misch([X(0), Y(14 - k)], [X(z), Y(Math.floor(k / 5))], u); q[1] -= 40 * Math.sin(u * Math.PI); extra.push(q); }
  tuerme(svg, { namen: ["Stapel", ...ESSER], hoch, p, H, farbe: TEIG, extra, zahlen: [fertig ? null : t < 0 ? 15 : null, ...ESSER.map(() => fertig ? 3 : "?")], mehr: ({ add, X, u, b }) => { for (let i = 1; i < 6; i++) add(el("path", { d: `M${X(i) - b / 2 - 12} ${u - 1}h${b + 24}l-14 7h${-b + 4}z`, fill: "#cfe0ee", stroke: "#24221f", "stroke-width": 2 })); } });
}
const FILMTEXT = "Drei Kinder sitzen am Tisch. Sie haben 7, 5 und 3 Pfannkuchen. Professor Daumen sitzt daneben, sein Teller ist leer. Alle vier wollen gleich viel. Der Professor stapelt alles aufeinander und rechnet: 7 plus 5 plus 3 gleich 15, und 15 geteilt durch 3 gleich 5. Jedes Kind bekommt 5 Pfannkuchen. Der Professor will essen, aber sein Teller ist leer. Er gießt trotzdem Sirup darauf. Dann werden die Kinder gezählt: 1, 2, 3. Ihn hat er vergessen. 15 geteilt durch 3 ist falsch, denn auch wer 0 hat, zählt mit. Alle Pfannkuchen liegen wieder auf dem Stapel. Eine Ente kommt mit einem fünften Teller dazu. Die Frage ist noch offen.";
stapelBild($("b-teller-1")); beimZeigen["teller-1"] = einmal(filmBuehne($("teller-1"), szeneFilm("durchschnitt-1", FILMTEXT)));
folge($("a-teller-1"), [{ frage: "Wie viele Pfannkuchen bekommt jeder?", einheit: "Pfannkuchen", wert: 3, ok: "15 : 5 = 3. Alle fünf zählen mit, auch wer vorher einen leeren Teller hatte.",
  fehler: [{ wert: 5, text: "Du hast durch 3 geteilt. Auch wer einen leeren Teller hat, zählt mit." }, { wert: 3.75, text: "Du hast durch 4 geteilt. Die Ente isst auch mit." }, { wert: 15, text: "15 sind alle zusammen. Verteil sie auf die fünf Teller." }],
  sonst: "Verteil die 15 Pfannkuchen auf alle Teller, auf jeden gleich viele.", hilfen: ["Zähl die Teller: drei Kinder, der Professor und die Ente. Das sind 5.", "15 Pfannkuchen auf 5 Teller: 15 : 5 = 3."] }], { zeig: i => i ? spiel($("b-teller-1"), 3300, t => stapelBild($("b-teller-1"), t)) : stapelBild($("b-teller-1")) });

/* ---------- 2 Diagramme ---------- */
{ const svg = $("b-strich"), S = ["Schoko", "Vanille", "Erdbeere"], F = ["#7a4b2a", "#f6e2a0", "#e98aa2"], A = [0, 1, 0, 2, 0, 1, 0, 0, 1, 2, 1, 0], SOLL = [6, 4, 2], da = [0, 0, 0];
  const mal = t => { // Erst stehen die Antworten durcheinander, danach stapeln sie sich nach Sorten
    const add = neuBild(svg, 330), n = [0, 0, 0], B = 212, p = 44; if (t < 0) wort(add, [14, 30], "Die 12 Antworten", 32, "", "start");
    else add(linie([14, 276], [706, 276], { stroke: TEXT, "stroke-width": 3, opacity: weich(t, 0, 400) }));
    A.forEach((s, i) => { const von = [22 + (i % 3) * 232, 62 + Math.floor(i / 3) * 62], nach = [22 + s * 232, 276 - p - n[s] * p], u = t < 0 ? 0 : weich(t, 200 + i * 200, 700), [x, y] = misch(von, nach, u); n[s]++;
      add(kasten(x, y, B, 42, { fill: "var(--papier)", stroke: LEISE, "stroke-width": 2, rx: 6 })); add(el("circle", { cx: x + 24, cy: y + 21, r: 12, fill: F[s], stroke: TEXT, "stroke-width": 2 })); wort(add, [x + 46, y + 23], S[s], 31, "", "start"); });
    if (t > 3300) SOLL.forEach((v, i) => wort(add, [22 + i * 232 + B / 2, 304], v + "-mal", 34, "t-gross")); };
  const striche = n => { let d = "", k = 0; for (let i = 0; i < n; i++) { const g = Math.floor(i / 5), x = 8 + g * 66; d += i % 5 === 4 ? `<path d="M${x - 6} 34L${x + 44} 10"/>` : `<path d="M${x + (i % 5) * 12} 6V38"/>`; } return `<svg viewBox="0 0 150 44" role="img" aria-label="${n} Striche" stroke="currentColor" stroke-width="4" stroke-linecap="round">${d}</svg>`; };
  mal(-1);
  folge($("a-strich"), [{ frage: "Deine Strichliste", ok: "6 + 4 + 2 = 12 Antworten, keine fehlt. Wie oft etwas vorkommt, heißt Häufigkeit. Im Bild stapeln sich die Antworten. So entsteht ein Säulendiagramm.",
    mehr: `<table class="liste"><thead><tr><th>Sorte</th><th>Striche</th><th></th></tr></thead><tbody>${S.map(s => `<tr><td>${s}</td><td class="st"></td><td><button type="button" aria-label="${s}: ein Strich weniger">−</button><button type="button" aria-label="${s}: ein Strich mehr">+</button></td></tr>`).join("")}</tbody></table><div class="knoepfe"><button type="button" class="haupt">${symbol("check")}Prüfen</button></div>`,
    hilfen: ["Geh die Antworten der Reihe nach durch. Mach bei jeder gleich den Strich.", "Es sind 6-mal Schoko, 4-mal Vanille und 2-mal Erdbeere."],
    tun: (melde, fertig, box) => {
      const z = [...box.querySelectorAll("tbody tr")], neu = i => { z[i].querySelector(".st").innerHTML = striche(da[i]); };
      z.forEach((r, i) => { const [m, p] = r.querySelectorAll("button"); m.onclick = () => { da[i] = Math.max(0, da[i] - 1); neu(i); }; p.onclick = () => { da[i] = Math.min(10, da[i] + 1); neu(i); }; neu(i); });
      box.querySelector(".haupt").onclick = () => { const f = S.filter((_, i) => da[i] !== SOLL[i]); if (f.length) return melde(!summe(da) ? "Mach mit + für jede Antwort einen Strich." : summe(da) === 12 ? `Es sind 12 Striche, aber bei ${f.join(" und ")} stimmt es noch nicht.` : `Es sind 12 Antworten, du hast ${summe(da)} Striche. Schau noch einmal bei ${f.join(" und ")}.`);
        z.forEach((r, i) => { r.lastChild.textContent = SOLL[i]; }); box.querySelector("thead th:last-child").textContent = "Häufigkeit"; box.querySelector(".haupt").parentNode.remove(); fertig(); };
    } }], { zeig: i => i && spiel(svg, 3500, mal) }); }

{ const svg = $("b-saeule"), D = [["Mo", 30], ["Di", 40], ["Mi", 50], ["Do", 20], ["Fr", 60]], mal = (i, t = 0) => saeulen(svg, { titel: "Verkaufte Eiskugeln", yName: "Kugeln", bis: 70, linie: 10, daten: D, mehr: k => {
    const { add, X, Y, x0, u } = k; if (i === 0) { const x = X(4) + 50; add(el("path", { d: `M${x - 6} ${Y(0) - 2}h12V${Y(10) + 1}h-12`, fill: "none", stroke: LILA, "stroke-width": 5 })); wort(add, [x + 5, Y(10) - 22], "?", 40, "t-z"); }
    if (i === 1) wort(add, [X(2), Y(50) - 24], "?", 44, "t-z"); if (i === 2) ablesen(k, 2, 50, weich(t, 300, 1200)); } });
  folge($("a-saeule"), [
    { frage: "Zuerst die Einteilung: Wie viele Kugeln sind es von einer Linie zur nächsten? Auch die dünnen Linien zählen.", einheit: "Kugeln", wert: 10, ok: "Zwischen 0 und 20 liegt noch eine Linie. Das sind zwei gleiche Schritte, also 20 : 2 = 10.", fehler: [{ wert: 20, text: "20 sind es von Zahl zu Zahl. Dazwischen liegt aber noch eine Linie ohne Zahl." }, { wert: 1, text: "Schau links auf die Zahlen: Zwei Linien weiter oben sind es schon 20." }, { wert: 5, text: "Zähl die Schritte von 0 bis 20: Es sind zwei." }], sonst: "Schau links: Wie viele Schritte sind es von 0 bis 20?", hilfen: ["Von 0 bis 20 sind es zwei gleiche Schritte.", "20 : 2 = 10."] },
    { frage: "Wie viele Kugeln hat er am Mittwoch verkauft?", einheit: "Kugeln", wert: 50, ok: "Die Säule endet eine Linie über der 40, also bei 40 + 10 = 50.", fehler: [{ wert: 41, text: "Eine Linie weiter ist nicht 1 mehr. Es sind 10 mehr." }, { wert: 5, text: "Du hast die Linien gezählt. Jede Linie steht für 10 Kugeln." }, { wert: 45, text: "Die Säule geht bis zur nächsten Linie. Das sind 10 mehr als 40, nicht 5." }, { wert: 40, text: "Das ist der Dienstag, oder du bist eine Linie zu tief." }, { wert: 60, text: "Bei 60 endet der Freitag. Der Mittwoch endet eine Linie tiefer." }], sonst: "Geh vom oberen Rand der Säule gerade nach links.", hilfen: ["Geh vom oberen Rand der Säule nach links. Du triffst die Linie über der 40.", "Von Linie zu Linie sind es 10: 40 + 10 = 50."] }],
    { zeig: i => i < 2 ? mal(i) : spiel(svg, 1700, t => mal(2, t)) }); }

{ const svg = $("b-balken"), D = [["Bahnhof", 380], ["Markt", 270], ["Schwimmbad", 120]], X = v => 30 + v * 1.55, mal = t => {
    const add = neuBild(svg, 430); wort(add, [14, 30], "Eingestiegene Leute im Mai", 34, "", "start");
    for (let v = 0; v <= 400; v += 100) { add(linie([X(v), 62], [X(v), 348], { stroke: v ? LEISE : TEXT, "stroke-width": v ? 2 : 3, opacity: v ? .6 : 1 })); wort(add, [X(v), 374], v, 30); } wort(add, [360, 412], "Leute", 30).style.fill = LEISE;
    if (t >= 0) { const u = weich(t, 300, 900); add(linie([X(250), 210], [X(250), 210 + 100 * u], { stroke: LILA, "stroke-width": 4, "stroke-dasharray": "9 8" })); if (u >= 1) wort(add, [X(250), 330], "250", 30, "t-z"); }
    D.forEach(([n, w], i) => { const y = 80 + i * 92; wort(add, [X(0) + 12, y + 8], n, 31, "", "start"); add(kasten(X(0), y + 26, X(w) - X(0), 38, { fill: BLAU })); });
    wort(add, [X(270) + 14, 217], t < 0 ? "?" : t > 1300 ? "270" : "", 40, "t-z", "start"); };
  folge($("a-balken"), [{ frage: "Schätze: Wie viele Leute stiegen am Markt ein? Du darfst bis zu 15 Leute danebenliegen.", einheit: "Leute", wert: 270, tol: 15, ok: "Genau sind es 270. Beim Schätzen gilt alles von 255 bis 285. Der Trick: In der Mitte zwischen 200 und 300 liegt 250. Der Balken geht noch etwas weiter.",
    fehler: [{ wert: 250, tol: 5, text: "Fast. 250 ist genau die Mitte zwischen 200 und 300. Der Balken geht etwas weiter." }, { wert: 200, tol: 3, text: "Der Balken geht über die 200 hinaus." }, { wert: 300, tol: 14, text: "Bis zur 300 reicht der Balken nicht ganz." }, { wert: 380, tol: 20, text: "Das ist der Bahnhof. Gefragt ist der Markt, der mittlere Balken." }, { wert: 120, tol: 20, text: "Das ist das Schwimmbad. Gefragt ist der Markt." }, { wert: 2.7, tol: .3, text: "Unten stehen Hunderter: 100, 200, 300. Lies die Zahl dort ab." }],
    sonst: "Der Balken endet zwischen 200 und 300. Wo liegt die Mitte dazwischen?", hilfen: ["Der Balken endet zwischen 200 und 300. Die Mitte ist 250.", "Er geht etwas über die Mitte hinaus. 270 passt gut."] }], { zeig: i => i ? spiel(svg, 1500, mal) : mal(-1) }); }

{ const svg = $("b-stellen"), W = [30, 115], SOLL = [90, 70], N = ["Samstag", "Sonntag"]; let zu = false, regler = [];
  const mal = (t = -1) => { const k = saeulen(svg, { titel: "Verkaufte Eiskugeln", yName: "Kugeln", bis: 130, linie: 20, daten: N.map((n, i) => [n, W[i]]), mehr: k => { const { add, X, Y, b } = k;
      if (t < 0) N.forEach((_, i) => { add(kasten(X(i) - b / 2 - 10, Y(W[i]), b + 20, 4, { fill: LILA })); add(el("path", { d: `M${X(i) - 26} ${Y(W[i]) - 12}l12-16l12 16zM${X(i) + 2} ${Y(W[i]) - 28}h24l-12 16z`, fill: LILA })); add(kasten(X(i) - b, 100, b * 2, k.u - 100, { fill: "#fff", "fill-opacity": 0 })).style.cssText = "cursor:ns-resize;touch-action:none"; });
      else { ablesen(k, 0, 90, weich(t, 200, 900)); ablesen(k, 1, 70, weich(t, 1300, 900)); } } }); svg.masse = k; };
  const setz = (i, v) => { W[i] = Math.min(125, Math.max(0, Math.round(v / 5) * 5)); if (regler[i]) regler[i].value = W[i]; mal(); };
  let zieht = -1; const ort2 = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 720, (e.clientY - r.top) / r.height * 410]; }, hin = y => { const { Y } = svg.masse; setz(zieht, (Y(0) - y) / (Y(0) - Y(100)) * 100); };
  svg.addEventListener("pointerdown", e => { const [x, y] = ort2(e), { X, b } = svg.masse; zieht = zu ? -1 : N.findIndex((_, i) => Math.abs(x - X(i)) < b); if (zieht >= 0) { e.preventDefault(); svg.setPointerCapture(e.pointerId); hin(y); } });
  svg.addEventListener("pointermove", e => { if (zieht >= 0) hin(ort2(e)[1]); }); for (const n of ["pointerup", "pointercancel"]) svg.addEventListener(n, () => { zieht = -1; });
  folge($("a-stellen"), [{ frage: "Samstag 90 Kugeln, Sonntag 70 Kugeln", ok: "Von Linie zu Linie sind es 20. 90 liegt in der Mitte zwischen 80 und 100. 70 liegt in der Mitte zwischen 60 und 80.",
    mehr: N.map((n, i) => `<label class="regler">${n}<input type="range" min="0" max="125" step="5" value="${W[i]}"></label>`).join("") + `<div class="knoepfe"><button type="button" class="haupt">${symbol("check")}Prüfen</button></div>`,
    hilfen: ["Von 0 bis 40 sind es zwei Schritte. Von Linie zu Linie sind es also 20.", "Die Linien heißen 0, 20, 40, 60, 80, 100, 120. 90 liegt zwischen 80 und 100.", "Samstag: genau in die Mitte zwischen der Linie 80 und der nächsten Linie darüber. Sonntag: genau in die Mitte zwischen der Linie 80 und der nächsten Linie darunter."],
    tun: (melde, fertig, box) => { regler = [...box.querySelectorAll("input")]; regler.forEach((r, i) => { r.oninput = () => setz(i, +r.value); });
      box.querySelector(".haupt").onclick = () => { const f = N.findIndex((_, i) => Math.abs(W[i] - SOLL[i]) > 5); if (f < 0) { SOLL.forEach((v, i) => { W[i] = v; }); zu = true; regler.forEach(r => r.closest("label").remove()); box.querySelector(".haupt").parentNode.remove(); return fertig(); }
        melde(`${N[f]} stimmt noch nicht, die Säule ist zu ${W[f] > SOLL[f] ? "hoch" : "niedrig"}. Von Zahl zu Zahl sind es 40. Dazwischen liegt noch eine Linie. Wie viel ist es dann von Linie zu Linie?`); }; } }], { zeig: i => i ? spiel(svg, 2400, mal) : mal() }); }

{ const svg = $("b-arten"), N = ["Säulendiagramm", "Balkendiagramm", "Liniendiagramm", "Kreisdiagramm"], G = ["vergleicht Mengen", "auch für lange Namen", "wie sich etwas ändert", "Teile vom Ganzen"], O = [[0, 0], [360, 0], [0, 270], [360, 270]]; let antwort = () => {}, an = [];
  const mal = (offen = true) => { const add = neuBild(svg, 540);
    O.forEach(([x, y], i) => { const g = add(el("g", { transform: `translate(${x} ${y})` })), a = e => g.append(e); a(kasten(8, 8, 344, 254, { fill: "var(--papier)", stroke: an.includes(i) ? "var(--gut)" : LEISE, "stroke-width": an.includes(i) ? 7 : 2, rx: 12 }));
      if (i < 3) { a(linie([60, 30], [60, 172], { stroke: TEXT, "stroke-width": 3 })); a(linie([60, 172], [310, 172], { stroke: TEXT, "stroke-width": 3 })); }
      if (i === 0) [60, 110, 85, 130].forEach((h, k) => a(kasten(76 + k * 58, 172 - h, 40, h, { fill: BLAU }))); if (i === 1) [150, 230, 100].forEach((b, k) => a(kasten(60, 40 + k * 44, b, 30, { fill: BLAU })));
      if (i === 2) { const p = [[80, 90], [130, 130], [180, 70], [230, 110], [290, 88]]; a(el("polyline", { points: punkte(p), fill: "none", stroke: BLAU, "stroke-width": 6 })); p.forEach(q => a(el("circle", { cx: q[0], cy: q[1], r: 8, fill: BLAU }))); }
      if (i === 3) [[0, 162, BLAU], [162, 270, ORANGE], [270, 360, LILA]].forEach(([p, q, f]) => a(el("path", { d: sektor(180, 102, 78, p, q), fill: f, stroke: "var(--papier)", "stroke-width": 4 })));
      a(gr(schrift([180, 206], N[i]), 33)); { const e = gr(schrift([180, 242], G[i]), 29); e.style.fill = LEISE; a(e); }
      if (offen) { const r = kasten(8, 8, 344, 254, { fill: "#fff", "fill-opacity": 0, rx: 12 }); a(tippbar(r, N[i], () => antwort(i))); } }); };
  const s = (frage, gut, ok, sonst, hilfen) => ({ frage, ok, hilfen, tun: (melde, fertig) => { antwort = i => gut.includes(i) ? (an = gut, fertig()) : melde(sonst[i]); } });
  folge($("a-arten"), [
    s("Ein Gerät misst die Temperatur im Bus den ganzen Tag. Man soll den Verlauf ohne Lücke sehen. Tipp das beste Diagramm an.", [2], "Die Linie zeigt, wie sich etwas mit der Zeit ändert.", ["Das geht auch. Aber zwischen den Säulen oder Balken sind Lücken. Ein anderes zeigt den Verlauf besser.", "Das geht auch. Aber zwischen den Säulen oder Balken sind Lücken. Ein anderes zeigt den Verlauf besser.", "", "Der Kreis zeigt Teile von einem Ganzen. Eine Temperatur ist kein Teil von einem Ganzen."], ["Lies unter jedem Diagramm, was es gut zeigt. Welches zeigt, wie sich etwas ändert?", "Im Liniendiagramm geht die Linie nach oben, wenn es wärmer wird, und nach unten, wenn es kälter wird. Tipp es an."]),
    s("40 % vom Eis sind Schoko, 35 % Vanille und 25 % Erdbeere. Das sind zusammen 100 %. Man soll gut sehen, welcher Teil vom Ganzen jede Sorte ist. Tipp das beste Diagramm an.", [3], "Der ganze Kreis ist alles zusammen. Jedes Stück ist ein Teil davon.", ["Das geht auch. Aber eines zeigt besser, dass alles zusammen ein Ganzes ist.", "Das geht auch. Aber eines zeigt besser, dass alles zusammen ein Ganzes ist.", "Eine Linie zeigt, wie sich etwas mit der Zeit ändert. Hier geht es um Teile.", ""], ["Welche Form ist ein Ganzes, das man in Stücke schneiden kann?", "Der Kreis, wie eine Pizza. Tipp das Kreisdiagramm an."]),
    s("Drei Haltestellen: Wo steigen die meisten Leute ein? Tipp ein Diagramm an, das gut passt.", [0, 1], "Säulen und Balken passen beide. Man vergleicht, was höher oder länger ist. Bei langen Namen sind Balken praktisch, denn dann passt der Name daneben.", ["", "", "Eine Linie verbindet Punkte, zum Beispiel Uhrzeiten nacheinander. Zwischen zwei Haltestellen gibt es aber nichts zu verbinden.", "Damit sieht man die Teile vom Ganzen. Welche Haltestelle vorne liegt, sieht man woanders leichter."], ["Du willst vergleichen: Was ist am größten?", "Bei Säulen siehst du die höchste, bei Balken den längsten. Tipp eines von beiden an."])],
    { zeig: i => { an = i === 3 ? an : []; mal(i < 3); } }); }

/* Rechenfrage zum Diagramm: erst eine passende auswählen, dann selbst eine bauen, dann sie ausrechnen */
{ const svg = $("b-rechenfrage"), D = [["Mo", 150, "Montag"], ["Di", 250, "Dienstag"], ["Mi", 300, "Mittwoch"], ["Do", 50, "Donnerstag"], ["Fr", 200, "Freitag"]], tag = i => D[i][2]; let an = [], mehr = null, tippen = null;
  const bild = (t = -1) => { saeulen(svg, { titel: "Besucher im Freibad", yName: "Leute", bis: 340, linie: 50, daten: D.map(([n, w], i) => [n, w, an.includes(i) ? ORANGE : BLAU]), mehr: k => { const { add, X, b, u } = k;
      if (tippen) D.forEach((_, i) => { add(kasten(X(i) - b / 2 - 9, 104, b + 18, u - 100, { fill: LILA, "fill-opacity": .07, stroke: LILA, "stroke-width": an.includes(i) ? 6 : 3, "stroke-dasharray": an.includes(i) ? "none" : "9 7", rx: 8 })); add(tippbar(kasten(X(i) - b / 2 - 9, 104, b + 18, u - 60, { fill: "#fff", "fill-opacity": 0 }), tag(i), () => tippen(i))); });
      if (t >= 0) { an.forEach((i, j) => ablesen(k, i, D[i][1], weich(t, 300 + j * 900, 800))); if (t > 2100) wort(add, [400, 80], rechnung(), 34, "t-z"); } } });
    svg.setAttribute("aria-label", "Säulendiagramm: Besucher im Freibad von Montag bis Freitag. Links stehen die Zahlen 0, 100, 200 und 300. Dazwischen liegt immer noch eine Linie. " + (t >= 0 ? `Abgelesen: ${an.map(i => `${tag(i)} ${D[i][1]}`).join(", ")}. ${rechnung()}` : "Die höchste Säule ist der Mittwoch, die niedrigste der Donnerstag.")); };
  const zahlen = () => an.map(i => D[i][1]), rechnung = () => { const [a, b] = zahlen(); return `${a} ${mehr ? "−" : "+"} ${b} = ${mehr ? a - b : a + b}`; };
  const frage = () => { const [a, b] = an.map(tag), p = "…"; return mehr === null ? "Wie viele Leute …?" : mehr ? `Wie viele Leute kamen am ${a || p} mehr als am ${b || p}?` : `Wie viele Leute kamen am ${a || p} und am ${b || p} zusammen?`; };
  const S = [
    { frage: "Eine von diesen Fragen kannst du mit dem Diagramm beantworten. Welche?", ok: "Nach Mittwoch und Montag kannst du fragen: Beide Tage und die Zahl der Leute stehen im Diagramm.", antworten: [
      ["Wie viel Euro kostet der Eintritt?", false, "Preise stehen nicht im Diagramm. Schau auf die Achsen: Unten stehen Tage, links steht die Zahl der Leute."],
      ["Warum kamen am Donnerstag so wenige Leute?", false, "Du siehst, dass es wenige waren. Den Grund zeigt das Diagramm nicht. Such eine Frage, die nur Tage und Zahlen braucht."],
      ["Wie viele Leute kamen am Mittwoch mehr als am Montag?", true, "Beide Tage stehen unten, die Zahl der Leute liest du links ab. Mehr brauchst du nicht."],
      ["Wie viele Kinder kamen am Freitag?", false, "Das Diagramm zählt alle Leute zusammen. Wie viele davon Kinder sind, steht nicht da. Such eine Frage nach allen Leuten."]] },
    { frage: "Jetzt stellst du selbst eine Rechenfrage. Tipp im Bild zwei Tage an. Wähl dann, was du wissen willst.", ok: "Deine Frage passt. Alles, was du dafür brauchst, steht im Diagramm.",
      mehr: `<div class="knoepfe" id="rf-art"><button type="button" aria-pressed="false">Wie viele zusammen?</button><button type="button" aria-pressed="false">Wie viele mehr?</button></div><p>Deine Frage: <strong id="rf-satz"></strong></p><div class="knoepfe"><button type="button" class="haupt">${symbol("check")}Diese Frage nehmen</button></div>`,
      hilfen: ["Tipp im Bild auf zwei Säulen, zum Beispiel auf Di und Fr. Sie werden orange.", "Tipp dann auf „Wie viele zusammen?“ und danach auf „Diese Frage nehmen“."],
      tun: (melde, fertig, box) => {
        const art = [...box.querySelectorAll("#rf-art button")], neu = () => { if (mehr && an.length === 2) an.sort((a, b) => D[b][1] - D[a][1]); box.querySelector("#rf-satz").textContent = frage(); art.forEach((b, i) => { b.setAttribute("aria-pressed", mehr === null ? "false" : String(mehr === !!i)); b.style.borderColor = mehr === !!i ? "var(--akzent)" : ""; b.style.borderWidth = mehr === !!i ? "3px" : ""; }); bild(); const aus = box.querySelector(".antwort"); aus.className = "antwort"; aus.innerHTML = ""; };
        tippen = i => { an = an.includes(i) ? an.filter(k => k !== i) : [...an.slice(-1), i]; neu(); svg.querySelectorAll("[role=button]")[i]?.focus({ preventScroll: true }); }; art.forEach((b, i) => { b.onclick = () => { mehr = !!i; neu(); }; }); neu();
        box.querySelector(".haupt").onclick = () => {
          if (an.length < 2) return melde(an.length ? `Du hast erst den ${tag(an[0])} gewählt. Tipp im Bild noch einen Tag an.` : "Tipp zuerst im Bild zwei Säulen an.");
          if (mehr === null) return melde("Wähl noch aus: „Wie viele zusammen?“ oder „Wie viele mehr?“");
          if (mehr && an.includes(0) && an.includes(2)) return melde("Diese Frage stand schon oben. Tipp im Bild einen anderen Tag an.");
          const [a, b] = zahlen(), [A, B] = an.map(tag), w = mehr ? a - b : a + b; tippen = null;
          Object.assign(S[2], { frage: "Rechne deine Frage aus: " + frage(), wert: w, ok: `Am ${A} waren es ${a} Leute, am ${B} ${b}. ${rechnung()}.`, hilfen: [`Lies beide Säulen ab. Von Linie zu Linie sind es 50 Leute.`, `Am ${A} waren es ${a} Leute, am ${B} waren es ${b}.`, `${rechnung()}.`],
            sonst: `Lies beide Säulen ab. Von Linie zu Linie sind es 50 Leute. ${mehr ? "Zieh dann ab." : "Zähl dann zusammen."}`,
            fehler: [{ wert: mehr ? a + b : Math.abs(a - b), text: mehr ? "Du hast zusammengezählt. „Wie viele mehr“ fragt nach dem Unterschied. Zieh ab." : "Du hast abgezogen. „Zusammen“ heißt: Zähl beide Tage zusammen." }, { wert: a, text: `So viele Leute kamen am ${A}. Was ist mit dem ${B}?` }, { wert: b, text: `So viele Leute kamen am ${B}. Was ist mit dem ${A}?` }, { wert: w / 50, text: "Du hast die Linien gezählt. Jede Linie steht für 50 Leute." }] });
          art[0].parentNode.remove(); box.querySelector(".haupt").parentNode.remove(); fertig(); };
      } },
    { frage: "", einheit: "Leute", wert: 0, ok: "", sonst: "", hilfen: [] }];
  folge($("a-rechenfrage"), S, { zeig: i => i < 3 ? bild() : spiel(svg, 2600, bild) }); }

/* ---------- 3 Durchschnitt ---------- */
{ const svg = $("b-tuerme"), N = ["Ada", "Ben", "Cem", "Dana"], T = [2, 7, 3, 4]; let hand = null, busy = false, zu = false, ende = () => {}, sagen = () => {};
  const mal = (extra = [], fokus = -1) => { const k = tuerme(svg, { namen: N, hoch: T, zahlen: T.map((v, i) => v + (hand === i && !busy ? 0 : 0) + " €"), extra: hand !== null && !extra.length ? [[180 * (hand + .5), 24]] : extra, linieBei: zu ? 4 : null, mehr: ({ add, X, b }) => { if (!zu) N.forEach((n, i) => { const r = tippbar(add(kasten(X(i) - 82, 6, 164, 318, { fill: "#fff", "fill-opacity": 0, rx: 10, ...(hand === i ? { stroke: LILA, "stroke-width": 4 } : {}) })), `${n}: ${T[i]} Euro`, () => tipp(i)); if (i === fokus) r.focus({ preventScroll: true }); }); } }); return k; };
  const Y = k => 244 - (k + 1) * 22, X = i => 180 * (i + .5);
  async function tipp(i) {
    if (busy || zu) return; const f = svg.contains(document.activeElement) ? i : -1;
    if (hand === null) { if (!T[i]) return sagen("Dieser Turm ist leer."); busy = true; T[i]--; await fahrt(180, u => mal([[X(i), Y(T[i]) + (24 - Y(T[i])) * u]])); hand = i; busy = false; return mal([], f); }
    busy = true; const a = hand; await fahrt(a === i ? 180 : 380, u => mal([[X(a) + (X(i) - X(a)) * u, 24 + (Y(T[i]) - 24) * u * u]])); T[i]++; hand = null; busy = false; mal([], f);
    if (T.every(v => v === 4)) { zu = true; ende(); }
  }
  folge($("a-tuerme"), [{ frage: "Leg Münzen um, bis alle Türme gleich hoch sind.", ok: "Jedes Kind hat jetzt 4 €. Kein Euro kam dazu, keiner ging weg. Dieser Wert heißt Durchschnitt: Der Durchschnitt von 2 €, 7 €, 3 € und 4 € ist 4 €.",
    hilfen: ["Nimm vom höchsten Turm und leg auf den niedrigsten.", "Ben gibt Ada 2 Münzen und Cem 1 Münze. Dann sind alle Türme gleich hoch."], tun: (melde, fertig) => { ende = fertig; sagen = melde; } }], { zeig: () => mal() }); }

{ const svg = $("b-summe"), N = ["Ada", "Ben", "Cem", "Dana"], A = [6, 1, 8, 5], p = 11, H = 372, X = i => 180 * (i + .5), Y = k => H - 86 - (k + 1) * p, o = { namen: N, p, H };
  const start = A.flatMap((n, i) => Array.from({ length: n }, (_, k) => [X(i), Y(k)])), haufen = start.map((_, k) => [360, Y(k)]), teil = start.map((_, k) => [X(k % 4), Y(Math.floor(k / 4))]);
  const mal = (i, t) => { if (i === 0) return tuerme(svg, { ...o, hoch: A, zahlen: A.map(v => v + " €") });
    const q = i === 1 ? start.map((s, k) => misch(s, haufen[k], weich(t, 200 + k * 70, 500))) : haufen.map((_, k) => misch(haufen[k], teil[19 - k], weich(t, 200 + (19 - k) * 110, 500))), aus = t >= (i === 1 ? 2100 : 2800);
    tuerme(svg, { ...o, hoch: [0, 0, 0, 0], extra: q, zahlen: [0, 1, 2, 3].map(() => i === 1 ? (aus ? "?" : null) : aus ? "5 €" : null), mehr: ({ add }) => { if (i === 1 && aus) wort(add, [360, 34], "20 €", 36, "t-klein"); } }); };
  folge($("a-summe"), [
    { frage: "Alle vier legen ihr Geld auf einen Haufen. Wie viel Geld liegt dann dort?", einheit: "€", wert: 20, ok: "6 + 1 + 8 + 5 = 20. Alles zusammen heißt Summe.", fehler: [{ wert: 4, text: "4 Kinder sind es. Gefragt ist das Geld von allen zusammen." }, { wert: 19, text: "Fast. Vielleicht fehlt der eine Euro von Ben." }], sonst: "Zähl das Geld von allen vier Kindern zusammen.", hilfen: ["Rechne 6 + 1 + 8 + 5.", "Es sind 20 €."] },
    { frage: "Der Haufen wird gerecht verteilt. Wie viel bekommt jedes Kind?", einheit: "€", wert: 5, ok: "20 € für 4 Kinder: 20 : 4 = 5. Der Durchschnitt ist 5 €.<span class=\"regel\">Durchschnitt =<br>Summe : Anzahl</span>Die Anzahl sagt, wie viele Werte es sind. Der Durchschnitt heißt auch Mittelwert oder arithmetisches Mittel.", fehler: [{ wert: 80, text: "Du hast mal gerechnet. Beim Verteilen wird geteilt." }, { wert: 20, text: "20 € ist der ganze Haufen. Vier Kinder teilen sich ihn." }, { wert: 4, text: "4 Kinder sind es. Wie viel Euro bekommt jedes?" }, { wert: 10, text: "Dann wären es nur 2 Kinder. Es sind aber 4." }], sonst: "20 € werden auf 4 Kinder verteilt.", hilfen: ["Es sind 4 Kinder. Teile den Haufen in 4 gleiche Teile.", "20 : 4 = 5."] }],
    { ende: 5, zeig: i => i === 0 ? mal(0) : spiel(svg, i === 1 ? 2200 : 2900, t => mal(i, t)) }); }

{ const svg = $("b-null"), o = { namen: ["Mo", "Di", "Mi", "Do", "Fr"], hoch: [4, 0, 5, 3, 8], zahlen: ["4", "0", "5", "3", "8"], farbe: "#a9d3ee" }, E = 300 + wege(o.hoch).length * 480;
  folge($("a-null"), [{ frage: "Von Montag bis Freitag: Wie viele Becher waren es im Durchschnitt an einem Tag?", einheit: "Becher", wert: 4, ok: "4 + 0 + 5 + 3 + 8 = 20 Becher an 5 Tagen, also 20 : 5 = 4. Der Dienstag ist auch ein Tag. Eine 0 ändert die Summe nicht, aber sie zählt bei der Anzahl mit.",
    fehler: [{ wert: 5, text: "Du hast durch 4 geteilt. Der Dienstag mit 0 Bechern ist aber auch ein Tag." }, { wert: 20, text: "20 ist die Summe. Verteil sie noch auf die Tage." }, { wert: 100, text: "Du hast mal gerechnet. Beim Verteilen wird geteilt." }], sonst: "Zuerst die Summe von allen Tagen, dann durch die Anzahl der Tage.", hilfen: ["Summe: 4 + 0 + 5 + 3 + 8 = 20 Becher.", "Es sind 5 Tage, der Dienstag zählt mit.", "20 : 5 = 4."] }],
    { zeig: i => i ? spiel(svg, E, t => ausgleich(svg, o, t)) : tuerme(svg, o) }); }

{ const svg = $("b-noten"), W = [1, 2, 3, 5], O = [4, 3, 2, 1], T = { oben: "Note", unten: "Wie oft?", werte: W, oft: O }, mal = (i, t) => { const add = neuBild(svg, i ? 320 : 160); tabelle(add, T); if (i) zettel(add, W, O, i > 1 ? 1e6 : t); if (i === 1 && t > 2200) wort(add, [14, 284], "Summe: ?", 36, "t-z", "start"); if (i > 1) wort(add, [14, 284], i === 2 ? "Summe: 21" : "Summe: 21", 36, "t-klein", "start"); if (i > 1) wort(add, [300, 284], i === 2 ? "Durchschnitt: ?" : "Durchschnitt: 2,1", 36, i === 2 ? "t-z" : "t-klein", "start").setAttribute("opacity", i === 2 ? 1 : weich(t, 300, 600)); };
  folge($("a-noten"), [
    { frage: "In der Tabelle stehen alle Arbeiten der Klasse. Wie viele Arbeiten sind es?", einheit: "Arbeiten", wert: 10, ok: "4 + 3 + 2 + 1 = 10. Im Bild liegt für jede Arbeit ein Zettel mit der Note.", fehler: [{ wert: 4, text: "4 verschiedene Noten gibt es. Manche kamen aber mehrmals vor. Zähl die untere Zeile zusammen." }, { wert: 11, text: "Du hast die Noten 1, 2, 3 und 5 zusammengezählt. Wie viele Arbeiten es sind, steht in der unteren Zeile." }], sonst: "Die untere Zeile sagt, wie oft jede Note vorkam.", hilfen: ["4 Arbeiten haben die Note 1, 3 Arbeiten die Note 2, und so weiter.", "4 + 3 + 2 + 1 = 10."] },
    { frage: "Wie groß ist die Summe aller 10 Noten?", wert: 21, ok: "4 · 1 + 3 · 2 + 2 · 3 + 1 · 5 = 4 + 6 + 6 + 5 = 21.", fehler: [{ wert: 11, text: "Du hast jede Note nur einmal genommen. Die Note 1 gibt es aber 4-mal, die Note 2 gibt es 3-mal." }, { wert: 10, text: "10 Arbeiten sind es. Jetzt zählst du die Noten auf den Zetteln zusammen." }, { wert: 17, text: "Die Note 1 kommt 4-mal vor. Das sind 4 · 1 = 4, nicht 0." }], sonst: "Zähl die Noten auf allen 10 Zetteln zusammen.", hilfen: ["4-mal die 1 sind 4. 3-mal die 2 sind 6. 2-mal die 3 sind 6. 1-mal die 5 sind 5.", "4 + 6 + 6 + 5 = 21."] },
    { frage: "Welche Note hat die Klasse im Durchschnitt?", wert: 2.1, ok: "Summe 21, Anzahl 10: 21 : 10 = 2,1. Du teilst durch die Zahl der Arbeiten, nicht durch die Zahl der verschiedenen Noten.", fehler: [{ wert: 5.25, text: "Du hast durch 4 geteilt, weil es 4 verschiedene Noten gibt. Es sind aber 10 Arbeiten." }, { wert: 2.75, text: "Du hast (1 + 2 + 3 + 5) : 4 gerechnet. Die Note 1 kam aber 4-mal vor, die 5 nur einmal." }, { wert: 2, text: "Gerundet stimmt das. Schreib das genaue Ergebnis mit Komma." }, { wert: .476, tol: .01, text: "Andersherum: die Summe durch die Anzahl." }, { wert: 210, text: "Teile durch 10, nicht mal 10." }], sonst: "Teile die Summe durch die Anzahl der Arbeiten.", hilfen: ["Die Summe ist 21. Es sind 10 Arbeiten.", "21 : 10 = 2,1."] }],
    { ende: 2.1, zeig: i => i === 0 ? mal(0) : i === 2 ? mal(2) : spiel(svg, i === 1 ? 2400 : 1000, t => mal(i, t)) }); }
{ const add = neuBild($("b-heft"), 160); tabelle(add, { oben: "Kugeln|pro Kunde", unten: "Anzahl|der Kunden", werte: [1, 2, 3], oft: ["3", "4", "1"] }); }
$("heft-1").innerHTML = heftSchritte([["Wie viele Kunden sind es? Zähl die untere Zeile zusammen.", enger("3 + 4 + 1 = 8")], ["Wie viele Kugeln sind es zusammen? Nimm jede Zahl so oft, wie sie vorkommt.", enger("3 · 1 + 4 · 2 + 1 · 3 = 14")], ["Teile die Summe durch die Anzahl der Kunden.", enger("14 : 8 = 1,75")], ["Schreib einen Antwortsatz.", '<span style="white-space:normal">Ein Kunde kauft im Durchschnitt 1,75 Kugeln.</span>']]);

{ const svg = $("b-fehlt"), D = [25, 40, 20], ziel = ({ add, Y, x0 }) => { add(linie([x0, Y(30)], [700, Y(30)], { stroke: ORANGE, "stroke-width": 5, "stroke-dasharray": "12 9" })); wort(add, [700, Y(30) - 26], "Ziel: Durchschnitt 30", 30, "t-klein", "end"); }, gleichHoch = () => saeulen(svg, { titel: "Jeden Tag gleich viele", yName: "Becher", bis: 45, linie: 10, jede: 1, daten: ["Mo", "Di", "Mi", "Do"].map(n => [n, 30]), mehr: k => { ziel(k); D.concat(0).forEach((_, i) => { wort(k.add, [k.X(i), k.Y(0) - 26], 30, 36).style.cssText += ";fill:#fff;stroke:none"; }); } }), mal = t => { const u = weich(t, 200, 700), a = weich(t, 1300, 700), b = weich(t, 2100, 700), c = weich(t, 2900, 700);
    saeulen(svg, { titel: "Verkaufte Becher", yName: "Becher", bis: 45, linie: 10, jede: 1, daten: [["Mo", 25], ["Di", a > 0 ? b > 0 ? 30 : 35 : 40], ["Mi", 20], ["Do", t < 0 ? 0 : c > 0 ? 30 : 35 * u, LILA]], mehr: ({ add, X, Y, b: w, x0 }) => {
      const stueck = (i, j, von, nach, v) => { if (v <= 0) return; const h = Y(0) - Y(5), q = misch([X(i) - w / 2, Y(von + 5)], [X(j) - w / 2, Y(nach + 5)], v); add(kasten(...q, w, h, { fill: i === 3 ? LILA : BLAU, stroke: "var(--papier)", "stroke-width": 2 })); };
      stueck(1, 0, 35, 25, a); stueck(1, 2, 30, 20, b); stueck(3, 2, 30, 25, c);
      if (t < 0) ziel({ add, Y, x0 }); else add(linie([x0, Y(30)], [700, Y(30)], { stroke: ORANGE, "stroke-width": 5, "stroke-dasharray": "12 9" }));
      if (t < 1300) D.forEach((v, i) => { wort(add, [X(i), Y(0) - 26], v, 36).style.cssText += ";fill:#fff;stroke:none"; }); if (t < 0) wort(add, [X(3), Y(0) - 28], "?", 46, "t-z"); else if (t < 1300 && t > 900) wort(add, [X(3), Y(0) - 26], "35", 36).style.cssText += ";fill:#fff;stroke:none"; } }); };
  const F = () => svg.querySelectorAll('text[style*="#fff"]').forEach(e => { e.style.fill = "var(--papier)"; });
  folge($("a-fehlt"), [
    { frage: "Stell dir zuerst vor, er verkauft an jedem der 4 Tage genau 30 Becher. Wie viele Becher sind das zusammen?", einheit: "Becher", wert: 120, ok: "4 · 30 = 120 Becher. Auch wenn die Tage verschieden sind: Für den Durchschnitt 30 braucht er zusammen 120 Becher.", fehler: [{ wert: 85, text: "85 hat er bisher wirklich verkauft. Hier stellen wir uns vor, es wären jeden Tag 30." }, { wert: 90, text: "Das wären 3 Tage. Der Donnerstag gehört auch dazu." }, { wert: 7.5, text: "Du hast geteilt. Gesucht ist aber alles zusammen, also mal." }, { wert: 115, text: "Hier sollen alle vier Tage 30 Becher haben, so wie im Bild." }], sonst: "Zähl die vier gleich hohen Säulen zusammen.", hilfen: ["Es sind vier Säulen, jede steht für 30 Becher.", "4 · 30 = 120."] },
    { frage: "Montag bis Mittwoch waren es 25, 40 und 20 Becher. Wie viele muss er am Donnerstag verkaufen, damit es zusammen 120 sind?", einheit: "Becher", wert: 35, ok: "Bisher sind es 25 + 40 + 20 = 85 Becher. Es fehlen 120 − 85 = 35. Im Bild siehst du: Verteilt man alles gerecht, sind es an jedem Tag 30.", fehler: [{ wert: 85, text: "So viele hat er schon verkauft. Wie viele fehlen noch bis 120?" }, { wert: 30, text: "30 ist der Durchschnitt. Mit 30 am Donnerstag wären es zusammen nur 115 Becher." }, { wert: 120, text: "120 sind es an allen vier Tagen. Drei Tage sind schon vorbei." }, { wert: 40, text: "So viele waren es am Dienstag. Rechne aus, was bis 120 noch fehlt." }], sonst: "Zähl zusammen, was er schon verkauft hat. Wie viel fehlt bis 120?", hilfen: ["Montag bis Mittwoch: 25 + 40 + 20 = 85 Becher.", "120 − 85 = 35."] }],
    { ende: 35, zeig: i => { i === 0 ? gleichHoch() : i === 1 ? mal(-1) : spiel(svg, 3700, t => { mal(t); F(); }); F(); } }); }

/* ---------- 4 Zentralwert ---------- */
{ const svg = $("b-ordnen"), W = [9, 4, 15, 6, 11], S = sortiert(W), liegt = []; let phase = 0, busy = false, zu = false, melden = () => {}, weiterF = () => {};
  const mal = (flieg = null, u = 0, fokus = false) => { const add = neuBild(svg, 316); zeile1(add, "Gewartet, in Minuten:", 30); zeile1(add, "Der Größe nach geordnet:", 178);
    W.forEach((w, i) => { const k = liegt.indexOf(w), x = kartenX(5, i); if (k >= 0 && flieg !== w) return void add(kasten(x - KB / 2, 59, KB, 74, { fill: "none", stroke: LEISE, "stroke-width": 2, "stroke-dasharray": "5 6", rx: 8 })); if (k < 0) { karte(add, x, 96, w); tippbar(add(kasten(x - 48, 50, 96, 92, { fill: "#fff", "fill-opacity": 0 })), `${w} Minuten`, () => tipp(w)); } });
    liegt.forEach((w, k) => { const [x, y] = flieg === w ? misch([kartenX(5, W.indexOf(w)), 96], [kartenX(5, k), 252], u) : [kartenX(5, k), 252], m = zu && k === 2; karte(add, x, y, w, { rand: m ? LILA : LEISE, dick: m ? 7 : 3, matt: zu && !m ? .6 : 1 }); if (phase === 1) tippbar(add(kasten(x - 48, 206, 96, 92, { fill: "#fff", "fill-opacity": 0 })), `${w} Minuten`, () => mitte(k)); });
    if (fokus) svg.querySelector("[role=button]")?.focus({ preventScroll: true }); };
  async function tipp(w) { if (busy || phase) return; const soll = S[liegt.length]; if (w !== soll) return melden(`${w} ist noch nicht dran. Es gibt noch eine kleinere Zahl.`); const f = svg.contains(document.activeElement); busy = true; liegt.push(w); await fahrt(420, u => mal(w, u)); busy = false; mal(null, 0, f); if (liegt.length === 5) weiterF(); }
  function mitte(k) { if (zu) return; if (k !== 2) return melden(`Links von der ${S[k]} ${k === 1 ? "liegt 1 Karte" : `liegen ${k} Karten`}, rechts ${k === 3 ? "liegt 1" : `liegen ${4 - k}`}. In der Mitte müssen es auf beiden Seiten gleich viele sein.`); zu = true; phase = 2; weiterF(); }
  folge($("a-ordnen"), [
    { frage: "Tipp die Karten der Größe nach an. Fang mit der kleinsten Zahl an.", ok: "4, 6, 9, 11, 15. Jetzt sind sie geordnet.", hilfen: ["Such immer die kleinste Zahl, die oben noch liegt.", "Tipp nacheinander: 4, 6, 9, 11, 15."], tun: (m, f) => { melden = m; weiterF = f; } },
    { frage: "Welche Karte liegt in der unteren Reihe genau in der Mitte? Tipp sie an.", ok: "Links liegen zwei kleinere Zahlen, rechts zwei größere. 9 ist der Zentralwert, auch Median genannt. Ohne Ordnen läge die 15 in der Mitte. Das ist aber die größte Zahl.", hilfen: ["Links und rechts müssen gleich viele Karten liegen.", "Zwei links, zwei rechts: Das ist die 9."], tun: (m, f) => { melden = m; weiterF = f; } }],
    { zeig: i => { phase = i; mal(); } }); }

{ const svg = $("b-gerade"), W = [5, 3, 13, 25, 8, 12], T = "Gewartet, in Minuten:";
  folge($("a-gerade"), [{ frage: "Wie groß ist der Zentralwert?", einheit: "Minuten", wert: 10, ok: "Geordnet: 3, 5, 8, 12, 13, 25. In der Mitte stehen 8 und 12. Genau dazwischen liegt 10. Rechnen kannst du es so: (8 + 12) : 2 = 10.",
    fehler: [{ wert: 19, text: "Du hast die Mitte zwischen 13 und 25 genommen. Ordne die Zahlen zuerst der Größe nach." }, { wert: 13, text: "Hast du zuerst geordnet? Dann stehen andere Zahlen in der Mitte." }, { wert: 25, text: "Das ist die größte Zahl. Ordne zuerst der Größe nach." }, { wert: 8, text: "8 ist eine der beiden Zahlen in der Mitte. Rechts davon sind es aber mehr Werte als links. Nimm die Mitte zwischen beiden." }, { wert: 12, text: "12 ist eine der beiden Zahlen in der Mitte. Links davon sind es aber mehr Werte als rechts. Nimm die Mitte zwischen beiden." }, { wert: 11, text: "11 ist der Durchschnitt. Gefragt ist der Zentralwert: ordnen und die Mitte suchen." }, { wert: 20, text: "Du hast 8 + 12 gerechnet. Teile noch durch 2, dann bist du in der Mitte." }],
    sonst: "Schreib die sechs Zahlen geordnet auf. Welche zwei stehen in der Mitte?", hilfen: ["Geordnet: 3, 5, 8, 12, 13, 25.", "Streich links und rechts immer eine weg. Übrig bleiben 8 und 12.", "Die Mitte zwischen 8 und 12: (8 + 12) : 2 = 10."] }], { zeig: i => mitteBild(svg, W, -1, T) || (i && spiel(svg, 3200, t => mitteBild(svg, W, t, T))) }); }

{ const svg = $("b-schieber"), X = v => 48 + v * 5.2, klemm = (x, b) => Math.min(Math.max(x, b / 2 + 8), 712 - b / 2); const VIER = [10, 20, 30, 40]; let v5 = 50;
  const mal = () => { const add = neuBild(svg, 350), alle = [...VIER, v5], d = mittel(alle), z = median(alle), y = 184;
    add(linie([X(0), y], [X(120), y], { stroke: TEXT, "stroke-width": 3 })); for (const v of [0, 10, 20, 30, 40, 60, 80, 100, 120]) { add(linie([X(v), y - 8], [X(v), y + 8], { stroke: TEXT, "stroke-width": 2 })); wort(add, [X(v), y + 32], v, 30); }
    alle.forEach((v, i) => add(el("circle", { cx: X(v), cy: y - 17, r: i === 4 ? 15 : 11, fill: i === 4 ? BLAU : LEISE })));
    const zeiger = (v, y1, y2, f) => add(el("path", { d: `M${X(v)} ${y1}l-14 ${y2}h28z`, fill: f }));
    wort(add, [klemm(X(v5), 270), 32], "5. Person: " + geld(v5), 32, "t-gross"); zeiger(z, y - 34, -24, LILA); wort(add, [klemm(X(z), 300), y - 82], "Zentralwert " + geld(z), 32, "t-z");
    zeiger(d, y + 56, 24, ORANGE); wort(add, [klemm(X(d), 330), y + 108], "Durchschnitt " + geld(d), 32, "t-klein"); wort(add, [706, 334], "Geld in €", 28, "", "end").style.fill = LEISE; };
  folge($("a-schieber"), [
    { frage: "Gib der fünften Person so viel Geld, dass der Durchschnitt 40 € ist.", mehr: `<label class="regler">Geld der 5. Person<input type="range" min="50" max="120" step="10" value="50"><span class="enden"><span>50 €</span><span>120 €</span></span></label>`, ok: "Bei 100 € ist der Durchschnitt 40 €. Summe: 10 + 20 + 30 + 40 + 100 = 200, und 200 : 5 = 40.", hilfen: ["Schieb den Regler nach rechts und schau auf den orangen Zeiger.", "Schieb bis 100 €."],
      tun: (m, fertig, box) => { const r = box.querySelector("input"); r.oninput = () => { v5 = +r.value; mal(); }; r.onchange = () => { v5 = +r.value; mal(); if (v5 === 100) { r.disabled = true; fertig(); } else m(`Bei ${v5} € für die fünfte Person ist der Durchschnitt ${geld(mittel([...VIER, v5]))}. Er soll 40 € sein.`); }; } },
    { frage: "Am Anfang waren Durchschnitt und Zentralwert beide 30 €. Was ist jetzt anders?", antworten: [["Der Durchschnitt ist gestiegen, der Zentralwert ist gleich geblieben.", true, "Eine einzige Person hat den Durchschnitt von 30 € auf 40 € gezogen. Beim Zentralwert zählt nur, wer in der Mitte steht. Das ist immer noch die Person mit 30 €. Ein Wert, der weit weg von allen anderen liegt, heißt Ausreißer."], ["Beide sind gestiegen.", false, "Schau auf den lila Zeiger. Hat er sich bewegt?"], ["Beide sind gleich geblieben.", false, "Der Durchschnitt steht jetzt bei 40 €. Vorher waren es 30 €."]] }],
    { zeig: () => mal() }); }

{ const svg = $("b-bus-2"), mal = (i, t) => { const m = i === 0 ? null : i === 1 ? 780 + (MX - 780) * weich(t, 200, 1400) : MX, add = bus(svg, { mil: m, H: 510 });
    add(kasten(0, 400, 720, 110, { fill: "#fff" })); const z = (x, y, a, b, f) => { const e = wort(add, [x, y], a, 34, "", "start"), g = wort(add, [x + 236, y], b, 38, "", "start"); e.style.fill = "#24221f"; g.style.fill = f; };
    const d = i === 0 || i === 1 ? "?" : i === 2 ? geld(Math.round(10 + (200008 - 10) * weich(t, 300, 1500) ** 3)) : geld(200008); z(20, 428, "Durchschnitt", d, "#b84a00"); if (i >= 2) z(20, 480, "Zentralwert", i === 2 ? "?" : geld(12), "#8a1660");
    if (i === 3) { const u = weich(t, 200, 900), x = 206 + (254 - 206) * u; add(el("path", { d: `M${x} 134l-15 -0M${x} 84l-14-24h28z`, fill: "#8a1660" })); if (u >= 1) schild(add, 254, 108, "12 €", 84, { rand: "#8a1660", dick: 6 }); } };
  folge($("a-bus-2"), [
    { frage: "Vier Leute sitzen im Bus. Wie viel Geld haben sie im Durchschnitt?", einheit: "€", wert: 10, ok: "4 + 8 + 12 + 16 = 40 und 40 : 4 = 10. Der Durchschnitt ist 10 €.", fehler: [{ wert: 40, text: "40 € ist die Summe. Verteil sie auf die 4 Leute." }, { wert: 8, text: "Du hast durch 5 geteilt. Der Professor zählt nicht mit, es sind 4 Leute." }], sonst: "Summe durch Anzahl.", hilfen: ["Summe: 4 + 8 + 12 + 16 = 40.", "40 : 4 = 10."] },
    { frage: `Der Millionär mit ${MIO} steigt ein. Wie groß ist der Durchschnitt jetzt?`, einheit: "€", wert: 200008, ok: "1 000 040 : 5 = 200 008. Der Durchschnitt springt von 10 € auf 200 008 €. So viel hat hier aber niemand.".replace(/(\d) (?=\d{3})/g, "$1" + FEST), fehler: [{ wert: 250010, text: "Du hast durch 4 geteilt. Mit dem Millionär sind es 5 Leute." }, { wert: 200000, text: "Fast. Die 40 € der anderen gehören auch zur Summe." }, { wert: 1000040, text: "Das ist die Summe. Teile sie noch durch die Anzahl der Leute." }, { wert: 500005, text: "Du hast den alten Durchschnitt mit der Million gemischt. Fang neu an: Summe von allen fünf." }], sonst: "Zuerst die Summe von allen fünf Leuten, dann durch die Anzahl. Du darfst den Taschenrechner nehmen.", hilfen: [`Summe: 40 + 1${FEST}000${FEST}000 = 1${FEST}000${FEST}040.`, "Jetzt sind es 5 Leute.", `1${FEST}000${FEST}040 : 5 = 200${FEST}008.`] },
    { frage: "Wie groß ist der Zentralwert mit dem Millionär?", einheit: "€", wert: 12, ok: "Geordnet sind es 4, 8, 12, 16 und die Million. In der Mitte steht 12. Vorher war der Zentralwert 10, er hat sich also kaum geändert. Er passt viel besser zu den Leuten im Bus.", fehler: [{ wert: 10, text: "10 € war der Zentralwert mit vier Leuten. Jetzt sind es fünf, dann steht einer genau in der Mitte." }, { wert: 200008, text: "Das ist der Durchschnitt. Beim Zentralwert suchst du nur, wer in der Mitte steht." }, { wert: 14, text: "Bei fünf Werten steht einer genau in der Mitte. Du brauchst keine zwei." }], sonst: "Die Werte sind schon geordnet. Welcher steht in der Mitte?", hilfen: ["Fünf Werte: zwei links, zwei rechts, einer in der Mitte.", "4, 8, 12, 16, Million: In der Mitte steht 12."] }],
    { zeig: i => i === 0 ? mal(0, 0) : spiel(svg, i === 3 ? 1200 : 1900, t => mal(i, t)) }); }

{ const svg = $("b-spannweite"), A = [11, 11, 11, 12, 13, 13, 15, 20], X = v => 60 + (v - 10) * 58, y = 206, mal = (i, t) => { const add = neuBild(svg, 366), n = {}; wort(add, [14, 30], "Alter der Leute im Bus", 34, "", "start");
    add(linie([X(10) - 20, y], [X(21), y], { stroke: TEXT, "stroke-width": 3 })); for (let v = 10; v <= 21; v++) { add(linie([X(v), y - 7], [X(v), y + 7], { stroke: TEXT, "stroke-width": 2 })); wort(add, [X(v), y + 30], v, 28); } wort(add, [360, y + 72], "Jahre", 30).style.fill = LEISE;
    A.forEach(v => { n[v] = (n[v] || 0) + 1; const c = add(el("circle", { cx: X(v), cy: y + 6 - n[v] * 36, r: 15, fill: v === 11 && i ? ORANGE : BLAU })); if (v === 11 && i === 1) blinkt(c, t, 200); });
    if (i === 2) { const u = weich(t, 200, 1100), e = X(11) + (X(20) - X(11)) * u; add(linie([X(11), 330], [e, 330], { stroke: LILA, "stroke-width": 5 })); for (const x of [X(11), e]) add(linie([x, 316], [x, 344], { stroke: LILA, "stroke-width": 5 })); if (u >= 1) wort(add, [(X(11) + X(20)) / 2, 330], "9", 40, "t-z"); } };
  folge($("a-spannweite"), [
    { frage: "Welches Alter ist der häufigste Wert?", einheit: "Jahre", wert: 11, ok: "11 Jahre kommt 3-mal vor, öfter als jedes andere Alter.", fehler: [{ wert: 3, text: "3-mal kommt es vor. Gefragt ist aber das Alter, das so oft vorkommt." }, { wert: 20, text: "20 ist der größte Wert. Gefragt ist der Wert mit den meisten Punkten." }, { wert: 13, text: "13 kommt 2-mal vor. Ein Alter kommt noch öfter vor." }, { wert: 12.5, text: "Das ist der Zentralwert. Such das Alter mit den meisten Punkten." }], sonst: "Wo stehen die meisten Punkte übereinander?", hilfen: ["Such den höchsten Stapel aus Punkten.", "Über der 11 sind es 3 Punkte. Der häufigste Wert ist 11."] },
    { frage: "Wie groß ist die Spannweite?", einheit: "Jahre", wert: 9, ok: "Der Älteste ist 20, die Jüngsten sind 11: 20 − 11 = 9 Jahre. So weit liegen die Werte auseinander.", fehler: [{ wert: 20, text: "20 ist der größte Wert. Zieh den kleinsten davon ab." }, { wert: 10, text: "Die Achse beginnt bei 10, aber der erste Punkt steht bei 11." }, { wert: 31, text: "Du hast zusammengezählt. Gesucht ist der Abstand, also minus." }, { wert: 11, text: "11 ist der kleinste Wert. Zieh ihn vom größten Wert ab." }, { wert: 8, text: "8 Leute sind im Bus. Gefragt ist: größter Wert minus kleinster Wert." }], sonst: "Größter Wert minus kleinster Wert.", hilfen: ["Der größte Wert ist 20, der kleinste 11.", "20 − 11 = 9."] }],
    { zeig: i => i ? spiel(svg, 1400, t => mal(i, t)) : mal(0, 0) }); }

/* ---------- 5 Kreisdiagramm ---------- */
function kreisBild(svg, { name, stueck, ganz = "der ganze Kreis", prozent, winkel, eins, grad = 0 }) {
  const add = neuBild(svg, 370), cx = 190, cy = 186, r = 164; add(el("circle", { cx, cy, r, fill: BLAU, opacity: .22 })); add(el("circle", { cx, cy, r, fill: "none", stroke: BLAU, "stroke-width": 4 }));
  if (grad > 0) { add(el("path", { d: sektor(cx, cy, r, 0, grad), fill: ORANGE, stroke: "var(--papier)", "stroke-width": 4 })); }
  add(linie([cx, cy], [cx, cy - r], { stroke: TEXT, "stroke-width": 4 })); add(el("circle", { cx, cy, r: 6, fill: TEXT }));
  const z = (y, t, kl = "", px = 32) => wort(add, [384, y], t, px, kl, "start");
  z(86, ganz); z(124, (/^\d/.test(ganz) ? "entsprechen" : "entspricht") + " 100" + FEST + "%"); z(162, "und 360°"); z(222, name + (stueck ? ": " + stueck : ""), "t-klein", 34); if (eins) z(262, eins, /\?/.test(eins) ? "t-z" : "t-klein"); if (prozent) z(302, prozent === "?" ? "Anteil in %: ?" : "Anteil: " + prozent, prozent === "?" ? "t-z" : "t-klein", 34); if (winkel) z(342, "Winkel: " + winkel, winkel === "?" ? "t-z" : "t-klein", 34);
}
{ const svg = $("b-kreis"), o = { ganz: "50 Eis zusammen", name: "Schoko", stueck: "15 Eis" };
  folge($("a-kreis"), [
    { frage: "Alle 50 Eis zusammen sind 100 %. Wie viel Prozent ist dann 1 Eis?", einheit: "%", wert: 2, ok: "100 % : 50 = 2 %. Ein Eis ist 2 % von allen.", fehler: [{ wert: .5, text: "Andersherum: Teile die 100 % auf die 50 Eis auf." }, { wert: 1, text: "1 % wäre es bei 100 Eis. Es sind aber nur 50." }, { wert: 50, text: "50 ist die Anzahl der Eis. Teile die 100 % auf sie auf." }], sonst: "Teile die 100 % gleichmäßig auf 50 Eis auf.", hilfen: ["50 Eis teilen sich die 100 %.", "100 : 50 = 2."] },
    { frage: "15 Eis waren Schoko. Wie viel Prozent sind das?", einheit: "%", wert: 30, ok: "Jedes Eis ist 2 %: 15 · 2 % = 30 %.", fehler: [{ wert: 15, text: "15 Eis sind nicht 15 %. Das wäre so bei 100 Eis. Es waren aber nur 50." }, { wert: .3, text: "0,3 stimmt als Kommazahl. In Prozent heißt das: mal 100." }, { wert: 3.33, tol: .05, text: "Andersherum: 15 geteilt durch 50." }, { wert: 7.5, text: "Du hast geteilt. 15 Eis sind mehr als 1 Eis, also mal." }], sonst: "1 Eis ist 2 %. Wie viel sind 15 Eis?", hilfen: ["1 Eis ist 2 %. 15 Eis sind 15-mal so viel.", "15 · 2 = 30."] },
    { frage: "Der ganze Kreis hat 100 % und 360°. Wie viel Grad gehören zu 1 %?", einheit: "°", wert: 3.6, ok: "360° : 100 = 3,6°. Das gilt in jedem Kreisdiagramm.", fehler: [{ wert: 36, text: "Das wären 10 %. Teile 360 durch 100." }, { wert: 1, text: "1 % ist mehr als 1°, denn auf 100 % kommen 360°." }, { wert: .278, tol: .01, text: "Andersherum: 360 geteilt durch 100." }], sonst: "Verteil die 360° auf 100 gleiche Teile.", hilfen: ["100 % sind 360°. Teile beides durch 100.", "360 : 100 = 3,6."] },
    { frage: "Wie groß ist der Winkel für Schoko?", einheit: "°", wert: 108, ok: "30 % sind 30-mal so viel wie 1 %: 30 · 3,6° = 108°.<span class=\"regel\">1 % vom Kreis<br>sind 3,6°.</span>", fehler: [{ wert: 54, text: "Du hast 15 · 3,6 gerechnet. 15 ist die Anzahl. Nimm die 30 Prozent." }, { wert: 30, text: "30 ist der Anteil in Prozent. Jedes Prozent hat 3,6°." }, { wert: 8.33, tol: .05, text: "Du hast geteilt. 30 % sind mehr als 1 %, also mal." }, { wert: 10.8, text: "Prüf das Komma: 10 · 3,6 ist schon 36." }], sonst: "1 % sind 3,6°. Wie viel sind dann 30 %?", hilfen: ["1 % sind 3,6°. 30 % sind 30-mal so viel.", "30 · 3,6 = 108."] }],
    { ende: 108, zeig: i => i < 4 ? kreisBild(svg, { ...o, eins: i ? "1 Eis: 2 %" : "1 Eis in %: ?", prozent: i > 1 ? "30 %" : i ? "?" : "", winkel: i > 2 ? "?" : "" }) : spiel(svg, 1700, t => kreisBild(svg, { ...o, eins: "1 Eis: 2 %", prozent: "30 %", grad: 108 * weich(t, 300, 1200), winkel: t > 1500 ? "108°" : "?" })) }); }

/* Streifendiagramm. st: so viele Schritte sind gelöst. u: so weit ist der Streifen zum Kreis gebogen, voll: so weit ist der Ring gefüllt */
{ const svg = $("b-streifen"), T = [["Rad", 0, 25, "var(--gut)", 4], ["Bus", 25, 70, BLAU, 1], ["zu Fuß", 70, 90, ORANGE, 2], ["Auto", 90, 100, LEISE, 3]], X = p => 50 + 6.2 * p;
  const SAG = ["Gesucht ist, wie viel Prozent mit dem Bus kommen.", "45 Prozent kommen mit dem Bus. Auf Papier ist der Streifen 10 Zentimeter lang. Gesucht ist die Länge vom Stück „zu Fuß“.", "Darunter ist ein Kreisdiagramm mit vier Stücken. Stück 1 ist fast die Hälfte, Stück 2 etwas weniger als ein Viertel, Stück 3 sehr klein, Stück 4 genau ein Viertel. Gesucht ist das Stück für das Rad.", "Darunter ist dasselbe als Kreis: Rad 25 Prozent, Bus 45 Prozent, zu Fuß 20 Prozent, Auto 10 Prozent."];
  const bogen = (u, voll) => { // Punkt s (0 bis 620) auf dem Streifen, d tief darin. Der Anfang wandert zur Mitte, der Rest rollt sich im Uhrzeigersinn ein.
    const k = 1 - 1.6 * u + 2 * u * u, K = u * 2 * Math.PI / 620, x0 = 50 + 310 * u, y0 = 266, tief = 60 + (98.68 - 60) * voll; return (s, d) => { const a = s * K, R = K > 1e-6 ? 1 / K : 0, D = d * tief; return R ? [x0 + (R - D) * Math.sin(a) * k, y0 + (R - (R - D) * Math.cos(a)) * k] : [x0 + s * k, y0 + D * k]; }; };
  const mal = (st, u = 1, voll = 1, fertig = true) => {
    const add = neuBild(svg, [222, 330, 566, 566][st]); wort(add, [14, 28], "Schulweg", 34, "", "start");
    T.forEach(([n, a, b, f]) => { add(kasten(X(a), 100, X(b) - X(a), 60, { fill: f, "fill-opacity": .38, stroke: TEXT, "stroke-width": 3 })); wort(add, [(X(a) + X(b)) / 2 + ({ Auto: 12, "zu Fuß": -8 }[n] || 0), 78], n === "Bus" ? st ? "Bus: 45 %" : "Bus: ? %" : n, 32, n === "Bus" && !st ? "t-z" : ""); });
    for (let p = 0; p <= 100; p += 5) add(linie([X(p), 160], [X(p), p % 10 ? 169 : 176], { stroke: TEXT, "stroke-width": p % 10 ? 2 : 3 })); for (let p = 0; p <= 100; p += 10) wort(add, [X(p) + (p === 100 ? 6 : 0), 198], p === 100 ? "100 %" : p, 29);
    if (st === 1) for (const [a, b, y, t, f, kl] of [[70, 90, 240, "? cm", LILA, "t-z"], [0, 100, 298, "ganzer Streifen: 10 cm", TEXT, ""]]) { const s = { stroke: f, "stroke-width": 4 }; add(linie([X(a), y], [X(b), y], s)); for (const p of [a, b]) add(linie([X(p), y - 9], [X(p), y + 9], s)); if (a) wort(add, [X(a) - 14, y], t, 36, kl, "end"); else { add(kasten(195, y - 20, 330, 40, { fill: "var(--papier)" })); wort(add, [360, y], t, 32); } }
    if (st < 2) return; const P = bogen(u, voll);
    for (const [n, a, b, f, nr] of T) { const o = [], q = []; for (let i = 0; i <= 40; i++) { const s = 6.2 * (a + (b - a) * i / 40); o.push(P(s, 0)); q.unshift(P(s, 1)); } add(el("polygon", { points: punkte([...o, ...q]), fill: st === 2 ? LEISE : f, "fill-opacity": st === 2 ? .14 : .38, stroke: TEXT, "stroke-width": 3, "stroke-linejoin": "round" }));
      const m = 6.2 * (a + b) / 2; if (st === 2) wort(add, P(m, .36), nr, 40, "t-z"); else if (fertig && n === "Bus") wort(add, P(m, .5), "Bus: 45 %", 32); else if (fertig) { const [x, y] = P(m, -.16), l = x < 360; wort(add, [x + (l ? -6 : 6), y], `${n}: ${b - a} %`, 32, "", l ? "end" : "start"); } }
  };
  folge($("a-streifen"), [
    { frage: "Wie viel Prozent der Kinder kommen mit dem Bus?", einheit: "%", wert: 45, ok: "Das Stück für den Bus geht von 25 bis 70: 70 − 25 = 45. Also 45 %.", fehler: [{ wert: 70, text: "Bei 70 endet das Stück für den Bus. Es beginnt aber nicht bei 0. Wo fängt es an?" }, { wert: 25, text: "Bei 25 fängt das Stück für den Bus an. Bis dahin geht das Rad. Wie lang ist das Stück für den Bus?" }, { wert: 95, text: "Du hast 25 und 70 zusammengezählt. Du suchst die Länge dazwischen, also minus." }, { wert: 30, text: "30 % fehlen nach dem Bus noch bis 100. Gesucht ist das Stück vom Bus selbst." }, { wert: 50, text: "Fast. Schau genau hin: Das Stück beginnt nicht bei 20, sondern in der Mitte zwischen 20 und 30." }, { wert: 40, text: "Fast. Schau genau hin: Das Stück beginnt nicht bei 30, sondern in der Mitte zwischen 20 und 30." }], sonst: "Lies ab, wo das Stück für den Bus anfängt und wo es aufhört. Zieh dann ab.", hilfen: ["Es beginnt in der Mitte zwischen 20 und 30, also bei 25. Es endet bei 70.", "70 − 25 = 45."] },
    { frage: "Du zeichnest den Streifen auf Papier, genau 10 cm lang. 20 % kommen zu Fuß. Wie lang wird dieses Stück?", einheit: "cm", wert: 2, ok: "10 cm sind 100 %, also ist 1 cm genau 10 %. Für 20 % brauchst du 2 cm.", fehler: [{ wert: 20, text: "20 cm wäre länger als der ganze Streifen. 10 cm sind 100 %. Wie viel Prozent ist dann 1 cm?" }, { wert: .2, text: "0,2 cm wären nur 2 %. 1 cm sind schon 10 %." }, { wert: 5, text: "5 cm sind die Hälfte vom Streifen, also 50 %. Wie viel Prozent ist 1 cm?" }, { wert: 9, text: "Bei 9 cm endet das Stück. Gesucht ist, wie lang es ist." }, { wert: 7, text: "Bei 7 cm beginnt das Stück. Gesucht ist, wie lang es ist." }], sonst: "Der ganze Streifen hat 10 cm und 100 %. Wie viel Prozent ist 1 cm?", hilfen: ["100 % : 10 = 10 %. So viel ist 1 cm.", "20 % sind 2-mal so viel, also 2 cm."] },
    { frage: "Unten siehst du dieselbe Umfrage als Kreis. Welches Stück zeigt die Kinder, die mit dem Rad kommen?", antworten: [["Stück 1", false, "Stück 1 ist fast der halbe Kreis. Lies am Streifen ab: Wie viel Prozent hat das Rad?"], ["Stück 2", false, "Stück 2 ist kleiner als ein Viertel. Lies am Streifen ab: Wie viel Prozent hat das Rad?"], ["Stück 3", false, "Stück 3 ist das kleinste. Im Streifen ist das Rad aber nicht das kürzeste Stück."], ["Stück 4", true, "Das Rad hat 25 %. Das ist ein Viertel, und Stück 4 ist genau ein Viertel vom Kreis. Schau zu: Biegst du den Streifen rund, wird daraus der Kreis."]] }],
    { zeig: i => { svg.setAttribute("aria-label", "Streifendiagramm zum Schulweg mit einer Einteilung von 0 bis 100 Prozent. Das Rad geht von 0 bis 25, der Bus von 25 bis 70, zu Fuß von 70 bis 90, das Auto von 90 bis 100. " + SAG[i]); if (i < 3) return mal(i); $("streifen-merke").hidden = false; bewegung(svg, 5200, t => mal(3, weich(t, 700, 2600), weich(t, 3500, 800), t > 4500), 31); } }); }

/* ---------- 6 Täuschen ---------- */
{ const svg = $("b-achse"); let von = 4600; const mal = (i = 9) => { const w = 5200 - von, st = w > 3000 ? 1000 : w > 1300 ? 500 : 100; saeulen(svg, { titel: "Verkaufte Eiskugeln", yName: "Kugeln", von, bis: 5200, linie: st, jede: st === 100 ? 2 : 1, x0: 104, daten: [["letztes Jahr", 4800], ["dieses Jahr", 5000, ORANGE]], mehr: ({ add, X, Y, b }) => { if (i !== 0) [4800, 5000].forEach((v, k) => wort(add, [X(k), Y(v) - 22], v, 36)); } }); };
  folge($("a-achse"), [
    { frage: "Wie viele Kugeln mehr als letztes Jahr hat er dieses Jahr verkauft?", einheit: "Kugeln", wert: 200, ok: "5000 − 4800 = 200. Das ist nicht doppelt so viel. Doppelt so viel wären 9600.", fehler: [{ wert: 5000, text: "5000 waren es dieses Jahr. Gefragt ist der Unterschied zum letzten Jahr." }, { wert: 4800, text: "So sieht es aus, wenn man der Höhe glaubt. Lies beide Zahlen links ab." }, { wert: 400, text: "Lies noch einmal ab: Die linke Säule endet bei 4800, die rechte bei 5000." }, { wert: 100, text: "Von Linie zu Linie sind es 100. Zähl die Linien zwischen den beiden Säulen." }, { wert: 2, text: "Doppelt so hoch gezeichnet, ja. Gefragt ist aber die Zahl der Kugeln. Lies links ab." }], sonst: "Lies beide Säulen links ab und zieh ab.", hilfen: ["Schau links auf die Zahlen, auch unten: Wo beginnt die Achse?", "Letztes Jahr 4800, dieses Jahr 5000.", "5000 − 4800 = 200."] },
    { frage: "Unten im Bild beginnt die Achse nicht bei 0, sondern bei 4600. Schieb den Anfang der Achse auf 0.", mehr: `<label class="regler">Anfang der Achse: ganz links ist 0<input type="range" min="0" max="4600" step="100" value="4600"></label>`, ok: "Jetzt sind beide Säulen fast gleich hoch, so wie die Zahlen. Vorher fehlte unten ein großes Stück. Schau darum immer zuerst: Beginnt die Achse bei 0?", hilfen: ["Zieh den Regler ganz nach links."],
      tun: (m, fertig, box) => { const r = box.querySelector("input"); r.oninput = () => { von = +r.value; mal(); }; r.onchange = () => { von = +r.value; mal(); if (von) m(`Die Achse beginnt jetzt bei ${von}. Zieh weiter nach links bis 0.`); else { r.disabled = true; fertig(); } }; } }],
    { zeig: i => mal(i) }); }

{ const svg = $("b-bilder"), pack = (add, x, y, b, h, m = 1) => { const g = add(el("g", { opacity: m })); g.append(kasten(x, y, b, h, { fill: "#a9d3ee", stroke: "#24405c", "stroke-width": 3 }), kasten(x, y, b, h * .24, { fill: "#24405c" }), el("circle", { cx: x + b / 2, cy: y + h * .52, r: b * .2, fill: "#e98aa2", stroke: "#24405c", "stroke-width": 2 }), el("path", { d: `M${x + b * .32} ${y + h * .6}h${b * .36}L${x + b / 2} ${y + h * .92}Z`, fill: "#d9a254", stroke: "#24405c", "stroke-width": 2 })); };
  const B = 110, HH = 116, yB = 262, x1 = 90, x2 = 356, P = [[0, 1], [1, 1], [0, 0], [1, 0]]; let voll = 0, busy = false, auf = () => {};
  const mal = (n, u = 1, offen = false) => { const add = neuBild(svg, 358); pack(add, x1, yB - HH, B, HH); pack(add, x2, yB - 2 * HH, 2 * B, 2 * HH, n ? .35 : 1);
    P.slice(0, n).forEach(([a, b], i) => { const w = i === n - 1 ? u : 1, q = misch([x1, yB - HH], [x2 + a * B, yB - 2 * HH + b * HH], w); pack(add, ...q, B, HH); if (w >= 1) { const e = wort(add, [q[0] + 24, q[1] + 16], i + 1, 28); e.style.fill = "#fff"; e.style.stroke = "none"; } });
    add(linie([14, yB + 2], [640, yB + 2], { stroke: TEXT, "stroke-width": 3 })); for (const [x, a, b] of [[x1 + B / 2, "letzte Woche", "10 Packungen"], [x2 + B, "diese Woche", "20 Packungen"]]) { wort(add, [x, yB + 32], a, 31); wort(add, [x, yB + 70], b, 33); }
    if (offen) return tippbar(add(kasten(x1 - 14, yB - HH - 14, B + 28, HH + 14, { fill: "#fff", "fill-opacity": 0, stroke: LILA, "stroke-width": 4, "stroke-dasharray": "9 7", rx: 10 })), "Kleine Packung: in die große legen", leg); };
  async function leg() { if (busy || voll > 3) return; const f = svg.contains(document.activeElement); busy = true; voll++; await fahrt(500, u => mal(voll, u)); busy = false; const e = mal(voll, 1, voll < 4); if (f && e) e.focus({ preventScroll: true }); if (voll === 4) auf(); }
  folge($("a-bilder"), [
    { frage: "Leg kleine Packungen in die große, bis sie voll ist. Tipp dafür mehrmals auf die kleine Packung im Bild.", ok: "Die große Packung ist voll.", hilfen: ["Tipp auf die kleine Packung links. Jedes Mal wandert eine in die große."], tun: (m, fertig) => { auf = fertig; } },
    { frage: "Wie viele kleine Packungen füllen die große?", einheit: "Packungen", wert: 4, ok: "2 nebeneinander und 2 übereinander, also 2 · 2 = 4. Das große Bild ist 4-mal so groß wie das kleine. Verkauft wurden aber nur 2-mal so viele. Ehrlich wären zwei gleich große Packungen.",
      fehler: [{ wert: 2, text: "2-mal so viele wurden verkauft. Zähl aber im Bild, wie viele kleine in der großen liegen." }, { wert: 20, text: "20 Packungen wurden verkauft. Gefragt ist, wie viele kleine Bilder im großen liegen." }], sonst: "Zähl die kleinen Packungen im großen Bild.", hilfen: ["2 liegen nebeneinander, und es sind 2 Reihen.", "2 · 2 = 4."] }],
    { zeig: i => mal(i ? 4 : 0, 1, i === 0) }); }

{ const svg = $("b-abstaende"), D = [[2018, 100], [2019, 200], [2020, 300], [2024, 400]], mal = (i, t) => { const add = neuBild(svg, 420), Y = achsen(add, { titel: "Fahrgäste an einem Tag", yName: "Leute", bis: 440, linie: 100, jede: 1, H: 420 }), u = i > 1 ? weich(t, 300, 1500) : 0, X = k => { const falsch = 150 + k * 165, echt = 150 + (D[k][0] - 2018) * 82.5; return falsch + (echt - falsch) * u; }, p = D.map(([, w], k) => [X(k), Y(w)]);
    if (u >= 1) for (let j = 2018; j <= 2024; j++) add(linie([150 + (j - 2018) * 82.5, 358], [150 + (j - 2018) * 82.5, 370], { stroke: TEXT, "stroke-width": 3 }));
    add(el("polyline", { points: punkte(p), fill: "none", stroke: BLAU, "stroke-width": 6 })); p.forEach((q, k) => { add(linie(q, [q[0], 358], { stroke: BLAU, "stroke-width": 2, "stroke-dasharray": "4 8" })); add(el("circle", { cx: q[0], cy: q[1], r: 9, fill: BLAU })); wort(add, [q[0], 390], D[k][0], 30 - 0 * u); });
    if (i === 1) { add(el("path", { d: `M${X(2)} 332v-14H${X(3)}v14`, fill: "none", stroke: LILA, "stroke-width": 5 })); wort(add, [(X(2) + X(3)) / 2, 294], "4 Jahre", 34, "t-z"); } };
  folge($("a-abstaende"), [
    { frage: "Wie viele Jahre vergehen von 2020 bis 2024?", einheit: "Jahre", wert: 4, ok: "Von 2020 bis 2024 sind es 4 Jahre. Zwischen den anderen Punkten ist es nur 1 Jahr. Gezeichnet ist der Abstand aber überall gleich.", fehler: [{ wert: 1, text: "Im Bild ist der Abstand so groß wie bei einem Jahr. Lies aber unten die beiden Jahreszahlen." }, { wert: 100, text: "100 Leute kamen dazu. Gefragt sind die Jahre." }, { wert: 3, text: "Dazwischen stehen 2021, 2022 und 2023. Bis 2024 vergeht aber noch ein Jahr." }, { wert: 6, text: "Das ist die Zeit vom ersten bis zum letzten Punkt." }], sonst: "Zieh die kleinere Jahreszahl von der größeren ab.", hilfen: ["Schau im Bild unten auf die Jahre. Die letzten beiden Punkte gehören zu 2020 und 2024.", "2024 − 2020 = 4."] },
    { frage: "Wann kamen in einem Jahr mehr Fahrgäste dazu?", antworten: [["Von 2018 bis 2020", true, "Da kamen in jedem Jahr 100 dazu. Danach brauchte es 4 Jahre für 100, das sind im Durchschnitt nur 25 in einem Jahr. Mit richtigen Abständen sieht man den Knick."], ["Von 2020 bis 2024", false, "In diesen 4 Jahren kamen zusammen nur 100 Leute dazu. Vorher kamen 100 in einem einzigen Jahr."], ["Es war immer gleich", false, "So sieht die gerade Linie aus. Aber für das letzte Stück brauchte es 4 Jahre."]] }],
    { zeig: i => i < 2 ? mal(i, 0) : spiel(svg, 2000, t => mal(2, t)) }); }

/* ---------- 7 Üben ---------- */
const SU = $("b-ueben"), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), mische = a => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = zw(0, i); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const plusKette = a => a.join(" + "), ZAHLWORT = ["", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben"];
const reiheBild = (w, titel) => () => { const add = neuBild(SU, 150); zeile1(add, titel, 30); w.forEach((v, i) => v === "?" ? (karte(add, kartenX(w.length, i), 100, 0, { rand: LILA, dick: 5 }), SU.lastChild.lastChild.textContent = "?", SU.lastChild.lastChild.setAttribute("class", "t-z")) : karte(add, kartenX(w.length, i), 100, v)); };
function schnittFrage(w, einheit, wovon, nichts) {
  const s = summe(w), n = w.length, d = s / n;
  return { frage: `Wie viele ${einheit} sind es im Durchschnitt an einem Tag?`, einheit, wert: d, ok: `Summe: ${plusKette(w)} = ${s}. ${s} : ${n} = ${zahl(d)}.${nichts ? " Der Tag mit 0 zählt mit." : ""}`, sonst: "Zuerst die Summe, dann durch die Anzahl der Tage.",
    fehler: [{ wert: s, text: `${s} ist die Summe. Verteil sie noch auf ${n} Tage.` }, ...(nichts ? [{ wert: s / (n - 1), tol: .06, text: `Du hast durch ${n - 1} geteilt. Der Tag mit 0 ist aber auch ein Tag.` }] : [{ wert: s / (n - 1), tol: .06, text: `Zähl noch einmal, wie viele Tage es sind.` }]), { wert: median(w), text: "Das ist der Zentralwert. Gefragt ist der Durchschnitt: Summe durch Anzahl." }], hilfen: [`Summe: ${plusKette(w)} = ${s}.`, `Es sind ${n} Tage${nichts ? ", der Tag mit 0 zählt mit" : ""}: ${s} : ${n} = ${zahl(d)}.`] };
}
const ARTEN = {
  schnitt() { let w, n; do { n = zw(4, 5); w = Array.from({ length: n }, () => zw(3, 19)); } while (summe(w) % n || median(w) === mittel(w) || new Set(w).size < n); return { was: `Der Professor hat an ${ZAHLWORT[n]} Tagen Eis verkauft. Auf den Karten steht, wie viele Becher es an jedem Tag waren.`, zeig: reiheBild(w, "Becher an jedem Tag:"), schritte: [schnittFrage(w, "Becher")] }; },
  null() { let w, n; do { n = zw(4, 6); w = mische([0, ...Array.from({ length: n - 1 }, () => zw(2, 15))]); } while (summe(w) % n || median(w) === mittel(w)); return { was: `An ${ZAHLWORT[n]} Tagen hat jemand gezählt, wie viele Leute den Bus verpasst haben.`, zeig: reiheBild(w, "Leute an jedem Tag:"), schritte: [schnittFrage(w, "Leute", "", true)] }; },
  fehlt() { let a, w, x, n = 4; do { a = zw(6, 20); w = [1, 2, 3].map(() => a + zw(-5, 7)); x = n * a - summe(w); } while (x < 1 || x > 30 || x === a || summe(w) % 3 === 0 && summe(w) / 3 === a || w.includes(x)); const s = summe(w);
    return { was: `An vier Tagen hat der Professor im Durchschnitt ${a} Becher verkauft. Drei Tage sind bekannt, einer fehlt.`, zeig: i => reiheBild([...w, i < 2 ? "?" : x], "Becher an jedem Tag:")(), ende: x, schritte: [
      { frage: "Wie viele Becher waren es an allen vier Tagen zusammen?", einheit: "Becher", wert: 4 * a, ok: `4 · ${a} = ${4 * a} Becher.`, fehler: [{ wert: s, text: `${s} sind es an den drei bekannten Tagen. Gefragt sind alle vier.` }, { wert: 3 * a, text: "Es sind vier Tage, nicht drei." }], sonst: `Stell dir vor, es wären an jedem der 4 Tage ${a} Becher.`, hilfen: [`Das ist so, als wären es an jedem Tag ${a} Becher.`, `4 · ${a} = ${4 * a}.`] },
      { frage: "Wie viele Becher waren es am Tag, der fehlt?", einheit: "Becher", wert: x, ok: `${plusKette(w)} = ${s}. Es fehlen ${4 * a} − ${s} = ${x}.`, fehler: [{ wert: s, text: `Das sind die drei bekannten Tage. Wie viel fehlt bis ${4 * a}?` }, { wert: a, text: `${a} ist der Durchschnitt. Der Tag, der fehlt, kann anders sein.` }], sonst: `Zähl die drei bekannten Tage zusammen. Wie viel fehlt bis ${4 * a}?`, hilfen: [`${plusKette(w)} = ${s}.`, `${4 * a} − ${s} = ${x}.`] }] }; },
  tabelle() { let W, O, n, s, k; do { k = wuerfel([[1, 2, 3], [1, 2, 4], [1, 3, 4], [2, 3, 5]]); W = k; O = k.map(() => zw(1, 7)); n = summe(O); s = summe(W.map((w, i) => w * O[i])); } while (![5, 10].includes(n) || Math.abs(s / n - mittel(W)) < .15 || String(O) === "5,3,2" || new Set([n, s, summe(W), 3]).size < 4); const teile = W.map((w, i) => `${O[i]} · ${w}`);
    return { was: `Die Tabelle zeigt, wie viele Kugeln die Kunden gekauft haben. Zum Beispiel haben ${O[0] === 1 ? "1 Kunde" : O[0] + " Kunden"} je ${W[0]} ${W[0] === 1 ? "Kugel" : "Kugeln"} gekauft.`.replace("haben 1 Kunde", "hat 1 Kunde"), zeig: i => { const add = neuBild(SU, i ? 260 : 160); tabelle(add, { oben: "Kugeln|pro Kunde", unten: "Anzahl|der Kunden", werte: W, oft: O.map(String) }); if (i) zettel(add, W, O, 1e6); }, ende: s / n, schritte: [
      { frage: "Wie viele Kunden sind es?", einheit: "Kunden", wert: n, ok: `${plusKette(O)} = ${n}. Im Bild ist jeder Zettel ein Kunde.`, fehler: [{ wert: 3, text: "3 Zahlen stehen nebeneinander. Wie viele Kunden es sind, sagt die untere Zeile." }, { wert: summe(W), text: "Du hast die obere Zeile zusammengezählt. Die Kunden stehen unten." }], sonst: "Zähl die untere Zeile zusammen.", hilfen: ["Die Kunden stehen in der unteren Zeile.", `${plusKette(O)} = ${n}.`] },
      { frage: "Wie viele Kugeln sind es zusammen?", einheit: "Kugeln", wert: s, ok: `${teile.join(" + ")} = ${s}.`, fehler: [{ wert: summe(W), text: "Du hast jede Zahl nur einmal genommen. Nimm jede so oft, wie sie vorkommt." }, { wert: n, text: "Das sind die Kunden. Gefragt sind die Kugeln." }], sonst: "Nimm jede Kugelzahl so oft, wie sie vorkommt.", hilfen: [`Rechne ${teile.join(" + ")}.`, `Das sind ${W.map((w, i) => w * O[i]).join(" + ")} = ${s}.`] },
      { frage: "Wie viele Kugeln kauft ein Kunde im Durchschnitt?", einheit: "Kugeln", wert: s / n, ok: `${s} : ${n} = ${zahl(s / n)}.`, fehler: [{ wert: s / 3, tol: .06, text: `Du hast durch 3 geteilt. Es sind aber ${n} Kunden.` }, { wert: mittel(W), tol: .06, text: "Du hast jede Kugelzahl nur einmal genommen. Sie kommen verschieden oft vor." }, { wert: n / s, tol: .01, text: "Andersherum: Kugeln durch Kunden." }], sonst: "Teile die Kugeln durch die Anzahl der Kunden.", hilfen: [`${s} Kugeln, ${n} Kunden.`, `${s} : ${n} = ${zahl(s / n)}.`] }] }; },
  zentral() { let w, n; do { n = wuerfel([5, 7]); w = Array.from({ length: n }, () => zw(2, 30)); } while (new Set(w).size < n || w[(n - 1) / 2] === median(w) || Math.abs(mittel(w) - median(w)) < .1); return zentralFrage(w); },
  zentralgerade() { let w, n; do { n = wuerfel([4, 6]); w = Array.from({ length: n }, () => zw(2, 30)); } while (new Set(w).size < n || (w[n / 2 - 1] + w[n / 2]) / 2 === median(w) || Math.abs(mittel(w) - median(w)) < .1 || median(w) % 1 || sortiert(w)[n / 2] - sortiert(w)[n / 2 - 1] < 2); return zentralFrage(w); },
  kreis() { const p = wuerfel([5, 10, 15, 20, 35, 40, 45, 55, 60, 65, 70]), name = wuerfel(["Vanille", "Erdbeere", "Zitrone", "Nuss"]), g = Math.round(p * 36) / 10; return { was: `Der Professor zeichnet ein Kreisdiagramm. ${name} hat einen Anteil von ${p} %.`, zeig: i => kreisBild(SU, { name, stueck: "", prozent: p + " %", winkel: i ? zahl(g) + "°" : "?", grad: i ? g : 0 }), schritte: [
      { frage: `Wie groß ist der Winkel für ${name}?`, einheit: "°", wert: g, ok: `1 % sind 3,6°. ${p} · 3,6° = ${zahl(g)}°.`, fehler: [{ wert: p, text: "Das ist der Anteil in Prozent. Jedes Prozent hat 3,6°." }, { wert: 360 / p, tol: .1, text: "Du hast 360 durch die Prozentzahl geteilt. Rechne zuerst 1 % aus: 360 : 100." }, { wert: 360 - g, text: "Das ist der Winkel für den Rest vom Kreis." }], sonst: "Wie viel Grad gehören zu 1 %?", hilfen: ["1 % sind 360° : 100 = 3,6°.", `${p} · 3,6 = ${zahl(g)}.`] }] }; },
  saeule() { const st = wuerfel([5, 20, 50, 100]), N = ["Mo", "Di", "Mi", "Do"], TAG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag"], h = mische([1, 2, 3, 4, 5, 6]).slice(0, 4), i0 = wuerfel([0, 1, 2, 3].filter(i => h[i] % 2 === 1)) ?? 0; if (h[i0] % 2 === 0) h[i0] = h[i0] - 1; const v = h[i0] * st, o = { titel: "Fahrgäste im Bus", yName: "Leute", bis: 7 * st, linie: st, daten: N.map((n, i) => [n, h[i] * st]) };
    return { was: "Schau zuerst auf die Einteilung links.", zeig: i => saeulen(SU, { ...o, mehr: k => i ? ablesen(k, i0, v, 1) : wort(k.add, [k.X(i0), k.Y(v) - 24], "?", 44, "t-z") }), schritte: [{ frage: `Wie viele Leute waren es am ${TAG[i0]}?`, einheit: "Leute", wert: v, ok: `Von Linie zu Linie sind es ${st}. Die Säule geht bis zur ${h[i0]}. Linie über der 0: ${h[i0]} · ${st} = ${v}.`, fehler: [{ wert: h[i0], text: `Du hast die Linien gezählt. Jede steht für ${st} Leute.` }, { wert: v - st + 1, text: `Eine Linie weiter ist nicht 1 mehr, sondern ${st} mehr.` }, { wert: v + st, text: "Eine Linie zu hoch. Geh vom oberen Rand der Säule gerade nach links." }, { wert: v - st, text: "Eine Linie zu tief. Geh vom oberen Rand der Säule gerade nach links." }], sonst: "Wie viele Leute sind es von einer Linie zur nächsten?", hilfen: [`Von 0 bis ${2 * st} sind es zwei Schritte. Von Linie zu Linie sind es also ${st}.`, `Die Säule geht bis zur ${h[i0]}. Linie über der 0: ${h[i0]} · ${st} = ${v}.`] }] }; }
};
function zentralFrage(w) {
  const n = w.length, s = sortiert(w), m = median(w), g = n % 2 === 0, a = s[n / 2 - 1], b = s[n / 2], T = "Gewartet, in Minuten:";
  return { was: `${ZAHLWORT[n][0].toUpperCase() + ZAHLWORT[n].slice(1)} Leute haben gesagt, wie viele Minuten sie auf den Bus gewartet haben.`, zeig: i => mitteBild(SU, w, i ? 1e6 : -1, T), schritte: [{ frage: "Wie groß ist der Zentralwert?", einheit: "Minuten", wert: m, ok: `Geordnet: ${s.join(", ")}. ${g ? `In der Mitte stehen ${a} und ${b}: (${a} + ${b}) : 2 = ${zahl(m)}.` : `In der Mitte steht ${m}.`}`,
    fehler: [...(g ? [{ wert: (w[n / 2 - 1] + w[n / 2]) / 2, text: "Ordne die Zahlen zuerst der Größe nach." }, { wert: a, text: `Neben der ${a} steht noch eine zweite Zahl in der Mitte. Nimm die Mitte zwischen beiden.` }, { wert: b, text: `Neben der ${b} steht noch eine zweite Zahl in der Mitte. Nimm die Mitte zwischen beiden.` }, { wert: a + b, text: "Teile noch durch 2, dann bist du in der Mitte." }] : [{ wert: w[(n - 1) / 2], text: "Diese Karte liegt nur zufällig in der Mitte. Ordne die Zahlen zuerst der Größe nach." }]), { wert: mittel(w), tol: .06, text: "Das ist der Durchschnitt. Beim Zentralwert ordnest du und suchst die Mitte." }], sonst: "Schreib die Zahlen geordnet auf. Dann streich links und rechts immer eine weg.", hilfen: [`Geordnet: ${s.join(", ")}.`, g ? `In der Mitte stehen ${a} und ${b}. Die Mitte dazwischen: (${a} + ${b}) : 2 = ${zahl(m)}.` : `Links und rechts gleich viele: In der Mitte steht ${m}.`] }] };
}
let richtig = 0, nr = 0, akt = "", soll = 0; const PLAN = ["schnitt", "tabelle", "fehlt", "zentral", "kreis", "saeule", "zentralgerade", "null"];
function ueben() {
  const art = PLAN[nr] || wuerfel(PLAN.filter(p => p !== akt)), a = ARTEN[art](); akt = art; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; SU.setAttribute("aria-label", "Bild zur Aufgabe: " + a.was);
  folge($("a-ueben"), a.schritte, { offen: true, ende: a.ende, zeig: i => { if (i < a.schritte.length) soll = a.schritte[i].wert; a.zeig(i); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn ---------- */
{ const svg = $("b-erwisch"), W = [1, 2, 4], O = [5, 3, 2], mal = (n, t = 1e6) => { const add = neuBild(svg, 400); tabelle(add, { oben: "Kugeln|pro Kunde", unten: "Anzahl|der Kunden", werte: W, oft: O.map(String) });
    if (n) { zettel(add, W, O, t, 190); if (t > 2200) wort(add, [14, 304], "19 Kugeln, 10 Kunden", 36, "t-klein", "start"); return; }
    const g = add(el("g", { class: "prof-da", "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = `<g transform="translate(470 390) scale(1.05)">${profBild(["stolz", { arm: [60, 104] }])}</g>`; waffel(e => g.append(e), 415, 286, 6, { r: 13 }); wort(add, [20, 250], "Seine Waffel", 32, "", "start"); wort(add, [20, 290], "für jeden:", 32, "", "start"); wort(add, [20, 332], "6 Kugeln", 36, "t-klein", "start"); };
  mal(0); let daneben = 0;
  [["Kunden mit 1 Kugel: 5 · 1 = 5 Kugeln.", "Diese Zeile stimmt. 5 Kunden haben je 1 Kugel gekauft."], ["Die anderen: 3 · 2 = 6 und 2 · 4 = 8 Kugeln.", "Diese Zeile stimmt. Er nimmt jede Zahl so oft, wie sie vorkommt."], ["Zusammen: 5 + 6 + 8 = 19 Kugeln.", "Diese Zeile stimmt. 19 Kugeln wurden verkauft."], ["In der Tabelle stehen 3 Zahlen nebeneinander. Also teile ich durch 3.", null], ["19 : 3 ≈ 6 (≈ heißt ungefähr). Jeder kauft im Durchschnitt etwa 6 Kugeln.", "Das Ergebnis ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]].forEach(([t, r], i) => {
    const li = document.createElement("li"), b = document.createElement("button"), m = $("zeilen-text"); b.type = "button"; b.textContent = enger(`${i + 1}. ${t}`);
    b.onclick = () => { if (m.classList.contains("ok")) return; if (r) { daneben++; m.className = "antwort hinweis"; m.textContent = r + (daneben >= 2 ? " Tipp: Wie viele Kunden sind es wirklich?" : ""); return inSicht(m); }
      richtigstellen(i, { 4: "Ich teile durch die Zahl der Kunden: 5 + 3 + 2.", 5: "" }); m.className = "antwort ok"; m.innerHTML = "<p><strong>Erwischt!</strong> Er teilt durch die falsche Anzahl. Das hätte er merken können: Kein Kunde hat mehr als 4 Kugeln gekauft. Der Durchschnitt ist nie größer als der größte Wert.</p>";
      folge($("a-erwisch"), [{ frage: "19 Kugeln wurden verkauft. Wie viele Kugeln kauft ein Kunde wirklich im Durchschnitt?", einheit: "Kugeln", wert: 1.9, ok: "5 + 3 + 2 = 10 Kunden, also 19 : 10 = 1,9 Kugeln. Das sind ungefähr 2 Kugeln für jeden, nicht 6.", fehler: [{ wert: 6.33, tol: .4, text: "So hat der Professor gerechnet, durch 3. Wie viele Kunden sind es?" }, { wert: 2, text: "Gerundet stimmt das. Schreib das genaue Ergebnis mit Komma." }, { wert: 10, text: "10 Kunden sind es. Teile jetzt die 19 Kugeln durch 10." }, { wert: 2.33, tol: .05, text: "Du hast (1 + 2 + 4) : 3 gerechnet. Die Zahlen kommen aber verschieden oft vor." }], sonst: "Teile die 19 Kugeln durch die Anzahl der Kunden.", hilfen: ["Kunden: 5 + 3 + 2 = 10.", "19 : 10 = 1,9."] }], { zeig: j => j && spiel(svg, 2400, t => mal(1, t)) }); inSicht($("a-erwisch")); };
    li.append(b); $("zeilen").append(li); }); }

/* Schluss: Alle fünf am Tisch, jeder hat 3 Pfannkuchen. */
const ENTE = `<g stroke="#3b2c21" stroke-width="2" stroke-linejoin="round"><path d="M-34-30Q-44-52-24-44Q-6-34 6-46Q30-46 34-22Q34 4 0 4Q-32 4-34-30Z" fill="#f4c62e"/><circle cx="14" cy="-60" r="20" fill="#f4c62e"/><path d="M-6-62l-20 5l20 7z" fill="#e8792b"/><circle cx="6" cy="-65" r="2.6" fill="#1d1a19" stroke="none"/><path d="M-10-24q14 12 28-2" fill="none"/></g>`;
let endeLauf = 0;
async function szeneTisch() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight; blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Drei Kinder, Professor Daumen und die Ente sitzen am Tisch. Vor jedem liegen 3 Pfannkuchen."></svg>';
  const svg = ziel.firstChild, X = [80, 210, 340, 500, 642], bild = (t, wie) => {
    const add = neuBild(svg, 360); svg.classList.add("hell"); add(kasten(0, 0, 720, 360, { fill: "#fbf3e2" }));
    [0, 1, 2].forEach(i => { const g = el("g", { transform: `translate(${X[i] - 1.25 * SITZ[i]} -98) scale(1.25)` }); sitzt(e => g.append(e), i); add(g); });
    const g = add(el("g", { class: "prof-da", "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = `<g transform="translate(${X[3]} 306) scale(1.25)">${profBild(wie)}</g>`;
    add(el("g", { transform: `translate(${X[4]} 242) scale(1.2)` })).innerHTML = ENTE;
    add(kasten(0, 242, 720, 118, { fill: "#d6e4ef" })); add(linie([0, 242], [720, 242], { stroke: "#3b2c21", "stroke-width": 3 }));
    X.forEach((x, i) => { add(el("ellipse", { cx: x, cy: 306, rx: 56, ry: 11, fill: "#fff", stroke: "#3b2c21", "stroke-width": 2 })); for (let k = 0; k < 3; k++) if (t > 200 + (k * 5 + i) * 90) add(kasten(x - 40, 288 - k * 15, 80, 14, { fill: TEIG, stroke: GOLDRAND, "stroke-width": 2, rx: 6 })); if (t > 1700) wort(add, [x, 338], "3", 36); });
  };
  if (!ruhig) { await spiel(svg, 1900, t => bild(t, "steht")); if (alt()) return; }
  bild(1e6, "stolz"); blase.textContent = "Professor Daumen: „Mit Pfannkuchen schmeckt der Sirup gleich viel besser.“"; blase.hidden = false;
}
beimZeigen.ende = szeneTisch;
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-null", { gesicht: "verlegen", satz: "„Am Dienstag habe ich alle Becher selbst gegessen.“" });
nachHilfe("a-noten", { seite: "links" });
nachAntwort("a-bilder", { gesicht: "stolz", satz: "„Die große Packung habe ich auch gebaut. Sie passt nicht in den Bus.“" });
starten();

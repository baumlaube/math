/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const GRUND = "var(--klein)", HOCH = "var(--gross)", LILA = "var(--z)", TXT = "var(--text)", NB = "\u00a0";
const HM = /\^(\{[^}]*\}|[\da-z?])/g, ohne = s => s.replace(/[{}]/g, "");
const fest = s => s.replace(/(\d) (?=\d{3}(?!\d))/g, "$1" + NB).replace(/[^\s<>]+(?: [×÷] [^\s<>]+)+/g, k => k.split(/ [×÷] /).length < 4 ? k.replace(/ ([×÷]) /g, `${NB}$1${NB}`) : k).replace(/(\d|\}) (mm|cm|km|µm|nm|m|g|s|€|PB|TB|GB|MB|kB)(?![a-zäöü])/g, "$1" + NB + "$2");
const H = s => typeof s === "string" ? fest(s).replace(HM, (_, e) => `<sup>${ohne(e)}</sup>`) : s;
const leeren = (svg, h, oben = 14) => { svg.setAttribute("viewBox", `0 ${-oben} 720 ${h + oben}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const oben = t => t < 0 || ruhig ? 14 : 78;
const zeigt = (e, u) => (e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)), e);
const gr = (e, g) => (e.style.fontSize = g + "px", e);
function term(p, src, { g = 44, anker = "middle", kl = "" } = {}) {
  const e = gr(schrift(p, "", kl, anker), g); let zurueck = 0;
  const teil = (t, k, mehr = {}) => t.split(/(\?)/).forEach(s => { if (s) { e.append(el("tspan", { ...mehr, class: s === "?" ? "t-z" : k }, s)); mehr = {}; } });
  src.split(/(\^\{[^}]*\}|\^[\da-z?])/).forEach((s, i, alle) => {
    if (!s) return;
    if (s[0] === "^") { teil(ohne(s.slice(1)), "t-gross", { dy: -g * .38 }); [...e.children].slice(-1)[0].style.fontSize = g * .66 + "px"; zurueck = g * .38; return; }
    const m = alle[i + 1] && s.match(/^(.*?)(\d+)$/s), dy = zurueck ? { dy: zurueck } : {}; zurueck = 0;
    if (m) { if (m[1]) { teil(m[1], kl, dy); teil(m[2], "t-klein"); } else teil(m[2], "t-klein", dy); } else teil(s, kl, dy);
  });
  return e;
}
const punkt = (x, y, u = 1) => zeigt(el("circle", { cx: x, cy: y, r: 5, fill: TXT }), u);
const offen = (id, sag, bild) => { $(id).setAttribute("aria-label", sag); bild(-1); };
const laeuft = (id, ms, bild, sag, links = null) => () => { if (sag) $(id).setAttribute("aria-label", sag); bewegung($(id), ms, bild, links); };
const DAUER = (von, nach) => 500 + Math.abs(nach - von) * 550 + 400;
function komma(add, t, { z, von, nach, y, da = [0, z.length], b = Math.min(62, 670 / z.length), g = Math.min(58, b * 1.35), t0 = 400, ms = 550, mitte = 360, bleibt = false }) {
  const n = Math.abs(nach - von), r = Math.sign(nach - von), x0 = mitte - z.length * b / 2, X = k => x0 + k * b, yb = y + g * .56, fertig = t >= t0 + n * ms;
  const hops = t < 0 ? 0 : Math.min(n, Math.max(0, (t - t0) / ms)), voll = Math.floor(hops), u = hops - voll;
  for (let i = 0; i < z.length; i++) {
    const war = i >= da[0] && i < da[1], j = r > 0 ? i - von : Math.min(n - 1, von - 1 - i); if (!war && voll <= j) continue;
    const leer = !bleibt && fertig && z[i] === "0" && r > 0 && i < nach - 1 && /^0+$/.test(z.slice(0, i + 1));
    zeigt(add(gr(schrift([X(i) + b / 2, y], z[i], war ? "" : "t-klein"), g)), leer ? .3 : 1);
  }
  for (let j = 0; j < Math.ceil(hops); j++) {
    const a = X(von + r * j), e = X(von + r * (j + 1)), v = j < voll ? 1 : u, m = a + (e - a) * v;
    add(el("path", { d: `M${a} ${yb + 6}Q${(a + m) / 2} ${yb + 6 + 40 * v} ${m} ${yb + 6}`, fill: "none", stroke: HOCH, "stroke-width": 4, "stroke-linecap": "round" }));
    if (v === 1) add(schrift([(a + e) / 2, yb + 50], j + 1, "t-gross"));
  }
  const k = bleibt ? von : von + r * hops, ganz = k >= z.length;
  zeigt(add(gr(schrift([X(k), y - Math.sin(Math.PI * u) * 26], ".", "t-gross"), g * 1.35)), ganz ? .45 : 1);
}
const HF = (wert, text) => ({ wert, text });
function rechne(ziel, o) {
  aufgabe(ziel, { auch: 1e99, tol: .0001, ...o, frage: H(o.frage), ok: H(o.ok), sonst: H(o.sonst), hilfen: (o.hilfen || []).map(H), fehler: (o.fehler || []).map(f => ({ ...f, text: H(f.text) })) });
  const feld = ziel.querySelector("input"); if (o.zeichen) feld.setAttribute("inputmode", "text"); if (o.breit) feld.style.width = "11rem";
  feld.form.addEventListener("submit", () => { feld.value = glatt(feld.value); }, true);
}
const glatt = s => { s = s.trim().replace(/(\d)[\s\u00a0\u202f'’]+(?=\d)/g, "$1"); return s; };
function waehle(ziel, { frage, antworten, dann, weiter = false, hilfe = "" }) {
  ziel.innerHTML = `<div class="aufgabe"><p>${H(frage)}</p><div class="auswahl"></div>${hilfe && `<p><button type="button" class="hilfe" data-symbol="lightbulb">Hilf mir</button></p>`}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
  if (h) h.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${H(hilfe)}</p>`; h.hidden = true; inSicht(aus); };
  antworten.forEach(([t, stimmt, r]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = H(t); box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${H(r)}</p>`;
      if (stimmt) { box.classList.add("geloest"); if (h) h.hidden = true; b.style.borderColor = "var(--gut)"; if (!weiter) geloest(ziel, aus); dann && dann(); } inSicht(aus); }; });
}
const ZB = n => { let s = (+n.toPrecision(8)).toFixed(12).replace(/\.?0+$/, ""), [g, k] = s.split("."); if (g.replace("-", "").length > 3) g = g.replace(/\B(?=(\d{3})+$)/g, ","); return (k ? g + "." + k : g).replace("-", "−"); };
const PZ = e => `10^{${String(e).replace("-", "−")}}`, KF = (m, e) => `${ZB(m)} × ${PZ(e)}`;
const gleich = (a, b) => Math.abs(a - b) <= 1e-7 * Math.max(Math.abs(a), Math.abs(b));
function ganzeForm(s) {
  const HZ = "⁰¹²³⁴⁵⁶⁷⁸⁹"; s = s.trim().replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+/, k => "^" + [...k].map(c => c === "⁻" ? "-" : c === "⁺" ? "" : HZ.indexOf(c)).join(""));
  const m = s.match(/^([\d.,]+)\s*e\s*\+?([−–-]?\d+)/i) || s.match(/^([\d.,]+)\s*[·*x×]\s*10\s*(?:\^|hoch)\s*[({]?\+?([−–-]?\d+)/i) || (/^10\s*\^/.test(s) && s.replace(/^10/, "1*10").match(/^(1)\*10\s*\^\s*[({]?\+?([−–-]?\d+)/));
  return m && [liesEn(m[1]), liesEn(m[2])];
}
let fig = {};
function kurzform(ziel, { frage, frage2, einheit = "", m, e, ok, fehler = [], vorn, sonst, hilfen = [], zwischen, dann, offen: ueb = false, frei = false, gefuehrt = false }) {
  const wert = m * 10 ** e; let versuche = 0, stufe = 0, zu = false, steht = null; ziel.hidden = false; if (ueb) fig = { l: m };
  const bauen = () => {
    ziel.innerHTML = `<div id="${ziel.id}-hoch"><div class="aufgabe kurzform"><p>${H(steht !== null && frage2 || frage)}</p><form class="eingabe"><span class="feld">${steht !== null ? `<span>${ZB(steht)}</span>` : `<input type="text" inputmode="text" autocomplete="off" class="vorn" aria-label="Number before the times sign">`}<span class="mal10">× 10</span><input type="text" inputmode="text" autocomplete="off" class="hoch" aria-label="Exponent"></span><span>${einheit}</span>
      <button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div></div>`;
    const box = ziel.querySelector(".aufgabe"), f1 = box.querySelector(".vorn"), f2 = box.querySelector(".hoch"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe");
    if (gefuehrt && steht === null) box.querySelectorAll(".mal10,.hoch").forEach(x => { x.hidden = true; });
    const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hinweis = t => zeig(`<p>${H(t)}</p>`, "hinweis");
    const hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${H(t)}</p>`).join(""), hKnopf = () => { h.hidden = stufe >= hilfen.length; if (stufe) h.lastChild.textContent = "One more step"; };
    h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); zeig(hilfeText(), "hinweis"); hKnopf(); }; hKnopf();
    const daneben = t => { versuche++; let s = `<p>${H(t)}</p>`; if (versuche >= 2 && hilfen.length) { stufe = Math.min(stufe + 1, hilfen.length); s += "<p><strong>Let’s go through it together:</strong></p>" + hilfeText(); hKnopf(); } zeig(s, "hinweis"); };
    const richtig = (extra = "") => { zu = true; if (f2.value.trim() === "") box.querySelectorAll(".mal10,.hoch").forEach(x => { x.hidden = true; }); [f1, f2].forEach(x => { if (x) x.readOnly = true; }); box.classList.add("geloest"); box.querySelector(".haupt").hidden = true; h.hidden = true;
      zeig(`<p><strong>Correct.</strong> ${H(extra + ok)}</p>`, "ok"); if (!ueb) geloest(ziel, aus); dann && dann(versuche, stufe); };
    box.querySelector("form").onsubmit = ev => {
      ev.preventDefault(); if (zu) return;
      const ganz = f1 && ganzeForm(f1.value), M = steht ?? (ganz ? ganz[0] : liesEn(glatt(f1.value))), roh = f2.value.trim().replace(/^(10)?\s*\^\s*/, "").replace(/^\((.*)\)$/, "$1"), E = ganz ? ganz[1] : roh === "" ? null : liesEn(roh);
      if (isNaN(M)) return hinweis("Type a number in front, for example 2.5.");
      if (E !== null && !Number.isInteger(E)) return hinweis("The exponent is an integer, for example 3 or −2.");
      if (zwischen && steht === null && gleich(M, zwischen.m) && (E === null || gleich(M * 10 ** E, wert))) return hinweis(zwischen.text);
      if (E === null) {
        if (gleich(M, m)) { steht = m; if (ueb) fig = { l: e }; bauen(); const a = ziel.querySelector(".antwort"); a.className = "antwort ok"; a.innerHTML = `<p><strong>${ZB(m)} is right.</strong> Now the exponent is still missing.</p>`; ziel.querySelector(".hoch").focus({ preventScroll: true }); return; }
        if (gleich(M, wert)) return frei ? richtig() : hinweis("That’s the number written out. Write it the short way: a number between 1 and 10 in front, then the exponent.");
        return daneben(steht !== null ? "Type the exponent." : vorn || (M >= 1 && M < 10 ? "The number in front isn’t right yet." : "The number in front should be between 1 and 10."));
      }
      if (gleich(M, m) && E === e) return richtig();
      if (gleich(M * 10 ** E, wert)) return frei ? richtig(`The usual way to write it is ${KF(m, e)}. `) : hinweis(`${KF(M, E)} has exactly the same value. But the number in front should be between 1 and 10. ${ZB(M)} is ${M >= 10 ? "too big" : "too small"}.`);
      const f = fehler.find(x => gleich(M, x.m ?? m) && (x.e === undefined || x.e === E));
      if (f) return daneben(f.text);
      if (gleich(M, m)) return daneben(E === -e ? (e < 0 ? "The number of places is right. But your number would be huge. Which sign does the exponent need?" : "The number of places is right. But your number would be tiny. Which sign does the exponent need?") : sonst);
      daneben(E === e ? `The exponent is right. Check the number in front. ${M >= 1 && M < 10 ? "" : "It should be between 1 and 10."}` : sonst);
    };
  };
  bauen();
}
const BODEN = 420, WAND = "#5d6f92", TAFEL = "#27503c", KREIDE = "#fff", WZ = "0" + "0".repeat(22) + "3";
const kreide = (p, t, g = 42, anker = "middle") => { const e = gr(schrift(p, t, "", anker), g); e.style.fill = KREIDE; e.style.stroke = "none"; return e; };
const wisch = (add, a, b, y, h = 1) => { for (const [d, w, o] of [[-9, 20, .2], [3, 26, .17], [13, 14, .22]]) { let p = `M${a} ${y + d * h}`; for (let x = a + 30, i = 0; x < b; x += 30, i++) p += `L${x} ${y + d * h + (i % 2 ? 6 : -6) * h}`; add(el("path", { d: p + `L${b} ${y + d * h}`, fill: "none", stroke: KREIDE, "stroke-width": w * h, "stroke-opacity": o, "stroke-linecap": "round", "stroke-linejoin": "round" })); } };
function figur(svg) { const g = el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild("steht"); svg.append(g); return g; }
const FILMTEXT = "A kid needs a number for a little sign: How many grams does a water molecule weigh? Professor Thumb writes 0.000 and more and more zeros on the chalkboard until the 3 finally appears. Proudly, he leans against the board with his arms folded, slides along it toward the kid, and doesn’t notice that his jacket is wiping away the zeros. He turns around: Only 0.0 and 3 grams are left. The zeros are stuck to his back, and the kid keeps counting there. The number doesn’t fit on the sign. It sticks out far past the edge. Is there a shorter way?";
function schlussbild(ziel, blase, fertig = () => {}) { filmLauf++; blase.hidden = true; ziel.innerHTML = `<img class="film3d" src="../../assets/filme/en/zehnerpotenzen-1-ende.jpg" width="780" height="520" alt="${FILMTEXT}">`; fertig(); }
{ const add = leeren($("p1"), 330, 0), rosa = (e, g) => { gr(e, g).style.cssText += `;fill:#ffc4e6;stroke:none`; }; $("p1").setAttribute("aria-label", "The number on the chalkboard: 0.0 in front, then smudged zeros, and 3 g at the end. How do you write that the short way?");
  add(el("rect", { width: 720, height: 330, fill: TAFEL })); add(kreide([696, 56], "1 water molecule:", 40, "end")); add(kreide([36, 158], "0.0", 76, "start")); wisch(add, 175, 545, 158, 1.7); add(kreide([684, 158], "3 g", 76, "end"));
  rosa(add(schrift([360, 266], "How do you write this the short way?")), 46); }
beimZeigen["tafel-1"] = einmal(filmBuehne($("tafel-1"), szeneFilm("zehnerpotenzen-1", FILMTEXT, schlussbild)));
waehle($("a-fehlt"), { frage: "Nobody wants to write all the zeros. What information is enough for anyone to write the whole number again?", antworten: [
  ["Just the 3", false, "Then nobody knows how small the number is. 0.3 and 0.003 also have just one 3."],
  ["The 3 and how many zeros are in front of it", true, "That makes everything clear. There really is a short way to write it: A little number tells how far behind the decimal point the 3 is. Now you’ll learn exactly how that works."],
  ["Just how many zeros there are", false, "Then you don’t know which digit is at the end."]] });
function zehn(t) {
  const add = leeren($("z1"), 330), Y = [44, 116], A = 130;
  [["10^2", "= 10 × 10 = 100"], ["10^3", "= 10 × 10 × 10 = 1,000"]].forEach(([a, b], i) => { add(term([A, Y[i]], a, { g: 48, anker: "end" })); add(gr(schrift([A + 18, Y[i]], b, "", "start"), 44)); });
  add(linie([30, 166], [690, 166], { stroke: "var(--linie)", "stroke-width": 3 })); add(term([A, 226], "10^5", { g: 48, anker: "end" })); add(gr(schrift([A + 18, 226], "=", "", "start"), 44));
  if (t < 0) { add(gr(schrift([A + 74, 226], "10 × 10 × 10 × 10 × 10", "", "start"), 44)); return void add(gr(schrift([360, 298], "How many zeros?", "t-z"), 40)); }
  add(gr(schrift([210, 226], "1", ""), 56)); for (let i = 0; i < 5; i++) { const u = (t - 400 - i * 500) / 200, x = 254 + i * 44 + (i > 1 ? 18 : 0); if (u > 0) { zeigt(add(gr(schrift([x, 226], "0"), 56)), u); if (i === 2) zeigt(add(gr(schrift([328, 226], ","), 56)), u); zeigt(add(schrift([x, 288], i + 1, "t-gross")), u); } }
}
offen("z1", "10 to the power of 2 equals 10 times 10 equals 100. 10 to the power of 3 equals 1,000. 10 to the power of 5 equals 10 times 10 times 10 times 10 times 10. How many zeros does this number have?", zehn);
rechne($("a-zehn"), { frage: "Write out 10^5 in your head. How many zeros does the number have?", einheit: "zeros", wert: 5, dann: laeuft("z1", 3200, zehn, "10 to the power of 5 equals 100,000. That is 5 zeros.", 92),
  ok: "10^5 = 100,000. Every “times 10” adds one zero after the 1. So in 10^5, the exponent tells you right away how many zeros come after the 1.",
  fehler: [HF(6, "That’s how many digits the whole number has. The 1 in front is not a zero."), HF(50, "You worked out 10 × 5. But 10^5 means 10 × 10 × 10 × 10 × 10."), HF(100000, "That’s the value, and it’s right. How many zeros does it have?"), HF(4, "10^4 has four zeros. But here you multiply five 10s.")],
  sonst: "Compare with the examples: 100 has 2 zeros, and 1,000 has 3 zeros.", hilfen: ["10^2 = 100 has 2 zeros. 10^3 = 1,000 has 3 zeros.", "10^4 has one more “times 10”: 10,000. That is 4 zeros.", "10^5 = 100,000. That is 5 zeros."] });
function karten(t) {
  if (t < 0) {
    const add = leeren($("z2"), 300);
    const kt = (x, y, k, u) => { for (let i = u - 1; i >= 0; i--) add(el("path", { d: `M${x} ${y - i * 3.4 * k}h${84 * k}v${17 * k}a${9 * k} ${9 * k} 0 0 0 0 ${18 * k}v${17 * k}h${-84 * k}v${-17 * k}a${9 * k} ${9 * k} 0 0 0 0 ${-18 * k}Z`, fill: "var(--papier)", stroke: GRUND, "stroke-width": k < 1 ? 2 : 3.5 })); };
    [["1 ticket", "€4.50", ""], ["10 tickets", "€45.00", ""], ["100 tickets", "?", "t-z"]].forEach(([a, b, k], i) => { const y = 44 + i * 100; if (i < 2) kt(28, y - 26 + i * 12, 1, i ? 10 : 1); else for (let j = 0; j < 10; j++) kt(14 + (j % 5) * 27, y - 14 + Math.floor(j / 5) * 38, .28, 10);
      add(gr(schrift([168, y], a, "", "start"), 40)); add(gr(schrift([684, y], b, k, "end"), k ? 60 : 48)); });
    return;
  }
  const add = leeren($("z2"), 300, 60); add(gr(schrift([360, 6], "4.50 × 100 = ?".replace("?", t > 1700 ? "450" : "?")), 48)); komma(add, t, { z: "450", von: 1, nach: 3, y: 110, b: 90, g: 90 });
}
offen("z2", "1 ticket costs 4.50 euros, 10 tickets cost 45 euros, 100 tickets cost question mark.", karten);
rechne($("a-komma"), { frage: "What do 100 tickets cost?", einheit: "€", wert: 450, dann: laeuft("z2", 2200, karten, "The decimal point moves two places to the right: 4.50 becomes 450.", 92),
  ok: "“Times 10” moves the decimal point one place to the right: 4.50 becomes 45.0. 100 is 10 × 10, so it moves two places: 4.50 × 100 = 450.",
  fehler: [HF(4500, "That’s 1,000 tickets. The decimal point moved one place too far."), HF(45, "€45 is the price of 10 tickets."), HF(4.5, "€4.50 is the price of one ticket."), HF(400, "Almost. The 50 cents count, too, 100 times."), HF(55, "10 tickets cost €45. 100 tickets are 10 times as many.")],
  sonst: "10 tickets cost €45. 100 tickets are 10 times as many.", hilfen: ["From 1 ticket to 10 tickets: 4.50 becomes 45.0. The decimal point moves one place to the right.", "From 10 to 100 tickets, do the same thing again: 45 × 10.", "45 × 10 = 450. 100 tickets cost €450."] });
function grossOffen(b) {
  const add = leeren($("z3"), 410, 14); add(schrift([30, 34], "Example:", "", "start")); add(term([400, 34], b > 2400 ? "2.5 × 10^3 = 2,500" : "2.5 × 10^3 = …", { g: 46 })); komma(add, b, { z: "2500", von: 1, nach: 4, da: [0, 2], y: 112, b: 78, g: 74 });
  add(linie([30, 222], [690, 222], { stroke: "var(--linie)", "stroke-width": 3 })); add(term([360, 288], "4.5 × 10^6 = …", { g: 76 })); add(gr(schrift([360, 370], "How many zeros?", "t-z"), 46));
}
function gross(t) {
  const add = leeren($("z3"), 300);
  if (t < 0) return void grossOffen(1e6);
  add(term([360, 44], t > 3900 ? `4.5 × 10^6 = 4,500,000` : "4.5 × 10^6 = …", { g: 50 })); komma(add, t, { z: "4500000", von: 1, nach: 7, da: [0, 2], y: 158, b: 82, g: 84 });
}
offen("z3", "Example: 2.5 times 10 to the power of 3, the decimal point moves three places, 2,500. Question: 4.5 times 10 to the power of 6. How many zeros does the number have when you write it out?", gross);
beimZeigen.gross = einmal(() => { if (!$("a-gross").querySelector(".geloest")) bewegung($("z3"), 2800, grossOffen, 92); });
rechne($("a-gross"), { frage: "Write 4.5 × 10^6 without an exponent. How many zeros does the number have?", einheit: "zeros", wert: 5, dann: laeuft("z3", 4300, gross, "The decimal point moves 6 places to the right: first past the 5, then past 5 empty spots. 4,500,000.", 92),
  ok: "The decimal point moves 6 places. The first jump goes past the 5. Then come 5 empty spots, and they get zeros: 4,500,000. That is 4.5 million. So the exponent counts the jumps of the decimal point, not the zeros.",
  fehler: [HF(6, "10^6 by itself has 6 zeros. But here there is a 4.5 in front. Which digit does the decimal point jump past first?"), HF(7, "The whole number has 7 digits. The question asks only for the zeros."), HF(4500000, "Yes, that’s the number. How many zeros does it have?"), HF(4, "Count again. The decimal point jumps 6 times, and only one jump goes past a digit.")],
  sonst: "Write 4.5 and move the decimal point 6 places to the right. Empty spots get a zero.", hilfen: ["Write 4.5. The decimal point has to move 6 places to the right.", "Jump 1: The decimal point jumps past the 5. Now you have 45.", "5 jumps are still missing. Each one needs a zero: 4,500,000. That is 5 zeros."] });
function zurueckBild(t) {
  const add = leeren($("z5"), 300, oben(t)); add(term([360, 38], t > 4000 ? "4,500,000 = 4.5 × 10^6".replace(/(\d) (?=\d{3})/g, "$1" + NB) : `4,500,000 = …`, { g: 50 })); komma(add, t, { z: "4500000", von: 7, nach: 1, y: 156, b: 82, g: 80 });
}
$("z5").setAttribute("aria-label", "In 4,500,000, the decimal point is at the very end. It moves 6 places to the left, until it is right after the 4: 4.5 times 10 to the power of 6."); zurueckBild(1e6);
beimZeigen.kurz = () => bewegung($("z5"), 4400, zurueckBild, 92);
const sonneErde = (add, y) => { add(el("circle", { cx: 70, cy: y, r: 44, fill: "#f6b800" })); add(el("circle", { cx: 670, cy: y, r: 15, fill: "#2f7fc4" })); add(el("path", { d: `M661 ${y - 6}q7 -8 12 -1q-1 7 -8 6zM668 ${y + 5}q8 -2 9 3q-5 5 -9 2z`, fill: "#5bb06a" })); };
const pfeile = (add, a, b, y) => add(el("path", { d: `M${a} ${y}H${b}m-14 -9l14 9l-14 9M${a + 14} ${y - 9}l-14 9l14 9`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
function sonne(t) {
  const add = leeren($("z4"), t < 0 ? 330 : 352, oben(t)); sonneErde(add, 60); pfeile(add, 128, 642, 60); add(schrift([385, 24], "Sun to Earth"));
  add(gr(schrift([385, 98], `150,000,000 km`), 40));
  if (t < 0) return void add(term([360, 230], "= ? × 10^?", { g: 84 }));
  komma(add, t, { z: "150000000", von: 9, nach: 1, y: 186, b: 62, g: 58 }); if (t > 4900) add(term([360, 322], "= 1.5 × 10^8 km", { g: 46 }));
}
offen("z4", "It is about 150,000,000 kilometers from the sun to Earth. In short form: question mark times 10 to the power of question mark.", sonne);
kurzform($("a-sonne"), { frage: "Write 150,000,000 km the short way, with a number between 1 and 10 in front. The exponent goes in the small box at the top.", einheit: "km", m: 1.5, e: 8, dann: laeuft("z4", 5300, sonne, "The decimal point moves 8 places to the left from the very end: 1.5 times 10 to the power of 8 kilometers.", 92),
  ok: "From the very end to right after the 1 is 8 places. So 150,000,000 = 1.5 × 10^8. There are only 7 zeros.",
  fehler: [{ e: 7, text: "You counted the zeros. But the decimal point also has to move past the 5." }, { e: 9, text: "The number has 9 digits. Count the jumps of the decimal point: from the very end to right after the 1." }, { m: 15, text: "The number in front should be between 1 and 10. 15 is too big. Where does the decimal point go?" }],
  vorn: "Take the digits 1 and 5. Where does the decimal point have to be so that the number is between 1 and 10?", sonst: "Count how many places the decimal point moves: from the very end to right after the 1.",
  hilfen: ["The number in front should be between 1 and 10. The digits 1 and 5 make 1.5.", "You can picture a decimal point at the end of 150,000,000. It moves left until it is right after the 1.", "It jumps past 7 zeros and past the 5. That is 8 places: 1.5 × 10^8."] });
function muster(schritt, t) {
  const Z = [["10^2", "100"], ["10^1", "10"], ["10^0", "1"], ["10^{−1}", "0.1"], ["10^{−2}", "0.01"]].slice(0, 3 + schritt), n = Z.length, add = leeren($("k1"), n * 74 + 14), Y = i => 44 + i * 74, da = t > 500 * n - 200;
  Z.forEach(([a, b], i) => { const letzte = i === n - 1; add(term([308, Y(i)], a, { g: 54, anker: "end" })); add(term([340, Y(i)], "=", { g: 48 })); add(term([374, Y(i)], letzte && !da ? "?" : b, { g: 54, anker: "start" })); });
  if (t >= 0) for (let i = 0; i < n - 1; i++) { const u = (t - 200 - i * 500) / 250, m = (Y(i) + Y(i + 1)) / 2;
    for (const [x, r, s, kl] of [[170, -1, "− 1", "t-gross"], [510, 1, "÷ 10", "t-klein"]]) { zeigt(add(el("path", { d: `M${x} ${Y(i) + 8}q${r * 34} 29 0 58m${r * 17} -4l${-r * 17} 4l${r * 3} -17`, fill: "none", stroke: TXT, "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" })), u); zeigt(add(schrift([x + r * 32, m + 2], s, kl, r < 0 ? "end" : "start")), u); } }
}
offen("k1", "10 to the power of 2 equals 100, 10 to the power of 1 equals 10, 10 to the power of 0 equals 1, 10 to the power of negative 1 equals question mark", t => muster(1, t));
rechne($("a-zehntel"), { frage: "Step 1 of 2: What is 10^{−1} as a decimal?", einheit: "", zeichen: true, offen: true, wert: .1, dann: () => { $("a-hundertstel").hidden = false; document.querySelector("#muster h2").innerHTML = H("What is 10^{−2}?"); $("k1").setAttribute("aria-label", "10 to the power of 0 equals 1, 10 to the power of negative 1 equals 0.1, 10 to the power of negative 2 equals question mark"); muster(2, -1); },
  ok: "From row to row, you divide by 10. 1 ÷ 10 = 0.1. With money: €1 divided by 10 is 10 cents, or €0.10.",
  fehler: [HF(-10, "You worked out 10 × (−1). Look at the results 100, 10, 1. What happens each time?"), HF(-1, "Nothing is subtracted in this pattern. 100, 10, 1: What happens each time?"), HF(0, "Split €1 into 10 equal parts. Each part is small, but it is not nothing."), HF(-.1, "The number is almost right. Do you get something negative when you divide 1?"), HF(.01, "That’s one row too far. What comes right after 1?"), HF(.5, "You don’t take half to get from 100 to 10. What do you do?")],
  sonst: "Look at the results: 100, 10, 1. What happens from one row to the next?", hilfen: ["From 100 to 10 and from 10 to 1: Each time you divide by 10.", "The next row is 1 ÷ 10. Think of money: €1 divided by 10 is 10 cents.", "10 cents is €0.10. So 1 ÷ 10 = 0.1."] });
rechne($("a-hundertstel"), { frage: "Step 2 of 2: What is 10^{−2} as a decimal?", einheit: "", zeichen: true, wert: .01, dann: laeuft("k1", 2700, t => muster(2, t), "From row to row, the exponent gets 1 smaller and the result is divided by 10. 10 to the power of negative 2 is 0.01.", 92),
  ok: "0.1 ÷ 10 = 0.01. Dividing by 10 moves the decimal point one place to the left. Starting from 1, that’s 2 places here. That’s what the exponent −2 tells you.",
  fehler: [HF(-20, "You worked out 10 × (−2). Keep dividing by 10 in the pattern instead."), HF(-100, "10^2 is 100. But a negative exponent means: divide by 10."), HF(.001, "That’s one row too far."), HF(.05, "Here you divide by 10, not by 2."), HF(-.01, "The number is almost right. Do you get something negative when you divide 0.1?"), HF(.1, "0.1 is 10^{−1}. Divide by 10 one more time."), HF(0, "Split 10 cents into 10 equal parts. Each part is small, but it is not nothing.")],
  sonst: "Divide 0.1 by 10 once more.", hilfen: ["Divide the row above by 10: 0.1 ÷ 10.", "With money: 10 cents divided by 10 is 1 cent.", "1 cent is €0.01. So 10^{−2} = 0.01."] });
$("a-hundertstel").hidden = true;
function strahl(t) {
  if (t < 0) {
    const add = leeren($("k2"), 230); add(term([360, 40], "Where is 10^{−3}?", { g: 52, kl: "t-z" })); add(linie([24, 140], [696, 140], { stroke: TXT, "stroke-width": 5 })); for (const [x, s] of [[190, "−1"], [360, "0"], [530, "1"]]) { add(linie([x, 122], [x, 158], { stroke: TXT, "stroke-width": 5 })); add(gr(schrift([x, 192], s), 42)); } return;
  }
  const add = leeren($("k2"), 372, oben(t)), A = 70, B = 640;
  [["1", "0.1", "10^{−1}"], ["0.1", "0.01", "10^{−2}"], ["0.01", "0.001", "10^{−3}"]].forEach(([ende, z, p], i) => { const y = 62 + i * 124, u = i ? (t - i * 1400) / 300 : 1; if (u <= 0) return; const g = zeigt(el("g"), u), a = e => (g.append(e), e); add(g);
    if (i) { const v = weich(t, i * 1400, 700); a(el("path", { d: `M${A} ${y - 118}L${A} ${y}H${A + (B - A) * (.1 + .9 * v)}L${A + (B - A) / 10} ${y - 118}Z`, fill: HOCH, "fill-opacity": .1 })); }
    a(linie([A, y], [A + (B - A) * (i ? weich(t, i * 1400, 700) * .9 + .1 : 1), y], { stroke: TXT, "stroke-width": 5 })); if (t < i * 1400 + 700 && i) return;
    for (let k = 0; k <= 10; k++) { const x = A + (B - A) * k / 10; a(linie([x, y - (k % 10 ? 8 : 14)], [x, y + (k % 10 ? 8 : 14)], { stroke: TXT, "stroke-width": 4 })); }
    a(schrift([A, y + 38], "0")); a(schrift([B, y + 38], ende)); a(el("circle", { cx: A + (B - A) / 10, cy: y, r: 9, fill: LILA })); a(term([A + 80, y - 34], `${p} = ${z}`, { g: 34, anker: "start" })); });
}
offen("k2", "A number line with −1, 0, and 1. Where is 10 to the power of negative 3?", strahl);
waehle($("a-falle"), { frage: "Where is 10^{−3} on the number line?", dann: laeuft("k2", 3900, strahl, "0.1, then 0.01, then 0.001: The number gets closer and closer to 0, but stays greater than 0.", 92), hilfe: "10^{−1} = 0.1 and 10^{−2} = 0.01. Divide by 10 once more: 0.001. Is that more or less than 0?", antworten: [
  ["Left of 0", false, "That’s where the negative numbers are. But you are working out 1 ÷ 10 ÷ 10 ÷ 10. Does that give a negative number?"],
  ["Between 0 and 1", true, "10^{−3} = 1 ÷ 10 ÷ 10 ÷ 10 = 0.001. That is tiny, but more than 0. So a negative exponent means “divide by 10.” You can tell a negative number by the minus sign all the way in front: −10^3 = −1,000."],
  ["Right of 1", false, "That’s where numbers like 10^3 = 1,000 are. With 10^{−3}, you divide by 10. You don’t multiply."]] });
function kleinBild(t) {
  const add = leeren($("k3"), 330);
  if (t < 0) { komma(add, 1e6, { z: "003", von: 1, nach: 3, y: 50, b: 68, g: 56, mitte: 300, bleibt: true }); add(schrift([36, 50], "Example:", "", "start")); add(term([424, 50], "= 3 × 10^{−2}", { g: 52, anker: "start" })); add(linie([30, 164], [690, 164], { stroke: "var(--linie)", "stroke-width": 3 })); return void add(term([360, 252], "0.00003 = 3 × 10^?", { g: 66 })); }
  add(term([360, 48], t > 3200 ? "0.00003 = 3 × 10^{−5}" : "0.00003 = 3 × 10^?", { g: 54 })); komma(add, t, { z: "000003", von: 1, nach: 6, y: 176, b: 86, g: 86 });
}
offen("k3", "Example: To get from 0.03 to 3, the decimal point moves two places, 0.03 equals 3 times 10 to the power of negative 2. Question: 0.00003 equals 3 times 10 to the power of question mark.", kleinBild);
rechne($("a-klein"), { frage: "0.00003 = 3 × 10^{?}<br>Which exponent goes in place of “?”", einheit: "", zeichen: true, wert: -5, dann: laeuft("k3", 3700, kleinBild, "To get from 0.00003 to 3, the decimal point moves 5 places: 3 times 10 to the power of negative 5.", 92),
  ok: "To get from 0.00003 to 3, the decimal point moves 5 places. The last jump goes past the 3. So you have to divide 3 by 10 five times to get 0.00003. That’s why it’s −5.",
  fehler: [HF(-4, "You counted the zeros after the decimal point. But the decimal point also has to jump past the 3."), HF(5, "The 5 places are right. But 3 × 10^5 is 300,000. Which sign does the exponent need?"), HF(4, "Count all the jumps, including the last one past the 3. And with a positive exponent, the number gets big."), HF(-6, "One jump too many. The decimal point starts after the first zero."), HF(-3, "Count again: The decimal point jumps past every zero after the decimal point and then past the 3.")],
  sonst: "Count how many places the decimal point moves from 0.00003 to right after the 3.", hilfen: ["Put your finger on the decimal point. It has to end up after the 3.", "It jumps past 4 zeros and then past the 3. That is 5 places.", "0.00003 is less than 1. So the exponent is negative: 3 × 10^{−5}."] });
{ const add = leeren($("h1"), 130); $("h1").setAttribute("aria-label", "0.00072 equals question mark times 10 to the power of question mark"); add(term([360, 72], "0.00072 = ? × 10^?", { g: 64 })); }
$("heft-1").innerHTML = heftSchritte([["The number in front should be between 1 and 10. Put the decimal point after the first digit that is not zero. The zeros before it drop away.", "7.2"], ["Count how many places the decimal point moves, from 0.00072 to 7.2.", "4 places"], ["0.00072 is less than 1. So the exponent is negative. Numbers that are 10 or more don’t have a negative exponent.", "0.00072 = 7.2 × 10^{−4}"], ["Check it: Divide 7.2 by 10 four times.", "7.2 → 0.72 → 0.072 → 0.0072 → 0.00072"]].map(z => z.map(H)));
const scheibe = (add, x, y, r) => { add(el("circle", { cx: x, cy: y, r, fill: "#c8372d" })); add(el("circle", { cx: x, cy: y, r: r * .5, fill: "#a5261e" })); add(el("path", { d: `M${x - r * .72} ${y - r * .3}A${r * .78} ${r * .78} 0 0 1 ${x - r * .1} ${y - r * .77}`, fill: "none", stroke: "#f0a59e", "stroke-width": r * .08, "stroke-linecap": "round" })); };
function blut(t) {
  const add = leeren($("k4"), t < 0 ? 346 : 330);
  if (t < 0) { scheibe(add, 360, 96, 80); pfeile(add, 280, 440, 204); add(gr(schrift([360, 246], "0.0000075 m"), 46)); return void add(term([360, 310], "= ? × 10^? m", { g: 46 })); }
  scheibe(add, 610, 46, 38); add(term([320, 44], t > 3800 ? "= 7.5 × 10^{−6} m" : "= ? × 10^? m", { g: 50 })); komma(add, t, { z: "00000075", von: 1, nach: 7, y: 176, b: 78, g: 78 });
}
offen("k4", "A red blood cell, greatly magnified. It is about 0.0000075 meters wide. In short form: question mark times 10 to the power of question mark.", blut);
kurzform($("a-blut"), { frage: "Write 0.0000075 m the short way, with a number between 1 and 10 in front.", einheit: "m", m: 7.5, e: -6, dann: laeuft("k4", 4200, blut, "The decimal point moves 6 places to the right, until it is after the 7: 7.5 times 10 to the power of negative 6 meters.", 8),
  ok: "The decimal point moves 6 places to get after the 7. The number is less than 1, so it’s −6: 0.0000075 = 7.5 × 10^{−6}.",
  fehler: [{ e: -5, text: "You counted the zeros after the decimal point. The decimal point also has to jump past the 7." }, { e: -7, text: "The decimal point should stop between 7 and 5. You went one jump too far." }, { m: 75, text: "The number in front should be between 1 and 10. 75 is too big." }],
  vorn: "Take the digits 7 and 5. Where does the decimal point have to be so that the number is between 1 and 10?", sonst: "Count the places the decimal point moves until it is after the 7.",
  hilfen: ["The number in front should be between 1 and 10. The digits 7 and 5 make 7.5.", "The decimal point moves right until it is after the 7: past 5 zeros and past the 7. That is 6 places.", "The number is less than 1, so it’s negative: 7.5 × 10^{−6}."] });
function strecken(t) {
  const add = leeren($("v1"), t < 0 ? 320 : 250, oben(t)), Z = [["Light in 1 second", "3 × 10^5 km", 300000, HOCH], ["Once around Earth", "4 × 10^4 km", 40000, GRUND]];
  Z.forEach(([n, s, w, f], i) => { const y = 34 + i * 134; add(schrift([30, y], n, "", "start")); add(term([690, y], t > 500 + i * 800 ? s.replace(/ km/, "") + ` = ${ZB(w)} km` : s, { g: 36, anker: "end" })); if (t > 0) add(el("rect", { x: 30, y: y + 28, width: Math.max(2, 660 * w / 300000 * weich(t, 1700, 1200)), height: 34, rx: 4, fill: f })); });
  if (t < 0) add(gr(schrift([360, 278], "Which is longer?", "t-z"), 44));
}
offen("v1", "Light in one second: 3 times 10 to the power of 5 kilometers. Once around Earth: 4 times 10 to the power of 4 kilometers. Which is longer?", strecken);
waehle($("a-weiter"), { frage: "Which distance is longer?", dann: laeuft("v1", 3100, strecken, "Light in one second: 300,000 kilometers. Once around Earth: 40,000 kilometers.", 92), hilfe: "Write out both numbers: 3 × 10^5 is 3 with 5 zeros, 4 × 10^4 is 4 with 4 zeros.", antworten: [
  ["The distance light travels in 1 second", true, "300,000 km is more than 40,000 km. If the number in front is always between 1 and 10, compare the exponents first: The bigger exponent wins. Only when they are equal does the number in front decide."],
  ["Once around Earth", false, "4 is more than 3, that’s true. But look at the exponents: Write out both numbers."],
  ["Both are the same length", false, "Write out both numbers and count the zeros."]] });
function minusBild(t) {
  const add = leeren($("v4"), 270, oben(t));
  if (t < 0) { add(term([180, 96], "10^{−2}", { g: 100 })); add(schrift([360, 100], "or")); add(term([540, 96], "10^{−3}", { g: 100 })); return void add(gr(schrift([360, 216], "Which is greater?", "t-z"), 46)); }
  [["10^{−2}", "0.01", 640, HOCH], ["10^{−3}", "0.001", 64, GRUND]].forEach(([a, b, w, f], i) => { const y = 34 + i * 128; add(term([40, y], t > 400 + i * 700 ? `${a} = ${b}` : a, { g: 50, anker: "start" })); add(el("rect", { x: 40, y: y + 36, width: Math.max(1, w * weich(t, 1600, 1100)), height: 32, rx: 4, fill: f })); });
}
offen("v4", "10 to the power of negative 2 or 10 to the power of negative 3: Which is greater?", minusBild);
waehle($("a-minus"), { frage: "Which is greater: 10^{−2} or 10^{−3}?", dann: laeuft("v4", 2900, minusBild, "10 to the power of negative 2 is 0.01. 10 to the power of negative 3 is 0.001. The bar for 0.01 is ten times as long.", 92), hilfe: "10^{−2} = 1 ÷ 10 ÷ 10 = 0.01. For 10^{−3}, you divide by 10 one more time. Does the number get bigger or smaller?", antworten: [
  ["10^{−3}", false, "3 is more than 2. But here there is a minus sign in front. Write both numbers as decimals."],
  ["10^{−2}", true, "0.01 is 10 times as much as 0.001. With negative exponents, too, the greater exponent wins. −2 is greater than −3."],
  ["They are equal", false, "Write both numbers as decimals. In which place is the 1?"]] });
const DINGE = [
  { n: "Width of a virus", w: "1 × 10^{−7} m", mal: (a, y) => { for (let i = 0; i < 10; i++) { const w = i * Math.PI / 5, c = Math.cos(w), s = Math.sin(w); a(linie([60 + 15 * c, y + 15 * s], [60 + 27 * c, y + 27 * s], { stroke: "#2f8f57", "stroke-width": 4 })); } a(el("circle", { cx: 60, cy: y, r: 19, fill: "#3fae6d" })); } },
  { n: "Width of a blood cell", w: "7.5 × 10^{−6} m", mal: (a, y) => scheibe(a, 60, y, 26) },
  { n: "Thickness of a hair", w: "7 × 10^{−5} m", mal: (a, y) => a(el("path", { d: `M30 ${y + 22}C50 ${y - 40} 66 ${y + 44} 90 ${y - 24}`, fill: "none", stroke: "#7a4b2a", "stroke-width": 6, "stroke-linecap": "round" })) },
  { n: "Width of a salt grain", w: "3 × 10^{−4} m", mal: (a, y) => a(el("path", { d: `M36 ${y - 14}l14 -12h34v36l-14 12h-34zM36 ${y - 14}h34v36M70 ${y - 14}l14 -12`, fill: "#e9f1f6", stroke: "#6a7f8d", "stroke-width": 4, "stroke-linejoin": "round" })) }];
function reihe(n) {
  const add = leeren($("v2"), 360); for (let i = 0; i < 4; i++) { const y = 48 + i * 88; if (i) add(linie([20, y - 44], [700, y - 44], { stroke: "var(--linie)", "stroke-width": 3 }));
    if (i < n) { DINGE[i].mal(add, y); const w = DINGE[i].n.split(" "); add(schrift([112, y - 19], w.slice(0, 2).join(" "), "", "start")); add(schrift([112, y + 19], w.slice(2).join(" "), "", "start")); add(term([696, y], DINGE[i].w, { g: 40, anker: "end" })); } else { add(gr(schrift([60, y], "?", "t-z"), 56)); add(schrift([112, y], ["smallest", "second smallest", "third smallest", "largest"][i], "", "start")); } }
  $("v2").setAttribute("aria-label", `A list from least to greatest. ${DINGE.slice(0, n).map(d => d.n).join(", ")}${n < 4 ? (n ? ". Then a question mark: " : "Question mark: ") + ["What is the smallest?", "What comes next?", "What comes next?", "What is the largest?"][n] : ""}`);
}
reihe(0);
{ const ziel = $("a-ordnen"), misch4 = [2, 0, 3, 1]; let n = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>Order from least to greatest. Tap the smallest one first, then the next one.</p><div class="auswahl"></div><p><button type="button" class="hilfe" data-symbol="lightbulb">Help me</button></p><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), sag = (t, art = "hinweis") => { aus.className = "antwort " + art; aus.innerHTML = `<p>${H(t)}</p>`; };
  h.onclick = () => { sag("Compare the exponents first: −7, −6, −5, and −4. The farther left the exponent is on the number line, the smaller the size. −7 is the farthest left."); inSicht(aus); };
  misch4.forEach(i => { const b = document.createElement("button"), d = DINGE[i]; b.type = "button"; b.innerHTML = H(`${d.n}: ${d.w}`); box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (i < n) return; if (i !== n) { sag(`${d.n} doesn’t come next yet. ${Math.abs(i - n) === 3 || n === 0 ? "−7 is less than −4: With 10^{−7}, you divide by 10 seven times, with 10^{−4} only four times." : "Compare the exponents that are left. Which one is the smallest?"}`); return inSicht(aus); }
      n++; b.disabled = true; b.style.borderColor = "var(--gut)"; b.style.opacity = .6; reihe(n); if (n < 4) return sag(`${d.n} is right. What comes next?`, "ok");
      box.classList.add("geloest"); h.hidden = true; sag("<strong>Correct.</strong> The exponent decides: −7 is the smallest, then −6, −5, and −4. That’s why the hair is thicker than a blood cell, even though the number in front is only 7 and not 7.5.", "ok"); geloest(ziel, aus); inSicht(aus); }; }); }
function rechner(t) {
  const add = leeren($("v3"), 330, oben(t));
  [["4.5E12", "4.5 × 10^{12}", 185], ["2.5E−11", t < 0 ? "?" : "2.5 × 10^{−11}", 535]].forEach(([a, b, x], i) => { add(el("rect", { x: x - 155, y: 14, width: 310, height: 190, rx: 18, fill: "#3b4048" })); add(el("rect", { x: x - 133, y: 34, width: 266, height: 84, rx: 6, fill: "#cfe0c6" })); const s = add(gr(schrift([x + 118, 78], a, "", "end"), 54)); s.style.cssText += ";fill:#1c2418;stroke:none;font-family:ui-monospace,monospace";
    for (let k = 0; k < 10; k++) add(el("rect", { x: x - 131 + (k % 5) * 54, y: 134 + Math.floor(k / 5) * 32, width: 44, height: 22, rx: 5, fill: "#8d949e" }));
    if (i && t >= 0) { const u = weich(t, 200, 900), e = add(term([x, 78 + 188 * u], b, { g: 50 })); zeigt(e, u * 1.4); } else add(term([x, 266], b, { g: b === "?" ? 72 : 50 })); });
}
offen("v3", "Two calculators. The first one shows 4.5E12, which means 4.5 times 10 to the power of 12. The second one shows 2.5E−11. What does that mean?", rechner);
waehle($("a-rechner"), { frage: "The calculator on the right shows 2.5E−11. Which number is that?", dann: laeuft("v3", 1300, rechner, "2.5E−11 means 2.5 times 10 to the power of negative 11.", 92), hilfe: "The number in front comes before the E. The exponent comes after the E. Here it is −11.", antworten: [
  ["−2.5 × 10^{11}", false, "The minus sign comes after the E, so it belongs to the exponent."], ["2.5 − 11", false, "The E means “times 10 to the power of.” Nothing is subtracted."],
  ["2.5 × 10^{−11}", true, "Written out, that is 0.000 000 000 025. To type it in, a calculator has its own key. It is called EXP, EE, or ×10^x."], ["2.5^{−11}", false, "The E means “times 10 to the power of.” The exponent belongs to the 10, not to the 2.5."]] });
const karte = (x, y, s, f, b = 112) => { const k = el("g"); k.append(el("rect", { x: x - b / 2, y: y - 40, width: b, height: 80, rx: 10, fill: f, "fill-opacity": .15, stroke: f, "stroke-width": 4 }), term([x, y + 2], s, { g: 48 })); return k; };
function mal(t) {
  const add = leeren($("r1"), 320, oben(t)), y = 150, u = weich(t, 400, 1200), hub = Math.sin(Math.PI * u) * 86, P = [92, 270, 450, 628], x = [P[0], P[1] + (P[2] - P[1]) * u, P[2] + (P[1] - P[2]) * u, P[3]];
  add(term([360, 40], t > 2700 ? "(2 × 10^3) × (3 × 10^4) = 6 × 10^7" : "(2 × 10^3) × (3 × 10^4) = …", { g: 44 }));
  [["2", TXT, 0], ["10^3", GRUND, hub], ["3", TXT, -hub * .4], ["10^4", GRUND, 0]].forEach(([s, f, d], i) => add(karte(x[i], y + d, s, f, 122))); if (!u || u === 1) for (let i = 1; i < 4; i++) add(punkt((P[i] + P[i - 1]) / 2, y));
  if (t < 0) return void add(term([360, 266], "= ? × 10^?", { g: 60 }));
  for (const [a, b, s, ab] of [[0, 1, "6", 1800], [2, 3, "10^7", 2200]]) { const v = (t - ab) / 200; zeigt(add(el("path", { d: `M${P[a] - 55} 206v14H${P[b] + 55}v-14`, fill: "none", stroke: HOCH, "stroke-width": 4 })), v); zeigt(add(term([(P[a] + P[b]) / 2, 262], s, { g: 58 })), v); } if (t > 2400) add(punkt(360, 262));
}
offen("r1", "2 times 10 to the power of 3 times 3 times 10 to the power of 4 equals question mark times 10 to the power of question mark", mal);
kurzform($("a-mal"), { frage: "What is (2 × 10^3) × (3 × 10^4)? Write the result with a number between 1 and 10 in front.", m: 6, e: 7, dann: laeuft("r1", 3100, mal, "Reordered: 2 times 3 equals 6, 10 to the power of 3 times 10 to the power of 4 equals 10 to the power of 7. Together, 6 times 10 to the power of 7.", 92),
  ok: "The numbers in front: 2 × 3 = 6. The powers of ten: 10^3 × 10^4 = 10^7, because with the same base you add the exponents. Result: 6 × 10^7.",
  fehler: [{ e: 12, text: "You worked out 3 × 4. 10^3 means three 10s multiplied together, and 10^4 means four more. How many 10s is that in all?" }, { m: 5, text: "You worked out 2 + 3. There are multiplication signs between the cards." }, { e: 1, text: "When you multiply, you don’t subtract the exponents." }],
  vorn: "First multiply just the two numbers without exponents: 2 and 3.", sonst: "Regroup: first the two numbers without exponents, then the two powers of ten.", hilfen: ["Regroup: 2 × 3 × 10^3 × 10^4.", "2 × 3 = 6. That goes in front.", "10^3 × 10^4 = 10^7, because 3 + 4 = 7. So 6 × 10^7."] });
function zehner(t) {
  const add = leeren($("r2"), 300), y = 200, a = weich(t, 300, 700), b = weich(t, 1500, 900);
  if (t < 0) { add(term([360, 90], "40 × 10^5", { g: 84 })); return void add(term([360, 214], "= 4 × 10^?", { g: 84 })); }
  add(term([360, 50], t > 2500 ? "40 × 10^5 = 4 × 10^6" : "40 × 10^5 = 4 × 10^?", { g: 54 })); const x4 = 270 - 120 * a + 90 * b, xp = 470 + 60 * a - 90 * b, x10 = 270 + 40 * a + (xp - 310) * b;
  if (!a) add(karte(270, y, "40", TXT, 130)); else { add(karte(x4, y, "4", TXT, 110)); if (b < 1) add(karte(x10, y, "10", GRUND, 110)); }
  add(karte(xp, y, b === 1 ? "10^6" : "10^5", GRUND, 140)); if (!a) add(punkt(370, y)); if (a === 1 && (!b || b === 1)) add(punkt(b ? 332 : 230, y)); if (a === 1 && !b) add(punkt(412, y));
}
offen("r2", "40 times 10 to the power of 5 equals 4 times 10 to the power of question mark", zehner);
rechne($("a-zehner"), { frage: "40 × 10^5 = 4 × 10^{?}<br>Which exponent goes in place of “?”", einheit: "", zeichen: true, wert: 6, dann: laeuft("r2", 2900, zehner, "40 is split into 4 times 10. The 10 joins 10 to the power of 5, which makes 10 to the power of 6."),
  ok: "40 = 4 × 10. This 10 joins 10^5: 10 × 10^5 = 10^6. If the number in front gets 10 times smaller, the exponent gets 1 bigger. It also works the other way: 0.4 × 10^5 = 4 × 10^4.",
  fehler: [HF(5, "Then the result would be 10 times smaller than before. Write out both numbers and compare."), HF(4, "Wrong direction: 4 is less than 40. The power of ten has to make up for that."), HF(50, "The question asks only for the exponent. Split 40 into 4 times …"), HF(7, "One step too many. There is only one 10 in 40 = 4 × 10.")],
  sonst: "Split 40 into 4 times … What happens to the second part?", hilfen: ["40 is 4 × 10.", "So 40 × 10^5 = 4 × 10 × 10^5.", "10 × 10^5 = 10^6. So 4 × 10^6."] });
{ const add = leeren($("h2"), 130); $("h2").setAttribute("aria-label", "2 times 10 to the power of 9, divided by 5 times 10 to the power of 3, equals question mark times 10 to the power of question mark"); add(term([360, 72], "(2 × 10^9) ÷ (5 × 10^3) = ?", { g: 52 })); }
$("heft-2").innerHTML = heftSchritte([["Divide the numbers in front.", "2 ÷ 5 = 0.4"], ["Divide the powers of ten. There are nine 10s on top and three on the bottom. Three of them cancel. So you subtract the exponents, 9 − 3 = 6.", "10^9 ÷ 10^3 = 10^6"], ["Put the two together.", "0.4 × 10^6"], ["The number in front should be between 1 and 10. 0.4 is too small. Make the front 10 times as big and the exponent 1 smaller.", "= 4 × 10^5"]].map(z => z.map(H)));
function staedte(st, t = 1e6) {
  const add = leeren($("r3"), 316, st ? oben(t) : 14), x = 38, b = 28, h = 54, u = weich(t, 300, 1300), balken = (n, x0, y, f, deck, teile) => { add(el("rect", { x: x0, y, width: n * b, height: h, fill: f, "fill-opacity": deck, stroke: f, "stroke-width": 4 })); for (let i = 1; i < teile * n; i++) add(linie([x0 + i * b, y], [x0 + i * b, y + h], { stroke: f, "stroke-width": 2 })); };
  const an = st < 2 ? 0 : st === 2 ? u : 1, ab = st === 3 ? u : 0, kx = x + 20 * b * an - 3 * b * ab, ky = 146 + (44 - 146) * an;
  add(term([x, 20], `big city: ${st ? "20 × 10^5" : "2 × 10^6"}`, { g: 36, anker: "start" })); balken(20, x, 44, HOCH, .2, st ? st === 1 ? Math.min(1, Math.max(0, t / 1200)) : 1 : 0); balken(3, kx, ky, GRUND, ab ? .75 : .4, st ? 1 : 0);
  if (st < 2) add(term([x + 3 * b + 20, 176], "small city: 3 × 10^5", { g: 36, anker: "start" })); else if (an === 1) add(gr(schrift([Math.min(kx + 1.5 * b, 560), 126], ab ? "minus small city" : "plus small city", ""), 32));
  if (!st) return void add(term([360, 256], "2 × 10^6 = ? × 10^5", { g: 48 })); const fertig = t > 1700;
  add(term([x, 236], `together: ${st > 2 || st === 2 && fertig ? "23 × 10^5 = 2.3 × 10^6" : "?"}`, { g: 40, anker: "start" })); if (st > 2 || st === 2 && fertig) add(term([x, 290], `difference: ${st > 2 && fertig ? "17 × 10^5 = 1.7 × 10^6" : "?"}`, { g: 40, anker: "start" }));
}
offen("r3", "Two bars. Big city: 2 times 10 to the 6th power residents. Small city: 3 times 10 to the 5th power residents. How many times 10 to the 5th power does the big city have?", () => staedte(0));
const stadtBild = (st, sag) => laeuft("r3", 2000, t => staedte(st, t), sag, 92);
rechne($("a-plus1"), { frage: "Step 1 of 3: 2 × 10^6 = ? × 10^5<br>Which number goes in place of “?”", einheit: "", offen: true, wert: 20, dann: () => { $("a-plus2").hidden = false; stadtBild(1, "The bar for the big city has 20 boxes. Each box stands for 10 to the 5th power residents. The small city has 3 boxes.")(); },
  ok: "10^6 is 10 times as much as 10^5. So the number in front is 10 times as big: 20.", fehler: [HF(2, "10^5 is one tenth of 10^6. To make up for that, the number in front has to get bigger."), HF(.2, "Wrong direction: 10^5 is smaller than 10^6. So the number in front has to get bigger."), HF(200, "One step too many. To get from 10^6 to 10^5, you divide by 10 only once."), HF(12, "You added 10. Multiply the 2 by 10 instead.")],
  sonst: "How many times does 10^5 fit into 10^6? The number in front gets that many times as big.", hilfen: ["10^6 = 10 × 10^5.", "So 2 × 10^6 = 2 × 10 × 10^5.", "2 × 10 = 20."] });
kurzform($("a-plus2"), { frage: "Step 2 of 3: How many residents do both cities have together? Write a number between 1 and 10 in front.", einheit: "", offen: true, m: 2.3, e: 6, zwischen: { m: 23, text: "23 × 10^5 is correct. But the number in front should be between 1 and 10. Divide 23 by 10 and make the exponent 1 bigger." }, dann: () => { $("a-plus3").hidden = false; stadtBild(2, "The two bars are joined: 23 boxes. That is 2.3 times 10 to the 6th power residents. We still want the difference.")(); },
  ok: "20 × 10^5 + 3 × 10^5 = 23 × 10^5. Rewritten: 2.3 × 10^6.", fehler: [{ m: 5, text: "You worked out 2 + 3. But the powers of ten are different. Use 20 × 10^5 and 3 × 10^5." }, { e: 11, text: "You added the exponents. You only do that when you multiply." }, { e: 5, text: "It is 23 × 10^5. When 23 becomes 2.3, the exponent goes up by 1." }, { e: 4, text: "Wrong direction: The number in front gets smaller, so the exponent has to get bigger." }, { m: 23, e: 10, text: "23 is correct in front. But you don’t add the exponents when you add. 10^5 stays the same." }, { m: 23, e: 6, text: "You have 23 of 10^5, not of 10^6." }],
  vorn: "Add the boxes: 20 × 10^5 + 3 × 10^5.", sonst: "First work out 20 × 10^5 + 3 × 10^5. Then rewrite the result.", hilfen: ["Both numbers now have 10^5. Just add the numbers in front: 20 + 3 = 23.", "That is 23 × 10^5.", "23 = 2.3 × 10. So it is 2.3 × 10^6."] });
kurzform($("a-plus3"), { frage: "Step 3 of 3: How many more residents does the big city have than the small one? Write a number between 1 and 10 in front.", einheit: "", m: 1.7, e: 6, zwischen: { m: 17, text: "17 × 10^5 is correct. But the number in front should be between 1 and 10. Divide 17 by 10 and make the exponent 1 bigger." }, dann: () => { $("plus-merke").hidden = false; stadtBild(3, "3 boxes are taken away from the bar for the big city. 17 boxes are left. That is 1.7 times 10 to the 6th power residents.")(); },
  ok: "20 × 10^5 − 3 × 10^5 = 17 × 10^5. Rewritten: 1.7 × 10^6.", fehler: [{ m: 2.3, text: "You added. We are looking for the difference, so subtract." }, { m: 1, text: "You worked out 3 − 2. But the powers of ten are different. Use 20 × 10^5 and 3 × 10^5." }, { e: 1, text: "You subtracted the exponents. You only do that when you divide." }, { e: 5, text: "It is 17 × 10^5. When 17 becomes 1.7, the exponent goes up by 1." }],
  vorn: "Subtract the boxes: 20 × 10^5 − 3 × 10^5.", sonst: "First work out 20 × 10^5 − 3 × 10^5. Then rewrite the result.", hilfen: ["Just subtract the numbers in front: 20 − 3 = 17.", "That is 17 × 10^5.", "17 = 1.7 × 10. So it is 1.7 × 10^6."] });
$("a-plus2").hidden = $("a-plus3").hidden = true;
function fotos(t) {
  const add = leeren($("t1"), 330, oben(t)), da = t < 0 ? 0 : weich(t, 300, 1800);
  add(el("rect", { x: 60, y: 6, width: 190, height: 306, rx: 24, fill: "#2b2f36" })); add(el("rect", { x: 72, y: 32, width: 166, height: 252, rx: 6, fill: "#e8eef4" }));
  if (t < 0) { const h = (y, s) => { const e = add(gr(schrift([155, y], s), 42)); e.style.cssText += ";fill:#24221f;stroke:none"; }; h(136, "8 GB"); h(184, "free"); }
  const bild = (x, y, b) => { add(el("rect", { x, y, width: b, height: b * .75, fill: "#8fd0f2", stroke: "#fff", "stroke-width": b * .05 })); add(el("path", { d: `M${x + b * .04} ${y + b * .71}l${b * .3} ${-b * .36}l${b * .2} ${b * .18}l${b * .16} ${-b * .12}l${b * .26} ${b * .3}Z`, fill: "#3f8f55" })); add(el("circle", { cx: x + b * .76, cy: y + b * .2, r: b * .08, fill: "#f6b800" })); };
  bild(300, 40, 130); add(gr(schrift([452, 88], "1 photo: 4 MB", "", "start"), 36));
  if (t < 0) return void add(gr(schrift([500, 236], "How many photos?", "t-z"), 44));
  for (let i = 0; i < Math.floor(40 * da); i++) bild(76 + (i % 4) * 40, 38 + Math.floor(i / 4) * 24.4, 36); add(gr(schrift([500, 206], `${ZB(Math.round(20 * da) * 100)} photos`, "t-gross"), 54)); if (t > 2200) add(term([500, 276], "= 2 × 10^3", { g: 48 }));
}
offen("t1", "A phone with 8 GB of free space. Next to it is a 4 MB photo. How many photos fit?", fotos);
waehle($("a-fotos1"), { frage: "Step 1 of 2: Which calculation gives you the number of photos?", weiter: true, dann: () => { $("a-fotos2").hidden = false; }, hilfe: "You want to know how many times 4 MB fits into 8 GB. So you divide. GB means times 10^9, MB means times 10^6.", antworten: [
  ["(8 × 10^9) × (4 × 10^6)", false, "Multiplying would give a huge number. You want to know how many times the photo fits into the free space."],
  ["(8 × 10^6) ÷ (4 × 10^9)", false, "Dividing is right. But check again: What does G stand for, and what does M stand for?"],
  ["(8 × 10^9) ÷ (4 × 10^6)", true, "8 GB is 8 × 10^9 bytes, and 4 MB is 4 × 10^6 bytes. You divide to see how many times one photo fits."]] });
kurzform($("a-fotos2"), { frage: "Step 2 of 2: How many more photos fit on the phone? You may also write out the number. Then the small box stays empty.", einheit: "photos", m: 2, e: 3, frei: true, dann: laeuft("t1", 2600, fotos, "The phone fills up with photos. There are 2,000, or 2 times 10 to the power of 3.", 92),
  ok: "8 ÷ 4 = 2 and 10^9 ÷ 10^6 = 10^3. That is 2 × 10^3 = 2,000 photos. You know prefixes from kilograms, too: 1 kg = 10^3 g.",
  fehler: [{ e: 15, text: "You added the exponents. When you divide, you subtract them." }, { e: -3, text: "Subtract in the right order: 9 − 6." }, { m: 4, text: "You worked out 8 − 4. Here you divide." }, { m: 32, text: "You worked out 8 × 4. Here you divide." }],
  vorn: "First divide just the numbers in front: 8 ÷ 4.", sonst: "Divide the numbers in front and the powers of ten separately.", hilfen: ["Divide the numbers in front: 8 ÷ 4 = 2.", "Divide the powers of ten: 10^9 ÷ 10^6. Subtract the exponents: 9 − 6 = 3.", "2 × 10^3 = 2000."] });
$("a-fotos2").hidden = true;
function peta(t) {
  const add = leeren($("t3"), 344, oben(t)), da = t < 0 ? 0 : weich(t, 300, 1800);
  const platte = (x, y, b, op = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) scale(${b / 100})`, opacity: op })); g.append(el("rect", { x: 2, y: 2, width: 96, height: 66, rx: 8, fill: "#b9bdc9", stroke: "#24221f", "stroke-width": 4 }), el("circle", { cx: 40, cy: 35, r: 24, fill: "#eef1f5", stroke: "#24221f", "stroke-width": 3 }), el("circle", { cx: 40, cy: 35, r: 6, fill: "#24221f" }), el("path", { d: "M84 56L52 40", stroke: "#24221f", "stroke-width": 5, "stroke-linecap": "round" })); };
  if (t < 0) {
    add(el("rect", { x: 24, y: 20, width: 300, height: 190, rx: 14, fill: "#2b2f36" })); add(el("path", { d: "M148 72L216 115L148 158Z", fill: "#f6b800", stroke: "#fff", "stroke-width": 4, "stroke-linejoin": "round" })); add(gr(schrift([174, 252], "all movies: 2 PB"), 40));
    platte(430, 50, 190); add(gr(schrift([526, 252], "1 hard drive: 4 TB"), 40)); return void add(gr(schrift([360, 308], "How many hard drives?", "t-z"), 44));
  }
  for (let i = 0; i < Math.floor(50 * da); i++) platte(20 + (i % 10) * 42, 20 + Math.floor(i / 10) * 40, 38);
  add(gr(schrift([576, 76], ZB(Math.round(50 * da) * 10), "t-gross"), 64)); add(gr(schrift([576, 136], "hard drives"), 40)); if (t > 2200) { add(term([576, 196], "= 5 × 10^2", { g: 46 })); add(gr(schrift([230, 262], "Each one here stands for 10."), 36)); }
}
offen("t3", "All the movies need 2 PB. One hard drive holds 4 TB. How many hard drives is that?", peta);
rechne($("a-peta1"), { frage: "Step 1 of 2: How many terabytes are in 1 petabyte?", einheit: "TB", wert: 1000, zeichen: true, offen: true, dann: () => { $("a-peta2").hidden = false; }, ok: "10^{15} ÷ 10^{12} = 10^3 = 1,000. Here, each prefix is 1,000 times as big as the one before.",
  fehler: [HF(3, "3 is the difference of the exponents. You are looking for 10^3."), HF(.001, "It is the other way around. Peta is bigger than tera, so it is many terabytes."), HF(100, "15 − 12 = 3. So three zeros, not two."), HF(2000, "That is true for 2 petabytes. The question is about 1 petabyte first.")], sonst: "Divide 10^{15} by 10^{12}.", hilfen: ["1 PB is 10^{15} bytes, and 1 TB is 10^{12} bytes.", "10^{15} ÷ 10^{12}. Subtract the exponents: 15 − 12 = 3.", "10^3 = 1000."] });
kurzform($("a-peta2"), { frage: "Step 2 of 2: How many 4 TB hard drives does the video service need for 2 PB? You may also write the number out. Then leave the small box empty.", einheit: "hard drives", m: 5, e: 2, frei: true, dann: laeuft("t3", 2600, peta, "More and more hard drives appear. There are 500, which is 5 times 10 to the 2nd power.", 92),
  ok: "2 PB = 2,000 TB. Then 2,000 ÷ 4 = 500. With powers of ten: (2 × 10^{15}) ÷ (4 × 10^{12}) = 0.5 × 10^3 = 5 × 10^2.",
  fehler: [{ e: 3, text: "Almost. 2 ÷ 4 is 0.5, not 5." }, { m: 2, text: "You worked out 4 ÷ 2. The 2 PB are split up, so it is 2 ÷ 4." }, { m: .5, text: "0.5 is right for the front. Check the exponent: 15 − 12 = 3." }, { m: 8, text: "You multiplied. But the movies are spread over hard drives, so you divide." }],
  vorn: "Convert first: 2 PB is 2,000 TB. Then divide by 4.", sonst: "Convert first: 2 PB = 2,000 TB. How many times does 4 TB fit into that?", hilfen: ["2 PB = 2 × 1,000 TB = 2,000 TB.", "One hard drive holds 4 TB. So 2,000 ÷ 4.", "2 000 ÷ 4 = 500. In short: 5 × 10^2."] });
$("a-peta2").hidden = true;
function nano(t) {
  const add = leeren($("t4"), 330, oben(t)), da = t < 0 ? 0 : weich(t, 300, 1800), virus = (x, y, r) => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; add(el("path", { d: `M${x} ${y}L${x + Math.cos(a) * r * 1.5} ${y + Math.sin(a) * r * 1.5}`, stroke: "#2f7465", "stroke-width": r * .28, "stroke-linecap": "round" })); } add(el("circle", { cx: x, cy: y, r, fill: "#55ab97", stroke: "#24221f", "stroke-width": Math.min(3, r * .2) })); };
  add(el("rect", { x: 30, y: 84, width: 420, height: 130, fill: "#8a5a34", stroke: "#24221f", "stroke-width": 3 })); for (const x of [30, 450]) add(linie([x, 30], [x, 78], { stroke: TXT, "stroke-width": 3 })); add(linie([30, 54], [450, 54], { stroke: TXT, "stroke-width": 3 }));
  add(gr(schrift([240, 26], "hair: 70 µm"), 32));
  if (t < 0) { virus(590, 118, 34); add(gr(schrift([590, 206], "1 virus: 100 nm"), 32)); add(gr(schrift([590, 244], "greatly enlarged"), 28)); return void add(gr(schrift([300, 296], "How many side by side?", "t-z"), 44)); }
  for (let i = 0; i < Math.floor(70 * da); i++) add(el("circle", { cx: 33 + i * 6, cy: 149, r: 2.7, fill: "#7fe0c6" }));
  add(gr(schrift([590, 110], ZB(Math.round(70 * da) * 10), "t-gross"), 64)); add(gr(schrift([590, 168], "viruses"), 40)); if (t > 2200) { add(term([590, 226], "= 7 × 10^2", { g: 46 })); add(gr(schrift([240, 262], "Each dot stands for 10."), 36)); }
}
offen("t4", "A hair is 70 micrometers thick. A virus is 100 nanometers wide. How many viruses fit side by side across the hair?", nano);
rechne($("a-nano1"), { frage: "Step 1 of 2: How many nanometers are in 1 micrometer?", einheit: "nm", wert: 1000, zeichen: true, offen: true, dann: () => { $("a-nano2").hidden = false; }, ok: "10^{−6} ÷ 10^{−9} = 10^3 = 1,000. Here, too, it is 1,000 from one prefix to the next.",
  fehler: [HF(3, "3 is the difference of the exponents. You are looking for 10^3."), HF(.001, "It is the other way around. A nanometer is smaller, so many of them fit into one micrometer."), HF(-1000, "The minus sign belongs only to the exponents. 1,000 of them fit."), HF(100, "From −9 to −6 is 3 steps. So three zeros, not two.")], sonst: "From 10^{−9} to 10^{−6} is 3 steps, each one times 10.", hilfen: ["1 nm is 10^{−9} m, and 1 µm is 10^{−6} m.", "From −9 to −6 is 3 steps. Each step means times 10.", "10 × 10 × 10 = 1000."] });
kurzform($("a-nano2"), { frage: "Step 2 of 2: How many 100 nm viruses fit side by side across 70 µm? You may also write the number out. Then leave the small box empty.", einheit: "viruses", m: 7, e: 2, frei: true, dann: laeuft("t4", 2600, nano, "Dot by dot, the hair fills up. There are 700 viruses, which is 7 times 10 to the 2nd power.", 92),
  ok: "70 µm = 70,000 nm. Then 70,000 ÷ 100 = 700. In short: 7 × 10^2. That is why you usually cannot see viruses even with a light microscope.",
  fehler: [{ e: 4, text: "70,000 nm is right for the hair. Now divide by the 100 nm of one virus." }, { e: 3, text: "One zero too many. 70 000 ÷ 100 removes two zeros." }, { e: 1, text: "One zero too few. 70 000 ÷ 100 removes only two zeros." }, { e: -1, text: "You divided 70 by 100. But the units are different. First convert 70 µm to nanometers." }],
  vorn: "Convert first: 70 µm is 70,000 nm. Then divide by 100.", sonst: "Convert first: 70 µm = 70,000 nm. How many times does 100 nm fit into that?", hilfen: ["70 µm = 70 × 1,000 nm = 70,000 nm.", "One virus takes up 100 nm. So 70,000 ÷ 100.", "70 000 ÷ 100 = 700. In short: 7 × 10^2."] });
$("a-nano2").hidden = true;
function licht(t) {
  const add = leeren($("t2"), 316, oben(t)), u = t < 0 ? 0 : weich(t, 300, 2600); sonneErde(add, 100); pfeile(add, 128, 642, 172);
  add(linie([120, 100], [648, 100], { stroke: "var(--linie)", "stroke-width": 3, "stroke-dasharray": "3 12" })); if (t >= 0) add(linie([120, 100], [120 + 528 * u, 100], { stroke: "#e39a00", "stroke-width": 8 }));
  else { add(el("rect", { x: 120, y: 84, width: 1.6, height: 32, fill: "#e39a00" })); add(el("path", { d: "M196 52L128 80m14 -13l-14 13l19 1", fill: "none", stroke: TXT, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" })); }
  add(term([385, 212], "1.5 × 10^8 km", { g: 44 })); add(term([385, 34], t < 0 ? "in 1 second 3 × 10^5 km" : `${Math.round(500 * u)} seconds`, { g: 38, kl: t < 0 ? "" : "t-gross" }));
  if (t < 0) add(gr(schrift([385, 272], "How many seconds?", "t-z"), 44)); else if (t > 2900) add(gr(schrift([385, 272], "≈ 8 minutes", ""), 44));
}
offen("t2", "Light travels from the sun to Earth. The distance is about 1.5 times 10 to the power of 8 kilometers. In one second, light travels about 3 times 10 to the power of 5 kilometers. How many seconds does it take?", licht);
waehle($("a-licht1"), { frage: "Step 1 of 2: Which calculation gives you the time?", weiter: true, dann: () => { $("a-licht2").hidden = false; }, hilfe: "Think of small numbers: a 6 km trip, 2 km every second. That takes 3 seconds. What did you work out?", antworten: [
  ["(1.5 × 10^8) ÷ (3 × 10^5)", true, "You want to know how many times the distance of one second fits into the whole distance. So divide the whole distance by the distance per second."],
  ["(3 × 10^5) ÷ (1.5 × 10^8)", false, "The other way around. The whole distance is split into pieces of one second each."],
  ["(1.5 × 10^8) × (3 × 10^5)", false, "Then there would be more seconds than kilometers. But light travels a huge number of kilometers every second."]] });
kurzform($("a-licht2"), { frage: "Step 2 of 2: About how many seconds does the light take? You may also write out the number. Then the small box stays empty.", einheit: "seconds", m: 5, e: 2, frei: true, dann: laeuft("t2", 3300, licht, "The light arrives after about 500 seconds, which is about 8 minutes.", 92),
  ok: "1.5 ÷ 3 = 0.5 and 10^8 ÷ 10^5 = 10^3. So 0.5 × 10^3 = 5 × 10^2 = 500 seconds, about 8 minutes (≈ means “about equal to”). So the light arriving now left the sun about 8 minutes ago.",
  fehler: [{ e: 3, text: "Almost. 1.5 ÷ 3 is 0.5 and not 5." }, { m: 2, text: "You worked out 3 ÷ 1.5. The distance goes first: 1.5 ÷ 3." }, { m: .5, text: "0.5 in front is right. Check the exponent: When you divide, you subtract, 8 − 5." }, { e: 13, text: "You added the exponents. When you divide, you subtract them." }, { e: 4, text: "1.5 ÷ 3 is 0.5. If 0.5 in front becomes 5, the exponent gets smaller, not bigger." }],
  vorn: "First divide just the numbers in front: 1.5 ÷ 3. Then type the exponent, too.", sonst: "Divide the numbers in front and the powers of ten separately.", hilfen: ["Divide the numbers in front: 1.5 ÷ 3 = 0.5.", "Divide the powers of ten: 10^8 ÷ 10^5 = 10^3, because 8 − 5 = 3.", "0.5 × 10^3 = 0.5 × 1,000 = 500. Or in short: 5 × 10^2."] });
$("a-licht2").hidden = true;
const PLAN = ["gross", "rueck", "klein"], ARTEN = ["gross", "klein", "rueck", "rueck", "norm", "mal", "teil", "anzeige", "vorsilbe", "vorsilbe"];
const SCHON = [4.5, 1.5, 7.2, 7.5, 2.5, 6.2];
let richtig = 0, nr = 0, letzte = "";
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const vorne = () => { let m; do m = zwischen(12, 98) / 10; while (SCHON.includes(m) || Number.isInteger(m)); return m; };
function wanderung(add, m, e, lang, y) {
  const s = String(m).replace(".", ""), d = s.length - 1, z = e > 0 ? s + "0".repeat(Math.max(0, e - d)) : "0".repeat(-e) + s, hin = e > 0 ? e + 1 : 1, her = e > 0 ? 1 : 1 - e;
  komma(add, 1e6, lang ? { z, von: hin, nach: her, y } : { z, von: her, nach: hin, y, da: e > 0 ? [0, s.length] : [-e, z.length] });
}
function neueAufgabe(art) {
  if (art === "gross" || art === "klein") {
    const m = vorne(), g = art === "gross", e = g ? zwischen(4, 8) : -zwischen(3, 6), w = ZB(m * 10 ** e), z = String(m)[0], n = Math.abs(e);
    return { m, e, form: true, q: `${w} = ? × 10^?`, fertig: `${w} = ${KF(m, e)}`, komma: true, lang: true, frage: `Write ${w} the short way, with a number between 1 and 10 in front.`, frage1: `Step 1 of 2: You are going to write ${w} the short way. Which number between 1 and 10 goes in front?`, frage2: `Step 2 of 2: ${w} = ${ZB(m)} × 10^{?}. Which exponent goes in place of “?”`,
      ok: `The decimal point moves ${n} places${g ? "" : ", and the number is less than 1"}: ${w} = ${KF(m, e)}.`,
      fehler: [{ e: g ? e - 1 : e + 1, text: g ? `Did you count the zeros? The decimal point has to move from the very end to right after the ${z}.` : `Did you count the zeros after the decimal point? The decimal point also has to jump past the ${z}.` }, { e: g ? e + 1 : e - 1, text: `One jump too many. The decimal point should stop right after the ${z}.` }],
      vorn: `Put the decimal point right after the ${z}. Then the number is between 1 and 10.`, sonst: `Count the places the decimal point moves until it is after the ${z}.`,
      hilfen: [`The number in front is ${ZB(m)}, which is between 1 and 10.`, `Count the jumps of the decimal point${g ? ", from the very end" : ""} to right after the ${z}.`, g ? `There are ${n} jumps, and the number is greater than 10. So ${KF(m, e)}.` : `There are ${n} jumps, and the number is less than 1. So ${KF(m, e)}.`] };
  }
  if (art === "vorsilbe") {
    const [kurz, name, e, ein] = wuerfel([["MB", "mega", 6, "bytes"], ["GB", "giga", 9, "bytes"], ["TB", "tera", 12, "bytes"], ["PB", "peta", 15, "bytes"], ["mm", "milli", -3, "m"], ["µm", "micro", -6, "m"], ["nm", "nano", -9, "m"]]), m = vorne(), wort = ein === "m" ? "meters" : "bytes";
    return { m, e, form: true, q: `${ZB(m)} ${kurz} = ? × 10^? ${ein}`, fertig: `${ZB(m)} ${kurz} = ${KF(m, e)} ${ein}`, wie: `${name} means: times ${e < 0 ? "10 to the −" + -e : "10 to the " + e}`, frage: `Write ${ZB(m)} ${kurz} in ${wort}, using a power of ten.`,
      ok: `${kurz[0]} stands for ${name}, and ${name} means times ${PZ(e)}. So ${ZB(m)} ${kurz} = ${KF(m, e)} ${ein}.`,
      fehler: [{ e: -e, text: e > 0 ? `The prefix ${name} makes the number big. So the exponent is greater than 0.` : `The prefix ${name} makes the number tiny. So the exponent has a minus sign.` }, { e: e + 3, text: `That is one prefix too high. ${kurz[0]} stands for ${name}.` }, { e: e - 3, text: `That is one prefix too low. ${kurz[0]} stands for ${name}.` }],
      vorn: `${ZB(m)} stays in front. The prefix turns into the power of ten.`, sonst: `${kurz[0]} stands for ${name}. Which power of ten goes with it?`,
      hilfen: [`${kurz[0]} stands for ${name}.`, e > 0 ? "The prefixes go in steps of three: kilo 10^3, mega 10^6, giga 10^9, tera 10^{12}, peta 10^{15}." : "The prefixes go in steps of three: milli 10^{−3}, micro 10^{−6}, nano 10^{−9}.", `${name} means times ${PZ(e)}. So ${KF(m, e)} ${ein}.`] };
  }
  if (art === "rueck" || art === "anzeige") {
    const m = vorne(), e = Math.random() < .5 ? zwischen(3, 6) : -zwischen(2, 4), l = +(m * 10 ** e).toPrecision(8), n = Math.abs(e), g = e > 0, A = art === "anzeige", s = A ? `${m}E${String(e).replace("-", "−")}` : KF(m, e);
    return { l, komma: true, m, e, lang: false, q: A ? s : `${s} = ?`, unter: A ? "Which number is this?" : "", fertig: `${KF(m, e)} = ${ZB(l)}`, frage: A ? `A calculator is set to the short display. It shows ${s}. Write the number without E and without an exponent.` : `Write ${s} without an exponent.`,
      ok: `${A ? `This means ${KF(m, e)}. ` : ""}The decimal point moves ${n} places to the ${g ? "right" : "left"}: ${ZB(l)}.`, sonst: `Write ${ZB(m)}. Move the decimal point ${n} places and fill empty spots with zeros.`,
      hilfen: [...(A ? [`The E means “times 10 to the power of”: ${KF(m, e)}.`] : []), g ? "The exponent is greater than 0. The number gets big, and the decimal point moves to the right." : "The exponent is negative. The number gets small, and the decimal point moves to the left.", `Write ${ZB(m)} and count ${n} jumps. Empty spots get a zero.`, `That gives ${ZB(l)}.`],
      fehler: [[l * 10, g ? `Did you add ${n} zeros? The first jump goes past the ${String(m)[2]}, so you don’t need a zero for it.` : "The decimal point moved one jump too few."], [l / 10, g ? "The decimal point moved one jump too few." : `Did you put ${n} zeros after the decimal point? The first jump goes past the ${String(m)[0]}, so you don’t need a zero for it.`], [m * 10 ** -e, g ? "Wrong direction. The exponent is greater than 0, so the number gets big." : "Wrong direction. The exponent is negative, so the number gets small."], [-l, "The minus sign belongs to the exponent. The number itself is greater than 0."], [-m * 10 ** n, "The minus sign belongs to the exponent. It means: divide by 10."]] };
  }
  if (art === "norm") {
    const hoch = Math.random() < .6, m = vorne(), M = hoch ? +(m * 10).toFixed(1) : +(m / 10).toFixed(2), a = Math.random() < .6 ? zwischen(3, 8) : -zwischen(3, 7), e = hoch ? a + 1 : a - 1;
    return { m, e, form: true, q: `${KF(M, a)} = ? × 10^?`, fertig: `${KF(M, a)} = ${KF(m, e)}`, wie: `${ZB(M)} = ${ZB(m)} ${hoch ? "×" : "÷"} 10`, frage: `The number in front is ${ZB(M)}. Rewrite ${KF(M, a)} so that the number in front is between 1 and 10.`,
      ok: `${ZB(M)} = ${ZB(m)} ${hoch ? "×" : "÷"} 10. So the exponent gets 1 ${hoch ? "bigger" : "smaller"}: ${KF(m, e)}.`,
      fehler: [{ e: a, text: `You changed ${ZB(M)} in front. Then the exponent has to change, too, or the value isn’t the same anymore.` }, { e: hoch ? a - 1 : a + 1, text: "Wrong direction: If the number in front gets smaller, the exponent has to get bigger. And the other way around." }],
      sonst: `First the number in front: Turn ${ZB(M)} into a number between 1 and 10. Then balance that with the exponent.`,
      hilfen: [`In front, ${ZB(M)} becomes ${ZB(m)}.`, `${ZB(M)} is ${ZB(m)} ${hoch ? "× 10. So one 10 joins the power of ten" : "÷ 10. So one 10 leaves the power of ten"}.`, `${PZ(a)} becomes ${PZ(e)}. So ${KF(m, e)}.`] };
  }
  const mal = art === "mal"; let a, b, x, y;
  if (mal) { do { a = zwischen(2, 9); b = zwischen(2, 9); } while (a * b === 10 || a * b === 40); x = zwischen(2, 7); y = Math.random() < .3 ? -zwischen(2, 5) : zwischen(2, 7); } else { [a, b] = wuerfel([[9, 3], [6, 2], [8, 2], [6, 3], [8, 4], [3, 5], [1, 5], [3, 6], [4, 5], [4, 8], [2, 4]]); y = zwischen(2, 5); x = y + zwischen(2, 6); }
  const P = mal ? a * b : +(a / b).toFixed(3), E0 = mal ? x + y : x - y, k = P >= 10 ? 1 : P < 1 ? -1 : 0, m = +(P / 10 ** k).toFixed(3), e = E0 + k, z = mal ? "×" : "÷";
  return { m, e, q: `(${KF(a, x)}) ${z} (${KF(b, y)}) = ?`, fertig: `= ${k ? `${KF(P, E0)} = ` : ""}${KF(m, e)}`, bleibt: true, frage: `What is (${KF(a, x)}) ${z} (${KF(b, y)})? Write the result with a number between 1 and 10 in front.`,
    ok: `In front: ${a} ${z} ${b} = ${ZB(P)}. Powers of ten: ${PZ(x)} ${z} ${PZ(y)} = ${PZ(E0)}. ${k ? `Then rewrite so that the number in front is between 1 and 10: ${KF(P, E0)} = ${KF(m, e)}.` : `Together: ${KF(m, e)}.`}`,
    fehler: [...(k ? [{ e: E0, text: `${a} ${z} ${b} is ${ZB(P)}, not ${ZB(m)}. When you rewrite the front, the exponent changes, too.` }] : []), ...(k ? [{ e: E0 - k, text: "Wrong direction: If the number in front gets smaller, the exponent has to get bigger. And the other way around." }] : []), { e: mal ? x * y : x + y, text: mal ? "You multiplied the exponents. When you multiply powers, you add them." : "You added the exponents. When you divide, you subtract them." }],
    vorn: `First calculate just with the numbers in front: ${a} ${z} ${b}.`, sonst: "Calculate the numbers in front and the powers of ten separately.",
    hilfen: [`The numbers in front: ${a} ${z} ${b} = ${ZB(P)}.`, `The powers of ten: ${mal ? "Add the exponents" : "Subtract the exponents"}. That gives ${PZ(E0)}.`, k ? `Rewrite ${KF(P, E0)}: ${KF(m, e)}.` : `Together, that is ${KF(m, e)}.`] };
}
const alsText = s => s.replace(/\^/g, " to the power of ").replace(/[{}]/g, "").replaceAll("?", "question mark").replace(/ · /g, " times ");
const passt = (s, max, h) => Math.min(max, h / (s.replace(/\^|[{}]/g, "").length * .52));
function uebBild(a, geloest = false) {
  const add = leeren($("s7"), 250);
  if (!geloest) { add(term([360, a.unter ? 86 : 125], a.q, { g: passt(a.q, 88, 660) })); if (a.unter) add(gr(schrift([360, 196], a.unter, "t-z"), 44)); return void $("s7").setAttribute("aria-label", alsText(a.q)); }
  $("s7").setAttribute("aria-label", alsText(a.fertig));
  if (a.komma) { add(term([360, 40], a.fertig, { g: passt(a.fertig, 50, 680) })); return wanderung(add, a.m, a.e, a.lang, 142); }
  if (a.bleibt) { const f = a.q.replace(" = ?", ""); add(term([360, 76], f, { g: passt(f, 60, 660) })); return void add(term([360, 174], a.fertig, { g: passt(a.fertig, 60, 660) })); }
  add(term([360, 90], a.fertig, { g: passt(a.fertig, 60, 680) })); if (a.wie) add(gr(schrift([360, 184], a.wie), 44));
}
function ueben() {
  const art = PLAN[nr] || wuerfel(ARTEN), gefuehrt = nr === 0; let a; nr++;
  do a = neueAufgabe(art); while (a.q === letzte || a.e === 0); letzte = a.q; $("ueb-neu").classList.remove("haupt"); uebBild(a);
  const dann = (v, stufe) => {
    uebBild(a, true);
    if (stufe >= a.hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  if (a.l === undefined) return kurzform($("a-ueben"), { ...a, frage: gefuehrt ? a.frage1 : a.frage, frage2: gefuehrt ? a.frage2 : a.form ? a.frage : undefined, gefuehrt, offen: true, dann });
  fig = { l: a.l }; const F = a.fehler.filter(([w], i, alle) => !gleich(w, a.l) && !alle.slice(0, i).some(([v]) => gleich(v, w))).map(([wert, text]) => ({ wert, text, tol: Math.abs(wert) * 1e-6 }));
  rechne($("a-ueben"), { ...a, wert: a.l, tol: a.l * 1e-6, einheit: "", breit: true, zeichen: true, offen: true, fehler: F, dann });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.l;
function wasser(svg, t, unten) {
  const add = leeren(svg, 270, oben(t)), b = 23, A = i => 22 + i * b + (i ? 10 + Math.floor((i - 1) / 3) * 8 : 0), y = 84, ENDEN = [3, 6, 9, 12, 15, 18, 21, 23], K = n => n ? A(n) + b + (n === 23 ? 5 : 4) : A(0) + b + 5;
  for (let i = 0; i < 24; i++) add(gr(schrift([A(i) + b / 2, y], WZ[i]), 40)); const h = t < 0 ? 0 : Math.min(8, Math.max(0, (t - 400) / 600)), v = Math.floor(h), u = h - v, S = [0, ...ENDEN];
  for (let j = 0; j < Math.ceil(h); j++) { const p = K(S[j]), e = K(S[j + 1]), w = j < v ? 1 : u, m = p + (e - p) * w; add(el("path", { d: `M${p} ${y + 28}Q${(p + m) / 2} ${y + 28 + 44 * w} ${m} ${y + 28}`, fill: "none", stroke: HOCH, "stroke-width": 4, "stroke-linecap": "round" })); if (w === 1) add(schrift([(p + e) / 2, y + 74], S[j + 1], "t-gross")); }
  const k = v < 8 ? K(S[v]) + (K(S[v + 1]) - K(S[v])) * u : K(23); zeigt(add(gr(schrift([k, y - Math.sin(Math.PI * u) * 26], ".", "t-gross"), 52)), h === 8 ? .45 : 1);
  add(gr(schrift([682, y], "g"), 40)); add(term([360, 218], unten, { g: 56 }));
}
const LANG = "0.000 000 000 000 000 000 000 03 grams";
wasser($("e1"), -1, "Where is the mistake?"); $("e1").lastChild.setAttribute("class", "t-z"); [...$("e1").lastChild.children].forEach(x => x.setAttribute("class", "t-z")); $("e1").setAttribute("aria-label", LANG + ". Where is the mistake in the work?");
wasser($("e2"), -1, "= ? × 10^? g"); $("e2").setAttribute("aria-label", LANG + " equals question mark times 10 to the power of question mark grams");
erwisch([["There are 22 zeros after the decimal point.", "This line is right. 7 groups of three are 21 zeros, and there is one more before the 3."], ["So the decimal point moves 22 places to get after the 3.", null], ["The number is less than 1. So the exponent is negative.", "This line is right. Less than 1 means: negative exponent."], ["The molecule weighs about 3 × 10^{−22} g.", "The answer is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 2: "The decimal point moves past the 22 zeros and then also past the 3.", 4: "" }, tipp: "Think of 0.03. How many zeros are after the decimal point there, and how many places does the decimal point move to get after the 3?", ok: "He counted only the zeros. But the decimal point also has to jump past the 3." });
document.querySelectorAll("#zeilen button").forEach(b => { b.innerHTML = H(b.textContent.replace(/^(\d\.) /, `$1${NB}`)); });
kurzform($("a-wasser"), { frage: "About how many grams does a water molecule weigh? Write the number the short way, with a number between 1 and 10 in front.", einheit: "g", m: 3, e: -23, dann: laeuft("e2", 5700, t => wasser($("e2"), t, t > 5300 ? "= 3 × 10^{−23} g" : "= ? × 10^? g"), "The decimal point jumps past seven groups of three and then past 0 and 3, 23 places in all: 3 times 10 to the power of negative 23 grams.", 92),
  ok: "7 groups of three are 21 places, plus the last 0 and the 3: 23 places. A water molecule weighs about 3 × 10^{−23} g. You solved the professor’s problem.",
  fehler: [{ e: -22, text: "That’s how the professor did it. Those are only the zeros after the decimal point. The decimal point also has to jump past the 3." }, { e: -24, text: "One place too many. The zero before the decimal point doesn’t count, because the decimal point starts after it." }, { e: -21, text: "21 places take you to the end of the last group of three. There is more after that." }],
  vorn: "Which digit is not zero? It goes in front.", sonst: "Count the places in groups of three: 3, 6, 9 … Don’t forget the 0 and the 3 at the end.", hilfen: ["3 goes in front.", "The decimal point jumps past 7 groups of three. 7 × 3 = 21 places.", "Then add the 0 and the 3: 21 + 2 = 23 places. The number is less than 1, so it’s 3 × 10^{−23}."] });
{ const svg = $("szene-ende").appendChild(el("svg", { viewBox: "20 96 560 330", role: "img", "aria-label": "The chalkboard says 3 times 10 to the power of negative 23 grams. Professor Thumb stands in front of it with his back to us. His jacket shows the same number in mirror writing." })), add = e => (svg.append(e), e);
  add(el("rect", { width: 720, height: 480, fill: WAND })); add(el("rect", { y: BODEN - 14, width: 720, height: 80, fill: "#c9a27a" })); add(el("rect", { x: 34, y: 112, width: 330, height: 196, rx: 4, fill: TAFEL, stroke: "#b88a57", "stroke-width": 9 })); add(kreide([54, 156], "1 water molecule:", 31, "start"));
  const z = g => { const k = kreide([0, 0], "", g), s = (t, a = {}) => k.append(el("tspan", a, t)); s("3 × 10"); s("−23", { dy: -g * .38, style: `font-size:${g * .66}px` }); s(" g", { dy: g * .38, style: `font-size:${g}px` }); return k; };
  const a = add(z(56)); a.setAttribute("transform", "translate(198 236)");
  const p = figur(svg); p.setAttribute("transform", "translate(480 478) scale(2.4)"); profHaltung(p, "ruecken"); const k = p.querySelector(".koerper"), auf = document.createElementNS(NS, "g");
  k.append(auf);
  const r = z(9.8); r.setAttribute("transform", "translate(.6 -68) scale(-.62 .62)"); auf.append(r);
  $("blase-ende").textContent = "Professor Thumb: “Now I always have it with me.”"; $("blase-ende").hidden = false; }
nachHilfe("a-klein", { seite: "links" });
nachAntwort("a-fotos2", { satz: "“Room for 2,000 photos. 1,999 of them are of my thumb.”" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();

/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const LILA = "var(--z)", BLAU = "var(--gross)", OR = "var(--klein)", TX = "var(--text)";
const leeren = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const nw = t => `<span class="nowrap">${t}</span>`, um = t => `<span class="um">| ${t}</span>`;
const kreis = (x, y, r, fill) => el("circle", { cx: x, cy: y, r, fill });
const imBild = (p, t, farbe = "#24221f", anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; return e; };
function liesZahlen(t) {
  const s = gemischtAlsKomma(t).replace(/[−–—‐‑]/g, "-").replace(/\+\s*\/?\s*-/g, "±").replace(/[a-z]\s*_?[12₁₂]?\s*=/gi, " ").replace(/(\d)\.(\d)/g, "$1,$2"), aus = [];
  for (const m of s.matchAll(/(±)?\s*([-+])?\s*(\d+(?:,\d+)?)/g)) { const v = +m[3].replace(",", ".") * (m[2] === "-" ? -1 : 1) + 0; aus.push(v); if (m[1]) aus.push(-v + 0); }
  return [...new Set(aus)];
}
let offenJetzt = null;
function zahlen(ziel, { frage, soll, einheit = "", mehrere = true, tol = .001, ok, fehler = [], sonst = "", probe, hilfen, dann, offen = false }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe"><span class="gefunden" hidden></span><input type="text" class="${mehrere ? "breit" : ""}" inputmode="decimal" autocomplete="off" aria-label="Your answer${einheit ? " in " + einheit : ""}">${einheit ? `<span>${einheit}</span>` : ""}\n    <span class="tasten"><button type="button" aria-label="Insert minus sign">−</button>${mehrere ? '<button type="button" aria-label="Insert plus or minus sign">±</button><button type="button">and</button>' : ""}</span>\n    ${mehrere ? '<span class="hinweis-klein">Separate several numbers with “and.”</span>' : ""}<button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = [], schon = box.querySelector(".gefunden"), passt = v => soll.find(s => nahe(s, v, tol));
  let feld = box.querySelector("input"), versuche = 0, stufe = 0, zu = false; const rest = () => soll.find(s => !da.includes(s)); if (ziel.id === "a-ueben") offenJetzt = rest;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelectorAll(".tasten button").forEach(b => { b.onpointerdown = e => e.preventDefault();
    b.onclick = () => { if (zu) return; const t = b.textContent === "and" ? " and " : b.textContent; feld.focus({ preventScroll: true }); feld.setRangeText(t, feld.selectionStart, feld.selectionEnd, "end"); }; });
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (/√|root|sqrt|wurzel/i.test(feld.value)) return zeig("<p>Work out the square root, too. Type the number.</p>", "hinweis");
    if (/\bno\b|none|nothing|kein/i.test(feld.value)) return zeig("<p>At least one number works here. Keep looking.</p>", "hinweis");
    const n = liesZahlen(feld.value); if (!n.length) return zeig("<p>Please type a number, no words.</p>", "hinweis");
    const gut = n.map(passt).filter(v => v !== undefined), falsch = n.filter(v => passt(v) === undefined);
    if (!falsch.length) {
      const neu = gut.filter(v => !da.includes(v)); da.push(...neu);
      if (da.length === soll.length) {
        schon.textContent = `Found: ${da.map(v => zahl(v)).join(" and ")}`;
        zu = true; feld.readOnly = true; box.classList.add("geloest"); box.querySelector(".haupt").hidden = h.hidden = true; box.querySelector(".tasten").hidden = true; box.querySelector(".hinweis-klein")?.remove();
        zeig(`<p><strong>Correct.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
      }
      const leer = feld.cloneNode(); leer.value = ""; feld.replaceWith(leer); feld = leer; schon.hidden = false; schon.textContent = `Found: ${da.map(v => zahl(v)).join(" and ")}`; feld.focus({ preventScroll: true });
      return zeig(neu.length ? `<p>${zahl(da[0])} works. But the question asks for all solutions, and one is still missing. Which other number has the same square?</p>` : `<p>You already found ${zahl(da[0])}. Another number is still missing.</p>`, "hinweis");
    }
    versuche++;
    const v = falsch[0], f = fehler.find(x => nahe(x.genau ? v : Math.abs(v), x.wert, x.tol ?? .02));
    let t = `<p>${gut.length ? `${zahl(gut[0])} works. ${f ? "" : `${zahl(v)} does not work. `}` : ""}${f ? f.text : sonst}${!f && probe ? " " + probe(v) : ""}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Let’s go through it together:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld.select();
  };
}
const inKlammer = v => v < 0 ? `(${zahl(v)})` : zahl(v), malSelbst = v => `${inKlammer(v)} · ${inKlammer(v)} = ${zahl(v * v)}`;
function hilfeDazu(ziel, saetze) {
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), b = document.createElement("button"); let n = 0;
  b.type = "button"; b.className = "hilfe"; b.innerHTML = `${symbol("lightbulb")}<span>Help me</span>`; b.style.marginTop = ".6rem"; aus.before(b);
  b.onclick = () => { if (box.classList.contains("geloest")) return; n++; aus.className = "antwort hinweis"; aus.innerHTML = saetze.slice(0, n).map(t => `<p>${t}</p>`).join(""); if (n === saetze.length) b.hidden = true; else b.lastChild.textContent = "One more step"; inSicht(aus); };
}
const HALB = "You took half. But we want a number that, multiplied by itself, gives";
const WX = v => 360 + v * 52, BODEN = 440, HAKEN = 184, TUCH = "#e98a3a", HELL = "#fbe3b8", RAND = "#24221f";
const tiefe = s => Math.min(170, 14 + s * .72, Math.sqrt(Math.max(0, 300 ** 2 - (s / 2) ** 2)));
function wand(svg) {
  svg.setAttribute("viewBox", "0 0 720 470"); svg.replaceChildren(); const h = el("g"), p = el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round" }), v = el("g"); p.innerHTML = profBild("steht"); svg.append(h, p, v);
  const blume = (a, x, y, f) => { a(linie([x, BODEN + 4], [x, y], { stroke: "#4c8a45", "stroke-width": 4 })); for (let i = 0; i < 6; i++) a(kreis(x + 8 * Math.cos(i * Math.PI / 3), y + 8 * Math.sin(i * Math.PI / 3), 5.5, f)); a(kreis(x, y, 5, "#f2bd30")); };
  const mal = ({ zettel = "x² = 25", haken = [5], matte = null, wahl = null, rolle = false, falter = null } = {}) => {
    h.replaceChildren(); v.replaceChildren(); const a = e => (h.append(e), e), b = e => (v.append(e), e);
    a(rechteck(0, 0, 720, 470, { fill: "#b9dad6" })); for (let x = 60; x < 720; x += 60) a(linie([x, 0], [x, BODEN], { stroke: "#9cc3be", "stroke-width": 2 })); a(rechteck(0, BODEN - 8, 720, 38, { fill: "#8cc56f" }));
    for (const [x, y, f] of [[640, 398, "#fff"], [664, 384, "#d98ac0"], [690, 402, "#fff"]]) blume(a, x, y, f);
    a(rechteck(16, 98, 688, 54, { rx: 4, fill: "#e3b577", stroke: "#a9713f", "stroke-width": 3 }));
    if (wahl !== null) a(rechteck(WX(wahl) - 25, 101, 50, 48, { rx: 6, fill: "#fff", stroke: "#8a1660", "stroke-width": 5 }));
    for (let i = -6; i <= 6; i++) { a(linie([WX(i), 142], [WX(i), 152], { stroke: RAND, "stroke-width": 3 })); const t = schrift([WX(i), 124], zahl(i)); t.style.fill = i === wahl ? "#8a1660" : RAND; t.style.stroke = "none"; a(t); }
    if (matte) {
      const [l, r] = matte.map(WX).sort((x, y) => x - y), w = r - l, d = tiefe(w), k = Math.min(1, .5 + w / 440), m = (l + r) / 2, P = u => [m - w / 2 + w * u, HAKEN + 4 * d * u * (1 - u)], dick = u => 40 * k * Math.sin(Math.PI * (u - .12) / .76) ** .7;
      const u = [...Array(39)].map((_, i) => .12 + .76 * i / 38), oben = u.map(P), form = (q, f) => punkte([...q.map(P), ...[...q].reverse().map(t => [P(t)[0], P(t)[1] + f * dick(t)])]);
      a(el("polygon", { points: form(u.slice(1, -1), -.35), fill: "#b8601f", stroke: RAND, "stroke-width": 2 })); b(el("polygon", { points: form(u.slice(1, -1), 1), fill: TUCH }));
      for (let i = 3; i < 36; i += 6) b(el("polygon", { points: form(u.slice(i, i + 3), 1), fill: HELL }));
      b(el("polygon", { points: form(u.slice(1, -1), 1), fill: "none", stroke: RAND, "stroke-width": 3, "stroke-linejoin": "round" })); b(linie(P(0), oben[1], { stroke: "#7a5a2c", "stroke-width": 5 })); b(linie(P(1), oben[37], { stroke: "#7a5a2c", "stroke-width": 5 }));
    }
    for (const x of [...haken, ...wahl === null || haken.includes(wahl) ? [] : [wahl]]) b(el("path", { d: `M${WX(x)} 154v16a8 8 0 1 1 -9 7`, fill: "none", stroke: x === wahl ? "#8a1660" : RAND, "stroke-width": 6, "stroke-linecap": "round" }));
    if (rolle) { b(rechteck(470, BODEN - 42, 140, 44, { rx: 14, fill: TUCH, stroke: RAND, "stroke-width": 3 })); for (const x of [494, 532, 570]) b(rechteck(x, BODEN - 41, 15, 42, { fill: HELL })); }
    if (falter) { const [x, y, f] = falter, g = b(el("g", { transform: `translate(${x} ${y}) scale(1.7)` })); for (const q of [-1, 1]) g.append(el("ellipse", { cx: q * 13 * f, cy: -8, rx: 14 * f, ry: 11, fill: TUCH, stroke: RAND, "stroke-width": 2 }), el("ellipse", { cx: q * 9 * f, cy: 6, rx: 9 * f, ry: 8, fill: HELL, stroke: RAND, "stroke-width": 2 })); g.append(el("path", { d: "M0-12Q-2-20-8-23M0-12Q2-20 8-23", fill: "none", stroke: RAND, "stroke-width": 1.8, "stroke-linecap": "round" }), linie([0, -14], [0, 12], { stroke: RAND, "stroke-width": 5 })); }
    const text = "Hooks at x: " + zettel, breit = text.length * 20 + 44, g = b(el("g", { transform: "rotate(-1 120 50)" })); g.append(rechteck(16, 14, breit, 62, { fill: "#fff", stroke: RAND, "stroke-width": 3 }), kreis(16 + breit / 2, 17, 6, "#d6402b")); g.append(gross(imBild([16 + breit / 2, 48], text), 38));
  };
  return { p, mal };
}
const PG = .95, stelle = (p, x, y = BODEN, blick = 1, dreh = 0) => p.setAttribute("transform", `translate(${x} ${y}) rotate(${dreh}) scale(${PG * blick} ${PG})`);
const zeit = (ms, f, alt = () => false) => new Promise(g => { if (ruhig) { f(1); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const STEHT = 52, HOCH = 24, liegt = (p, s) => stelle(p, 360 - 72, HAKEN + tiefe(2 * s * 52) - HOCH, 1, 90);
const FAUL = ["steht", { arm: [40, 80], arm2: [-120, -215], bein1: [58, -34, -20], gesicht: "stolz" }];
const hinein = (p, s, u) => { if (u > .5) { if (!p.dataset.faul) { p.dataset.faul = 1; profHaltung(p, FAUL); } liegt(p, s); } p.style.opacity = Math.min(1, Math.abs(2 * u - 1) * 1.3); };
const FILMTEXT = "Professor Thumb stands in front of a garden shed. On the wall is a hook rail with the numbers from negative 6 to 6. A note says: hooks at x, x² = 25. He thinks: 5 times 5 is 25, and takes one hook at 5. Both ends of the hammock hang on this hook. He sits in it as if in a cocoon and drinks tea. A child with a butterfly net waits to see what will hatch. Then a card says: 5 times 5 is 25, correct. 1 hook is enough, wrong. At the end, one end hangs at 5, and he holds the other one in his hand. Next to it is a question mark.";
(() => {
  const w = wand($("l1")), r = $("stelle"), aus = $("stelle-text"); let da = false; profHaltung(w.p, "steht"); stelle(w.p, STEHT, BODEN, -1);
  const v = () => +r.value, satz = () => `At x = ${zahl(v())}: ${malSelbst(v())}.`;
  const mal = () => { w.mal({ wahl: v(), matte: v() === 5 ? null : [5, v()], rolle: v() === 5 }); v() < -3 ? stelle(w.p, 686) : stelle(w.p, STEHT, BODEN, -1); r.setAttribute("aria-valuetext", `x = ${zahl(v())}`); };
  const fund = t => { const u = weich(t, 100, 1000); w.mal({ haken: [5, -5], matte: [5, -5] }); hinein(w.p, 5, u); };
  r.oninput = () => { if (da) return; mal(); aus.className = "meldung"; aus.textContent = satz(); };
  r.onchange = () => { if (da) return; const x = v();
    if (x === -5) { da = true; r.disabled = true; aus.className = "meldung gut"; aus.textContent = "Found it. (−5) · (−5) = 25, because a negative times a negative is a positive. Two spots match the note: 5 and −5."; fertigMit($("haken-1")); $("l1").setAttribute("aria-label", "The hammock hangs on the hooks at negative 5 and at 5. Professor Thumb is lying in it."); bewegung($("l1"), 1700, fund, 78); return inSicht(aus); }
    aus.textContent = x === 5 ? "There is already a hook at 5. Which other number also gives 25 when you multiply it by itself?" : `${satz()} ${x * x} is too ${Math.abs(x) === 6 ? "big" : "small"}. The note says 25.`; inSicht(aus); };
  mal(); aus.textContent = "The second hook is at 0.";
})();
beimZeigen["haken-1"] = einmal(filmBuehne($("haken-1"), szeneFilm("x-quadrat-1", FILMTEXT)));
function parabel(svg, { xm = 6.2, yo = 32, yu = 0, h = null, breit = 1, links, rechts, name = h === null ? "" : `Height ${zahl(h)}`, H = 400, achse = [], add: nach }) {
  const X = v => 360 + v * 312 / xm, Y = v => 44 + (yo - v) * (H - 54) / (yo - yu), add = leeren(svg, H + (yu < 0 ? 10 : 52)), a = { stroke: TX, "stroke-width": 4 };
  add(linie([X(-xm), Y(0)], [X(xm) + 14, Y(0)], a)); add(el("path", { d: `M${X(xm) + 28} ${Y(0)}l-18 -10v20z`, fill: TX })); add(linie([360, Y(yu)], [360, 26], a)); add(el("path", { d: "M360 10l-10 18h20z", fill: TX })); add(schrift([338, 20], "y", "", "end")); add(schrift([X(xm) + 20, Y(0) - 28], "x"));
  for (let i = -Math.floor(xm); i <= xm; i++) if (i) add(linie([X(i), Y(0) - 8], [X(i), Y(0) + 8], { stroke: TX, "stroke-width": 3 }));
  for (const v of achse) add(schrift([X(v), Y(0) + 34], zahl(v)));
  const w = Math.min(xm, Math.sqrt(yo)), q = []; for (let i = -40; i <= 40; i++) q.push([X(w * i / 40), Y((w * i / 40) ** 2)]); add(el("polyline", { points: punkte(q), fill: "none", stroke: BLAU, "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  if (h !== null) {
    add(linie([360 - 312 * breit, Y(h)], [360 + 312 * breit, Y(h)], { stroke: OR, "stroke-width": 5, "stroke-dasharray": "14 11" }));
    if (name) add(schrift([376, Y(h) + (h < 5 ? 30 : -26)], name, "t-klein", "start"));
    const r = Math.sqrt(Math.max(h, 0));
    for (const [s, o] of [[-1, links], [1, rechts]]) if (o) { const x = X(s * r); if (o.u) add(linie([x, Y(h)], [x, Y(h * (1 - o.u))], { stroke: LILA, "stroke-width": 6 })); if (o.punkt !== false) add(kreis(x, Y(h), 11, LILA)); if (o.t) add(gross(schrift([x, Y(0) + 34], o.t, "t-z"), 38)); }
  }
  nach?.(add, X, Y); return { X, Y, add };
}
const P25 = { achse: [-3, 0, 3], xm: 6.9, h: 25, rechts: { t: "5", u: 1 }, links: { t: "?", u: 1 } };
parabel($("p1"), P25);
zahlen($("a-parabel"), { frage: "At which other x is the parabola 25 high?", soll: [-5], mehrere: false,
  dann: () => bewegung($("p1"), 3000, t => parabel($("p1"), { achse: [-3, 0, 3], xm: 6.9, h: 25, breit: Math.max(.01, weich(t, 200, 1000)), rechts: t > 1100 ? { u: weich(t, 1200, 800), t: t > 2000 ? "5" : "" } : null, links: t > 1100 ? { u: weich(t, 1200, 800), t: t > 2000 ? "−5" : "" } : null }), 6),
  ok: "(−5)² = (−5) · (−5) = 25. The parabola is the same on the left and the right. So the line at height 25 meets it twice, at 5 and at −5. That is why x² = 25 has two solutions.",
  fehler: [{ wert: 5, genau: true, text: "At 5 is the point on the right. You already know that one. We want the spot to the left of zero." }, { wert: 25, text: "25 is the height. We want the spot x down on the axis." }, { wert: 12.5, text: "You took half of 25. Look at the picture: both spots are the same distance from the middle." }],
  sonst: "At your x-value the parabola is not 25 high:", probe: v => malSelbst(v) + ".", hilfen: ["The spot we want is to the left of 0. That is where the negative numbers are.", "The parabola is the same on the left and the right. Both spots are the same distance from 0.", "On the right it is 5 steps, so on the left it is too: x = −5."] });
function karten(svg, t = -1) {
  const add = leeren(svg, 300), da = t >= 0;
  for (const [x, a] of [[190, "√25"], [530, "x² = 25"]]) { add(rechteck(x - 150, 16, 300, 268, { rx: 16, fill: "none", stroke: "var(--leise)", "stroke-width": 4 })); add(gross(schrift([x, 78], a, "t-gross"), 56)); add(linie([x - 110, 130], [x + 110, 130], { stroke: "var(--linie)", "stroke-width": 4 })); if (!da) add(gross(schrift([x, 206], "?", "t-z"), 64)); }
  if (!da) return;
  for (const [x, y, s, ab, von] of [[190, 192, "5", 200, 190], [530, 192, "5 and −5", 1400, 530]]) { const e = add(gross(schrift([x, y], s, "t-z"), 54)); nameFliegt(e, t, ab, [von, 78]); }
  if (t > 1100) add(schrift([190, 250], "one number")); if (t > 2300) add(schrift([530, 250], "two solutions"));
}
karten($("k1"));
auswahl($("a-kern"), { frage: "Which statement is true?", dann: () => bewegung($("k1"), 2500, t => karten($("k1"), t), 6), antworten: [
  ["√25 is 5. Only 5 works for x.", false, "√25 = 5 is right. But also put −5 into the equation x² = 25: (−5) · (−5) = 25. Does that work?"],
  ["√25 is 5 and −5. Both 5 and −5 work for x.", false, "That is true for x. But the sign √ always means just one number, the one that is 0 or greater."],
  ["√25 is 5. Both 5 and −5 work for x.", true, "√25 is a symbol for exactly one number: the number that is 0 or greater, so 5. The equation x² = 25 asks for all numbers that work. There are two of them."]] });
function strahl(svg, { m = 6, a = 0, oben, frage = "", u = 0, fuss = false }) {
  const add = leeren(svg, 330), y = 256, X = v => 360 + v * 312 / m;
  add(linie([30, y], [690, y], { stroke: TX, "stroke-width": 4 })); for (let i = -m; i <= m; i++) add(linie([X(i), y - 9], [X(i), y + 9], { stroke: TX, "stroke-width": 3 }));
  add(gross(schrift([360, 48], oben, "t-gross"), 50)); if (frage) add(gross(schrift([360, 130], frage, "t-z"), 44)); add(schrift([360, y + 42], "0"));
  if (!u) { for (const v of [-m, m]) add(schrift([X(v), y + 42], zahl(v))); return { add, X, y }; }
  for (const v of [-a, a]) { const A = [X(v), y - 14], Z = [360 + Math.sign(v) * 60, 84]; add(linie(A, misch(A, Z, u), { stroke: "var(--leise)", "stroke-width": 5 })); add(kreis(X(v), y, 12, LILA)); if (fuss) add(gross(schrift([X(v), y + 44], zahl(v), "t-z"), 38)); add(schrift([v < 0 ? 118 : 602, 140], v < 0 ? `(${zahl(v)}) · (${zahl(v)})` : `${v} · ${v}`)); }
  return { add, X, y };
}
const namen = t => { const s = strahl($("r1"), { a: 5, oben: "25", u: 1, fuss: true });
  for (const [v, n, ab] of [[5, "x₁", 300], [-5, "x₂", 1500]]) { const e = s.add(gross(schrift([s.X(v) + (v < 0 ? -34 : 34), s.y - 40], n, "t-z"), 42)); nameFliegt(e, t, ab, [360, 170], [[...$("r1").querySelectorAll("circle")][v < 0 ? 0 : 1]]); } };
namen(1e6); beimZeigen["regel-1"] = einmal(() => bewegung($("r1"), 3200, namen, 22));
strahl($("z1"), { m: 8, oben: "x² = 49", frage: "x = ?" });
zahlen($("a-zwei"), { frage: "Give all solutions of x² = 49.", soll: [7, -7], dann: () => bewegung($("z1"), 1500, t => strahl($("z1"), { m: 8, a: 7, oben: "49", u: Math.max(.01, weich(t, 200, 1200)), fuss: true }), 6),
  ok: `7 · 7 = 49 and (−7) · (−7) = 49. Written out: ${nw("x₁ = 7, x₂ = −7")} or, for short, ${nw("x = ±7")}.`,
  fehler: [{ wert: 24.5, text: HALB + " 49." }, { wert: 49, text: "49 is x², so it is already the square. Which numbers give 49 when you multiply them by themselves?" }, { wert: 0, text: "Did you add 7 and −7? You need both numbers separately." }],
  sonst: "Check it:", probe: v => malSelbst(v) + ". It has to be 49.", hilfen: ["Which number times itself gives 49? You can find one of them with √49.", "√49 = 7 because 7 · 7 = 49. And which negative number works, too?", "(−7) · (−7) = 49. The solutions are 7 and −7."] });
function waage(svg, t = -1) {
  const add = leeren(svg, 330), hol = { stroke: "#a5692f", "stroke-width": 10 }, y = 226, L = 180, R = 540, u = weich(t, 300, 700), w = weich(t, 1300, 700), z = weich(t, 2100, 700);
  add(linie([360, 70], [360, 300], hol)); add(linie([290, 306], [430, 306], { ...hol, "stroke-width": 14 })); add(linie([L, 70], [R, 70], hol)); add(kreis(360, 70, 13, "#a5692f"));
  for (const x of [L, R]) { add(linie([x, 70], [x - 118, y], { stroke: "var(--leise)", "stroke-width": 3 })); add(linie([x, 70], [x + 118, y], { stroke: "var(--leise)", "stroke-width": 3 })); add(linie([x - 136, y], [x + 136, y], { stroke: TX, "stroke-width": 9 })); }
  for (let i = 0; i < 3; i++) {
    const weg = i !== 1, o = weg ? 1 - w : 1, dy = weg ? -60 * w : 0, ab = (i - 1) * 80; if (!o) continue;
    const g = el("g", { opacity: o, transform: `translate(0 ${dy})` }); add(g);
    g.append(rechteck(L + ab - 36, y - 76, 72, 70, { fill: LILA, "fill-opacity": .18, stroke: LILA, "stroke-width": 4 }), gross(schrift([L + ab, y - 40], "x²", "t-z"), 38));
    if (u) g.append(rechteck(R + ab * (.9 + .1 * u) - 36, y - 76, 72, 70, { fill: BLAU, "fill-opacity": .18, stroke: BLAU, "stroke-width": 4 }), gross(schrift([R + ab, y - 40], "16", "t-gross"), 38));
  }
  if (!u) { add(rechteck(R - 110, y - 76, 220, 70, { fill: BLAU, "fill-opacity": .18, stroke: BLAU, "stroke-width": 4 })); add(gross(schrift([R, y - 40], "48 kg", "t-gross"), 42)); }
  if (z > .5) add(gross(schrift([360, 28], "x² = 16", "t-z"), 40)); 
}
waage($("m1")); waage($("h1"));
aufgabe($("a-mal"), { offen: true, frage: "Step 1 of 2: What is x², that is, one box?", einheit: "kg", wert: 16, tol: .01, ok: "48 ÷ 3 = 16.",
  fehler: [{ wert: 4, text: "4 is already a number for x. First we only want x², the weight of one box." }, { wert: 45, text: "You subtracted 3. But 3x² means 3 times x². The opposite of multiplying by 3 is dividing by 3." }, { wert: 6.93, tol: .08, text: "You took the square root of 48 right away. But 48 kg is three boxes. First work out what one box weighs." }, { wert: 24, text: "You divided by 2. But there are 3 boxes on the left." }, { wert: 144, text: "You multiplied by 3. The 48 kg are shared among 3 boxes." }],
  sonst: "The 48 kg are shared equally among 3 boxes.", hilfen: ["3 equal boxes weigh 48 kg together.", "Divide both sides of the equation by 3: 48 ÷ 3.", "48 ÷ 3 = 16. One box weighs 16 kg."],
  dann: () => { bewegung($("m1"), 2900, t => waage($("m1"), t), 6);
    zahlen($("a-mal"), { frage: '<span style="font-weight:400"><strong>Correct.</strong> 48 ÷ 3 = 16. Now x² is by itself: x² = 16.</span><br>Step 2 of 2: Give all solutions for x.', soll: [4, -4],
      ok: "4 · 4 = 16 and (−4) · (−4) = 16. The box weighs 16 kg, and that is x². So the number x can also be −4.",
      fehler: [{ wert: 8, text: HALB + " 16." }, { wert: 16, text: "16 is x². We want x: which numbers give 16 when you multiply them by themselves?" }], sonst: "Check it:", probe: v => malSelbst(v) + ". It has to be 16.",
      hilfen: ["x² = 16. Which numbers give 16 when you multiply them by themselves?", "√16 = 4. Remember the negative number, too.", "4 and −4."] }); inSicht($("a-mal")); } });
$("heft-1").innerHTML = heftSchritte([["The “times 3” on the left is in the way. The opposite of multiplying by 3 is dividing by 3.", "3x² = 48" + um("÷ 3")],
  ["48 ÷ 3 = 16. Now x² is by itself. Only now do you take the square root.", "x² = 16" + um("√")], ["Two numbers work. That is why you write ± in front of the square root.", "x = ±√16"], ["√16 = 4. Write down both solutions.", "x₁ = 4, x₂ = −4"],
  ["Check: put both numbers in for x. You have to get 48.", "3 · 4² = 3 · 16 = 48<br>3 · (−4)² = 3 · 16 = 48"]]);
{ const s = el("svg", { role: "img", "aria-label": "The scale after dividing by 3: one box labeled x² on the left, 16 kg on the right." }); waage(s, 1e6); $("heft-1").querySelectorAll("li")[1].append(s); }
function rechnung(svg, zeilen, { n = zeilen.length, frage = "", hoch = zeilen.length } = {}) {
  const add = leeren(svg, 34 + 68 * (hoch + (frage ? 1.1 : 0))), d = zeilen.some(z => z[2]) ? 0 : 50;
  zeilen.slice(0, Math.ceil(n)).forEach(([l, r, s], i) => { const y = 50 + 68 * i, letzte = /^x$/.test(l), k = letzte ? "t-z" : "", o = Math.min(1, n - i);
    for (const [x, t, a, kl] of [[292, l, "end", k], [320, "=", "middle", k], [348, r, "start", k], ...(s ? [[540, "| " + s, "start", "t-klein"]] : [])]) add(gross(schrift([x + d, y], t, kl, a), 44)).setAttribute("opacity", o); });
  if (frage) add(gross(schrift([320 + d, 58 + 68 * zeilen.length], frage, "t-z"), 44));
}
const G1 = [["2x² − 6", "44", "+ 6"], ["2x²", "50", "÷ 2"], ["x²", "25", "√"], ["x", "±5"]], G2 = [["2x² − 8", "90", "+ 8"], ["2x²", "98", "÷ 2"], ["x²", "49", "√"], ["x", "±7"]];
const ohne = ([l, r]) => [[l, r]], zeilenweise = (svg, z) => t => rechnung(svg, z, { n: 1 + (z.length - 1) * Math.min(1, Math.max(0, t - 400) / (900 * (z.length - 1))) });
rechnung($("u1"), ohne(G1[0]), { frage: "First: ?" }); rechnung($("u2"), ohne(G1[0]), { frage: "x = ?" });
auswahl($("a-zuerst"), { frage: "What do you do first to both sides of the equation?", dann: () => bewegung($("u1"), 1300, t => rechnung($("u1"), G1.slice(0, 2).map((z, i) => i ? z.slice(0, 2) : z), { n: 1 + weich(t, 400, 800) }), 6), antworten: [
  ["Take the square root", false, "There is still more than just x² on the left. The square root only helps once x² is by itself."],
  ["Subtract 6", false, "Then the left side is 2x² − 12. The opposite of minus 6 is …?"],
  ["Add 6", true, "The opposite of subtracting 6 is adding 6. On the left you have 2x², and on the right 44 + 6 = 50. Next you undo the “times 2,” and only at the very end do you take the square root."]] });
hilfeDazu($("a-zuerst"), ["First we want 2x² by itself. For that, the − 6 on the left has to go.", "The opposite of subtracting 6 is adding 6."]);
zahlen($("a-plus"), { frage: "Give all solutions of 2x² − 6 = 44.", soll: [5, -5], dann: () => bewegung($("u2"), 3200, zeilenweise($("u2"), G1), 6),
  ok: "2x² = 50, then x² = 25. So x = ±5. Check: 2 · 25 − 6 = 44. Since 5² and (−5)² both equal 25, it is true for both.",
  fehler: [{ wert: 12.5, text: HALB + " 25." }, { wert: 25, text: "25 is x². One step is still missing: which numbers give 25 when you multiply them by themselves?" }, { wert: 7.07, tol: .08, text: "You took the square root of 50. But 50 is 2x². First divide by 2, so that x² is by itself." }, { wert: 3.54, tol: .05, text: "You took the square root of 50 first and then divided by 2. It has to be the other way around: divide by 2 first, then take the square root." }, { wert: 4.36, tol: .05, text: "You subtracted 6. The opposite of minus 6 is plus 6." }],
  sonst: "Solve line by line: first add 6, then divide by 2, and take the square root at the end.", hilfen: ["Add 6 to both sides: 2x² = 50.", "Divide both sides by 2: x² = 25.", "Now x² is by itself. 5 · 5 = 25 and (−5) · (−5) = 25. So 5 and −5."] });
(() => {
  const r = $("hoehe"), aus = $("hoehe-text"), svg = $("n1"); let zu = false;
  const mal = () => { const h = +r.value, w = Math.sqrt(Math.max(h, 0)), glatt = Number.isInteger(w); parabel(svg, { xm: 5.2, yo: 19, yu: -11, h, H: 420, name: `Height ${zahl(h)}`, links: h > 0 ? {} : null, rechts: h >= 0 ? {} : null });
    r.setAttribute("aria-valuetext", `Height ${zahl(h)}`); return h > 0 ? `Height ${h}: they meet twice, at ${glatt ? "" : "about "}${zahl(w)} and ${zahl(-w)}.` : h ? `Height ${zahl(h)}: the line does not meet the parabola.` : "Height 0: they meet once."; };
  r.oninput = () => { if (zu) return; aus.className = "meldung"; aus.textContent = mal(); };
  r.onchange = () => { if (zu || +r.value !== 0) return; zu = true; r.disabled = true; mal(); aus.className = "meldung gut"; aus.textContent = "Correct, height 0. That is the lowest point of the parabola. Only 0 · 0 equals 0. So x² = 0 has exactly one solution: x = 0. If the line is higher, there are always two."; fertigMit($("linie-1")); inSicht(aus);
    bewegung(svg, 1200, t => { mal(); blinkt(svg.querySelector("circle"), t, 200); }, 6); };
  aus.textContent = mal();
})();
strahl($("n2"), { oben: "x² = −9", frage: "x · x = −9" });
auswahl($("a-minus"), { frage: "Which number works for x?", dann: () => bewegung($("n2"), 1800, t => parabel($("n2"), { xm: 5.2, yo: 19, yu: -13, h: -9, H: 420, breit: Math.max(.01, weich(t, 300, 1300)), name: t > 1500 ? "Height −9" : "" }), 6), antworten: [
  ["3", false, "3 · 3 = 9. That is positive 9, not negative 9."], ["−3", false, "(−3) · (−3) = 9, because a negative times a negative is a positive. But the right side says −9."],
  ["3 and −3", false, "3 · (−3) = −9 is true. But those are two different numbers. x · x means the same number twice. 3 · 3 = 9 and (−3) · (−3) = 9."], ["No real number", true, "A positive times a positive is positive, and so is a negative times a negative. And 0 · 0 = 0. So a number times itself is never less than 0. All numbers on the number line are called real numbers, and none of them works. So x² = −9 has no real solution. The line at height −9 is completely below the parabola.<br><strong>Remember:</strong> when x² is by itself, look at the number on the right. Greater than 0: two solutions. Equal to 0: one solution. Less than 0: no real solution."]] });
const DREI = [["x² = 36", 36, 2, "x² = 36: two solutions, 6 and −6."], ["x² − 4 = −4", 0, 1, "Add 4 to both sides: x² = 0. Only 0 works."], ["x² + 12 = 3", -9, 0, "Subtract 12 from both sides: x² = −9. No real number works."]];
function dreiBilder(svg, da, neu = -1, t = 1e6) {
  const add = leeren(svg, 432);
  DREI.forEach(([g, h, n], i) => { const y = 8 + i * 142, u = i === neu ? weich(t, 200, 1100) : 1; if (i) add(linie([24, y - 3], [696, y - 3], { stroke: "var(--linie)", "stroke-width": 3 }));
    add(gross(schrift([36, y + 44], g, "t-gross", "start"), 42)); add(gross(schrift([36, y + 100], da[i] && u === 1 ? ["no real solution", "one solution", "two solutions"][n] : "?", "t-z", "start"), 38)); if (!da[i]) return;
    const m = 582, X = v => m + v * 16, Y = v => y + 104 - v * 2, H = 50 + (h - 50) * u, q = []; for (let k = -20; k <= 20; k++) q.push([X(k * 7 / 20), Y((k * 7 / 20) ** 2)]);
    add(linie([m - 122, Y(0)], [m + 122, Y(0)], { stroke: TX, "stroke-width": 3 })); add(linie([m, y + 4], [m, y + 132], { stroke: TX, "stroke-width": 3 })); add(el("polyline", { points: punkte(q), fill: "none", stroke: BLAU, "stroke-width": 5 }));
    add(linie([m - 122, Y(H)], [m + 122, Y(H)], { stroke: OR, "stroke-width": 5, "stroke-dasharray": "12 9" })); if (u === 1 && n) for (const v of new Set([1, -1].map(s => s * Math.sqrt(h) + 0))) add(kreis(X(v), Y(h), 10, LILA)); });
}
(() => {
  const da = [false, false, false], ziel = $("a-anzahl"); dreiBilder($("n3"), da);
  ziel.innerHTML = '<div class="aufgabe"><p>In each row, tap how many solutions there are: 0, 1 or 2.</p><div class="wieviele"></div><div class="antwort" role="status"></div></div>';
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), fl = [["It is x² = 36. Check with 6 and with −6.", "It is x² = 36. Two different numbers give 36 when you multiply them by themselves."], ["Add 4 to both sides. What is on the right then?", "Add 4 to both sides. Then you have x² = 0. Which number works?"], ["Subtract 12 from both sides. What is on the right then?", "Subtract 12 from both sides: x² = −9. Can a number times itself be less than 0?"]], daneben = [0, 0, 0];
  DREI.forEach(([g, , n, satz], i) => { const z = document.createElement("div"); z.innerHTML = `<b>${g}</b>`; box.querySelector(".wieviele").append(z);
    [0, 1, 2].forEach(k => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; b.setAttribute("aria-label", `${g}: ${k} ${k === 1 ? "solution" : "solutions"}`); z.append(b);
      b.onclick = () => { if (da[i]) return; if (k !== n) { b.className = "nein"; aus.className = "antwort hinweis"; aus.innerHTML = `<p>${g}: ${fl[i][Math.min(1, daneben[i]++)]}</p>`; return inSicht(aus); }
        da[i] = true; b.className = "ja"; { const jetztDa = [...da]; bewegung($("n3"), 1500, t => dreiBilder($("n3"), jetztDa, i, t), 54); } aus.className = "antwort ok"; if (!da.every(Boolean)) { aus.innerHTML = `<p>${satz}</p>`; return inSicht(aus); }
        box.classList.add("geloest"); aus.innerHTML = `<div><p><strong>Correct.</strong> ${satz}</p></div>`; geloest(ziel, aus); inSicht(aus); }; }); });
})();
function flaechen(svg, n, A, s, { einzeln = "x²", farbe = BLAU } = {}) {
  const g = Math.min(240, (560 - (n - 1) * 24) / n), add = leeren(svg, g + 168), x0 = 390 - (n * g + (n - 1) * 24) / 2, y = 82, r = x0 + n * g + (n - 1) * 24;
  for (let i = 0; i < n; i++) { const x = x0 + i * (g + 24); add(rechteck(x, y, g, g, { fill: farbe, "fill-opacity": .18, stroke: farbe, "stroke-width": 5 })); if (einzeln) add(schrift([x + g / 2, y + g / 2], einzeln, "t-gross")); }
  add(el("path", { d: `M${x0} 68V56H${r}V68`, fill: "none", stroke: BLAU, "stroke-width": 4 })); add(schrift([(x0 + r) / 2, 32], `${A} m² in all`, "t-gross"));
  const f = { stroke: LILA, "stroke-width": 5 }, Y = y + g + 22; add(linie([x0, Y], [x0 + g, Y], f)); for (const x of [x0, x0 + g]) add(linie([x, Y - 10], [x, Y + 10], f)); add(gross(schrift([x0 + g / 2, Y + 36], s, "t-z"), 40)); 
}
flaechen($("j1"), 2, 128, "x = ?");
const LAENGE = n => `−${n} does solve the equation. But a side cannot be −${n} m long.`;
zahlen($("a-judo"), { frage: "Step 1 of 2: Give all solutions of 2x² = 128.", soll: [8, -8], offen: true, ok: "x = ±8.",
  dann: () => { auswahl($("a-judo"), { frage: '<span style="font-weight:400"><strong>Correct.</strong> 128 ÷ 2 = 64, so x² = 64. The solutions are 8 and −8.</span><br>Step 2 of 2: Which of these works as the length of a side?', dann: () => bewegung($("j1"), 2200, t => flaechen($("j1"), 2, 128, t > 1500 ? "8 m" : "x = ?", { einzeln: t > 500 ? "64 m²" : "x²" }), 6), antworten: [
    ["Only −8", false, "−8 solves the equation. But can you measure −8 m with a tape measure?"], ["Only 8", true, "A length is never less than 0. The equation has two solutions, but only one fits the question: one side is 8 m long."], ["8 and −8", false, "Both solve the equation. But the question asks for a length. Can you measure −8 m with a tape measure?"]] }); inSicht($("a-judo")); },
  fehler: [{ wert: 64, text: "64 is x², the area of one square. Which numbers give 64 when you multiply them by themselves?" }, { wert: 32, text: HALB + " 64." }, { wert: 16, text: "64 is the area of a square. Dividing by 4 only works if you know the distance all around." }, { wert: 11.31, tol: .1, text: "You took the square root of 128. But 128 m² is two squares. Divide by 2 first." }],
  sonst: "Divide by 2 first, so that x² is by itself.", hilfen: ["Divide both sides of the equation by 2: x² = 64.", "Which numbers give 64 when you multiply them by themselves? You can find one of them with √64.", "8 · 8 = 64 and (−8) · (−8) = 64. So 8 and −8."] });
function brunnen(svg, { bis, tief = null, marken = [], t = 0, masstext = "", unten = "", dazu = 0 }) {
  const add = leeren(svg, 440), Y = m => 66 + m * 330 / bis, tl = t === null ? null : 5 * t * t, f = { fill: "#9aa3b0", stroke: "#4a5260", "stroke-width": 3 };
  add(rechteck(0, 66, 720, 374, { fill: "#e6d3b3" })); add(rechteck(0, 58, 720, 14, { fill: "#79b356" })); add(rechteck(0, 0, 720, 58, { fill: "#cdeafc" }));
  add(rechteck(300, 40, 120, 400, { fill: "#33302c" })); for (const x of [284, 420]) add(rechteck(x, 34, 16, 406, f));
  if (tief) add(rechteck(300, Y(tief), 120, 440 - Y(tief), { fill: "#4a9ad0" }));
  for (const [s, z, m] of marken) { const y = Y(5 * s * s); add(linie([300, y], [420, y], { stroke: "#fff", "stroke-width": 3, "stroke-dasharray": "6 7" })); add(imBild([268, y], z, z.includes("?") ? "#8a1660" : "#24221f", "end")); add(imBild([452, y], m, m === "?" ? "#8a1660" : "#1259a8", "start")); }
  if (masstext) { const s = { stroke: "#24221f", "stroke-width": 4 }; add(linie([476, 68], [476, Y(tief)], s)); for (const y of [68, Y(tief)]) add(linie([464, y], [488, y], s)); add(imBild([498, (68 + Y(tief)) / 2], masstext, "#1259a8", "start")); if (dazu) add(imBild([498, (68 + Y(tief)) / 2 + 44], "= 5 · t²", "#1259a8", "start")).setAttribute("opacity", dazu); }
  if (unten) add(imBild([268, Y(tief) - 6], unten, "#8a1660", "end"));
  add(el("path", { d: "M-15 4L-9 -10L6 -13L15 -2L10 11L-8 12Z", fill: "#c9c4ba", stroke: "#24221f", "stroke-width": 3, transform: `translate(360 ${Y(Math.min(tl, bis))}) rotate(${tl * 9})` }));
}
brunnen($("f1"), { bis: 23, marken: [[1, "after 1 s", "5 m"], [2, "after 2 s", "?"]], t: 0 });
aufgabe($("a-weit"), { frage: "How far has the stone fallen after 2 seconds?", wert: 20, tol: .01, dann: () => bewegung($("f1"), 2700, t => { const s = Math.min(2, Math.max(0, t - 300) / 1000); brunnen($("f1"), { bis: 23, t: s, marken: [[1, "after 1 s", "5 m"], [2, "after 2 s", s === 2 ? "20 m" : ""]] }); }, 6),
  ok: "5 · 2² = 5 · 4 = 20. In twice the time it falls 4 times as far, not twice as far, because it gets faster and faster.",
  fehler: [{ wert: 10, text: "Here, twice the time does not mean twice the distance, because the stone gets faster and faster. Work out 5 · 2². What is 2²?" }, { wert: 100, text: "You worked out 5 · 2 first and then squared it. But the ² belongs only to the t: first 2², then times 5." }, { wert: 4, text: "4 is t². Now you still need to multiply by 5." }, { wert: 15, text: "In the first second it was 5 m, and then 15 m more are added. How far has it fallen in all?" }],
  sonst: "Put 2 in for t: 5 · 2².", hilfen: ["t is 2. So work out 5 · 2².", "2² = 4.", "5 · 4 = 20."] });
const TIEF45 = { bis: 48, tief: 45, masstext: "45 m", unten: "t = ? s" };
brunnen($("f2"), { ...TIEF45, unten: "Equation: ?" }); brunnen($("f3"), TIEF45);
auswahl($("a-gleichung"), { frage: "With which equation can you find t?", dann: () => bewegung($("f2"), 1300, t => brunnen($("f2"), { ...TIEF45, unten: t > 1100 ? "5t² = 45" : "", dazu: weich(t, 300, 800) }), 6), antworten: [
  ["5 · t = 45", false, "Then it would fall the same distance every second. But it gets faster and faster. That is why the calculation has t²."],
  ["5 · 45² = t", false, "45 m is the distance, not the time. You don’t know the time t yet."],
  ["5 · t² = 45", true, "5 · t² is the distance, and the distance is 45 m. We want the time t. For short, we write 5t² = 45."]] });
hilfeDazu($("a-gleichung"), ["Think of the first well: in t seconds the stone falls about 5 · t² meters.", "This distance has to reach exactly to the water, so it is 45 meters."]);
zahlen($("a-zeit"), { frage: "How many seconds does the stone fall until it hits the water?", soll: [3], einheit: "s", mehrere: false,
  dann: () => bewegung($("f3"), 3700, t => { const s = Math.min(3, Math.max(0, t - 300) / 1000); brunnen($("f3"), { ...TIEF45, t: s, unten: "", masstext: "45 m", marken: [1, 2, 3].filter(k => k <= s).map(k => [k, k + " s", ""]) }); }, 6),
  ok: "t² = 9, so t = ±3. Time is counted from the moment you let go, so it is never less than 0. That is why only 3 fits here. Check: 5 · 3² = 5 · 9 = 45.",
  fehler: [{ wert: -3, genau: true, text: "−3 does solve the equation. But a time below 0 would be before you let go. The stone is not falling yet then." }, { wert: 9, text: "9 is t². One step is still missing: which time t works?" }, { wert: 4.5, text: "You took half of 9. But we want the number that gives 9 when you multiply it by itself." }, { wert: 6.71, tol: .08, text: "You took the square root of 45. But the left side still has “times 5.” Divide by 5 first." }, { wert: 1.34, tol: .02, text: "You took the square root first and then divided by 5. It has to be the other way around." }, { wert: 40, text: "You subtracted 5. But 5t² means 5 times t². Divide by 5." }],
  sonst: "Get t² by itself. Then take the square root.", hilfen: ["Divide both sides of the equation by 5: t² = 9.", "Two numbers solve t² = 9: 3 and −3.", "A falling time is never less than 0. It is 3 seconds."] });
const PLAN = ["mal", "plus"], UEBEN = sortenZiel({ anzahl: "How many solutions?", mal: "A number times x²", flaeche: "Area", plus: "x² and a number" }), ARTEN = ["rein", "mal", "plus", "plus", "rueck", "anzahl", "flaeche", "fall"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), vor = a => a === 1 ? "" : a, mit = c => c > 0 ? ` + ${c}` : c < 0 ? ` − ${-c}` : "";
const sauber = (alle, soll) => alle.filter((f, i) => Number.isFinite(f.wert) && !soll.some(s => Math.abs((f.genau ? f.wert : Math.abs(f.wert)) - (f.genau ? s : Math.abs(s))) < .03) && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
let nr = 0, letzte = ["3x² = 48", "2x² − 6 = 44", "2x² − 8 = 90", "2x² − 3 = 29"];
function neueAufgabe(art) {
  const svg = $("s7"), probe = (Q, x = "x") => ({ sonst: `In the end, your number times itself has to equal ${Q}:`, probe: v => malSelbst(v) + "." });
  if (art === "anzahl") {
    const c = zwischen(2, 15), Q = wuerfel([-zwischen(1, 9), 0, 0, -16, zwischen(2, 9) ** 2]), n = Q > 0 ? 2 : Q ? 0 : 1, k = wuerfel([c, -c]), l = `x²${mit(k)}`, w = Math.sqrt(Math.max(0, Q));
    return { eine: true, titel: `${l} = ${zahl(Q + k)}`, geg: "Only go as far as getting x² by itself.", frage: `How many solutions does ${nw(`${l} = ${zahl(Q + k)}`)} have? Type 0, 1 or 2.`, l: n,
      mal: da => rechnung(svg, da ? [[l, zahl(Q + k), k > 0 ? `− ${k}` : `+ ${-k}`], ["x²", zahl(Q)]] : [[l, zahl(Q + k)]], { frage: da ? ["no real solution", "one solution: 0", `two: ${w} and −${w}`][n] : "How many solutions?" }),
      ok: `x² = ${zahl(Q)}. ${n === 2 ? `Two numbers work: ${w} and −${w}.` : n ? "Only 0 · 0 equals 0. So only 0 works." : "A number times itself is never less than 0. No real number works."}`, sonst: "Get x² by itself. Is the number on the right greater than 0, exactly 0 or less than 0?",
      fehler: [{ wert: w, text: "The question is not what the solutions are, but how many there are." }], hilfen: [`${k > 0 ? "Subtract" : "Add"} ${Math.abs(k)} on both sides: x² = ${zahl(Q)}.`, `${zahl(Q)} is ${Q > 0 ? "greater than 0" : Q ? "less than 0" : "exactly 0"}. Which numbers give ${zahl(Q)} when you multiply them by themselves?`, `Number of solutions: ${n === 2 ? `2: ${w} and −${w}` : n ? "1: just 0" : "0"}.`] };
  }
  if (art === "rueck") { const n = zwischen(3, 12), Q = n * n;
    return { eine: true, l: Q, titel: `x² = ? ${n}`, geg: `An equation has the two solutions ${n} and −${n}. The number on the right is missing.`, frage: "Which number belongs where the question mark is?", mal: da => rechnung(svg, [["x²", da ? String(Q) : "?", "√"], ["x", "±" + n]]),
      ok: `${n} · ${n} = ${Q} and (−${n}) · (−${n}) = ${Q}. So x² = ${Q}.`, sonst: `Put ${n} in for x: what is ${n} · ${n}?`, hilfen: ["Put one of the solutions in for x.", `Then x² is ${n} · ${n}.`, `${n} · ${n} = ${Q}.`],
      fehler: [{ wert: 2 * n, text: `You worked out ${n} · 2. But x² means x · x.` }, { wert: 0, text: `You added ${n} and −${n}. Instead, put one of the two numbers in for x.` }, { wert: -Q, text: `(−${n}) · (−${n}) is positive ${Q}, because a negative times a negative is a positive.` }, { wert: n, text: `${n} is a solution for x. But the right side is x².` }] }; }
  if (art === "flaeche") { const m = zwischen(2, 4), n = zwischen(3, 9), Q = n * n, A = m * Q;
    return { soll: [n], einheit: "m", titel: `${m} beds ${A}`, geg: `${m} square garden beds of the same size cover ${A} m² in all. x is the length of one side in meters: ${m}x² = ${A}.`, frage: "How long is one side of one bed?", mal: da => flaechen(svg, m, A, da ? n + " m" : "x = ?", { einzeln: da ? `${Q} m²` : "x²" }),
      ok: `x² = ${Q}, so x = ±${n}. A length is never less than 0, so only ${n} fits.`, hilfen: [`Divide both sides of the equation by ${m}: x² = ${Q}.`, `Two numbers solve x² = ${Q}: ${n} and −${n}.`, `One side is ${n} m long.`], ...probe(Q),
      fehler: [{ wert: -n, genau: true, text: LAENGE(n) }, { wert: Q, text: `${Q} m² is the area of one bed. How long is one side?` }, { wert: Q / 2, text: `${HALB} ${Q}.` }, { wert: Math.sqrt(A), tol: .06, text: `You took the square root of ${A}. But that is all ${m} beds together. Divide by ${m} first.` }] }; }
  if (art === "fall") { const n = wuerfel([2, 4, 5]), Q = n * n, A = 5 * Q;
    return { soll: [n], einheit: "s", titel: `Drop ${A}`, geg: `A stone falls into a well. It is ${A} m down to the water. t is the time in seconds. Without air resistance, this equation is about right: 5t² = ${A}.`, frage: "How many seconds does the stone fall?", mal: da => brunnen(svg, { bis: A * 1.07, tief: A, masstext: A + " m", unten: da ? n + " s" : "t = ? s", t: da ? n : 0 }),
      ok: `t² = ${Q}, so t = ±${n}. A falling time is never less than 0, so only ${n} fits.`, hilfen: [`Divide both sides of the equation by 5: t² = ${Q}.`, `Two numbers solve t² = ${Q}: ${n} and −${n}.`, `The stone falls for ${n} seconds.`], ...probe(Q),
      fehler: [{ wert: -n, genau: true, text: `−${n} does solve the equation. But a time below 0 would be before you let go. The stone is not falling yet then.` }, { wert: Q, text: `${Q} is t². Which time t works?` }, { wert: Q / 2, text: `${HALB} ${Q}.` }, { wert: Math.sqrt(A), tol: .06, text: `You took the square root of ${A}. Divide by 5 first.` }] }; }
  const n = zwischen(art === "rein" ? 3 : 2, art === "rein" ? 12 : 9), Q = n * n, a = art === "rein" ? 1 : art === "mal" ? zwischen(2, 6) : zwischen(1, 5), c = art === "plus" ? (Math.random() < .5 ? zwischen(2, 20) : -zwischen(2, Math.min(20, a * Q - 1))) : 0, b = a * Q + c, l = `${vor(a)}x²${mit(c)}`, gl = `${l} = ${b}`;
  const z = [[l, String(b), c ? (c > 0 ? `− ${c}` : `+ ${-c}`) : a > 1 ? `: ${a}` : "√"]]; if (c && a > 1) z.push([`${a}x²`, String(a * Q), `: ${a}`]); if (c || a > 1) z.push(["x²", String(Q), "√"]); z.push(["x", "±" + n]);
  const wegC = `${c > 0 ? "Subtract" : "Add"} ${Math.abs(c)} on both sides: ${vor(a)}x² = ${a * Q}.`, wegA = `Divide both sides by ${a}: x² = ${Q}.`;
  const frueh = [{ wert: Math.sqrt(a * Q), tol: .06, text: `You took the square root before x² was by itself. Divide by ${a} first.` }, { wert: Math.sqrt(a * Q) / a, tol: .04, text: `You took the square root first and then divided by ${a}. It has to be the other way around.` }];
  return { soll: [n, -n], titel: gl, geg: "", frage: `Give all solutions of ${nw(gl)}.`, mal: da => da ? rechnung(svg, z) : rechnung(svg, [[l, String(b)]], { frage: "x = ?" }), ...probe(Q),
    ok: `x² = ${Q}, so x = ±${n}. That is because ${n} · ${n} = ${Q} and (−${n}) · (−${n}) = ${Q}.`, hilfen: [...(c ? [wegC] : []), ...(a > 1 ? [wegA] : []), `Which numbers give ${Q} when you multiply them by themselves? You can find one of them with √${Q}.`, `${n} · ${n} = ${Q} and (−${n}) · (−${n}) = ${Q}. So ${n} and −${n}.`],
    fehler: [{ wert: Q / 2, text: `${HALB} ${Q}.` }, { wert: Q, text: `${Q} is x². One step is still missing: the square root.` }, ...(a > 1 ? frueh : []), ...(c ? [{ wert: Math.sqrt(b), tol: .06, text: `You took the square root of ${b}. But there is still more than just x² on the left. First get x² by itself on one side.` }] : [])],
    erst: a > 1 || c ? { l: Q, hilfen: [...(c ? [wegC] : []), ...(a > 1 ? [wegA] : [])], ok: `x² = ${Q}.`, fehler: [{ wert: n, text: `${n} is already a number for x. First we only want x².` }, ...(a > 1 ? [{ wert: a * Q, text: `${a * Q} is ${a}x². You still have to divide by ${a}.` }, { wert: a * Q - a, text: `You subtracted ${a}. But ${a}x² means ${a} times x². Divide by ${a}.` }] : []), { wert: (b + c) / a, text: `Watch the sign: the opposite of ${c > 0 ? "plus" : "minus"} ${Math.abs(c)} is ${c > 0 ? "minus" : "plus"} ${Math.abs(c)}.` }], sonst: "Get x² by itself on one side." } : null };
}
function ueben() {
  const art = PLAN[nr] || UEBEN.naechste() || wuerfel(ARTEN), gefuehrt = nr < 2; let a; nr++;
  do a = neueAufgabe(art); while (letzte.includes(a.titel)); letzte[4] = a.titel;
  a.mal(false); $("s7").closest(".rahmen").classList.remove("klebt"); $("s7").setAttribute("aria-label", `${a.geg} ${a.frage.replace(/<[^>]+>/g, "")}`.trim()); $("ueb-gegeben").textContent = a.geg; $("ueb-gegeben").hidden = !a.geg; $("ueb-neu").classList.remove("haupt");
  const zaehlen = verraten => { a.mal(true);
    UEBEN.erledigt(art, { gefuehrt }); };
  const ziel = $("a-ueben"), fertigText = (v, stufe, n) => zaehlen(stufe >= n);
  if (a.eine) { offenJetzt = () => a.l; return zahlen(ziel, { frage: a.frage, soll: [a.l], mehrere: false, offen: true, ok: a.ok, hilfen: a.hilfen, fehler: sauber(a.fehler, [a.l]).map(f => ({ ...f, genau: true })), sonst: a.sonst, dann: (v, s) => fertigText(v, s, a.hilfen.length) }); }
  const lang = (schritt = "") => { const hilfen = schritt ? a.hilfen.slice(a.erst.hilfen.length) : a.hilfen;
    zahlen(ziel, { frage: schritt + a.frage, soll: a.soll, einheit: a.einheit, mehrere: a.soll.length > 1, offen: true, ok: a.ok, hilfen, fehler: sauber(a.fehler, a.soll), sonst: a.sonst, probe: a.probe, dann: (v, s) => fertigText(v, s, hilfen.length) }); };
  if (!gefuehrt || !a.erst) return lang();
  offenJetzt = () => a.erst.l;
  aufgabe(ziel, { frage: "Step 1 of 2: What is x²?", einheit: "", wert: a.erst.l, tol: .001, offen: true, ok: a.erst.ok, hilfen: a.erst.hilfen, fehler: sauber(a.erst.fehler, [a.erst.l]), sonst: a.erst.sonst,
    dann: () => { lang(`<span style="font-weight:400"><strong>Correct.</strong> ${a.erst.ok}</span><br>Step 2 of 2: `); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => offenJetzt();
for (const [i, frage] of [["e1", "Which line?"], ["e2", "x = ?"]]) rechnung($(i), ohne(G2[0]), { frage });
erwisch([["Add 8 to both sides: 2x² = 98", "This line is right. 90 + 8 = 98."], ["Then take the square root: 2x = √98 ≈ 9.9", null], ["Divide by 2: x ≈ 4.95", "Yes, 4.95 is wrong. But a line before this one is already wrong."], ["The second solution is x ≈ −4.95", "He did think of the second solution. The number is wrong because a line before it is already wrong."]],
  { richtig: { 2: "First divide by 2: x² = 49. Only then take the square root.", 3: "", 4: "" }, tipp: "When are you allowed to take the square root?", ok: "The left side is still 2 · x², so x² is not by itself. The square root of that is not 2x, because 2x · 2x would be 4x². He has to divide by 2 first." });
zahlen($("a-erwisch"), { frage: "Give all solutions of 2x² − 8 = 90.", soll: [7, -7], dann: () => bewegung($("e2"), 3200, zeilenweise($("e2"), G2), 6),
  ok: "2x² = 98, then divide by 2: x² = 49. Only now take the square root: x = ±7. Check: 2 · 49 − 8 = 90.",
  fehler: [{ wert: 4.95, tol: .06, text: "That is his result. Divide by 2 first. Take the square root only once x² is by itself." }, { wert: 9.9, tol: .05, text: "That is the square root of 98. But the left side is still 2x². Divide by 2 first." }, { wert: 24.5, text: HALB + " 49." }, { wert: 49, text: "49 is x². One step is still missing: the square root." }, { wert: 6.4, tol: .05, text: "You subtracted 8. The opposite of minus 8 is plus 8." }],
  sonst: "Get x² by itself:  first add 8, then divide by 2.", hilfen: ["Add 8 to both sides: 2x² = 98.", "Divide both sides by 2: x² = 49.", "7 · 7 = 49 and (−7) · (−7) = 49. So 7 and −7."] });
const NEU = "2x² − 3 = 29";
{ const w = wand($("g1")); w.mal({ zettel: NEU, haken: [], rolle: true }); stelle(w.p, STEHT, BODEN, -1);
zahlen($("a-zettel"), { frage: "At which spots do the hooks go? Give all of them.", soll: [4, -4],
  dann: () => { $("g1").setAttribute("aria-label", "The hammock hangs on the hooks at negative 4 and at 4."); bewegung($("g1"), 2400, t => w.mal({ zettel: NEU, haken: t < 300 ? [] : t < 900 ? [4] : [4, -4], rolle: t < 1500, matte: t < 1500 ? null : [4, -4] }), 90); },
  ok: "2x² = 32, then x² = 16. So x = ±4. A hook goes in both spots.",
  fehler: [{ wert: 8, text: HALB + " 16." }, { wert: 16, text: "16 is x². One step is still missing: the square root." }, { wert: 5.66, tol: .06, text: "You took the square root of 32. But the left side is still 2x². Divide by 2 first." }, { wert: 2.83, tol: .05, text: "You took the square root first and then divided by 2. It has to be the other way around." }, { wert: 3.61, tol: .05, text: "You subtracted 3. The opposite of minus 3 is plus 3." }, { wert: 5, text: "5 and −5 were for the old note. Solve the new equation." }],
  sonst: "Get x² by itself: first add 3, then divide by 2.", hilfen: ["Add 3 to both sides: 2x² = 32.", "Divide both sides by 2: x² = 16.", "4 · 4 = 16 and (−4) · (−4) = 16. So at 4 and at −4."] }); }
async function szeneEnde() {
  const svg = $("szene-ende").appendChild(el("svg", { role: "img", "aria-label": "The hammock hangs evenly between the hooks at negative 4 and at 4. Professor Thumb is lying in it. An orange butterfly is sitting on his knee." })), { p, mal } = wand(svg), b = $("blase-ende");
  const G = { zettel: NEU, haken: [4, -4], matte: [4, -4] }, knie = [320, HAKEN + tiefe(416) - HOCH - 52];
  const ende = () => { mal({ ...G, falter: [...knie, .8] }); b.textContent = "Professor Thumb: “Shh. The butterfly has hatched.”"; b.hidden = false; };
  profHaltung(p, "steht"); if (ruhig) { hinein(p, 4, 1); return ende(); }
  mal(G); stelle(p, STEHT, BODEN, -1); await warte(700); await zeit(1000, u => hinein(p, 4, u * u * (3 - 2 * u))); await warte(900);
  await zeit(2600, u => { const k = 1 - u; mal({ ...G, falter: [knie[0] + 250 * k + 26 * Math.sin(u * 12) * k, knie[1] - 20 * k + 34 * Math.sin(u * 15) * k, .3 + .7 * Math.abs(Math.sin(u * 32))] }); }); ende();
}
beimZeigen.ende = einmal(szeneEnde);
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode, t = n.data.replace(/ ([=≈·:+−]) (?=\S)/g, "\u00a0$1\u00a0"); if (t !== n.data) n.data = t; } };
document.querySelectorAll("main p, main h1, main h2").forEach(fest);
{ const o = new MutationObserver(l => new Set(l.map(m => m.target)).forEach(fest)); document.querySelectorAll('main [id^="a-"], .meldung, .blase, #ueb-gegeben').forEach(e => o.observe(e, { childList: true, subtree: true })); }
nachHilfe("a-plus", { seite: "links" });
nachAntwort("a-minus", { satz: "“No real solution. Then I don’t need a hook here either.”" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“And I already drilled two holes for the hooks.”" });
starten();

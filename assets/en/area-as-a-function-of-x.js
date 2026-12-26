/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const FD = "var(--klein)", FW = "var(--z)", FF = "var(--gross)", TL = "var(--leise)", TX = "var(--text)", TON = { [FD]: "t-klein", [FW]: "t-z", [FF]: "t-gross" };
const neuBild = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: Math.max(b, 0), height: Math.max(h, 0), ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92);
const zeitSpanne = (ms, alt, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const FEST = "\u00a0", festMachen = t => t.replace(/\([^()]{1,14}\)/g, k => k.replace(/ /g, FEST)).replace(/([+−·:=≠]) (?=[\dx(−?½])/g, "$1" + FEST).replace(/([\dx²)½]) (?=[+−·])/g, "$1" + FEST).replace(/([\dx]) (?=[cd]?m\b)/g, "$1" + FEST).replace(/(^|[\s(„])([a-zA-Z]) (?==\s)/g, "$1$2" + FEST).replace(/([\][]\d+); (?=[\d,]+[\][])/g, "$1;" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));
function liesTerm(text) {
  let s = gemischtAlsKomma(text).toLowerCase().split("=").pop().replace(/\s/g, "").replace(/[−–—]/g, "-").replace(/[·*×∙•]/g, "*").replace(/²/g, "^2").replace(/,/g, ".").replace(/[cd]?m(\^2|2)?$/, "").replace(/(\d)½/g, "$1.5").replace(/½/g, "0.5").replace(/:/g, "/");
  if (!s || !/^[-+*/^().\dx]+$/.test(s) || /x\d/.test(s)) return null;
  let i = 0, roh = /[()]/.test(s) || /[-+][-+]/.test(s), kaputt = false;
  const plus = (a, b, v = 1) => [0, 1, 2].map(n => a[n] + v * b[n]), art = k => k.filter(v => v).length;
  const mal = (a, b) => { const r = [0, 0, 0, 0, 0]; a.forEach((v, n) => b.forEach((w, m) => { r[n + m] += v * w; })); if (r[3] || r[4]) kaputt = true; return r.slice(0, 3); };
  const faktor = () => {
    if (s[i] === "(") { i++; const k = summe(); if (s[i] !== ")") kaputt = true; i++; return { k, x: 0, z: 1 }; }
    if (s[i] === "x") { i++; if (s[i] === "^") { if (s[i + 1] !== "2") kaputt = true; i += 2; return { k: [0, 0, 1], x: 1, z: 0 }; } return { k: [0, 1, 0], x: 1, z: 0 }; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) { kaputt = true; i++; return { k: [0, 0, 0], x: 0, z: 0 }; }
    i += m[0].length; if (s[i] === "^") kaputt = true; return { k: [+m[0], 0, 0], x: 0, z: 1 };
  };
  const vorzeichen = () => { let v = 1; while (s[i] === "-" || s[i] === "+") { if (s[i] === "-") v = -v; i++; } return v; };
  const produkt = () => {
    const v = vorzeichen(); let f = faktor(), k = f.k, x = f.x, z = f.z;
    while (i < s.length && !kaputt && s[i] !== "+" && s[i] !== "-" && s[i] !== ")") { const durch = s[i] === "/"; if (durch || s[i] === "*") { i++; if (/[-+)]/.test(s[i] ?? ")")) { kaputt = true; break; } } f = faktor(); x += f.x; z += f.z;
      if (durch) { if (!f.k[0] || f.k[1] || f.k[2]) { kaputt = true; break; } k = k.map(n => n / f.k[0]); roh = true; } else k = mal(k, f.k); }
    if (x > 1 || z > 1) roh = true; return k.map(n => n * v);
  };
  const summe = () => { let k = produkt(), n = 1; while (i < s.length && !kaputt && s[i] !== ")") { k = plus(k, produkt()); n++; } if (n > Math.max(1, art(k))) roh = true; return k; };
  const k = summe(); return kaputt || i < s.length ? null : { k, roh };
}
const gleich = (a, b) => a.every((v, n) => Math.abs(v - b[n]) < 1e-9);
const wertVon = t => liesTerm(String(t)).k;
const glied = (n, p) => (p && Math.abs(n) === 1 ? "" : zahl(Math.abs(n))) + ["", "x", "x²"][p];
const term = k => [2, 1, 0].filter(p => k[p]).map((p, i) => (k[p] < 0 ? (i ? " − " : "−") : i ? " + " : "") + glied(k[p], p)).join("") || "0";
const pm = n => (n < 0 ? "− " : "+ ") + zahl(Math.abs(n));
const summe = k => [0, 1, 2].filter(p => k[p]).map((p, i) => (k[p] < 0 ? (i ? " − " : "−") : i ? " + " : "") + glied(k[p], p)).join("");
function allgemein(k, soll) {
  const da = [2, 1, 0].filter(p => soll[p]), nur = da.length === 1 ? da[0] : -1, b = k.map(Math.abs), s = soll.map(Math.abs);
  if (nur === 1 && gleich(k, [soll[1], 0, 0])) return "The number is right. Only the x after it is missing.";
  if (nur === 2 && gleich(k, [0, soll[2], 0])) return "Almost. x · x is x², not x.";
  if (nur === 0 && gleich(k, [0, soll[0], 0])) return "The number is right. But there is no x in this one.";
  if (gleich(b, s)) { const f = da.filter(p => k[p] !== soll[p]); return f.length === 1 ? `Almost. Check the sign of ${glied(soll[f[0]], f[0])} again.` : "Almost. Check the signs again."; }
  if (soll[0] && soll[1] && !k[0] && !k[2] && !soll[2] && (b[1] === Math.abs(soll[0] + soll[1]) || b[1] === s[0] + s[1])) return "You added x terms and plain numbers together. Keep those separate.";
  const f = da.filter(p => !k[p]); if (da.length > 1 && f.length === 1 && [0, 1, 2].every(p => p === f[0] || k[p] === soll[p])) return "What you have is right. But one term is still missing.";
  return null;
}
let probeTerm = null;
const KENNZAHL = 918273;
function termFrage(ziel, s, { letzt, ende, faktor, frage, fertig }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe term"><div class="tasten" role="group" aria-label="Insert symbols"></div><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your answer">\n    <button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, feld = box.querySelector("input"), aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), soll = wertVon(s.term), alle = ende && wertVon(ende), hilfen = s.hilfen;
  const quadrat = /²/.test(s.term); if (s.zahl) box.querySelector(".tasten").hidden = true;
  for (const [z, n] of [["x", "x"], ...(quadrat ? [["x²", "x squared"]] : []), ["+", "plus"], ["−", "minus"], ...(s.klammern ? [["(", "open parenthesis"], [")", "close parenthesis"], ["·", "times"]] : [])]) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = z; b.setAttribute("aria-label", n);
    b.onpointerdown = e => { if (document.activeElement === feld) e.preventDefault(); };
    b.onclick = () => { if (feld.readOnly) return; const a = feld.selectionStart ?? feld.value.length, e = feld.selectionEnd ?? a; feld.setRangeText(z, a, e, "end"); feld.focus({ preventScroll: true }); };
    box.querySelector(".tasten").append(b);
  }
  let versuche = 0, stufe = 0, zu = false;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (probeTerm !== null && feld.value === String(KENNZAHL)) { feld.value = probeTerm; probeTerm = null; }
    const ganz = faktor && feld.value.replace(/\s/g, "").match(/(\d+)[·*×]?\((.+)\)$/), innen = ganz && ganz[1] === faktor && liesTerm(ganz[2]), gut = innen && !innen.roh && gleich(innen.k, alle), t = gut ? (letzt ? innen : { k: alle, roh: false }) : liesTerm(faktor ? feld.value.trim().replace(/^\(([^()]*)\)$/, "$1") : feld.value);
    if (!t) return zeig(`<p>${/x\s*\d/i.test(feld.value) ? (quadrat ? "Do you mean x²? Then use the x² key. " : "") + "A number that multiplies x goes in front of the x, for example 7x." : /^\s*$/.test(feld.value) ? "Type your answer first." + (s.zahl ? "" : " The keys above the box can help you.") : "I can’t read that. " + (s.zahl ? "We need a number." : `Write it like this, for example: ${quadrat ? "20 + 3x − x²" : "7x + 4"}.`)}</p>`, "hinweis");
    const frueh = !letzt && (faktor ? gut : alle && gleich(t.k, alle) && (!gleich(t.k, soll) || !t.roh));
    const ganzAmEnde = letzt && !faktor && alle && gleich(t.k, alle);
    if (gleich(t.k, soll) || frueh || ganzAmEnde) {
      if (t.roh && !s.klammern && !s.roh) return zeig(`<p>${/[(]/.test(feld.value) ? "The value is right. Now write it without parentheses." : s.lang || "The value is right. Now combine it as far as you can."}</p>`, "hinweis");
      zu = true; feld.readOnly = true; box.classList.add("geloest"); for (const b of [h, box.querySelector(".haupt"), box.querySelector(".tasten")]) b.hidden = true;
      if (letzt || frueh) zeig(`<p><strong>${frueh ? "Correct, that is already the final result." : "Correct."}</strong> ${frueh ? "" : s.ok}</p>`, "ok");
      return fertig(aus, stufe, frueh);
    }
    versuche++;
    const f = (s.fehler || []).find(x => gleich(wertVon(x[0]), t.k)); let r = `<p>${f ? f[1] : allgemein(t.k, soll) || (typeof s.sonst === "function" ? s.sonst(t.k) : s.sonst)}</p>`;
    if (versuche >= 2) { mehr(); r += "<p><strong>Let’s go through it together:</strong></p>" + hilfeText(); }
    zeig(r, "hinweis"); feld.select();
  };
}
function folge(ziel, schritte, { zeig = () => {}, ende = null, faktor = "", offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Step ${i + 1} of ${n}</span>` : "") + s.frage;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (frueh) aus.querySelector("p").insertAdjacentHTML("beforeend", schritte[n - 1].ok); if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      los(i + 1, s.ok); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, letzt, fertig });
    if (s.wert !== undefined) { aufgabe(ziel, { einheit: "", tol: .004, ...s, frage, offen: true, dann: (v, h) => fertig(ziel.querySelector(".antwort"), h) }); ziel.querySelector("input")?.setAttribute("aria-label", "Your answer"); return; }
    termFrage(ziel, s, { letzt, ende: ende === false ? null : ende || schritte[n - 1].term, faktor, frage, fertig });
  };
  los(0);
}
function wahl(ziel, { frage, antworten, letzt, fertig }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); }
    };
  });
}
function mass(add, p, q, t, { f = TL, ueber = false, rechts = false, px = 34, deckt = 1 } = {}) {
  if (!t?.trim()) return null; const w = p[1] === q[1], s = { stroke: f, "stroke-width": 3.5, opacity: deckt };
  add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s));
  const e = add(gr(schrift(w ? [(p[0] + q[0]) / 2, p[1] + (ueber ? -ueber : 30)] : [p[0] + (rechts ? 16 : -16), (p[1] + q[1]) / 2], t, t === "?" ? "t-z" : TON[f] || "", w ? "middle" : rechts ? "start" : "end"), t === "?" ? 44 : px)); e.setAttribute("opacity", deckt); return e;
}
function richtung(add, p, q, f) { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], b = [q[0] - 20 * e[0], q[1] - 20 * e[1]]; if (l > 22) add(linie(p, b, { stroke: f, "stroke-width": 7, "stroke-linecap": "butt" })); add(el("polygon", { points: punkte([q, [b[0] - 12 * e[1], b[1] + 12 * e[0]], [b[0] + 12 * e[1], b[1] - 12 * e[0]]]), fill: f })); }
const stift = document.createElement("canvas").getContext("2d"), breit = (t, px) => { stift.font = `600 ${px}px system-ui, sans-serif`; return stift.measureText(t).width; };
const LEER = { fill: "none", stroke: FW, "stroke-width": 3, "stroke-dasharray": "9 7" };
function rechteck(svg, { a, b, x, p = 1, q = 1, xm = x, t = {}, X = 236, hmax = 210, bmax = 460, oben = 22, ecken = null, note = "" }) {
  if (ecken) { oben = 40; bmax = Math.min(bmax, 415); }
  const E = Math.min(hmax / b, bmax / (a + p * xm)), B = oben + b * E, h = Math.max(b - q * x, 0) * E, W = a * E, D = p * x * E, z1 = t.a || t.dx, add = neuBild(svg, B + (z1 ? 68 : 8) + (t.lang ? 64 : 0) + (ecken ? 34 : 0) + (note ? 40 : 0)), u = B + 18, l = X - (ecken ? 58 : 18);
  if (x) add(kasten(X, B - b * E, W, q * x * E, { ...LEER, fill: FW, "fill-opacity": .13 }));
  add(kasten(X, B - h, W, h, { fill: FF, "fill-opacity": .16 })); if (x && p) add(kasten(X + W, B - h, D, h, { fill: FD, "fill-opacity": .28 }));
  add(el("path", { d: `M${X + W} ${B - h}H${X}V${B}H${X + W}${x && p ? "" : "Z"}`, fill: "none", stroke: FF, "stroke-width": 4 }));
  if (x && p) { const o = { fill: "none", stroke: FD, "stroke-width": 4 }, frei = t.innen && h > 30 ? Math.min(24, h * .42) : 0; add(el("path", { d: `M${X + W} ${B - h}H${X + W + D}V${B}H${X + W}`, ...o })); add(el("path", { d: frei ? `M${X + W} ${B - h}V${B - h / 2 - frei}M${X + W} ${B - h / 2 + frei}V${B}` : `M${X + W} ${B - h}V${B}`, ...o })); }
  const u1 = ecken ? B + 48 : u;
  mass(add, [X + 1, u1], [X + W - 1, u1], t.a); if (x && p) mass(add, [X + W + 1, u1], [X + W + D - 1, u1], t.dx, { f: FD });
  if (t.lang) mass(add, [X, u1 + (z1 ? 64 : 0)], [X + W + D, u1 + (z1 ? 64 : 0)], t.lang);
  if (h) mass(add, [l, B - h + 1], [l, B - 1], t.hoch); if (x) mass(add, [l, B - b * E + 1], [l, B - h - 1], t.wx, { f: FW });
  if (t.b) mass(add, [t.hoch || t.wx ? l - 142 : l, B - b * E], [t.hoch || t.wx ? l - 142 : l, B], t.b);
  if (t.innen && h > 30) add(gr(schrift([X + (W + D) / 2, B - h / 2], t.innen, t.innen === "?" ? "t-z" : "t-gross"), Math.min(38, (W + D - 16) / breit(t.innen, 100) * 100, h * .8)));
  if (ecken) for (const [n, i, j, dx, dy] of [["A", 0, 0, -22, 22], ["B", 1, 0, 22, 22], ["C", 1, 1, 24, -6], ["D", 0, 1, -24, -6]]) add(gr(schrift([X + i * (W + D) + dx, B - j * h + dy], n), 34));
  if (note) add(gr(schrift([360, B + (z1 ? 92 : 30)], note), 27));
  return { add, X, B, E, W, D, h };
}
function dreieck(svg, { g, h, x, xm = x, t = {}, spitze = .42 }) {
  const E = Math.min(200 / h, 440 / (g + 2 * xm)), B = 34 + h * E, M = 420, L = M - g * E / 2, R = M + g * E / 2, d = x * E, S = L + g * E * spitze, H = Math.max(h - x, 0) * E, add = neuBild(svg, B + 68 + (t.ges ? 64 : 0)), u = B + 18;
  add(el("polygon", { points: punkte([[L, B], [R, B], [S, B - h * E]]), ...LEER, stroke: TL }));
  add(el("polygon", { points: punkte([[L - d, B], [R + d, B], [S, B - H]]), fill: FF, "fill-opacity": .16, stroke: FF, "stroke-width": 4, "stroke-linejoin": "round" }));
  add(linie([S, B], [S, B - H], { stroke: FF, "stroke-width": 4, "stroke-dasharray": "3 9" })); add(el("path", { d: `M${S + 18} ${B}V${B - 18}H${S}`, fill: "none", stroke: TX, "stroke-width": 2.5 }));
  if (x) { add(linie([S, B - H], [S, B - h * E], { stroke: FW, "stroke-width": 6, "stroke-dasharray": "9 7", "stroke-linecap": "butt" })); for (const [p, q] of [[L - d, L], [R, R + d]]) add(linie([p, B], [q, B], { stroke: FD, "stroke-width": 9, "stroke-linecap": "butt" })); }
  mass(add, [L + 1, u], [R - 1, u], t.g); if (x) { mass(add, [L - d, u], [L - 1, u], t.dx, { f: FD }); mass(add, [R + 1, u], [R + d, u], t.dx, { f: FD }); }
  if (t.ges) mass(add, [L - d, u + 64], [R + d, u + 64], t.ges);
  const l = M - (g / 2 + xm) * E - 26; if (H) mass(add, [l, B - H + 1], [l, B], t.hoch); if (x) mass(add, [l, B - h * E], [l, B - H - 1], t.wx, { f: FW }); if (t.h) mass(add, [x ? l - 116 : l, B - h * E], [x ? l - 116 : l, B], t.h);
  if (t.innen) add(gr(schrift([S + 46, B - H * .3], t.innen, "t-gross", "start"), 32));
}
function raute(svg, { e, f, x, xm = x, t = {}, rahmen = false }) {
  const E = Math.min(400 / e, 270 / (f + 2 * xm)), My = 18 + (f / 2 + xm) * E, M = 440, a = e / 2 * E, c = f / 2 * E, d = x * E, u = My + (f / 2 + xm) * E + 20, add = neuBild(svg, u + 52 + (t.eges ? 64 : 0));
  if (rahmen) add(kasten(M - a + d, My - c - d, 2 * (a - d), 2 * (c + d), { fill: "none", stroke: TL, "stroke-width": 2.5, "stroke-dasharray": "6 7" }));
  if (x) add(el("polygon", { points: punkte([[M - a, My], [M, My - c], [M + a, My], [M, My + c]]), ...LEER, stroke: TL }));
  add(el("polygon", { points: punkte([[M - a + d, My], [M, My - c - d], [M + a - d, My], [M, My + c + d]]), fill: FF, "fill-opacity": .16, stroke: FF, "stroke-width": 4, "stroke-linejoin": "round" }));
  const s = { stroke: TX, "stroke-width": 3 }; add(linie([M - a + d, My], [M + a - d, My], s)); add(linie([M, My - c], [M, My + c], s));
  if (x > .3) { for (const v of [-1, 1]) { add(linie([M + v * a, My], [M + v * (a - d), My], { stroke: FW, "stroke-width": 6, "stroke-dasharray": "9 7", "stroke-linecap": "butt" })); add(linie([M, My + v * c], [M, My + v * (c + d)], { stroke: FD, "stroke-width": 8, "stroke-linecap": "butt" })); richtung(add, [M + v * (a - d + 1), My], [M + v * (a - d), My], FW); richtung(add, [M, My + v * (c + d - 1)], [M, My + v * (c + d)], FD); } }
  mass(add, [M - a + d + 1, u], [M + a - d - 1, u], t.e); if (x) for (const v of [-1, 1]) mass(add, [M + v * a, u], [M + v * (a - d), u], t.wx, { f: FW });
  if (t.eges) mass(add, [M - a, u + 64], [M + a, u + 64], t.eges);
  const l = M - a - 24; mass(add, [l, My - c + 1], [l, My + c - 1], t.f); if (x) for (const v of [-1, 1]) mass(add, [l, My + v * c], [l, My + v * (c + d)], t.dx, { f: FD }); if (t.fges) mass(add, [l - 96, My - c - d], [l - 96, My + c + d], t.fges);
}
function terme(svg, zeilen, { neu = zeilen.length, t = 1e6, px = 48 } = {}) {
  const add = neuBild(svg, zeilen.length * 76 + 20), p = Math.min(px, ...zeilen.map(z => 680 / breit(z, 100) * 100));
  zeilen.forEach((z, i) => { const e = add(gr(schrift([360, 50 + i * 76], z), p)); if (i >= neu) e.setAttribute("opacity", weich(t, 200 + (i - neu) * 900, 600)); });
}
function regler(ziel, { min = 0, max, wert, name = "x", zeile, zeichne, svg }) {
  ziel.innerHTML = `<div class="zieh"><label class="regler"><span></span><input type="range" min="${min}" max="${max}" step="1" value="${wert}"></label><dl></dl></div>`;
  const r = ziel.querySelector("input"), los = echt => {
    const x = +r.value; ziel.querySelector("span").textContent = `${name} = ${x}`; r.setAttribute("aria-valuetext", `${name} equals ${x}`);
    ziel.querySelector("dl").innerHTML = zeile(x).map(([n, w, e], i, l) => `<dt${i === l.length - 1 ? ' class="stark"' : ""}>${n}</dt><dd>${w}</dd><dd>${e}</dd>`).join("");
    if (echt) { stopp(svg); svg.closest(".rahmen").querySelector(".ecke")?.remove(); } zeichne(x, echt); };
  r.oninput = () => los(true); los(false); return r;
}
const NOTIZ = A => `Blue + orange = ${A} cm². Not to scale.`;
const stopp = svg => laeufe.set(svg, (laeufe.get(svg) || 0) + 1);
const BX = 212, BY = 76, DM = 15, PLATZ = 760, STOFF = "#7fa9d6", NEU = "#efb27c";
const socken = g => { g.querySelectorAll(".bein1 path:last-child,.bein2 path:last-child").forEach((p, n) => p.setAttribute("stroke", ["#d6402b", "#2f9c57"][n])); };
function bett(svg, { laenge = 14, breite = 10, alt = 14, extra = [], gesicht = "verlegen", wackel = 0, lang = "", breitT = "", dazu = "", weg = "", innen = "", ziel = 0, umriss = true, vorher = false, hoehe = 350 }) {
  const add = neuBild(svg, hoehe, PLATZ), L = laenge * DM, H = breite * DM; svg.classList.add("hell");
  add(kasten(0, 0, PLATZ, hoehe, { fill: "#f1e8d8" })); for (let y = 58; y < hoehe; y += 58) add(linie([0, y], [PLATZ, y], { stroke: "#e2d5bd", "stroke-width": 2 }));
  add(kasten(2, BY - 32, 598, 206, { rx: 12, fill: "#a8743f", stroke: "#6b4720", "stroke-width": 3 })); add(kasten(14, BY - 22, 574, 186, { rx: 8, fill: "#fffdf6", stroke: "#cdbfa6", "stroke-width": 2 })); add(kasten(24, BY - 12, 150, 142, { rx: 20, fill: "#e6edf6", stroke: "#b8c4d4", "stroke-width": 2 }));
  if (!document.body.classList.contains("ohne-prof")) { const g = add(el("g", { class: "prof-liegt", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${BX + 264} ${BY + 56}) rotate(-90) scale(3)` })); g.innerHTML = profBild(["steht", { gesicht, bein1: [2 + wackel, 2 + wackel, wackel * 2], bein2: [-2 + wackel, -2 + wackel, wackel * 2] }]); socken(g); }
  if (umriss && (laenge !== 14 || breite !== 10)) add(kasten(BX, BY, 14 * DM, 10 * DM, { ...LEER, stroke: FW }));
  if (H > 0) {
    const al = Math.min(alt, laenge) * DM, st = { stroke: "#24476e", "stroke-width": 3 };
    add(kasten(BX, BY, al, H, { fill: STOFF, ...st })); for (let i = 1; i < al / 30; i++) add(linie([BX + i * 30, BY + 2], [BX + i * 30, BY + H - 2], { stroke: "#a9c8e8", "stroke-width": 4, "stroke-linecap": "butt" }));
    if (laenge > alt) { add(kasten(BX + al, BY, L - al, H, { fill: NEU, stroke: "#8a4a12", "stroke-width": 3 })); add(linie([BX + al, BY + 3], [BX + al, BY + H - 3], { stroke: "#fff", "stroke-width": 4, "stroke-dasharray": "7 8", "stroke-linecap": "butt" })); }
  }
  for (const [x, y, b, h, w, f, text] of extra) { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w})` })); g.append(kasten(-b * DM / 2, -h * DM / 2, b * DM, h * DM, { fill: f, stroke: "#5c3a12", "stroke-width": 3 })); if (text) add(gr(schrift([x, y], text), 30)); }
  if (ziel) { add(linie([BX + ziel * DM, BY - 26], [BX + ziel * DM, BY + 178], { stroke: FD, "stroke-width": 4, "stroke-dasharray": "9 7" })); mass(add, [BX, BY + 192], [BX + ziel * DM, BY + 192], `goal: ${ziel} dm`, { f: FD }); }
  if (lang) mass(add, [BX, BY + 192], [BX + L, BY + 192], lang);
  if (breitT) { for (const y of [BY, BY + H]) add(linie([BX + L + 6, y], [612, y], { stroke: TL, "stroke-width": 2, "stroke-dasharray": "4 7" })); mass(add, [622, BY], [622, BY + H], breitT, { rechts: true }); }
  if (dazu) mass(add, [BX + 14 * DM, BY - 14], [BX + L, BY - 14], dazu, { f: FD, ueber: BY - 36 });
  if (weg) { add(linie([BX + 14 * DM + 4, BY + 150], [612, BY + 150], { stroke: FW, "stroke-width": 2, "stroke-dasharray": "4 7" })); mass(add, [622, BY + H], [622, BY + 150], weg, { f: FW, rechts: true });  }
  if (vorher) add(gr(schrift([18, 312], "before: 14 dm by 10 dm", "", "start"), 27));
  if (innen && H > 34) add(gr(schrift([BX + L / 2, BY + H / 2], innen), Math.min(36, H * .7)));
  return add;
}
function schneiden(svg, t, mehr = {}, zahlen = false) {
  const u1 = weich(t, 200, 700), u2 = weich(t, 1100, 1000), u3 = weich(t, 2500, 900), y = BY + 8 * DM + 34 * u1, stueck = misch([BX + 11 * DM, y, 0], [BX + 16 * DM, BY + 3 * DM, 90], u2), rest = misch([BX + 4 * DM, y, 0], zahlen ? [96, 292, -6] : [96, 420, -30], u3), da = u2 === 1;
  return bett(svg, { laenge: da ? 18 : 14, breite: 6, extra: [...(da ? [] : [[stueck[0], stueck[1], 6, 4, stueck[2], u2 > 0 ? NEU : STOFF, ""]]), [...rest.slice(0, 2), 8, 4, rest[2], STOFF, zahlen && u3 === 1 ? "32 dm²" : ""]], innen: zahlen && u3 === 1 ? "108 dm²" : "", ...mehr });
}
const FILMTEXT = "Professor Thumb lies on a cot in the yard, seen from above. His blanket is 14 decimeters long and 10 decimeters wide, and his feet stick out. In his thought bubble the blanket is 4 longer and 4 narrower, and below it says: same size. He cuts a strip off the side. He sews one part of it onto the foot end, and the dachshund sleeps under the rest. Now his feet are warm and his arms are cold. A card shows: “This blanket is the same size” is false. “This blanket is smaller” is true, because the piece by the dog is missing. At the end the blanket is 18 decimeters long and 6 decimeters wide, with a question mark next to it.";
{ const svg = $("b-decke-1"), LOS = "Multiply length times width.";
const zeig = i => i === 0 ? bett(svg, { lang: "14 dm", breitT: "10 dm", innen: "?" }) : i === 1 ? bett(svg, { laenge: 18, breite: 6, dazu: "+4 dm", weg: "−4 dm", vorher: true, innen: "?" }) : spiel(svg, 3900, t => schneiden(svg, t, t > 3500 ? { lang: "18 dm", breitT: "6 dm" } : {}, true));
beimZeigen["decke-1"] = einmal(filmBuehne($("decke-1"), szeneFilm("abhaengigkeit-1", FILMTEXT)));
folge($("a-decke-1"), [
  { frage: "What was the area of the blanket at the start?", einheit: "dm²", wert: 140, ok: "14 · 10 = 140 dm².", fehler: [{ wert: 48, text: "That is the perimeter, the distance around. We want the area: length times width." }, { wert: 24, text: "You added. Area is length times width." }], sonst: LOS, hilfen: ["The blanket was 14 dm long and 10 dm wide.", "14 · 10 = 140."] },
  { frage: "Now it is 4 dm longer and 4 dm narrower. What is its area now?", einheit: "dm²", wert: 108, ok: "18 · 6 = 108 dm². That is 32 dm² less. The picture shows where it went: Only part of the long strip fits at the foot end. The rest is lying on the floor.<br>Added together, nothing changed: 14 + 10 = 24 and 18 + 6 = 24. But for area you multiply. That is why “4 more, 4 less, so the same size” is not true here.",
    fehler: [{ wert: 140, text: "That is what the professor thought, too. Check it: How long is the blanket now? How wide?" }, { wert: 180, text: "The length is right. But the blanket also got narrower." }, { wert: 84, text: "The width is right. But the blanket also got longer." }, { wert: 252, text: "You added 4 both times. But 4 dm are gone from the side." }, { wert: 24, text: "You added. Area is length times width." }, { wert: 48, text: "That is the perimeter, the distance around. We want the area." }],
    sonst: "First find the new length and the new width.", hilfen: ["New length: 14 + 4 = 18 dm.", "New width: 10 − 4 = 6 dm.", "18 · 6 = 108."] }], { zeig });
}
const deckeWerte = x => [["Length", `14 + ${x} =`, `${14 + x} dm`], ["Width", `10 − ${x} =`, `${10 - x} dm`], ["Area", `${14 + x} · ${10 - x} =`, `${(14 + x) * (10 - x)} dm²`]];
{ const svg = $("b-regler"), zeig = x => bett(svg, { laenge: 14 + x, breite: 10 - x, lang: x < 10 ? `${14 + x} dm` : "", breitT: `${10 - x} dm`, gesicht: x < 3 ? "verlegen" : x < 7 ? "freundlich" : "erschrocken", hoehe: 320 });
const r = regler($("r-regler"), { max: 10, wert: 1, zeile: deckeWerte, zeichne: zeig, svg });
folge($("a-regler"), [{ frage: "The blanket should still have an area of 80 dm². For which x is that true?", einheit: "", wert: 6, ok: "At x = 6 the blanket is 20 dm long and 4 dm wide: 20 · 4 = 80. x is the number that changes. Length, width and area change with it.", fehler: [{ wert: 80, text: "80 is the area. We want the x shown above the slider." }, { wert: 20, text: "20 is the length. We want the x shown above the slider." }, { wert: 4, text: "4 is the width. We want the x shown above the slider." }], sonst: "Drag the slider until the area below reads 80 dm². Then read off x.", hilfen: ["Drag the slider slowly to the right. Watch the “Area” row.", "At x = 5 it is 95 dm², and at x = 7 only 63 dm².", "At x = 6 it is exactly 80 dm²."] }], { zeig: i => { if (i) { r.value = 6; r.oninput(); } } }); }
{ const svg = $("b-seiten"), D = { a: 14, b: 10, xm: 8 }, z = (l, h, x = "x") => rechteck(svg, { ...D, x: 5, t: { a: "14", dx: x, wx: x, b: "10", lang: l, hoch: h } });
folge($("a-seiten"), [
  { frage: "How long is the blanket at x = 5?", einheit: "dm", wert: 19, ok: "14 + 5 = 19.", fehler: [{ wert: 9, text: "The blanket gets longer, not shorter." }, { wert: 5, text: "5 dm are added. How long is it then altogether?" }, { wert: 70, text: "5 dm are added. That is plus, not times." }], sonst: "At the start it is 14 dm long. Then 5 dm are added.", hilfen: ["At the start it is 14 dm long. 5 dm are added.", "14 + 5 = 19."] },
  { frage: "Now for any x: How long is the blanket? Write it with x.", term: "14+x", klammern: false, ok: "New length: 14 + x. You can’t combine it any further until you know x.", fehler: [["14x", "14x means 14 times x. But x dm are added, so it is plus."], ["14-x", "The blanket gets longer. So you add x."], ["18", "That is only true for x = 4. Write x instead of a number."], ["19", "That is only true for x = 5. Write x instead of the 5."], ["x", "Only the new piece is x long. There are still 14 dm before it."], ["10+x", "10 dm is the width. This question is about the length."]], sonst: "At x = 5 it was 14 + 5. What do you write when the number is called x?", hilfen: ["At x = 5 you worked out 14 + 5.", "Instead of 5, write x: 14 + x."] },
  { frage: "And how wide is the blanket? Write it with x.", term: "10-x", ok: "New width: 10 − x. The picture shows that both expressions work for every x.", fehler: [["10+x", "A strip is cut off the side. So x is taken away."], ["x-10", "x − 10 is backwards: You start with 10 dm, and x dm are taken away."], ["10x", "10x means 10 times x. Here x is taken away."], ["14-x", "14 dm is the length. This question is about the width."], ["5", "That is only true for x = 5. Write x instead of the 5."], ["6", "That is only true for x = 4. Write x instead of a number."], ["x", "x dm are taken off. We want what is left."]], sonst: "You start with 10 dm. x dm are taken away.", hilfen: ["You start with 10 dm.", "x dm are taken away: 10 − x."] }],
  { ende: false, zeig: i => i < 1 ? z("?", "", "x = 5") : i === 1 ? z("?") : i === 2 ? z("14 + x", "?") : spiel(svg, 4600, t => rechteck(svg, { ...D, x: 5 + 2.9 * Math.sin(weich(t, 300, 4000) * 2 * Math.PI), t: { a: "14", dx: "x", wx: "x", b: "10", lang: "14 + x", hoch: "10 − x" } })) }); }
{ const svg = $("b-grenze"), z = (x, h = "10 − x") => rechteck(svg, { a: 14, b: 10, x, xm: 10, t: { lang: "14 + x", hoch: h, wx: x < 9.6 ? "x" : "", b: "10" } });
folge($("a-grenze"), [
  { frage: "For which x is the blanket 0 dm wide?", einheit: "", wert: 10, ok: "10 − 10 = 0. Then nothing is left.", fehler: [{ wert: 0, text: "At x = 0 nothing has been cut off yet. The blanket is 10 dm wide then." }, { wert: 14, text: "14 dm is the length. This is about the width, 10 − x." }, { wert: 3, text: "The blanket is 3 dm wide at x = 7. We want the x that gives 0." }], sonst: "How much do you have to take away from 10 so that nothing is left?", hilfen: ["The width is 10 − x. It should be 0.", "10 − 10 = 0, so x = 10."] },
  { frage: "The professor puts in x = 12. What does he get for the width 10 − x?", einheit: "dm", wert: -2, ok: "10 − 12 = −2. There is no such width. So x has to be less than 10.", fehler: [{ wert: 2, text: "Watch the order: 10 − 12, not 12 − 10." }, { wert: 22, text: "You added. It is 10 − x." }, { wert: 26, text: "That would be the length 14 + 12. The question asks for the width." }], sonst: "Put 12 in for x: 10 − 12.", hilfen: ["10 − 12 goes below zero.", "10 − 12 = −2."] }],
  { zeig: i => i === 0 ? z(7) : i === 1 ? spiel(svg, 2200, t => z(7 + 3 * weich(t, 300, 1600))) : 0 }); }
function strahl(svg, { von, bis, a, b, marken = [], t = 1e6 }) {
  const add = neuBild(svg, 170), X = n => 40 + (n - von) * 630 / (bis - von), y = 90; add(linie([18, y], [690, y], { stroke: TX, "stroke-width": 3 })); add(el("path", { d: `M704 ${y}l-18 -9v18z`, fill: TX }));
  for (let i = von; i <= bis; i++) { add(linie([X(i), y - 8], [X(i), y + 8], { stroke: TX, "stroke-width": 3 })); if (i === a || i === b || i === 5) add(gr(schrift([X(i), y + 38], i + ""), 34)); }
  add(linie([X(a) + 11, y], [X(b) - 11, y], { stroke: FF, "stroke-width": 11, "stroke-linecap": "butt" })); for (const q of [a, b]) add(el("circle", { cx: X(q), cy: y, r: 11, fill: "var(--papier)", stroke: FF, "stroke-width": 5 }));
  for (const [z, gut] of marken) { const f = gut ? "var(--gut)" : FW, i = add(gr(schrift([X(z), y - 46], gut ? "✓" : "✗"), 34)); i.style.fill = f; add(linie([X(z), y - 26], [X(z), y - 14], { stroke: f, "stroke-width": 5 })); }
}
{ const svg = $("b-intervall"), Z = [["3", true, "3 is between 0 and 10.", "3 is between 0 and 10. Then the blanket is 7 dm wide."], ["10", false, "The parenthesis shows that 10 is not included.", "Look at the circle at 10: It is open. How wide would the blanket be at x = 10?"], ["8.5", true, "Decimals count, too. Then the blanket is 1.5 dm wide.", "8.5 is less than 10. How wide is the blanket then?"], ["−1", false, "−1 is less than 0. Then the blanket would get shorter, not longer.", "Where is −1 on the number line?"]], marken = [], aus = $("a-intervall"); let offen = Z.length;
  const zeig = () => strahl(svg, { von: -1, bis: 12, a: 0, b: 10, marken }); zeig();
  for (const [t, ja, grund, nein] of Z) { const li = document.createElement("li"); li.innerHTML = `<b>x = ${t}</b><span></span>`;
    for (const [w, a] of [["allowed", true], ["not allowed", false]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = w; b.setAttribute("aria-label", `x = ${t}: ${w}`); li.lastChild.append(b);
      b.onclick = () => { if (li.classList.contains("gut")) return; const gut = a === ja; aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Correct.</strong> " + grund : nein}</p>`;
        if (gut) { li.classList.add("gut"); b.classList.add("an"); li.querySelectorAll("button").forEach(x => { if (x !== b) x.hidden = true; }); marken.push([+t.replace(",", ".").replace("−", "-"), ja]); zeig(); if (!--offen) geloest(aus, aus); } inSicht(aus); }; }
    $("p-intervall").append(li); } }
{ const svg = $("b-blatt"), D = { a: 5, b: 9, p: 2, xm: 4, X: 250, ecken: true, hmax: 230, bmax: 420 }, z = (x, t) => rechteck(svg, { ...D, x, t });
const pfeile = ({ add, X, B, W, h }) => { richtung(add, [X + W + 6, B], [X + W + 96, B], FD); richtung(add, [X + W, B - h + 4], [X + W, B - h + 64], FW); add(gr(schrift([X + W + 112, B], "longer", "t-klein", "start"), 32)); add(gr(schrift([X + W + 18, B - h + 48], "shorter", "t-z", "start"), 32)); };
folge($("a-blatt"), [
  { frage: "How long is the side that gets longer? Write it with x.", term: "5+2x", ok: "AB gets longer by 2x: 5 + 2x.", fehler: [["5+x", "Read again: AB gets 2x longer, not x longer."], ["5-2x", "AB gets longer. So it is plus."], ["5-x", "AB gets longer, and by 2x."], ["7x", "You can’t add 5 and 2x together. The 5 has no x."], ["10x", "2x is added. That is plus, not times."], ["9-x", "That is BC. First we want AB."], ["9+2x", "AB is 5 cm long at the start. 9 cm is BC."], ["2x", "Only the new piece is 2x long. The 5 cm are still there, too."]], sonst: "AB is 5 cm long at the start. Find in the text what happens to AB.", hilfen: ["Look for two things for each side: Does it get longer (+) or shorter (−)? And by how much, x or 2x?", "AB is 5 cm long at the start.", "“Extended by 2x” means: 2x is added.", "5 + 2x."] },
  { frage: "How long is the side that gets shorter? Write it with x.", term: "9-x", ok: "BC gets shorter by x: 9 − x.", fehler: [["9-2x", "2x belongs to AB. BC only gets x shorter."], ["9+x", "BC gets shorter. So it is minus."], ["x-9", "x − 9 is backwards: You start with 9 cm, and x is taken away."], ["5-x", "BC is 9 cm long at the start. 5 cm is AB."]], sonst: "BC is 9 cm long at the start. Find in the text what happens to BC.", hilfen: ["BC is 9 cm long at the start.", "“Shortened by x” means: x is taken away.", "9 − x."] },
  { frage: "What is the domain: Which x are allowed?", antworten: [["(0, 5)", false, "5 cm is AB. That side gets longer, so it sets no limit. Look at the side that gets shorter."], ["(0, 9)", true, "BC is 9 − x long. That has to be greater than 0, so x is less than 9. Only the side that gets shorter sets a limit."], ["(0, 4.5)", false, "That would be true if BC got 2x shorter. But it is only x."], ["(9, 0)", false, "The smaller number always goes on the left."]] }],
  { ende: false, zeig: i => i === 0 ? pfeile(z(0, { a: "5 cm", b: "9 cm" })) : i === 1 ? spiel(svg, 1700, t => { const u = weich(t, 200, 1300); rechteck(svg, { ...D, x: Math.max(2 * u, .01), q: 0, t: { a: "5", dx: u === 1 ? "2x" : "", b: "9 cm" } }); }) : i === 2 ? (stopp(svg), spiel(svg, 1700, t => { const u = weich(t, 200, 1300); rechteck(svg, { ...D, x: 2, q: Math.max(u, .001), t: { a: "5", dx: "2x", wx: u === 1 ? "x" : "", hoch: u === 1 ? "9 − x" : "" } }); })) : 0 }); }
const DECKE = { a: 14, b: 10, x: 4, xm: 4 };
{ const svg = $("b-klammer"), z = innen => rechteck(svg, { ...DECKE, t: { lang: "14 + x", hoch: "10 − x", innen } }); 
folge($("a-klammer"), [
  { frage: "Put x = 4 into his line: 14 + 4 · 10 − 4. What do you get?", einheit: "", wert: 50, ok: "Multiplication comes first: 14 + 40 − 4 = 50. But the blanket has an area of 108 dm². So his line is wrong: Without parentheses, only x · 10 gets multiplied.", fehler: [{ wert: 108, text: "108 is the right area. But his line has no parentheses. Work out exactly what it says: multiply first." }, { wert: 176, text: "Multiplication comes before addition: first 4 · 10." }, { wert: 38, text: "First 4 · 10 = 40. Then add 14 and take away 4." }], sonst: "Multiplication comes before plus and minus: first 4 · 10.", hilfen: ["Multiply first: 4 · 10 = 40.", "14 + 40 − 4 = 50."] },
  { frage: "Which line is right for the area of the blanket?", antworten: [["14 + x · (10 − x)", false, "Try x = 4: 14 + 4 · 6 = 38. The right value is 108. The length is also an expression with a plus."], ["(14 + x) · 10 − x", false, "Try x = 4: 18 · 10 − 4 = 176. The right value is 108. The width is also an expression with a minus."], ["(14 + x) · (10 − x)", true, "Check with x = 4: 18 · 6 = 108. The whole length gets multiplied by the whole width. That is why each side with a plus or minus in it needs parentheses."]] }],
  { zeig: i => { const f = document.querySelector(".falschzettel"); if (i === 1) f.innerHTML = '<b class="urteil">✗ wrong:</b> <s class="ganz">14 + x · 10 − x</s>'; if (i > 1 && !f.nextElementSibling.classList.contains("berichtigt")) f.insertAdjacentHTML("afterend", '<p class="berichtigt"><b>✓ Right:</b> (14 + x) · (10 − x)</p>'); i < 2 ? z("108 dm²") : z("(14 + x) · (10 − x)"); } }); }
rechteck($("b-heft-1"), { ...DECKE, t: { lang: "14 + x", hoch: "10 − x", innen: "A(x)" } });
$("heft-a").innerHTML = heftSchritte([
  ["Write the formula for the area. For a rectangle, it is length times width.", "A = length · width"],
  ["Put the expression with x in for both sides. Each side gets parentheses.", "A(x) = (14 + x) · (10 − x)"],
  ["Multiply every term in the first parentheses by every term in the second: 14 · 10, 14 · (−x), x · 10 and x · (−x).", "A(x) = 140 − 14x + 10x − x²"],
  ["Combine: −14x + 10x = −4x.", "A(x) = 140 − 4x − x²"],
  ["Check with x = 4. Without parentheses: 140 − 16 − 16 = 108. That is 18 · 6.", "108 = 108"],
  ["Also write down the domain.", "x ∈ (0, 10)"]]).replace(/(A\(x\)) = /g, '<span class="ganz">$1 =</span> ');
{ const svg = $("b-einsetzen"), Z = ["A(x) = 140 − 4x − x²", "A(3) = 140 − 4 · 3 − 3²", "A(3) = 140 − 12 − 9", "A(3) = 119"];
folge($("a-einsetzen"), [
  { frage: "Put 3 in for x in A(x) = 140 − 4x − x². What is A(3)?", einheit: "dm²", wert: 119, ok: "140 − 12 − 9 = 119.", fehler: [{ wert: 137, text: "There is a minus in front of x². The 9 gets subtracted, too." }, { wert: 122, text: "3² means 3 · 3 = 9, not 6." }, { wert: 129, text: "For 4x you work out 4 · 3, and for x² you work out 3 · 3. Subtract both from 140." }, { wert: 131, text: "You forgot 4x. 4 · 3 gets subtracted, too." }, { wert: 128, text: "You forgot x². 3 · 3 gets subtracted, too." }, { wert: 88, text: "4x means 4 · x, not 43." }], sonst: "First work out 4 · 3 and 3 · 3. Then subtract both from 140.", hilfen: ["4x is 4 · 3 = 12.", "x² is 3 · 3 = 9.", "140 − 12 − 9 = 119."] },
  { frage: "Check without A(x): At x = 3 the blanket is 17 dm long. How wide is it?", einheit: "dm", wert: 7, ok: "10 − 3 = 7, and 17 · 7 = 119. Both ways give the same area.", fehler: [{ wert: 13, text: "The blanket gets narrower. So 10 − 3." }, { wert: 119, text: "119 is the area. The question asks for the width." }], sonst: "The width is 10 − x.", hilfen: ["The width is 10 − x, and x is 3.", "10 − 3 = 7."] }],
  { zeig: i => i === 0 ? terme(svg, [Z[0], "A(3) = ?"]) : i === 1 ? spiel(svg, 3000, t => terme(svg, Z, { neu: 1, t })) : 0 }); }
{ const svg = $("b-selbst"), z = (lang, hoch, innen, x = 3) => rechteck(svg, { a: 4, b: 12, x, xm: 9, hmax: 250, t: { a: "4", dx: "x", wx: "x", b: "12", lang, hoch, innen } });
folge($("a-selbst"), [
  { frage: "How long is the new rectangle? Write it with x.", term: "4+x", ok: "x is added at the bottom: 4 + x.", fehler: [["4x", "4x means 4 times x. But x is added."], ["4-x", "It gets longer. So it is plus."], ["12+x", "12 cm is the height."]], sonst: "You start with 4 cm and add x.", hilfen: ["You start with 4 cm. x cm are added.", "4 + x."] },
  { frage: "How tall is the new rectangle? Write it with x.", term: "12-x", ok: "x comes off the top: 12 − x.", fehler: [["12+x", "It gets shorter. So it is minus."], ["x-12", "x − 12 is backwards: x is taken away from 12."], ["4-x", "4 cm is the length."]], sonst: "You start with 12 cm and take away x.", hilfen: ["You start with 12 cm. x cm are taken off.", "12 − x."] },
  { frage: "Set up A(x). You can leave the parentheses for now.", term: "48+8x-x²", klammern: true, ok: "A(x) = (4 + x) · (12 − x).", fehler: [["4+12x-x", "Without parentheses, only x · 12 gets multiplied. Put parentheses around each side."], ["16", "You added length and height. Area is length times height."], ["4+12x-x²", "The 4 belongs to the length, too. Put 4 + x in parentheses."], ["48+11x", "The − x belongs to the height, too. Put 12 − x in parentheses."]], sonst: "Area is length times height. Put in both expressions, each one in parentheses.", hilfen: ["Area is length times height.", "Length: (4 + x). Height: (12 − x).", "A(x) = (4 + x) · (12 − x)."] },
  { frage: "Write A(x) without parentheses and combine like terms.", term: "48+8x-x²", ok: "48 − 4x + 12x − x² = 48 + 8x − x².", fehler: [["48-x²", "Those are only two of the four products. 4 · (−x) and x · 12 are missing."], ["48-8x-x²", "−4x + 12x is +8x."], ["48+16x-x²", "There is a minus in front of 4x: −4x + 12x."], ["48+8x+x²", "x · (−x) is −x²."], ["48+12x-x²", "4 · (−x) is still missing."], ["48-4x-x²", "x · 12 is still missing."]], sonst: "Multiply every term in the first parentheses by every term in the second. That makes four products.", hilfen: ["4 · 12 = 48 and 4 · (−x) = −4x.", "x · 12 = 12x and x · (−x) = −x².", "−4x + 12x = 8x. So 48 + 8x − x²."] }],
  { zeig: i => i === 0 ? z("?") : i === 1 ? z("4 + x", "?") : i < 4 ? z("4 + x", "12 − x", "?") : z("4 + x", "12 − x", "A(x)") }); }
const FL = x => (4 + x) * (12 - x);
function wertetabelle(svg, bei, t = 1e6, neu = -1) {
  const xs = [2, 4, 6, 8, 10], add = neuBild(svg, 196), L = 128, w = 112; ["x", "A(x)"].forEach((n, j) => { const y = 14 + j * 84; add(kasten(10, y, L, 84, { fill: "var(--linie)", "fill-opacity": .6, stroke: TL, "stroke-width": 3 })); add(gr(schrift([10 + L / 2, y + 44], n, j ? "t-gross" : ""), 38));
    xs.forEach((x, i) => { add(kasten(10 + L + i * w, y, w, 84, { fill: "none", stroke: TL, "stroke-width": 3 })); const s = j ? bei[i] : x + ""; if (s) { const e = add(gr(schrift([10 + L + i * w + w / 2, y + 44], s, !j ? "" : s === "?" ? "t-z" : "t-gross"), s === "?" ? 46 : 38)); if (i === neu && j) nameFliegt(e, t, 200, [10 + L + i * w + w / 2, 58]); } }); });
}
rechteck($("b-tabelle-form"), { a: 4, b: 12, x: 3, xm: 3, hmax: 150, t: { a: "4", dx: "x", wx: "x", b: "12" } });
{ const svg = $("b-tabelle"); folge($("a-tabelle"), [
  { frage: "Find A(6): Put 6 in for x in 48 + 8x − x².", einheit: "cm²", wert: 60, ok: "48 + 48 − 36 = 60.", fehler: [{ wert: 132, text: "There is a minus in front of x². 6 · 6 = 36 gets subtracted." }, { wert: 84, text: "6² means 6 · 6 = 36, not 12." }, { wert: 96, text: "You forgot x². You still need to subtract 6 · 6." }, { wert: 12, text: "8x means 8 · 6. That still gets added." }, { wert: 300, text: "Work out 8 · 6 first, then add 48." }], sonst: "First work out 8 · 6 and 6 · 6.", hilfen: ["8 · 6 = 48 and 6 · 6 = 36.", "48 + 48 − 36 = 60."] },
  { frage: "Find A(10).", einheit: "cm²", wert: 28, ok: "48 + 80 − 100 = 28. x = 2 and x = 6 give the same area. So the area first gets bigger and then smaller. Whether it grows depends on the rectangle: For the blanket, it only got smaller.", fehler: [{ wert: 228, text: "There is a minus in front of x². 10 · 10 = 100 gets subtracted." }, { wert: 108, text: "10² means 10 · 10 = 100, not 20." }, { wert: 128, text: "You forgot x². You still need to subtract 10 · 10." }, { wert: -52, text: "8 · 10 = 80 still gets added." }], sonst: "First work out 8 · 10 and 10 · 10.", hilfen: ["8 · 10 = 80 and 10 · 10 = 100.", "48 + 80 − 100 = 28."] }],
  { zeig: i => i === 0 ? wertetabelle(svg, ["60", "64", "?", "48", ""]) : i === 1 ? wertetabelle(svg, ["60", "64", "60", "48", "?"]) : spiel(svg, 1300, t => wertetabelle(svg, ["60", "64", "60", "48", "28"], t, 4)) }); }
function figurUndGraph(svg, x, besucht, kurve = 0) {
  const add = neuBild(svg, 640), E = 13.5, B = 190, X = 200, h = (12 - x) * E, w = 4 * E, d = x * E;
  if (x) add(kasten(X, B - 12 * E, w, d, { ...LEER, fill: FW, "fill-opacity": .13 })); if (h) { add(kasten(X, B - h, w, h, { fill: FF, "fill-opacity": .16, stroke: FF, "stroke-width": 4 })); if (x) add(kasten(X + w, B - h, d, h, { fill: FD, "fill-opacity": .28, stroke: FD, "stroke-width": 4 })); }
  if (h) mass(add, [X - 18, B - h], [X - 18, B], `${12 - x} cm`); mass(add, [X, B + 18], [X + w + d, B + 18], `${4 + x} cm`);
  add(gr(schrift([478, 78], `${4 + x} · ${12 - x} =`, "", "start"), 34)); add(gr(schrift([478, 124], `${FL(x)} cm²`, "t-gross", "start"), 40));
  const GX = 84, GY = 580, sx = 48, sy = 4, P = (a, b) => [GX + a * sx, GY - b * sy], git = { stroke: "var(--linie)", "stroke-width": 2 };
  for (let i = 0; i <= 12; i++) { add(linie(P(i, 0), P(i, 70), git)); if (i % 2 === 0) add(gr(schrift([P(i, 0)[0], GY + 28], i + ""), 28)); } for (let j = 0; j <= 70; j += 10) { add(linie(P(0, j), P(12, j), git)); if (j && j % 20 === 0) add(gr(schrift([GX - 12, P(0, j)[1]], j + "", "", "end"), 28)); }
  add(linie(P(0, 0), P(12.6, 0), { stroke: TX, "stroke-width": 4 })); add(linie(P(0, 0), P(0, 73), { stroke: TX, "stroke-width": 4 })); add(el("path", { d: `M${P(12.9, 0)[0]} ${GY}l-18 -10v20zM${GX} ${P(0, 76)[1]}l-10 18h20z`, fill: TX }));
  add(gr(schrift([704, GY - 26], "x"), 32)); add(gr(schrift([GX + 18, P(0, 74)[1]], "A(x)", "t-gross", "start"), 32));
  if (kurve) add(el("polyline", { points: punkte(Array.from({ length: 61 }, (_, i) => P(12 * kurve * i / 60, FL(12 * kurve * i / 60)))), fill: "none", stroke: FF, "stroke-width": 6, "stroke-linejoin": "round", "stroke-linecap": "round" }));
  for (const b of besucht) if (b !== x) add(el("circle", { cx: P(b, 0)[0], cy: P(b, FL(b))[1], r: 7, fill: FF }));
  const q = P(x, FL(x)); add(linie(P(x, 0), q, { stroke: FW, "stroke-width": 4, "stroke-dasharray": "3 9" })); add(linie(P(0, FL(x)), q, { stroke: FF, "stroke-width": 4, "stroke-dasharray": "3 9" })); add(el("circle", { cx: q[0], cy: q[1], r: 13, fill: FF, stroke: "var(--papier)", "stroke-width": 3 }));
}
{ const svg = $("b-graph"), besucht = new Set([1]); let kurve = 0; const r = regler($("r-graph"), { max: 12, wert: 1, svg, zeile: x => [["Area", `A(${x}) =`, `${FL(x)} cm²`]], zeichne: x => { besucht.add(x); figurUndGraph(svg, x, besucht, kurve); } });
folge($("a-graph"), [
  { frage: "For which x is the area of the rectangle still 39 cm²?", einheit: "", wert: 9, ok: "A(9) = 13 · 3 = 39. The point is above 9, at height 39.", fehler: [{ wert: 13, text: "13 cm is the length. We want the x on the slider." }, { wert: 3, text: "3 cm is the height. We want the x on the slider." }, { wert: 39, text: "39 is the area. We want the x on the slider." }], sonst: "Drag the slider until the area reads 39 cm². Then read off x.", hilfen: ["Drag the slider all the way to the right, then slowly back.", "At x = 10 it is 28 cm², and at x = 8 it is 48 cm².", "At x = 9 it is 39 cm²."] },
  { frage: "At which x is the point highest?", einheit: "", wert: 4, ok: "The area is largest at x = 4: 8 · 8 = 64 cm². Then the rectangle is a square. The graph is the curve made of all the points. After the highest point, it goes down again.", fehler: [{ wert: 64, text: "64 is the largest area. The question asks at which x you get it." }, { wert: 12, text: "At x = 12 the point is at the very bottom. Then the height is 0." }, { wert: 8, text: "8 cm is the side length. We want the x on the slider." }], sonst: "Drag slowly from left to right and watch the point. Where does it turn around?", hilfen: ["From x = 1 to x = 3 the point is still going up.", "At x = 5 it is already lower than at x = 4.", "It is highest at x = 4."] }],
  { zeig: i => { if (i < 2) return; r.value = 4; r.oninput(); kurve = 1; spiel(svg, 2600, t => figurUndGraph(svg, 4, besucht, Math.max(weich(t, 300, 2000), .001))); } }); }
rechteck($("b-heft-2"), { a: 8, b: 8, x: 6, xm: 6, t: { a: "8", dx: "x", wx: "x", lang: "8 + x", hoch: "8 − x", b: "8", innen: "28 cm²" } });
$("heft-b").innerHTML = heftSchritte([
  ["Write the area with x. −8x and +8x cancel out.", '<span class="ganz">A(x) = (8 + x) · (8 − x)</span> <span class="ganz">= 64 − 8x + 8x − x²</span> <span class="ganz">= 64 − x²</span>'],
  ["The area should be 28. Set A(x) equal to 28.", "64 − x² = 28"],
  ["Add x² and subtract 28 on both sides of the =. Then x² is alone.", "x² = 36"],
  ["Which number times itself is 36? There are two: 6 and −6.", "x = 6 or x = −6"],
  ["Check which x are allowed: x is between 0 and 8. −6 is out.", "x = 6"],
  ["Check with the sides: 8 + 6 = 14 and 8 − 6 = 2.", "14 · 2 = 28"]]);
{ const svg = $("b-rueck"), z = (x, t, note) => rechteck(svg, { a: 10, b: 10, x, xm: 4, t, note });
folge($("a-rueck"), [
  { frage: "Set up A(x), without parentheses and with like terms combined.", term: "100-x²", ok: "(10 + x) · (10 − x) = 100 − x².", fehler: [["100-2x", "x · x is x², not 2x."], ["100+x²", "x · (−x) is −x²."], ["100+20x+x²", "One side gets shorter: 10 − x."], ["100-20x+x²", "One side gets longer: 10 + x."], ["100-x", "x · (−x) is −x², not −x."], ["20", "You added the sides. Area is length times height."], ["100-20x-x²", "−10x and +10x cancel out."], ["100+20x-x²", "−10x and +10x cancel out."]], sonst: "One side is 10 + x, the other 10 − x. Multiply them.", hilfen: ["The sides are 10 + x and 10 − x.", "(10 + x) · (10 − x) = 100 − 10x + 10x − x².", "−10x and +10x cancel out: 100 − x²."] },
  { frage: "For which x is 100 − x² = 84?", einheit: "", wert: 4, ok: "x² = 16, so x = 4. Then the sides are 14 cm and 6 cm long: 14 · 6 = 84. x = −4 is out, because x is between 0 and 10.", fehler: [{ wert: 16, text: "16 is x². Which number times itself is 16?" }, { wert: 8, text: "You cut 16 in half. x² means x times x. Which number times itself is 16?" }, { wert: -4, text: "(−4)² is 16, too. But x tells how many cm longer the side gets. x has to be between 0 and 10." }], sonst: "What has to be taken away from 100 to leave 84? That is x².", hilfen: ["100 − x² = 84. From 84 to 100 is 16, so x² = 16.", "4 · 4 = 16.", "x = 4."] }],
  { ende: false, zeig: i => i < 2 ? z(2.6, { a: "10", dx: "x", wx: "x", b: "10", innen: "84 cm²" }, NOTIZ(84)) : spiel(svg, 1900, t => { const u = weich(t, 200, 1300); z(2.6 + 1.4 * u, u === 1 ? { a: "10", dx: "4", wx: "4", hoch: "6 cm", lang: "14 cm", innen: "84 cm²" } : { a: "10", lang: " ", innen: "84 cm²" }); }) }); }
{ const svg = $("b-dreieck"), z = (x, t) => dreieck(svg, { g: 6, h: 8, x, xm: 3, t });
folge($("a-dreieck"), [
  { frage: "How long is the new base at x = 2?", einheit: "cm", wert: 10, ok: "2 + 6 + 2 = 10. 2 cm are added at both ends.", fehler: [{ wert: 8, text: "That is only one end. 2 cm are added on the other side, too." }, { wert: 6, text: "6 cm is what it was at the start. Something is added at both ends." }, { wert: 4, text: "2 + 2 is added. There are still 6 cm in the middle." }], sonst: "Look at the picture: x on the left, 6 cm in the middle, x on the right.", hilfen: ["2 cm on the left, 6 cm in the middle, 2 cm on the right.", "2 + 6 + 2 = 10."] },
  { frage: "And for any x: How long is the new base? Write it with x.", term: "6+2x", roh: true, ok: "x + 6 + x = 6 + 2x. Extending on both sides means adding 2x.", fehler: [["6+x", "x is added twice, on the left and on the right."], ["8x", "You can’t add 6 and 2x together. The 6 has no x."], ["6+x²", "x + x is 2x. x² would be x times x."], ["6-2x", "It gets longer. So it is plus."], ["10", "That is only true for x = 2. Write x instead of a number."]], sonst: "Add the three pieces: x, 6 and x.", hilfen: ["Three pieces: x + 6 + x.", "x + x = 2x. So 6 + 2x."] },
  { frage: "How tall is the new triangle? Write it with x.", term: "8-x", ok: "The height only gets x shorter: 8 − x.", fehler: [["8-2x", "The height only gets shorter at the top, so just one x."], ["8+x", "The height gets shorter. So it is minus."], ["x-8", "x − 8 is backwards: x is taken away from 8."]], sonst: "You start with 8 cm and take away x.", hilfen: ["You start with 8 cm. x cm are taken away.", "8 − x."] },
  { frage: "Triangle: A = ½ · base · height. Set up A(x). You can leave the parentheses. Instead of ½ you can type 0.5.", term: "24+5x-x²", klammern: true, ok: "A(x) = ½ · (6 + 2x) · (8 − x). Multiplied out: ½ · (48 + 10x − 2x²) = 24 + 5x − x².", fehler: [["48+10x-2x²", "Almost. That is base times height. For a triangle you need half of that."], ["24+x-0.5x²", "Check the base: It is 6 + 2x long."], ["3+16x-x", "Put parentheses around each side."], ["3+2x*8-x", "Put parentheses around each side."], ["3+2x*(8-x)", "The base 6 + 2x needs parentheses, too."]], sonst: "Put the base 6 + 2x and the height 8 − x into the formula, each one in parentheses.", hilfen: ["Base: (6 + 2x). Height: (8 − x).", "A(x) = ½ · (6 + 2x) · (8 − x). To type it: 0.5(6 + 2x)(8 − x)."] }],
  { ende: "24+5x-x²", zeig: i => i === 0 ? z(2, { g: "6", dx: "x", wx: "x", h: "8", ges: "?" }) : i === 1 ? z(2, { g: "6", dx: "x", wx: "x", h: "8", ges: "?" }) : i === 2 ? z(2, { g: "6", dx: "x", wx: "x", h: "8", hoch: "?", ges: "6 + 2x" }) : i === 3 ? z(2, { g: "6", dx: "x", wx: "x", hoch: "8 − x", ges: "6 + 2x" }) : spiel(svg, 4400, t => z(2 + .95 * Math.sin(weich(t, 300, 3900) * 2 * Math.PI), { g: "6", dx: "x", wx: "x", hoch: "8 − x", ges: "6 + 2x" })) }); }
{ const svg = $("b-raute"), z = (x, t, rahmen) => raute(svg, { e: 12, f: 8, x, xm: 1.5, t, rahmen });
folge($("a-raute"), [
  { frage: "What is the area of the rhombus at the start, with e = 12 cm and f = 8 cm?", einheit: "cm²", wert: 48, ok: "½ · 12 · 8 = 48. The rectangle around it has 96 cm², and the rhombus has half of that.", fehler: [{ wert: 96, text: "That is the whole rectangle. The rhombus is only half of it." }, { wert: 10, text: "You added. e and f get multiplied." }, { wert: 40, text: "That would be the perimeter of the rectangle. We want the area of the rhombus." }], sonst: "Work out ½ · e · f, which is ½ · 12 · 8.", hilfen: ["12 · 8 = 96. That is the rectangle.", "Half of it: 48."] },
  { frage: "e gets x shorter at both ends. How long is e then? Write it with x.", term: "12-2x", roh: true, ok: "x off on the left, x off on the right: 12 − 2x.", fehler: [["12-x", "x is taken off twice, on the left and on the right."], ["12+2x", "e gets shorter. So it is minus."], ["10x", "You can’t combine 12 and 2x. The 12 has no x."], ["8-2x", "8 cm is f. This question is about e, the horizontal diagonal."]], sonst: "e is 12 cm long at the start. x comes off at both ends.", hilfen: ["12 − x − x.", "Altogether: 12 − 2x."] },
  { frage: "Which number sets the limit? x has to be less than …", einheit: "", wert: 6, ok: "12 − 2 · 6 = 0. At x = 6 there is nothing left of e. So <span class=\"ganz\">x ∈ (0, 6)</span>.", fehler: [{ wert: 12, text: "Put in x = 12: 12 − 24 is less than 0. e gets shorter at both ends." }, { wert: 8, text: "f gets longer, so it sets no limit. Look at e: When is 12 − 2x = 0?" }, { wert: 4, text: "Put in x = 4: 12 − 8 = 4. There is still some of e left." }, { wert: 5, text: "At x = 5, e is still 2 cm long. And at 5.5? There is still some left there, too." }], sonst: "When is 12 − 2x = 0?", hilfen: ["12 − 2x should be greater than 0.", "If 12 − 2x = 0, then 2x = 12, so x = 6."] },
  { frage: "f gets x longer at both ends, so it is 8 + 2x. Set up A(x). You can leave the parentheses. Instead of ½ you can type 0.5.", term: "48+4x-2x²", klammern: true, ok: "A(x) = ½ · (12 − 2x) · (8 + 2x). Multiplied out: 48 + 4x − 2x².", fehler: [["96+8x-4x²", "Almost. That is e times f, the whole rectangle. Take half of it."], ["48+2x-0.5x²", "Check e and f: Both change by 2x."], ["6-2x*8+2x", "Put parentheses around e and around f."], ["6-2x*(8+2x)", "e = 12 − 2x needs parentheses, too."]], sonst: "Put e = 12 − 2x and f = 8 + 2x into ½ · e · f, each one in parentheses.", hilfen: ["e: (12 − 2x). f: (8 + 2x).", "A(x) = ½ · (12 − 2x) · (8 + 2x). To type it: 0.5(12 − 2x)(8 + 2x)."] }],
  { ende: "48+4x-2x²", zeig: i => i === 0 ? z(0, { e: "e = 12 cm", f: "f = 8 cm" }, true) : i === 1 ? spiel(svg, 1700, t => { const u = weich(t, 200, 1300); z(1.5 * u, u === 1 ? { e: "?", wx: "x", eges: "12", f: "8", dx: "x" } : { eges: "12" }); }) : i === 2 ? (stopp(svg), z(1.5, { e: "12 − 2x", wx: "x", eges: "12", f: "8", dx: "x" })) : i === 3 ? z(1.5, { e: "12 − 2x", wx: "x", eges: "12", f: "8", dx: "x", fges: "8 + 2x" }) : (stopp(svg), spiel(svg, 1700, t => { const u = weich(t, 200, 1300); z(1.5 * u, { e: u === 1 ? "12 − 2x" : "", eges: "12", fges: u === 1 ? "8 + 2x" : "" }, true); })) }); }
function wandern(svg, { A = [1, 1], B = [7, 1], m = .5, n = 3, x, name = "C", hoehe = "", grund = "", koord = "", frueher = [], namen = null, ohneC = false, xm = 10, ym = 8 }) {
  const u = Math.min(620 / xm, 62), add = neuBild(svg, 60 + ym * u + 46), P = (a, b) => [64 + a * u, 44 + (ym - b) * u], g = v => m * v + n, git = { stroke: "var(--linie)", "stroke-width": 2 };
  for (let i = 0; i <= xm; i++) { add(linie(P(i, 0), P(i, ym), git)); if (i) add(gr(schrift([P(i, 0)[0], P(0, 0)[1] + 26], i + ""), 27)); } for (let j = 0; j <= ym; j++) { add(linie(P(0, j), P(xm, j), git)); if (j) add(gr(schrift([50, P(0, j)[1]], j + "", "", "end"), 27)); }
  const a = { stroke: TX, "stroke-width": 4 }, xe = P(xm, 0)[0], ye = P(0, ym)[1]; add(linie(P(0, 0), [xe + 8, P(0, 0)[1]], a)); add(linie(P(0, 0), [64, ye - 12], a)); add(el("path", { d: `M${xe + 22} ${P(0, 0)[1]}l-18 -10v20zM64 ${ye - 28}l-10 18h20z`, fill: TX })); add(gr(schrift([xe + 12, P(0, 0)[1] - 26], "x"), 30)); add(gr(schrift([90, 20], "y"), 30));
  add(linie(P(0, g(0)), P(xm, g(xm)), { stroke: FD, "stroke-width": 5 }));
  for (const f of frueher) if (f !== x) add(el("polygon", { points: punkte([P(...A), P(...B), P(f, g(f))]), fill: "none", stroke: FF, "stroke-width": 2, opacity: .45, "stroke-linejoin": "round" }));
  if (namen) frueher.forEach((f, i) => { if (f === x) return; const p = P(f, g(f)); add(el("circle", { cx: p[0], cy: p[1], r: 7, fill: FD })); add(gr(schrift([p[0] - 8, p[1] - 28], namen[i], "t-klein", f ? "end" : "start"), 28)); });
  const C = P(x, g(x)), F = P(x, A[1]); if (ohneC) { add(linie(P(...A), P(...B), { stroke: FF, "stroke-width": 5 })); add(el("circle", { cx: P(x, 0)[0], cy: P(0, 0)[1], r: 11, fill: FW })); } else add(el("polygon", { points: punkte([P(...A), P(...B), C]), fill: FF, "fill-opacity": .18, stroke: FF, "stroke-width": 5, "stroke-linejoin": "round" }));
  if (hoehe) { if (x > B[0] || x < A[0]) add(linie(P(...(x > B[0] ? B : A)), F, { stroke: TL, "stroke-width": 3, "stroke-dasharray": "4 7" })); add(linie(C, F, { stroke: FW, "stroke-width": 6 })); add(el("path", { d: `M${F[0] - 16} ${F[1]}v-16h16`, fill: "none", stroke: TX, "stroke-width": 2.5 })); add(gr(schrift([C[0] + 14, (C[1] + F[1]) / 2 + 16], hoehe, "t-z", "start"), hoehe === "?" ? 46 : 34)); }
  if (grund) { const y = P(0, A[1])[1]; add(gr(schrift([(P(...A)[0] + P(...B)[0]) / 2 + (hoehe ? -40 : 0), y + 24], grund), 30)); }
  for (const [q, t, dx, dy, k] of [[P(...A), "A", -22, 20], [P(...B), "B", 22, 20], [C, name + koord, x > xm - 2.5 ? -8 : -14, -28, "e"]].slice(0, ohneC ? 2 : 3)) { add(el("circle", { cx: q[0], cy: q[1], r: k ? 12 : 9, fill: k ? FD : TX })); add(gr(schrift([q[0] + dx, q[1] + dy], t, k ? "t-klein" : "", k ? "end" : "middle"), 34)); }
}
{ const svg = $("b-wander-1"), z = o => wandern(svg, { x: 4, name: "C₁", ...o });
folge($("a-wander-1"), [
  { frage: "C₁ is on y = 0.5x + 3 at x = 4. What is y?", einheit: "", wert: 5, ok: "0.5 · 4 + 3 = 5. C₁ has the coordinates (4, 5).", fehler: [{ wert: 4, text: "4 is the x-coordinate. Put it into 0.5x + 3." }, { wert: 2, text: "0.5 · 4 = 2 is right. You still need the + 3." }, { wert: 3.5, text: "Multiplication comes before addition: first 0.5 · 4, then + 3." }], sonst: "Put 4 in for x: 0.5 · 4 + 3.", hilfen: ["0.5 · 4 is half of 4, so it is 2.", "2 + 3 = 5."] },
  { frage: "How tall is the triangle ABC₁?", einheit: "cm", wert: 4, ok: "The base AB is at y = 1. From there up to C₁ it is 5 − 1 = 4 cm.", fehler: [{ wert: 5, text: "5 is the distance from C₁ to the x-axis. But the triangle starts at AB, at y = 1." }, { wert: 6, text: "6 cm is the base AB. We want the height." }], sonst: "Count the squares from AB straight up to C₁.", hilfen: ["C₁ is at y = 5, and side AB is at y = 1.", "5 − 1 = 4."] },
  { frage: "AB is 6 cm long. What is the area of ABC₁?", einheit: "cm²", wert: 12, ok: "½ · 6 · 4 = 12 cm².", fehler: [{ wert: 24, text: "That is base times height. For a triangle, it is half of that." }, { wert: 15, text: "The height is 4, not 5." }, { wert: 30, text: "The height is 4, and for a triangle you take half." }], sonst: "Work out ½ · base · height.", hilfen: ["Base 6, height 4.", "½ · 6 · 4 = 12."] }],
  { zeig: i => i === 0 ? z({ ohneC: true }) : i === 1 ? z({ koord: "(4, 5)", hoehe: "?" }) : i === 2 ? z({ koord: "(4, 5)", hoehe: "4 cm", grund: "6 cm" }) : spiel(svg, 3600, t => { const xs = [0, 2, 6, 8].filter((_, k) => t > 500 + k * 700), n = xs.length; wandern(svg, { x: n && t < 3300 ? xs[n - 1] : 4, name: n && t < 3300 ? "C" + "₂₃₄₅"[n - 1] : "C₁", frueher: [4, ...xs], namen: ["C₁", "C₂", "C₃", "C₄", "C₅"] }); }) }); }
{ const svg = $("b-wander-2"), besucht = new Set(), y = x => .5 * x + 3, h = x => zahl(y(x) - 1);
const r = regler($("r-wander"), { max: 10, wert: 2, svg, zeile: x => [["y of Cₙ", `0.5 · ${x} + 3 =`, zahl(y(x))], ["Height", `${zahl(y(x))} − 1 =`, h(x) + " cm"], ["Area", `½ · 6 · ${h(x)} =`, zahl(3 * (y(x) - 1)) + " cm²"]], zeichne: x => { besucht.add(x); wandern(svg, { x, name: "Cₙ", hoehe: h(x), grund: "6", frueher: [...besucht] }); } });
folge($("a-wander-2"), [
  { frage: "Cₙ has the y-coordinate 0.5x + 3. A and B have the y-coordinate 1. How tall is the triangle ABCₙ? Write it with x.", term: "0.5x+2", roh: true, ok: "0.5x + 3 − 1 = 0.5x + 2.", fehler: [["0.5x+3", "That is the distance to the x-axis. The triangle starts at AB, at y = 1."], ["0.5x+4", "Subtract the 1. The triangle starts at AB, at y = 1."], ["2.5x", "You can’t add 0.5x and 2 together. The 2 has no x."]], sonst: "Take the y-coordinate of Cₙ and subtract the 1 of AB.", hilfen: ["The top is Cₙ at 0.5x + 3, the bottom is AB at 1.", "0.5x + 3 − 1 = 0.5x + 2."] },
  { frage: "AB is 6 cm long. Set up A(x), without parentheses.", term: "1.5x+6", ok: "½ · 6 · (0.5x + 2) = 3 · (0.5x + 2) = 1.5x + 6.", fehler: [["3x+12", "That is base times height. For a triangle you take half."], ["1.5x+2", "The 2 gets multiplied by 3, too. The whole height goes in parentheses."], ["1.5x+9", "The height is 0.5x + 2, not 0.5x + 3."], ["0.5x+6", "0.5x gets multiplied by 3, too."]], sonst: "½ · base · height, and the height 0.5x + 2 goes in parentheses.", hilfen: ["½ · 6 · (0.5x + 2).", "½ · 6 = 3, so 3 · (0.5x + 2).", "3 · 0.5x = 1.5x and 3 · 2 = 6. So 1.5x + 6."] },
  { frage: "For which x does the triangle have an area of 18 cm²? Calculate first, then check with the slider.", einheit: "", wert: 8, ok: "1.5x + 6 = 18, so 1.5x = 12 and x = 8. The slider shows the same at x = 8.", fehler: [{ wert: 12, text: "12 is 1.5x. You still have to divide by 1.5." }, { wert: 16, text: "Subtract the 6 first: 1.5x = 12." }, { wert: 33, text: "You put 18 in for x. But 18 is the area: 1.5x + 6 = 18." }], sonst: "Write 1.5x + 6 = 18 and solve for x.", hilfen: ["1.5x + 6 = 18. Subtract 6 from both sides: 1.5x = 12.", "Divide by 1.5: x = 8."] }],
  { ende: false, zeig: i => { if (i === 3) { r.value = 8; r.oninput(); } } }); }
const SU = $("b-ueben"), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ruf = v => v === 1 ? "x" : v + "x";
const ohne = (paare, a, b) => paare.some(([p, q]) => p === a && q === b);
function trapez(svg, { a, c, h, x, t }) {
  const E = Math.min(190 / h, 400 / Math.max(a, c + x)), B = 74 + h * E, X = 250, s = Math.max((a - c - x) * E / 2, 0), H = (h - x) * E, add = neuBild(svg, B + 62);
  add(el("polygon", { points: punkte([[X, B], [X + a * E, B], [X + s + c * E, B - h * E], [X + s, B - h * E]]), ...LEER, stroke: TL }));
  add(el("polygon", { points: punkte([[X, B], [X + a * E, B], [X + s + (c + x) * E, B - H], [X + s, B - H]]), fill: FF, "fill-opacity": .16, stroke: FF, "stroke-width": 4, "stroke-linejoin": "round" }));
  add(linie([X + s + c * E, B - H], [X + s + (c + x) * E, B - H], { stroke: FD, "stroke-width": 9, "stroke-linecap": "butt" }));
  add(gr(schrift([X + s + c * E / 2, B - H + 26], c + ""), 32)); add(gr(schrift([X + s + (c + x / 2) * E, B - H + 26], "x", "t-klein"), 32)); mass(add, [X, B + 18], [X + a * E, B + 18], t.a);
  mass(add, [X - 24, B - H + 1], [X - 24, B], t.hoch); mass(add, [X - 24, B - h * E], [X - 24, B - H - 1], "x", { f: FW }); if (t.h) mass(add, [X - 140, B - h * E], [X - 140, B], t.h);
}
const ARTEN = {
  recht() {
    let a, b; do { a = zw(3, 12); b = zw(4, 12); } while (a === b || ohne([[14, 10], [4, 12]], a, b)); const x = Math.min(3, b * .4), z = (l, h, i) => rechteck(SU, { a, b, x, t: { a: a + "", dx: "x", wx: "x", b: b + "", lang: l, hoch: h, innen: i } }), m = b - a, E = summe([a * b, m, -1]);
    return { was: `A rectangle is ${a} cm long and ${b} cm tall. Its length grows by x cm, and its height shrinks by x cm.`, ende: E, zeig: i => i === 0 ? z("?") : i === 1 ? z(`${a} + x`, "?") : z(`${a} + x`, `${b} − x`, i === 2 ? "?" : "A(x)"), schritte: [
      { frage: "How long is the new rectangle? Write it with x.", term: `${a}+x`, ok: `New length: ${a} + x.`, fehler: [[`${a}x`, `${a}x means ${a} times x. Here x is added.`], [`${a}-x`, "It gets longer. So it is plus."]], sonst: `You start with ${a} cm and add x.`, hilfen: [`You start with ${a} cm, and x is added: ${a} + x.`] },
      { frage: "How tall is the new rectangle? Write it with x.", term: `${b}-x`, ok: `New height: ${b} − x.`, fehler: [[`${b}+x`, "It gets shorter. So it is minus."], [`x-${b}`, `x − ${b} is backwards: x is taken away from ${b}.`]], sonst: `You start with ${b} cm and take away x.`, hilfen: [`You start with ${b} cm, and x is taken away: ${b} − x.`] },
      { frage: "Set up A(x), without parentheses and with like terms combined.", term: E, ok: `(${a} + x) · (${b} − x) = ${a * b} − ${a}x + ${b}x − x² = ${E}.`, fehler: [[`${a * b}-x²`, `−${a}x and ${b}x are missing.`], [term([a * b, -m, 0]) + "-x²", `Check the sign: −${a}x + ${b}x.`], [`${a * b}+${a + b}x-x²`, `There is a minus in front of ${a}x.`], [`${a}+${b}x-x`, "First put parentheses around each side."], [`${a * b}${m < 0 ? "-" : "+"}${Math.abs(m)}x+x²`, "x · (−x) is −x²."]], sonst: "Put both sides in parentheses and multiply every term by every term.", hilfen: [`A(x) = (${a} + x) · (${b} − x).`, `Four products: ${a * b} − ${a}x + ${b}x − x².`, `Altogether: ${E}.`] }] };
  },
  rueck() {
    let n, x; do { n = zw(5, 12); x = zw(2, n - 1); } while (ohne([[8, 6], [10, 4]], n, x) || x === 2); const A = n * n - x * x, bild = n * .32;
    return { was: `A square has sides ${n} cm long. One side gets x cm longer, the other x cm shorter. Then the area is A(x) = ${n * n} − x².`, zeig: i => i ? spiel(SU, 1700, t => { const u = weich(t, 200, 1200); rechteck(SU, { a: n, b: n, x: bild + (x - bild) * u, xm: x, t: u === 1 ? { lang: `${n + x} cm`, hoch: `${n - x} cm`, innen: A + " cm²" } : { lang: " ", innen: A + " cm²" } }); }) : rechteck(SU, { a: n, b: n, x: bild, xm: Math.max(x, bild), note: NOTIZ(A), t: { a: n + "", dx: "x", wx: "x", b: n + "", innen: A + " cm²" } }), schritte: [
      { frage: `For which x does the new rectangle have an area of ${A} cm²?`, einheit: "", wert: x, ok: `x² = ${x * x}, so x = ${x}. Check: ${n + x} · ${n - x} = ${A}.`, fehler: [{ wert: x * x, text: `${x * x} is x². Which number times itself is ${x * x}?` }, { wert: x * x / 2, text: `x² means x times x. Which number times itself is ${x * x}?` }, { wert: -x, text: `(−${x})² is ${x * x}, too. But x has to be between 0 and ${n}.` }].filter(f => f.wert !== x), sonst: `Write ${n * n} − x² = ${A}. What has to be taken away from ${n * n}?`, hilfen: [`${n * n} − x² = ${A}. The difference is ${x * x}, so x² = ${x * x}.`, `${x} · ${x} = ${x * x}. So x = ${x}.`] }] };
  },
  grenze() {
    let a, b, k; do { a = zw(3, 9); k = zw(1, 3); b = k * zw(3, 7); } while (a === b || a === b / k || (a === 5 && b === 9)); const p = k === 1 ? 2 : 1, x = b / k * .4;
    return { was: `In rectangle ABCD, AB is ${a} cm and BC is ${b} cm long. AB is made ${ruf(p)} cm longer, and BC ${ruf(k)} cm shorter.`, ende: false, zeig: i => rechteck(SU, { a, b, x: i === 0 ? .001 : x, p, q: k, ecken: true, t: i === 0 ? { a: a + " cm", b: b + " cm" } : { a: a + "", dx: ruf(p), wx: ruf(k), hoch: i === 1 ? "" : `${b} − ${ruf(k)}`, b: "" } }), schritte: [
      { frage: "How long is the side that gets shorter? Write it with x.", term: `${b}-${k}x`, ok: `BC is ${b} − ${ruf(k)} long.`, fehler: [[`${b}+${k}x`, "BC gets shorter. So it is minus."], [`${b}-${p}x`, `Read again how much shorter BC gets: ${ruf(k)}.`], [`${a}+${p}x`, "That is AB. The question asks for BC."], [`${k}x-${b}`, `${k}x − ${b} is backwards: ${ruf(k)} is taken away from ${b}.`]], sonst: `BC is ${b} cm long at the start. Find in the text what happens to BC.`, hilfen: [`You start with ${b} cm. “Shortened by ${ruf(k)}” means minus: ${b} − ${ruf(k)}.`] },
      { frage: "Which number sets the limit? x has to be less than …", einheit: "", wert: b / k, ok: `At x = ${b / k}, ${b} − ${k === 1 ? "" : k + " · "}${b / k} = 0. So <span class="ganz">x ∈ (0, ${b / k})</span>.`, fehler: [...(k > 1 ? [{ wert: b, text: `Put in x = ${b}: ${b} − ${k * b} is less than 0. ${ruf(k)} comes off every time.` }] : []), { wert: a, text: `AB gets longer, so it sets no limit. Look at BC.` }], sonst: `When is ${b} − ${ruf(k)} = 0?`, hilfen: [`${b} − ${ruf(k)} has to be greater than 0.`, `${b} − ${ruf(k)} = 0 is true at x = ${b / k}.`] }] };
  },
  wert() {
    let a, b, x; do { a = zw(3, 11); b = zw(5, 12); x = zw(2, Math.min(b - 1, 6)); } while (Math.abs(a - b) < 2 || a === 14 || (a === 4 && b === 12)); const m = b - a, T = `${a * b} ${pm(m)}x − x²`, A = (a + x) * (b - x);
    return { was: `A rectangle was ${a} cm long and ${b} cm tall. Its length grows by x cm, and its height shrinks by x cm. Then A(x) = ${T}.`, zeig: i => rechteck(SU, i ? { a, b, x, t: { lang: `${a + x} cm`, hoch: `${b - x} cm`, innen: A + " cm²" } } : { a, b, x, t: { a: a + "", dx: "x", wx: "x", b: b + "", innen: "?" } }), schritte: [{ frage: `What is A(${x})?`, einheit: "cm²", wert: A, ok: `${a * b} ${pm(m * x)} − ${x * x} = ${A}. Check: ${a + x} · ${b - x} = ${A}.`, fehler: [{ wert: a * b + m * x + x * x, text: "There is a minus in front of x²." }, ...(x > 2 ? [{ wert: a * b + m * x - 2 * x, text: `${x}² means ${x} · ${x}, not 2 · ${x}.` }] : []), { wert: a * b + m * x, text: `You forgot x². You still need to subtract ${x} · ${x}.` }, { wert: a * b - m * x - x * x, text: `There is a ${m > 0 ? "plus" : "minus"} in front of ${Math.abs(m)}x.` }].filter(f => f.wert !== A), sonst: `Put ${x} in for every x. First work out ${Math.abs(m)} · ${x} and ${x} · ${x}.`, hilfen: [`${Math.abs(m)} · ${x} = ${Math.abs(m) * x} and ${x} · ${x} = ${x * x}.`, `${a * b} ${pm(m * x)} − ${x * x} = ${A}.`] }] };
  },
  dreieck() {
    let g, h; do { g = 2 * zw(2, 6); h = zw(4, 10); } while (ohne([[6, 8], [10, 6]], g, h)); const x = Math.min(2, h * .35), m = h - g / 2, E = summe([g / 2 * h, m, -1]), z = (ges, hoch) => dreieck(SU, { g, h, x, t: { g: g + "", dx: "x", wx: "x", h: hoch ? "" : h + "", hoch, ges } });
    return { was: `A triangle has a base ${g} cm long and is ${h} cm tall. The base gets x cm longer at both ends, and the height gets x cm shorter.`, ende: E, zeig: i => i === 0 ? z("?") : z(`${g} + 2x`, `${h} − x`), schritte: [
      { frage: "How long is the new base? Write it with x.", term: `${g}+2x`, roh: true, ok: `x + ${g} + x = ${g} + 2x. The new height is ${h} − x.`, fehler: [[`${g}+x`, "x is added twice, on the left and on the right."], [`${g}+x²`, "x + x is 2x, not x²."], [`${g + 2}x`, `You can’t add ${g} and 2x together.`]], sonst: `Add the three pieces: x, ${g} and x.`, hilfen: [`x + ${g} + x = ${g} + 2x.`] },
      { frage: "A = ½ · base · height. Set up A(x). You can leave the parentheses. Instead of ½ you can type 0.5.", term: E, klammern: true, ok: `½ · (${g} + 2x) · (${h} − x) = ${E}.`, fehler: [[`(${g}+2x)*(${h}-x)`, "Almost. For a triangle you need half of that."], [`${g / 2}+2x*${h}-x`, "Put parentheses around each side."], [`0.5*(${g}+x)*(${h}-x)`, "The base gets longer at both ends, so by 2x."]], sonst: `Put ${g} + 2x and ${h} − x into the formula, each one in parentheses.`, hilfen: [`Base: (${g} + 2x). Height: (${h} − x).`, `To type it: 0.5(${g} + 2x)(${h} − x).`] }] };
  },
  trapez() {
    let a, c, h; do { c = zw(2, 5); a = c + zw(3, 6); h = zw(4, 9); } while ((a + c) % 2 || a + c === 2 * h); const s = a + c, x = Math.min(2, h * .35), E = summe([s * h / 2, (h - s) / 2, -.5]), z = hoch => trapez(SU, { a, c, h, x, t: { a: a + "", h: hoch ? "" : h + "", hoch } });
    return { was: `A trapezoid has the bases a = ${a} cm (bottom) and c = ${c} cm (top) and the height h = ${h} cm. Your book may call the bases b₁ and b₂. c gets x cm longer, and the height gets x cm shorter.`, ende: false, zeig: i => z(i ? `${h} − x` : ""), schritte: [
      { frage: "Add a and the new c. How much is a + c? Write it with x.", term: `${s}+x`, roh: true, ok: `${a} + ${c} + x = ${s} + x. The new height is ${h} − x.`, fehler: [[`${s}`, "c still gets x longer."], [`${c}+x`, `That is only c. You still have to add a = ${a}.`], [`${s}+2x`, "Only c gets longer, a stays the same. So there is just one x."], [`${s}x`, `The ${s} has no x. Write a plus.`]], sonst: `a = ${a} and the new c = ${c} + x.`, hilfen: [`New c: ${c} + x.`, `${a} + ${c} + x = ${s} + x.`] },
      { frage: "Trapezoid: A = ½ · (a + c) · h. Set up A(x). You can leave the parentheses. Instead of ½ you can type 0.5.", term: E, klammern: true, ok: `A(x) = ½ · (${s} + x) · (${h} − x). Multiplied out: ${E}.`, fehler: [[`(${s}+x)*(${h}-x)`, "Almost. The formula also has a ½."], [`${s / 2}+x*${h}-x`, "Put parentheses around a + c and around h."]], sonst: `Put ${s} + x and ${h} − x into the formula, each one in parentheses.`, hilfen: [`a + c: (${s} + x). h: (${h} − x).`, `To type it: 0.5(${s} + x)(${h} − x).`] }] };
  },
  punkt() {
    let g, n, x, k, h; do { k = wuerfel([1, 2, 3]); g = 2 * zw(2, 4); n = zw(2, 4); x = 2 * zw(1, 4); h = .5 * x + n - k; } while (n <= k || (g === 6 && n === 3 && k === 1) || h < 2 || h === g / 2 || .5 * x === n); const Y = .5 * x + n, A = g * h / 2, B = [1 + g, k], T = `y = 0.5x + ${n}`;
    const o = { A: [1, k], B, n, x };
    return { was: `A(1, ${k}) and B(${B[0]}, ${k}) stay put. Cₙ is on the line ${T}. 1 square is 1 cm wide and 1 cm tall.`, zeig: i => wandern(SU, { ...o, name: "Cₙ", ohneC: i === 0, hoehe: i === 1 ? "?" : i > 1 ? h + "" : "", grund: i > 0 ? g + "" : "" }), schritte: [
      { frage: `Cₙ is at x = ${x}. What is y?`, einheit: "", wert: Y, ok: `0.5 · ${x} + ${n} = ${Y}.`, fehler: [{ wert: x, text: `${x} is the x-coordinate. Put it into 0.5x + ${n}.` }, { wert: .5 * x, text: `You still need the + ${n}.` }].filter(f => f.wert !== Y), sonst: `Put ${x} in for x.`, hilfen: [`0.5 · ${x} = ${x / 2}, and ${x / 2} + ${n} = ${Y}.`] },
      { frage: "What is the area of triangle ABCₙ?", einheit: "cm²", wert: A, ok: `Height: ${Y} − ${k} = ${h}. Area: ½ · ${g} · ${h} = ${A}.`, fehler: [{ wert: g * Y / 2, text: `The height starts at AB, at y = ${k}. Work out ${Y} − ${k}.` }, { wert: g * h, text: "For a triangle you take half of base times height." }, { wert: h, text: `${h} is the height. Use it to find the area.` }].filter(f => f.wert !== A), sonst: `First find the height: from y = ${k} up to Cₙ. Then ½ · base · height.`, hilfen: [`Height: ${Y} − ${k} = ${h}. The base AB is ${g} cm long.`, `½ · ${g} · ${h} = ${A}.`] }] };
  }
};
let richtig = 0, nr = 0, akt = null, soll = null;
const PLAN = ["recht", "rueck", "grenze", "dreieck", "wert", "trapez", "punkt"];
function ueben() {
  let a; do a = ARTEN[PLAN[nr] || wuerfel(PLAN)](); while (akt && a.was === akt.was); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; stopp(SU); SU.closest(".rahmen").classList.remove("klebt"); SU.closest(".rahmen").querySelector(".ecke")?.remove();
  const schritte = a.schritte.map(s => s.term ? { ...s, fehler: s.fehler.filter(f => !gleich(wertVon(f[0]), wertVon(s.term))) } : s);
  folge($("a-ueben"), schritte, { offen: true, ende: a.ende, zeig: i => { if (i < schritte.length) soll = schritte[i]; a.zeig(i); SU.setAttribute("aria-label", "Drawing for the problem: " + a.was); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { if (soll.wert !== undefined) return soll.wert; probeTerm = String(soll.term); return KENNZAHL; };
dreieck($("b-erwisch-1"), { g: 10, h: 6, x: 2, xm: 2, t: { g: "10", dx: "x", wx: "x", h: "6" } });
erwisch([["New height: 6 − x", "This line is correct. The height was 6 cm and gets x shorter."], ["New base: 10 + x", null], ["A(x) = ½ · (10 + x) · (6 − x)", "He put in what he found before correctly. But an earlier line is already wrong."], ["A(x) = 30 − 2x − 0.5x²", "This really does follow from the line before. The mistake is higher up."]],
  { richtig: { 2: "New base: 10 + x + x = 10 + 2x", 3: "", 4: "" }, tipp: "Look at the base in the picture. How many times is x added?", ok: "The base gets longer at both ends. He forgot the x at the left end." });
{ const svg = $("b-erwisch-2"), z = (ges, hoch) => dreieck(svg, { g: 10, h: 6, x: 2, xm: 2, t: { g: "10", dx: "x", wx: "x", h: hoch ? "" : "6", hoch, ges } });
folge($("a-erwisch-2"), [
  { frage: "How long is the new base really? Write it with x.", term: "10+2x", roh: true, ok: "x + 10 + x = 10 + 2x. The new height is 6 − x.", fehler: [["10+x", "That is what the professor wrote. In the picture, x is added twice."], ["12x", "You can’t add 10 and 2x together."], ["10+x²", "x + x is 2x, not x²."]], sonst: "Add the three pieces in the picture.", hilfen: ["x + 10 + x.", "10 + 2x."] },
  { frage: "A = ½ · base · height. Set up A(x), without parentheses and with like terms combined.", term: "30+x-x²", ok: "½ · (10 + 2x) · (6 − x) = ½ · (60 + 2x − 2x²) = 30 + x − x².", fehler: [["60+2x-2x²", "Almost. For a triangle you still have to take half of that."], ["30-2x-0.5x²", "That is the professor’s result. The base is 10 + 2x."], ["30-x-x²", "−10x + 12x is +2x, and half of that is +x."], ["30-x²", "The part with x is still missing: −10x + 12x."], ["30+2x-2x²", "You only cut 60 in half. Halve 2x and 2x² too."]], sonst: "First multiply out (10 + 2x) · (6 − x). Then halve all of it.", hilfen: ["(10 + 2x) · (6 − x) = 60 − 10x + 12x − 2x².", "Combined: 60 + 2x − 2x².", "Half of it: 30 + x − x²."] }],
  { ende: "30+x-x²", zeig: i => i === 0 ? z("?") : z("10 + 2x", "6 − x") }); }
{ const svg = $("b-decke-2"); folge($("a-decke-2"), [
  { frage: "For which x is the blanket 23 dm long?", einheit: "", wert: 9, ok: "14 + 9 = 23.", fehler: [{ wert: 23, text: "23 dm is the new length. x is the piece that is added." }, { wert: 37, text: "You added. From 14 to 23 is only a few dm." }, { wert: 13, text: "Start from the length: 14 + x = 23." }], sonst: "14 + x = 23. How far is it from 14 to 23?", hilfen: ["14 + x = 23.", "23 − 14 = 9."] },
  { frage: "What is the area of the blanket then?", einheit: "dm²", wert: 23, ok: "It is only 10 − 9 = 1 dm wide: 23 · 1 = 23 dm². At the start it was 140 dm².", fehler: [{ wert: 1, text: "1 dm is the width. You still have to multiply length times width." }, { wert: 230, text: "The blanket also got narrower: 10 − 9." }, { wert: 140, text: "That is how big it was at the start. Use the new length and the new width." }, { wert: 437, text: "The strip is cut off the side. So 10 − 9." }, { wert: 207, text: "9 dm are gone from the side. How wide is the blanket then?" }], sonst: "How wide is it at x = 9? Then length times width.", hilfen: ["Width: 10 − 9 = 1 dm.", "23 · 1 = 23."] }],
  { zeig: i => i < 2 ? bett(svg, { breitT: "10 dm", ziel: 23, hoehe: 325 }) : spiel(svg, 3200, t => { const x = 9 * weich(t, 300, 2600); bett(svg, { laenge: 14 + x, breite: 10 - x, gesicht: x > 6 ? "erschrocken" : "verlegen", ...(x === 9 ? { lang: "23 dm", breitT: "1 dm" } : {}), hoehe: 325 }); }) }); }
let endeLauf = 0;
function schalBild(svg, { x, haltung, dreh = 0 }) {
  const add = neuBild(svg, 300), S = 1.3, F = 262, PX = 610, LANG = 23 * 160 * S / 18; svg.classList.add("hell");
  add(kasten(0, 0, 720, 300, { fill: "#e9eef4" })); add(kasten(0, F - 6, 720, 44, { fill: "#d8c4a0" }));
  add(kasten(PX, F - 104, 18, 108, { rx: 4, fill: "#a8743f", stroke: "#6b4720", "stroke-width": 3 })); add(kasten(PX + 10, F - 66, 110, 40, { fill: "#a8743f", stroke: "#6b4720", "stroke-width": 3 })); add(kasten(PX + 18, F - 84, 104, 24, { rx: 6, fill: "#fffdf6", stroke: "#cdbfa6", "stroke-width": 2 }));
  if (!document.body.classList.contains("ohne-prof")) { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${F}) rotate(${dreh}) scale(${S})` })); g.innerHTML = profBild(haltung); socken(g); }
  const w = dreh * Math.PI / 180, hals = [x + 90 * S * Math.sin(w), F - 90 * S * Math.cos(w)], E = [PX + 2, F - 20], d = Math.hypot(E[0] - hals[0], E[1] - hals[1]), schlaff = Math.max(0, 1 - d / LANG), tief = [(hals[0] + E[0]) / 2 - 40 * schlaff, Math.min((hals[1] + E[1]) / 2 + 260 * schlaff, F + 60)];
  const weg = `M${hals[0]} ${hals[1]}Q${tief[0]} ${tief[1]} ${E[0]} ${E[1]}`; for (const [f, b] of [["#24476e", 16], [STOFF, 11]]) { add(el("path", { d: weg, fill: "none", stroke: f, "stroke-width": b, "stroke-linecap": "round" })); add(linie([hals[0] - 13, hals[1] - 1], [hals[0] + 13, hals[1] - 1], { stroke: f, "stroke-width": b + 3 })); }
  add(el("path", { d: weg, fill: "none", stroke: NEU, "stroke-width": 11, "stroke-dasharray": `${d * .34} 2000` })); add(kasten(PX - 6, F - 30, 30, 18, { rx: 5, fill: STOFF, stroke: "#24476e", "stroke-width": 3 }));
  return LANG;
}
async function szeneSchal() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight, sag = t => { blase.textContent = "Professor Thumb: " + t; blase.hidden = false; };
  ziel.innerHTML = '<svg role="img" aria-label="Professor Thumb wears the long, narrow blanket as a scarf. The other end is stuck on the bedpost. The scarf is stretched tight."></svg>'; const svg = ziel.firstChild, A = 500, Z = 372, letzt = "“23 dm long, 1 dm wide. A fine scarf. It’s just stuck on the bed.”"; blase.hidden = true;
  if (!ruhig) {
    schalBild(svg, { x: A, haltung: "stolz" }); sag("“23 dm long, 1 dm wide. A fine scarf.”"); await warte(2000); if (alt()) return;
    await zeitSpanne(1500, alt, u => schalBild(svg, { x: A + (Z - A) * u, haltung: ["steht", { schritt: u * 5 * Math.PI, gesicht: "stolz" }] })); if (alt()) return;
    await zeitSpanne(500, alt, u => schalBild(svg, { x: Z + 8 * u, haltung: "erschrickt", dreh: 16 * Math.sin(u * Math.PI) })); if (alt()) return;
  }
  schalBild(svg, { x: Z + 6, haltung: "verlegen" }); sag(letzt);
}
beimZeigen.ende = szeneSchal;
nachAntwort("a-klammer", { gesicht: "verlegen", satz: "“50 instead of 108. I thought the blanket had shrunk in the wash.”" });
nachHilfe("a-dreieck", { seite: "links" });
nachAntwort("a-graph", { satz: "“At x = 12 I had a very long rectangle. You just couldn’t see it anymore.”" });
starten();

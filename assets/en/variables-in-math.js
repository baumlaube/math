/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const BLAU = "#1259a8", LILA = "#8a1660", ORANGE = "#b84a00", GRAU = "#625d55", DUNKEL = "#24221f";
const neuBild = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const kreis = (x, y, r, attr = {}) => el("circle", { cx: x, cy: y, r, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 92);
const ruheBild = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
const gruppe = (add, attr = {}) => { const g = add(el("g", attr)); return e => (g.append(e), e); };
const da = (e, u) => { e.setAttribute("opacity", Math.min(Math.max(u, 0), 1)); return e; };
const FEST = "\u00a0", festMachen = t => t.replace(/([+−·:=≈÷]) (?=\d|[(?]|[a-z](?![a-zäöüß]))/g, "$1" + FEST).replace(/([\d)]|(?<![a-zA-ZäöüÄÖÜß])[a-z]) (?=[+−·:=≈÷][ \u00a0])/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));
function leseTerm(text) {
  const s = String(text).toLowerCase().split("=").pop().replace(/\btimes\b/g, "*").replace(/(\d)\s+(?=\d)/g, "$1#").replace(/\s/g, "").replace(/[−–—]/g, "-").replace(/[·×∙•]/g, "*").replace(/[:÷]/g, "/").replace(/,/g, ".");
  if (!s || !/^[-+*/().\da-z]+$/.test(s) || /[a-z]{3}/.test(s)) return null;
  let i = 0, kaputt = false; const namen = new Set(s.match(/[a-z]/g) || []);
  const faktor = () => {
    if (s[i] === "-") { i++; const f = faktor(); return v => -f(v); }
    if (s[i] === "(") { i++; const f = summe(); if (s[i] !== ")") kaputt = true; i++; return f; }
    if (/[a-z]/.test(s[i] || "")) { i++; return v => v; }
    const m = s.slice(i).match(/^\d+(\.\d+)?/); if (!m) { kaputt = true; i++; return () => NaN; } i += m[0].length; return () => +m[0];
  };
  const produkt = () => { let f = faktor(); while (i < s.length && !kaputt && !/[-+)]/.test(s[i])) { const a = f, geteilt = s[i] === "/"; if (/[*/]/.test(s[i])) i++; const b = faktor(); f = geteilt ? v => a(v) / b(v) : v => a(v) * b(v); } return f; };
  const summe = () => { if (s[i] === "+") i++; let f = produkt(); while (i < s.length && !kaputt && /[-+]/.test(s[i])) { const a = f, m = s[i++] === "-" ? -1 : 1, b = produkt(); f = v => a(v) + m * b(v); } return f; };
  const f = summe(); return kaputt || i < s.length ? null : { f, namen };
}
const gleich = (a, b) => { const p = leseTerm(a), q = leseTerm(b); return !!p && !!q && [2, 3, 7, 11.5].every(v => Math.abs(p.f(v) - q.f(v)) < 1e-9); };
let probeTerm = null;
const KENNZAHL = 918273;
function termAufgabe(ziel, s, innen, { frage, letzt, fertig }) {
  const v = s.name || "x"; ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><form class="eingabe term">${innen}<button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), hilfen = s.hilfen; let versuche = 0, stufe = 0, zu = false;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = html; inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  const abgeben = (text, leer) => {
    if (zu) return; const t = leseTerm(text);
    if (!text.trim()) return zeig(`<p>${leer}</p>`, "hinweis");
    if (/[a-z]\s*\d/i.test(text)) return zeig(`<p>Write the number in front of the letter, for example 7${v}. Or put an operation sign between them.</p>`, "hinweis");
    if (!t) return zeig(`<p>I can’t read that yet. An expression looks like this, for example: 7 · ${v} + 9.</p>`, "hinweis");
    if ([...t.namen].some(n => n !== v)) return zeig(`<p>In this problem the variable is called ${v}. Use that letter.</p>`, "hinweis");
    if (gleich(text, s.soll)) {
      zu = true; box.classList.add("geloest"); box.querySelectorAll("form button, .tasten, .ziffern, .karten").forEach(b => { b.hidden = true; }); const f = box.querySelector("input"); if (f) f.readOnly = true;
      if (letzt) zeig(`<p><strong>Correct.</strong> ${s.ok}</p>`, "ok"); return fertig(aus, stufe);
    }
    versuche++; const f = (s.fehler || []).find(x => gleich(x[0], text));
    let r = `<p>${f ? f[1] : !t.namen.size ? `The variable ${v} is still missing. The expression has to work for every number.` : s.sonst}</p>`;
    if (versuche >= 2) { mehr(); r += "<p><strong>Let’s go through it together:</strong></p>" + hilfeText(); } zeig(r, "hinweis");
  };
  return { box, abgeben };
}
function termFeld(ziel, s, o) {
  const { box, abgeben } = termAufgabe(ziel, s, `<div class="tasten" role="group" aria-label="Insert symbols"></div><small class="ziffern">Type the numbers yourself.</small><input type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Your expression">`, o), feld = box.querySelector("input");
  for (const [z, n] of [[s.name || "x", s.name || "x"], ["+", "plus"], ["−", "minus"], ["·", "times"], ["÷", "divided\u0020by"]]) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = z; b.setAttribute("aria-label", n);
    b.onpointerdown = e => { if (document.activeElement === feld) e.preventDefault(); };
    b.onclick = () => { const a = feld.selectionStart ?? feld.value.length, e = feld.selectionEnd ?? a; feld.setRangeText(z, a, e, "end"); feld.focus({ preventScroll: true }); };
    box.querySelector(".tasten").append(b);
  }
  box.querySelector("form").onsubmit = e => { e.preventDefault(); if (probeTerm !== null && feld.value === String(KENNZAHL)) { feld.value = probeTerm; probeTerm = null; } abgeben(feld.value, "Type your expression first. There are keys above the box for letters and operation signs."); };
}
function kartenBau(ziel, s, o) {
  const { box, abgeben } = termAufgabe(ziel, s, `<div style="flex-basis:100%"><div class="bauplatz" role="status" aria-label="Your expression"></div><div class="karten" role="group" aria-label="Cards"></div></div>`, o), platz = box.querySelector(".bauplatz"), karten = box.querySelector(".karten"), liegt = [], weg = document.createElement("button");
  const male = () => { platz.innerHTML = liegt.length ? liegt.map(b => `<span>${b.textContent}</span>`).join("") : "<small>Your expression appears here.</small>"; weg.disabled = !liegt.length; };
  const NAME = { "+": "plus", "−": "minus", "·": "times", "÷": "divided\u0020by" };
  s.karten.forEach(k => { const b = document.createElement("button"); b.type = "button"; b.textContent = k; b.setAttribute("aria-label", "Card " + (NAME[k] || k)); b.onclick = () => { b.disabled = true; liegt.push(b); male(); }; karten.append(b); });
  weg.type = "button"; weg.className = "loeschen"; weg.textContent = "Take back last card"; weg.onclick = () => { liegt.pop().disabled = false; male(); }; karten.append(weg); male();
  box.querySelector("form").onsubmit = e => { e.preventDefault(); abgeben(liegt.map(b => b.textContent).join(" "), "First tap the cards, one after another."); };
}
function wahl(ziel, { antworten }, { frage, fertig }) {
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
function folge(ziel, schritte, { zeig = () => {}, offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Part ${i + 1} of ${n}</span>` : "") + s.frage;
    const fertig = (aus, stufe = 0) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      los(i + 1, s.ok ?? s.antworten.find(a => a[1])[2]); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i); const o = { frage, letzt, fertig };
    if (s.antworten) return wahl(ziel, s, o); if (s.karten) return kartenBau(ziel, s, o); if (s.soll) return termFeld(ziel, s, o);
    aufgabe(ziel, { einheit: "", tol: .004, ...s, frage, offen: true, dann: (v, h) => fertig(ziel.querySelector(".antwort"), h) }); if (!s.einheit) ziel.querySelector("input")?.setAttribute("aria-label", "Your answer");
  };
  los(0);
}
const stift = document.createElement("canvas").getContext("2d"), breit = (t, px) => { stift.font = `600 ${px}px system-ui, sans-serif`; return stift.measureText(t).width; };
function termText(p, t, px = 44, { anker = "middle", farben = {} } = {}) {
  const e = gr(schrift(p, "", "", anker), px); e.setAttribute("xml:space", "preserve");
  t.split(/(\d+|\?|(?<![a-zA-Zäöüß])[a-z](?![a-zäöüß]))/).forEach(s => { if (s) e.append(el("tspan", { class: s === "?" ? "t-klein" : farben[s] || (/^[a-z]$/.test(s) ? "t-gross" : "") }, s)); }); return e;
}
const text = (p, t, px = 34, f = DUNKEL, anker = "middle") => { const e = gr(schrift(p, t, "", anker), px); e.style.fill = f; return e; };
function reihe(teile, px, mitteX, luft = px * .26) { const b = teile.map(t => breit(t, px)), g = b.reduce((s, v) => s + v, 0) + luft * (teile.length - 1); let x = mitteX - g / 2; return b.map(v => { const m = x + v / 2; x += v + luft; return m; }); }
const keks = (add, x, y, r = 15, rand = "#8a5a2b") => { add(kreis(x, y, r, { fill: "#dca866", stroke: rand, "stroke-width": r / 6 + .5 })); for (const [a, b] of [[-.35, -.3], [.35, -.05], [-.15, .42]]) add(kreis(x + a * r, y + b * r, r * .16, { fill: "#5b3518" })); };
const teller = (add, x, y, b = 58) => { add(el("ellipse", { cx: x, cy: y, rx: b, ry: b * .3, fill: "#fff", stroke: "#8b95a3", "stroke-width": 3 })); add(el("ellipse", { cx: x, cy: y - 1, rx: b * .66, ry: b * .17, fill: "#eef1f5" })); };
const KLEID = ["#2f7f63", "#c2602a", "#5b6fb0", "#a8487a", "#7a8a2e", "#3b8aa8"], HAUT = ["#f2c6a0", "#c98d5e", "#8a5a3c", "#e8b48a"], HAAR = ["#3b2c21", "#8a4b1e", "#1d1a19", "#c99a3a"];
function gast(add, x, y, s = 1, i = 0, attr = {}) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})`, ...attr })), l = { stroke: "#3b2c21", "stroke-width": 2 };
  g.append(kasten(-12, -14, 9, 14, { fill: "#37312e" }), kasten(3, -14, 9, 14, { fill: "#37312e" }), el("path", { d: "M-22-10L-16-52Q0-66 16-52L22-10Z", fill: KLEID[i % 6], ...l }), kreis(0, -76, 18, { fill: HAUT[i % 4], ...l }),
    el("path", { d: i % 2 ? "M-20-72Q-24-98 0-98Q24-98 20-72Q12-86-4-86Q-14-84-20-72Z" : "M-18-78Q-16-97 2-97Q20-95 18-78Q4-88-18-78Z", fill: HAAR[i % 4] }), kreis(-6, -76, 2.2, { fill: "#1d1a19" }), kreis(6, -76, 2.2, { fill: "#1d1a19" }), el("path", { d: "M-5-68Q0-64 5-68", fill: "none", stroke: "#3b2c21", "stroke-width": 2 })); return g;
}
const profi = (add, x, y, wie = "steht", s = 1, blick = 1) => { const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) scale(${s * blick} ${s})` })); g.innerHTML = profBild(wie); return g; };
const murmel = (add, x, y, r = 13, f = "#3b8aa8") => { add(kreis(x, y, r, { fill: f, stroke: "#1f4d60", "stroke-width": 2 })); add(kreis(x - r * .3, y - r * .35, r * .25, { fill: "#fff", opacity: .8 })); };
function tuete(add, x, y, s = 1, t = "x", auf = 0) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})` })), p = el("path", { d: "M-42 0L-38-88L-30-96L-20-88L-10-96L0-88L10-96L20-88L30-96L38-88L42 0Z", fill: "#dcb67c", stroke: "#8a6a3e", "stroke-width": 3, "stroke-linejoin": "round" });
  if (auf) da(p, 1 - .75 * auf); g.append(p);
  if (auf < 1) { const l = el("g"), e = text([0, -42], t, 40, BLAU); e.style.stroke = "none"; l.append(kasten(-24, -66, 48, 44, { rx: 6, fill: "#fff" }), e); da(l, 1 - auf); g.append(l); } return g;
}
function zettel(add, x, y, b, h, w = 0, f = "#fffef6") { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w})` })); g.append(kasten(-b / 2, -h / 2, b, h, { rx: 3, fill: f, stroke: "#a99f8b", "stroke-width": 2 })); return e => (g.append(e), e); }
function mass(add, x0, x1, y, t, { px = 36, ueber = false, f = GRAU } = {}) { const s = { stroke: f, "stroke-width": 3 }; add(linie([x0, y], [x1, y], s)); for (const x of [x0, x1]) add(linie([x, y - 8], [x, y + 8], s)); return t ? add(termText([(x0 + x1) / 2, y + (ueber ? -26 : 30)], t, px)) : null; }
const flug = (von, nach, u, hoch = 60) => { const r = misch(von, nach, u); r[1] -= hoch * Math.sin(u * Math.PI); return r; };
let saat = 7; const zufall = () => (saat = saat * 16807 % 2147483647) / 2147483647;
const BLATT = Array.from({ length: 150 }, (_, i) => { const u = (zufall() + zufall() + zufall()) / 1.5 - 1, x = u * 190, oben = 112 * Math.exp(-((x / 105) ** 2)); return { x, y: 372 - oben * zufall() ** .7, w: zufall() * 90 - 45, start: zufall(), hin: i % 3 === 0 }; }).sort((a, b) => b.y - a.y).map((b, i, a) => ({ ...b, nr: i / a.length }));
function fest(svg, { px = 330, wie = "steht", berg = 0, tuer = 0, gaeste = [], weg = 0 }) {
  const add = neuBild(svg, 420);
  add(kasten(0, 0, 720, 340, { fill: "#f3e6cd" })); add(kasten(0, 340, 720, 80, { fill: "#c79a66" })); add(kasten(0, 332, 720, 9, { fill: "#a87a48" }));
  add(kasten(578, 128, 124, 212, { fill: "#8a5a34" })); add(kasten(588, 138, 104, 202, { fill: "#a9d3ea" })); add(el("path", { d: "M588 340V286Q640 268 692 286V340Z", fill: "#8cc36c" }));
  if (tuer) gaeste.filter(g => g[4]).forEach(g => gast(add, g[0], g[1], g[2], g[3], { opacity: weich(tuer, .3, .5) }));
  const bt = 104 * (1 - tuer * .88); add(kasten(588, 138, bt, 202, { fill: "#b97b46", stroke: "#6b4326", "stroke-width": 3 })); if (tuer < .5) add(kreis(588 + bt - 14, 244, 6, { fill: "#f2cf63", stroke: "#6b4326", "stroke-width": 2 }));
  const blatt = b => {
    if (!berg || b.nr > berg) return; let x = px + b.x, y = b.y, w = b.w, o = 1;
    if (weg) { const u = weich(weg, b.start * .5, .5); x += (b.x > 0 ? 1 : -1) * u * 260; y -= 420 * u; w += u * 260; o = 1 - weich(u, .7, .3); if (u === 1) return; }
    const g = add(el("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${w.toFixed(0)})`, opacity: o })); g.append(kasten(-34, -20, 68, 40, { fill: "#fffef6", stroke: "#a99f8b", "stroke-width": 1.8 }), el("path", { d: "M-24-8H10M-24 5H22", stroke: "#8f98a8", "stroke-width": 4 }));
  };
  BLATT.filter(b => b.hin).forEach(blatt); profi(add, px, 392, wie, 1.25, -1); BLATT.filter(b => !b.hin).forEach(blatt);
  gaeste.filter(g => !g[4]).forEach(g => gast(add, ...g));
  return add;
}
const KEKSE4 = [[-22, 0], [8, 6], [-6, -20], [24, -16]], KEKSE5 = [[-30, 2], [0, 7], [30, 2], [-15, -19], [15, -19]];
{ const svg = $("b-fest-1"), X = [92, 246, 400], male = t => {
  const add = neuBild(svg, t < 0 ? 380 : 440); svg.setAttribute("viewBox", `0 -86 720 ${t < 0 ? 460 : 520}`); add(text([246, -30], "3 guests", 38, BLAU)); X.forEach((x, i) => gast(add, x, 200, 1.7, i)); profi(add, 600, 204, "steht", 1.2);
  add(kasten(0, 200, 720, 20, { fill: "#a87a48" })); add(kasten(0, 220, 720, 84, { fill: "#c79a66" }));
  [...X, 600].forEach((x, i) => { teller(add, x, 262, i === 3 ? 66 : 58); (i === 3 ? KEKSE5 : KEKSE4).forEach(([a, b], k) => { const u = t < 0 ? 0 : weich(t, 300 + i * 650 + k * 100, 350); if (u) keks(gruppe(add, { opacity: Math.min(u * 3, 1) }), x + a, 256 + b - (1 - u) * 90, 15); }); add(text([x, 340], i === 3 ? "5 cookies" : "4 cookies", 34, i === 3 ? LILA : DUNKEL)); });
  if (t >= 0) da(add(termText([360, 404], "4 · 3 + 5 = 17", 46, { farben: { 3: "t-gross", 5: "t-z" } })), weich(t, 3000, 500)); };
male(-1); aufgabe($("a-fest-1"), { frage: "How many cookies does he need for 3 guests and himself?", einheit: "cookies", wert: 17, tol: 0, dann: () => spiel(svg, 3600, male), ok: "3 guests with 4 cookies each make 4 · 3 = 12. Add 5 for the professor: 12 + 5 = 17.",
  fehler: [{ wert: 12, text: "12 cookies are for the guests. The professor wants 5, too." }, { wert: 9, text: "That is enough for 1 guest and the professor. But there are 3 guests." }, { wert: 27, text: "Only the guests get 4 cookies. First work out 4 · 3, then add the 5." }, { wert: 32, text: "Multiply first: 4 · 3. Only then add the 5." }],
  sonst: "Each of the 3 guests gets 4 cookies. Then there are 5 for the professor.", hilfen: ["Together the guests get 4 · 3 = 12 cookies.", "Add 5 cookies for the professor: 12 + 5 = 17."] }); }
beimZeigen["fest-1"] = einmal(filmBuehne($("fest-1"), szeneFilm("zettelberg-1", "A kid comes to Professor Thumb’s party and wants cookies. He thinks of 4 cookies for the kid and 5 for himself and writes 4 times 1 plus 5 on a note. More and more kids arrive, and for every number he writes a new note: 4 times 2 plus 5, 4 times 3 plus 5, 4 times 7 plus 5. He angrily throws the pile of notes into the air. Then he has an idea and holds up one single note in front of many kids: 4 times x plus 5.")));
function knopf(add, [x, y, b, h], name, tun, attr = {}) {
  const g = add(el("g", { role: "button", tabindex: 0, "aria-label": name })); g.append(kasten(x, y, b, h, { class: "feld", rx: 10, fill: "#fff", stroke: "#1259a8", "stroke-width": 3, ...attr }));
  g.onclick = tun; g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tun(); } }; return e => (g.append(e), e);
}
const melde = (ziel, html, art) => { ziel.setAttribute("role", "status"); ziel.className = "antwort " + art; ziel.innerHTML = `<p>${html}</p>`; inSicht(ziel); };
{ const svg = $("b-fest-2"), aus = $("a-fest-2"), Y = [58, 158, 258], TEIL = n => ["4", "·", n + "", "+", "5"], X = reihe(TEIL(3), 52, 500, 20); let zu = false;
  const GRUND = { 4: "The 4 is on every note. Each guest always gets 4 cookies. Which number is different on every note?", 5: "The 5 is on every note. The professor always wants that many cookies. Which number is different on every note?" };
  const tipp = z => { if (zu) return; if (z !== "3") return melde(aus, GRUND[z], "hinweis"); zu = true; melde(aus, "<strong>Correct.</strong> The 1 turns into 2, then 3. That is the number of guests. The 4 and the 5 always stay the same.", "ok"); geloest(aus, aus); spiel(svg, 3600, male); };
  function male(t) { const add = neuBild(svg, t < 0 ? 320 : 420);
    Y.forEach((y, i) => zettel(add, 360, y, 660, 84)(text([-190, 2], i ? i + 1 + " guests" : "1 guest", 40)));
    Y.forEach((y, i) => TEIL(i + 1).forEach((w, k) => { const neu = k === 2 && t >= 0, e = gr(schrift([X[k], y + 2], w, neu ? "t-gross" : ""), 52);
      if (i === 2 && k % 2 === 0 && t < 0) knopf(add, [X[k] - 32, y - 36, 64, 72], "Number" + w, () => tipp(w))(e); else { if (neu) da(add(kasten(X[k] - 27, y - 33, 54, 66, { rx: 8, fill: "none", stroke: BLAU, "stroke-width": 4 })), weich(t, 300 + i * 600, 300)); add(e); } }));
    if (t >= 0) { const u = weich(t, 2300, 700), y = 358, g = gruppe(add, { opacity: u, transform: `translate(0 ${(1 - u) * 40})` }); zettel(g, 360, y, 660, 84, 0, "#eaf2fb")(text([-190, 2], "? guests", 40)); TEIL("").forEach((w, k) => g(k === 2 ? kasten(X[2] - 27, y - 33, 54, 66, { rx: 8, fill: "#fff", stroke: BLAU, "stroke-width": 4, "stroke-dasharray": "8 6" }) : gr(schrift([X[k], y + 2], w), 52))); } }
  male(-1); }
{ const svg = $("b-fest-3"), ziel = $("a-fest-3"); let n = 3, zu = false;
  const male = t => { const add = neuBild(svg, 350), z = zettel(add, 330, 58, 560, 92), T = ["4", "·", "20", "+", "5"], X = reihe(T, 54, t < 0 ? -80 : 0, 18), u = t < 0 ? 0 : weich(t, 600, 800), p = X[2];
    T.forEach((w, k) => { if (k !== 2) z(gr(schrift([X[k], 2], w, k === 4 ? "t-z" : ""), 54)); }); z(kasten(p - 38, -36, 76, 72, { rx: 8, fill: "#eaf2fb", stroke: BLAU, "stroke-width": 3 }));
    z(gr(schrift([0, 0], u < .5 ? n : "x", "t-gross"), 54)).setAttribute("transform", `translate(${p} 2) scale(${Math.max(Math.abs(Math.cos(u * Math.PI)), .05)} 1)`);
    if (t < 0) { z(gr(schrift([140, 2], "="), 54)); z(gr(schrift([210, 2], 4 * n + 5), 54)); }
    const boden = 296; for (let k = 0; k < 5; k++) keks(add, 44, 176 + k * 25, 11.5, LILA); profi(add, 44, boden + 42, "steht", .24);
    for (let i = 0; i < n; i++) { const x = 100 + i * 31, g = gruppe(add, { opacity: 1 - .6 * u }); for (let k = 0; k < 4; k++) keks(g, x, 201 + k * 25, 11.5); gast(g, x, boden + 40, .34, i); } };
  ziel.innerHTML = `<div class="aufgabe"><p>For how many guests does he need exactly 45 cookies? Set the slider and then tap “This fits”.</p><label class="regler">Number of guests: <output>3</output><input type="range" min="1" max="20" value="3"></label><div class="knoepfe"><button type="button" class="haupt" data-symbol="check">This fits</button></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, r = box.querySelector("input"), aus = box.querySelector(".antwort"), zeig = (h, a) => { aus.className = "antwort " + a; aus.innerHTML = `<p>${h}</p>`; inSicht(aus); };
  r.oninput = () => { if (zu) return; n = +r.value; box.querySelector("output").textContent = n; male(-1); };
  box.querySelector(".haupt").onclick = () => { if (zu) return; const k = 4 * n + 5;
    if (n !== 10) return zeig(`With ${n === 1 ? "1 guest" : n + " guests"} you get ${k} cookies, which is too ${k > 45 ? "many. Move to the left." : "few. Move to the right."}`, "hinweis");
    zu = true; r.disabled = true; box.classList.add("geloest"); box.querySelector(".knoepfe").hidden = true; zeig("<strong>Correct.</strong> 4 · 10 + 5 = 45. The calculation is the same every time, only the number of guests changes. You write a letter in its place, usually x. Then one note is enough for any number.", "ok"); geloest(ziel, aus); spiel(svg, 1800, male); };
  male(-1); }
{ const svg = $("b-platz"), male = t => { const add = neuBild(svg, t < 0 ? 150 : 300), z = zettel(add, 360, 74, 460, 110), T = ["4", "·", "x", "+", "5"], X = reihe(T, 64, 0, 22); T.forEach((w, k) => z(gr(schrift([X[k], 3], w, k === 2 ? "t-gross" : ""), 64)));
    if (t >= 0) { const x = 360 + X[2], u = weich(t, 300, 400), v = weich(t, 1700, 400), a = 360 + X[0] - 24, b = 360 + X[4] + 24; da(add(linie([x, 116], [x, 158], { stroke: BLAU, "stroke-width": 5 })), u); nameFliegt(add(text([x, 182], "Variable", 40, BLAU)), t, 300, [x, 80]);
      da(add(el("path", { d: `M${a} 208V224H${b}V208`, fill: "none", stroke: ORANGE, "stroke-width": 5 })), v); nameFliegt(add(text([360, 258], "Expression", 40, ORANGE)), t, 1700, [360, 80]); for (const q of [a, b]) da(add(linie([q, 134], [q, 200], { stroke: ORANGE, "stroke-width": 2, "stroke-dasharray": "3 8" })), v); } };
  folge($("a-platz"), [{ frage: "What does x stand for?", antworten: [
    ["for one guest", false, "4 · x is a multiplication. You can’t multiply by a person, only by a number."],
    ["for the number of cookies", false, "The whole note works out how many cookies he needs. The x is where 1, 2 and 3 used to be. What were they?"],
    ["for the number of guests", true, "x stands for a number: however many guests come. A letter like this is called a <strong>variable</strong>. The whole calculation 4 · x + 5 is called an <strong>expression</strong>. 3 + 5 is an expression, too."]] }], { zeig: i => { if (i) { $("regel-platz").hidden = false; spiel(svg, 3000, male); } else male(-1); } }); }
{ const svg = $("b-maschine"), male = (n, t) => { const add = neuBild(svg, 440), rein = t < 0 ? 0 : weich(t, 200, 700), tausch = t < 0 ? 0 : weich(t, 1000, 600), raus = t < 0 ? 0 : weich(t, 2200, 700), st = { stroke: "#3f4b5a", "stroke-width": 4, "stroke-linejoin": "round" };
    const kugel = (x, y, w, f, kl) => { const g = add(el("g")); g.append(kreis(x, y, 38, { fill: "#fff", stroke: f, "stroke-width": 5 }), gr(schrift([x, y + 2], w, kl), 44)); return g; };
    if (raus) da(kugel(360, 330 + 66 * raus, 4 * n + 5, ORANGE, "t-klein"), raus * 4);
    if (rein < 1) { kugel(360, 46 + 90 * rein, n, BLAU, "t-gross"); if (!rein) add(text([414, 48], "for x", 36, BLAU, "start")); }
    add(el("path", { d: "M270 96H450L396 160H324Z", fill: "#c3ccd8", ...st })); add(kasten(120, 158, 480, 176, { rx: 18, fill: "#dfe5ec", ...st })); add(kasten(160, 192, 400, 100, { rx: 8, fill: "#fff", ...st })); add(kasten(310, 332, 100, 24, { fill: "#8d99a8", ...st })); for (const x of [140, 580]) add(kreis(x, 178, 5, { fill: "#3f4b5a" }));
    const T = ["4", "·", tausch < .5 ? "x" : n + "", "+", "5"], X = reihe(["4", "·", "0", "+", "5"], 58, 360, 18); T.forEach((w, k) => add(gr(schrift([0, 0], w, k === 2 ? "t-gross" : ""), 58)).setAttribute("transform", `translate(${X[k]} 244) scale(${k === 2 ? Math.max(Math.abs(Math.cos(tausch * Math.PI)), .05) : 1} 1)`));
    if (t < 0) { add(kreis(360, 398, 36, { fill: "none", stroke: ORANGE, "stroke-width": 4, "stroke-dasharray": "8 7" })); add(gr(schrift([360, 400], "?", "t-klein"), 48)); } };
  folge($("a-maschine"), [
    { frage: "Substitute x = 6. Which number comes out at the bottom?", wert: 29, ok: "4 · 6 + 5 = 24 + 5 = 29. Those are the cookies for 6 guests and the professor.", fehler: [{ wert: 51, text: "You turned the 4 and the 6 into the number 46. But there is a times dot between them: 4 · 6." }, { wert: 15, text: "You added everything. There is a times dot between 4 and x." }, { wert: 44, text: "Order of operations: first work out 4 · 6, then add 5." }, { wert: 24, text: "4 · 6 is right. The + 5 is still missing." }], sonst: "Copy the calculation, but with 6 in place of x.", hilfen: ["The 6 takes the place of x: 4 · 6 + 5.", "Multiply first: 4 · 6 = 24.", "24 + 5 = 29."] },
    { frage: "Now a different number goes in: x = 0. Which number comes out at the bottom?", wert: 5, ok: "4 · 0 + 5 = 0 + 5 = 5. If no guest comes, only the professor needs cookies.", fehler: [{ wert: 9, text: "4 · 0 is not 4. If 0 guests get 4 cookies each, you need none for them." }, { wert: 45, text: "The 4 and the 0 don’t make 40. There is a times dot between them: 4 · 0." }, { wert: 0, text: "4 · 0 = 0 is right. The + 5 is still missing." }], sonst: "Copy the calculation, but with 0 in place of x.", hilfen: ["4 · 0 + 5.", "4 · 0 = 0.", "0 + 5 = 5."] }],
    { zeig: i => i < 2 ? male([6, 0][i], -1) : spiel(svg, 3000, t => male(0, t)) }); }
{ const svg = $("b-mal"), male = t => { const add = neuBild(svg, 330), X = [130, 330, 530], u = t < 0 ? 0 : weich(t, 300, 700), M = [[-20, -22], [20, -22], [-20, -58], [20, -58]];
    add(text([330, 34], "x = 4", 40, BLAU)); X.forEach((x, i) => { tuete(add, x, 210, 1.35, "x", u); if (u) M.forEach(([a, b]) => murmel(gruppe(add, { opacity: u }), x + a * 1.2, 210 + b * 1.2, 17)); if (t >= 0) { da(add(text([x, 244], "4", 36, BLAU)), u); if (i) da(add(text([x - 100, 244], "+", 36)), u); } });
    if (t < 0) { add(el("path", { d: "M72 224V238H588V224", fill: "none", stroke: GRAU, "stroke-width": 3 })); add(termText([330, 280], "3x = ? in all", 42)); } else da(add(termText([330, 298], "3x = 3 · 4 = 12", 44, { farben: { 4: "t-gross" } })), weich(t, 1300, 500)); };
  folge($("a-mal"), [{ frage: "There are 4 marbles in each bag. How many marbles are there in all?", einheit: "marbles", wert: 12, ok: "3x means 3 · x. For x = 4 that is 3 · 4 = 12. The 3 tells you how many bags there are.", fehler: [{ wert: 34, text: "The 4 doesn’t just move in next to the 3. There is a times dot between 3 and x that we don’t write. Look at the picture: 34 marbles don’t fit into three bags of 4." }, { wert: 7, text: "You worked out 3 + 4. But there are three bags with 4 marbles in each." }, { wert: 4, text: "4 is what one bag holds. There are three bags." }], sonst: "Three bags with 4 marbles in each. Which multiplication is that?", hilfen: ["3x means 3 · x.", "Put 4 in for x: 3 · 4.", "3 · 4 = 12."] }], { zeig: i => i ? spiel(svg, 2000, male) : male(-1) }); }
function verbinde(svg, aus, { links, rechts, hoch = 118, lb = 430, falsch, gut, ende, dann }) {
  let an = null; const paar = new Set(), RX = lb + 90, RB = 710 - RX, y = i => 8 + i * (hoch + 12), mitte = i => y(i) + hoch / 2;
  const tipp = (seite, i) => {
    const id = (seite ? rechts : links)[i].id; if (paar.has(id)) return;
    if (!an || an[0] === seite) { an = [seite, i]; male(seite, i); return melde(aus, seite ? "Now tap what goes with it on the left." : "Now tap the matching expression on the right.", "hinweis"); }
    const l = links[seite ? an[1] : i], r = rechts[seite ? i : an[1]]; an = null;
    if (l.id !== r.id) { male(seite, i); return melde(aus, falsch(l.id, r.id), "hinweis"); }
    paar.add(id); const alles = paar.size === links.length; male(seite, i); melde(aus, "<strong>Correct.</strong> " + gut[id] + (alles ? " " + ende : ""), "ok"); if (alles) dann();
  };
  function male(seite, i) {
    const add = neuBild(svg, y(links.length)); links.forEach((l, a) => { if (paar.has(l.id)) add(linie([lb + 10, mitte(a)], [RX, mitte(rechts.findIndex(r => r.id === l.id))], { stroke: "#1d6b34", "stroke-width": 7 })); });
    [links, rechts].forEach((liste, s) => liste.forEach((e, k) => { const f = [s ? RX : 10, y(k), s ? RB : lb, hoch], zu = paar.has(e.id), aktiv = an && an[0] === s && an[1] === k, g = knopf(add, f, e.name + (zu ? ", matched" : aktiv ? ", selected" : ""), () => tipp(s, k), { stroke: zu ? "#1d6b34" : aktiv ? ORANGE : "#8b95a3", "stroke-width": aktiv ? 6 : 3, fill: zu ? "#e7f4ea" : aktiv ? "#fff1d6" : "#fff" }); e.male(g, f[0], f[1], zu, f[2]); if (s === seite && k === i) svg.lastChild.focus({ preventScroll: true }); }));
  }
  male();
}
const rTerm = (id, t = id) => ({ id, name: "Expression " + t.replace("·", "times").replace("−", "minus").replace("÷", "divided\u0020by"), male: (add, x, y, zu, b) => add(termText([x + b / 2, y + 61], t, 46)) });
{ const T = (n, m) => (add, x, y) => { for (let i = 0; i < n; i++) tuete(add, x + 45 + i * 66, y + 100, .76); for (let i = 0; i < m; i++) murmel(add, x + 45 + n * 66 + i * 38 - 8, y + 84, 15); };
  const L4 = [["5x", 5, 0, "5 bags"], ["x + 5", 1, 5, "1 bag and 5 single marbles"], ["1 · x", 1, 0, "1 bag"], ["2x + 3", 2, 3, "2 bags and 3 single marbles"]].map(([id, n, m, name]) => ({ id, name: "Picture: " + name, male: T(n, m) }));
  const WAS = { "5x": "5x is 5 bags", "x + 5": "x + 5 is 1 bag plus 5 single marbles", "1 · x": "1 · x is 1 bag", "2x + 3": "2x + 3 is 2 bags plus 3 single marbles" }, aus = $("a-tueten");
  verbinde($("b-tueten"), aus, { links: L4, rechts: ["1 · x", "2x + 3", "5x", "x + 5"].map(t => rTerm(t)), falsch: (l, r) => `${WAS[r]}. Find the matching picture.`,
    gut: { "5x": "5 bags with x marbles each: 5 · x, or 5x for short.", "x + 5": "1 bag and 5 single marbles: x + 5.", "1 · x": "One bag is 1 · x. We just write x for it.", "2x + 3": "2 bags and 3 single marbles: 2x + 3." }, ende: "<br>Remember: x by itself means 1 · x, so one x.", dann: () => geloest(aus, aus) }); }
{ const svg = $("b-strich"), K = Array.from({ length: 20 }, (_, i) => [66 + i % 5 * 62, 60 + Math.floor(i / 5) * 62]), G = [100, 260, 420], male = t => { const add = neuBild(svg, 500); add(kasten(24, 22, 332, 270, { rx: 12, fill: "#8d99a8", stroke: "#4c5663", "stroke-width": 4 }));
    add(text([520, 64], "x = 4", 40, BLAU)); add(termText([520, 128], "20 − 3x", 46)); if (t < 0) add(termText([520, 190], "= ?", 46)); else { da(add(termText([520, 190], "= 20 − 12", 42)), weich(t, 2600, 400)); da(add(text([520, 250], "= 8", 46, ORANGE)), weich(t, 3300, 400)); }
    G.forEach((x, i) => { gast(add, x, 440, 1.15, i); teller(add, x, 446, 52); add(text([x, 482], "x", 34, BLAU)); }); add(text([500, 462], "x cookies", 34, BLAU, "start")); add(text([500, 424], "each takes", 34, DUNKEL, "start"));
    K.forEach(([x, y], i) => { const k = 19 - i; if (k >= 12 || t < 0) return keks(add, x, y, 23); const g = Math.floor(k / 4), m = k % 4, u = weich(t, 300 + g * 700 + m * 90, 600); keks(add, ...flug([x, y], [G[g] + [-20, 6, 26, 2][m], 440 + [0, 4, -8, -14][m]], u, 50), 23 - 9 * u); }); };
  folge($("a-strich"), [{ frage: "Each guest takes 4 cookies, so x = 4. How many cookies are left on the tray?", einheit: "cookies", wert: 8, ok: 'The 3 guests take 3 · 4 = 12 cookies together. That leaves 20 − 12 = 8. Multiplying comes before subtracting: the <a href="../order-of-operations/">order of operations</a> still counts when you substitute.', fehler: [{ wert: 68, text: "You worked out 20 − 3 first. But there is a times dot between 3 and x, and multiplying comes first. There is no way 68 cookies are left." }, { wert: 12, text: "The guests take 12 cookies. How many are left?" }, { wert: 13, text: "You worked out 3 + 4. There are 3 guests and each takes 4: so multiply." }, { wert: 16, text: "You gave cookies to only one guest. There are 3." }, { wert: -14, text: "3x is not 34. It means 3 · 4." }], sonst: "How many cookies do the 3 guests take together? That many are then missing from the tray.", hilfen: ["Add the times dot and substitute: 20 − 3 · 4.", "Multiply first: 3 · 4 = 12.", "20 − 12 = 8."] }], { zeig: i => i ? spiel(svg, 3800, male) : male(-1) }); }
{ const svg = $("b-gleich"), GL = (add, x, y, f) => { add(el("path", { d: `M${x - 13} ${y - 40}L${x - 10} ${y}H${x + 10}L${x + 13} ${y - 40}Z`, fill: "#f7fbfd", stroke: "#5b6b78", "stroke-width": 2.5 })); add(el("path", { d: `M${x - 11.6} ${y - 27}L${x - 9.6} ${y - 1.5}H${x + 9.6}L${x + 11.6} ${y - 27}Z`, fill: f })); };
  const male = (y, t) => { const add = neuBild(svg, 330), D = [[125, "x", 3, "#f2a03a", "juice"], [360, "y", y, "#f2a03a", "juice"], [595, "x", 3, "#9fd0ea", "water"]], st = { rx: 6, fill: "#8d99a8", stroke: "#4c5663", "stroke-width": 3 };
    svg.setAttribute("viewBox", "0 44 720 290"); D.forEach(([x, b, n, f, was], i) => { add(kasten(x - 102, 180, 204, 14, st)); for (let k = 0; k < n; k++) GL(add, x - (n - 1) * 18 + k * 36, 178, f);
      add(text([x, 92], b, 58, BLAU)); if (i) add(text([x - 117, 94], "+", 44)); add(text([x, 220], was, 32)); add(text([x, 254], i === 1 ? "adults" : "kids", 32));
      if (t >= 0) { da(add(text([x, 304], n, 46, BLAU)), weich(t, 300 + i * 400, 300)); if (i) da(add(text([x - 117, 304], "+", 40)), weich(t, 300 + i * 400, 300)); } }); if (t < 0) add(text([360, 304], `x = 3 and y = ${y}`, 40, BLAU)); };
  folge($("a-gleich"), [{ frage: "x = 3 kids and y = 5 adults come. How many glasses is x + y + x?", einheit: "glasses", wert: 11, ok: "3 + 5 + 3 = 11. Both x’s stand for 3.", fehler: [{ wert: 8, text: "You put x in only once. x appears twice in the expression: one glass of juice and one glass of water for every kid." }, { wert: 13, text: "y appears only once, and x appears twice." }], sonst: "Copy the expression. Write 3 for every x and 5 for y.", hilfen: ["3 for both x’s and 5 for y: 3 + 5 + 3.", "3 + 5 + 3 = 11."] },
    { frage: "At the next party, x kids and y adults come again. Can x be 3 and y be 3, too?", antworten: [["No, different letters have to be different numbers.", false, "Picture it: Can 3 kids and 3 adults come?"], ["Yes, that works.", true, "3 kids and 3 adults can come. Different letters may stand for the same number, but they don’t have to."]] }],
    { zeig: i => { ruheBild(svg); i === 0 ? male(5, -1) : i === 1 ? spiel(svg, 2200, t => male(5, t)) : spiel(svg, 2200, t => male(3, t)); } }); }
{ const svg = $("b-weniger"), S = 24, male = t => { const add = neuBild(svg, 240), x0 = 90, X = 17 * S, T = X - 5 * S, st = { "stroke-width": 3 };
    add(text([10, 76], "Lea", 36, DUNKEL, "start")); add(text([10, 176], "Tom", 36, DUNKEL, "start"));
    add(kasten(x0, 46, X, 56, { fill: "#cfe2f7", stroke: BLAU, ...st })); add(text([x0 + X / 2, 76], "x marbles", 38, BLAU));
    add(kasten(x0, 146, T, 56, { fill: "#fde3cf", stroke: ORANGE, ...st })); add(kasten(x0 + T, 146, 5 * S, 56, { fill: "none", stroke: LILA, "stroke-dasharray": "8 7", ...st })); add(text([x0 + X + 14, 176], "5 fewer", 36, LILA, "start"));
    for (const x of [x0 + T, x0 + X]) add(linie([x, 106], [x, 142], { stroke: LILA, "stroke-width": 2, "stroke-dasharray": "3 7" }));
    if (t < 0) add(gr(schrift([x0 + T / 2, 176], "?", "t-klein"), 48)); else nameFliegt(add(termText([x0 + T / 2, 176], "x − 5", 42, { farben: { 5: "t-z" } })), t, 200, [x0 + X / 2, 76]); };
  folge($("a-weniger"), [{ frage: "How many marbles does Tom have? Build the expression with the cards. You won’t need all of them.", karten: ["5", "x", "+", "−", "·"], soll: "x-5", ok: "You start with Lea’s x marbles and take away 5: x − 5. Check with x = 12: Tom has 12 − 5 = 7, which is 5 fewer than 12.",
    fehler: [["5-x", "In the sentence the 5 comes first, but not in the expression. Try a number: Lea has 12 marbles. Then Tom has 12 − 5 = 7. Your expression would say 5 − 12."], ["x+5", "Then Tom would have more than Lea. But he has fewer."], ["5x", "That would be five times as many marbles as Lea has."], ["x", "That is how many Lea has. Tom has 5 fewer."]], sonst: "What do you start with, and what do you take away?", hilfen: ["Start with a number: if Lea has 12 marbles, then Tom has 12 − 5.", "Now write x in place of 12.", "The expression is x − 5."] }], { zeig: i => i ? spiel(svg, 1300, male) : male(-1) }); }
{ const ST = { doppelt: [["x", 150], ["x", 150]], mehr: [["x", 150], ["4", 56, 1]], halb: [["x ÷ 2", 75], ["", 75, 2]], weniger: [["x − 4", 94], ["4", 56, 2]] };
  const satz = (id, t) => ({ id, name: "Phrase: " + t, male: (add, x, y, zu) => { add(termText([x + 16, y + (zu ? 32 : 62)], t, 36, { anker: "start" })); if (zu) { let a = x + 18; for (const [w, b, art = 0] of ST[id]) { add(kasten(a, y + 60, b, 46, { fill: ["#cfe2f7", "#f3d3e4", "none"][art], stroke: [BLAU, LILA, GRAU][art], "stroke-width": 3, ...(art === 2 ? { "stroke-dasharray": "7 6" } : {}) })); if (w) add(termText([a + b / 2, y + 84], w, w.length > 2 ? 28 : 34)); a += b; } } } });
  const R = [["mehr", "x + 4"], ["halb", "x ÷ 2"], ["weniger", "x − 4"], ["doppelt", "2x"]].map(([id, t]) => rTerm(id, t)), WAS = { mehr: "x + 4 makes the number 4 bigger", halb: "x ÷ 2 splits the number into two equal parts", weniger: "x − 4 takes 4 away from the number", doppelt: "2x means 2 · x" }, weiter = document.createElement("div");
  weiter.hidden = true; $("a-saetze").after(weiter);
  verbinde($("b-saetze"), $("a-saetze"), { links: [satz("doppelt", "twice x"), satz("weniger", "4 less than x"), satz("mehr", "4 more than x"), satz("halb", "half of x")], rechts: R, falsch: (l, r) => `${WAS[r]}. Find the phrase that says that.`,
    gut: { doppelt: "Twice means two times the number: 2 · x, or 2x for short.", weniger: "You start with x and take away 4: x − 4.", mehr: "You add 4 to x: x + 4.", halb: "Half means: divide by 2, x ÷ 2." }, ende: "", dann: () => { folge(weiter, [{ frage: "Now the other way around: Which phrase matches the expression 2x + 3?", antworten: [
      ["twice x, plus 3", true, "2x is twice x, and + 3 means: add 3."], ["three times x, plus 2", false, "That would be 3x + 2. Look at the number in front of x."], ["five times x", false, "That would be 5x. Try x = 10: 2 · 10 + 3 = 23, but 5 · 10 = 50."]] }]); inSicht(weiter); } }); }
{ const svg = $("b-raetsel"), Z = ["Think of a number", "times 2", "plus 6", "divided by 2", "minus your number"], W = n => [n, 2 * n, 2 * n + 6, n + 3, 3], TB = [[1, 0], [2, 0], [2, 6], [1, 3], [0, 3]];
  const male = (n, t = -1) => { const add = neuBild(svg, 450); Z.forEach((z, i) => { const y = 8 + i * 88; add(kasten(10, y, 700, 78, { rx: 10, fill: i === 4 ? "#fff1d6" : "#f6f3ec", stroke: "#c9c0ae", "stroke-width": 2 })); add(text([28, y + 41], z, 36, DUNKEL, "start"));
      if (t < 0) { if (i === 0) add(text([530, y + 41], n, 44, BLAU)); else if (i === 4) add(gr(schrift([530, y + 41], "?", "t-klein"), 48)); return; }
      const g = gruppe(add, { opacity: weich(t, 200 + i * 800, 500) }); if (n) return g(text([530, y + 41], W(n)[i], 44, i === 4 ? ORANGE : BLAU));
      const [a, m] = TB[i], x = 420; for (let k = 0; k < a; k++) tuete(g, x + k * 60, y + 72, .66); for (let k = 0; k < m; k++) murmel(g, x + a * 60 - 6 + k % 3 * 32, y + (m > 3 ? 24 + Math.floor(k / 3) * 31 : 42), 13); }); };
  const h = n => [`Times 2: 2 · ${n} = ${2 * n}.`, `Plus 6: ${2 * n + 6}. Divided by 2: ${n + 3}.`, `Minus your number: ${n + 3} − ${n} = 3.`], f = n => [{ wert: n + 3, text: `Almost. At the end you still have to subtract your starting number, ${n}.` }, { wert: 2 * n + 6, text: "Two steps are missing: divide by 2 and subtract your number." }];
  folge($("a-raetsel"), [
    { frage: "Try it with the number 4 first. What do you get at the end?", wert: 3, ok: "4, 8, 14, 7 and at the end 3.", fehler: f(4), sonst: "Work line by line. Each line uses the result of the line above.", hilfen: h(4) },
    { frage: "Now take the number 10. What do you get at the end?", wert: 3, ok: "10, 20, 26, 13 and 3 again.", fehler: f(10), sonst: "Work line by line. At the end, subtract 10.", hilfen: h(10) },
    { frage: "What do you get if you think of any other number x?", antworten: [["There is no way to know.", false, "Try one more number, such as 1 or 100. What do you get?"], ["Always 3.", true, "In the picture there are x marbles in the bag. Nobody knows how many there are. At the end the bag is gone, and 3 marbles are left. With x you show it for all numbers at once."]] }],
    { zeig: i => { ruheBild(svg); i < 2 ? male([4, 10][i]) : spiel(svg, 4000, t => male(i === 2 ? 10 : 0, t)); } }); }
{ const svg = $("b-umfang"), S = 34, H = Math.sqrt(49 - 4) * S, A = [360 - 2 * S, 30 + H], B = [360 + 2 * S, 30 + H], C = [360, 30], male = (t, a = "a") => { const add = neuBild(svg, t < 0 ? 324 : 420), w = a + " cm"; add(el("polygon", { points: punkte([A, B, C]), fill: "#eef4fb" }));
    add(linie(A, C, { stroke: BLAU, "stroke-width": 8 })); add(linie(B, C, { stroke: BLAU, "stroke-width": 8 })); add(linie(A, B, { stroke: LILA, "stroke-width": 8 })); add(text([306, 134], w, 42, BLAU, "end")); add(text([414, 134], w, 42, BLAU, "start")); add(text([360, 296], "4 cm", 40, LILA));
    if (t >= 0) { let x = 360 - 9 * S; [[A, C, 7, BLAU, a], [C, B, 7, BLAU, a], [B, A, 4, LILA, "4"]].forEach(([p, q, l, f, z], i) => { const u = weich(t, 300 + i * 900, 800), y = 352; if (u) add(linie(misch(p, [x, y], u), misch(q, [x + l * S, y], u), { stroke: f, "stroke-width": 8, "stroke-linecap": "butt" })); if (u === 1) { for (const e of [x, x + l * S]) add(linie([e, y - 12], [e, y + 12], { stroke: DUNKEL, "stroke-width": 3 })); add(text([x + l * S / 2, y + 36], z, 38, f)); } x += l * S; }); } };
  folge($("a-umfang"), [{ frage: "Write an expression for the perimeter in cm.", name: "a", soll: "2a+4", ok: "Two times a and one 4, so 2 · a + 4. a + a + 4 is correct, too.", fehler: [["a+4", "a appears twice, on the left and on the right."], ["4a", "Only two sides are a cm long. The bottom one is 4 cm long."], ["6a", "The 4 has no a. It just gets added."], ["8a", "The perimeter is the distance around the outside. The sides get added."], ["2a", "The bottom side is still missing."], ["3a", "Only two sides are a cm long. The bottom one is 4 cm long."]], sonst: "Walk once around the outside and write down each side, with plus signs in between.", hilfen: ["Once around: a, then a again, then 4.", "a + a + 4. Shorter: 2a + 4."] },
    { frage: "What is the perimeter when a = 7?", einheit: "cm", wert: 18, ok: "2 · 7 + 4 = 14 + 4 = 18. One expression works for all triangles of this kind.", fehler: [{ wert: 31, text: "2a means 2 · 7, not 27." }, { wert: 11, text: "a appears twice. Put in 7 both times." }, { wert: 22, text: "Order of operations: first 2 · 7, then add 4." }, { wert: 13, text: "2a means 2 times 7, not 2 plus 7." }], sonst: "Put 7 in for a in 2a + 4.", hilfen: ["2 · 7 + 4.", "14 + 4 = 18."] }],
    { zeig: i => { ruheBild(svg); i ? spiel(svg, 3000, t => male(t, i === 1 ? "a" : "7")) : male(-1); } }); }
function tische(add, n, y, farbe = 0) {
  const w = 108, x0 = 360 - n * w / 2, stuhl = (x, yy, f) => { const r = { rx: 8, "stroke-width": 3 }; add(kasten(x - 15, yy - 15, 30, 30, { fill: "#d9d2c5", stroke: GRAU, ...r })); if (farbe) add(kasten(x - 15, yy - 15, 30, 30, { fill: f, stroke: DUNKEL, opacity: farbe, ...r })); };
  for (let i = 0; i < n; i++) { const x = x0 + i * w; for (const a of [.27, .73]) { stuhl(x + a * w, y - 62, "#5b9be0"); stuhl(x + a * w, y + 62, "#5b9be0"); } add(kasten(x + 1.5, y - 42, w - 3, 84, { rx: 5, fill: "#c98f4e", stroke: "#6b4720", "stroke-width": 3 })); } stuhl(x0 - 22, y, "#d06aa0"); stuhl(x0 + n * w + 22, y, "#d06aa0");
}
function wertetabelle(add, y, oben, unten, spalten, { b = 96, x = 12, kopf = 696 - spalten.length * b, px = 34 } = {}) {
  const st = { fill: "none", stroke: "#b9b0a0", "stroke-width": 2 }; [oben, unten].forEach((t, j) => { add(kasten(x, y + j * 56, kopf, 56, { ...st, fill: "#f6f3ec" })); add(text([x + 14, y + j * 56 + 30], t, px, DUNKEL, "start")); });
  spalten.forEach((s, i) => s.forEach((w, j) => { add(kasten(x + kopf + i * b, y + j * 56, b, 56, st)); if (w !== "") add(gr(schrift([x + kopf + (i + .5) * b, y + j * 56 + 30], w, w === "?" ? "t-klein" : /^[a-z]$/.test(w) ? "t-gross" : ""), 38)); }));
}
{ const svg = $("b-tische-1"); let n = 2, max = 3; const war = new Set([2]);
  const male = () => { const add = neuBild(svg, 330); tische(add, n, 98); wertetabelle(add, 208, "Tables", "Chairs", [1, 2, 3, 4].map(k => [k, k === 4 ? (max > 3 ? "18" : "?") : war.has(k) ? 4 * k + 2 + "" : ""])); };
  const r = document.createElement("label"); r.className = "regler"; r.innerHTML = 'Number of tables: <output>2</output><input type="range" min="1" max="3" value="2">'; $("a-tische-1").before(r); const f = r.querySelector("input"); f.oninput = () => { n = +f.value; war.add(n); r.querySelector("output").textContent = n; male(); }; male();
  aufgabe($("a-tische-1"), { frage: "How many chairs fit at 4 tables in a row?", einheit: "Chairs", wert: 18, tol: 0, ok: "Each table adds 4 chairs: 6, 10, 14, 18. The two chairs at the ends always stay. Count them in the picture.", dann: () => { max = 5; f.max = 5; [1, 2, 3].forEach(k => war.add(k)); f.value = n = 4; r.querySelector("output").textContent = 4; svg.closest(".rahmen").classList.add("klebt"); male(); },
    fehler: [{ wert: 24, text: "You worked out 4 · 6. But no chair fits where two tables meet." }, { wert: 16, text: "There are 16 along the long sides. Look at both ends of the row, too." }, { wert: 14, text: "14 is for 3 tables. How many does the fourth one add?" }, { wert: 20, text: "Compare 1, 2 and 3 tables: How many chairs are added each time?" }], sonst: "Set the slider to 1, 2 and 3 one after another and look at the table. How many chairs are added each time?", hilfen: ["1, 2 and 3 tables have 6, 10 and 14 chairs.", "4 are added every time.", "14 + 4 = 18."] }); }
{ const svg = $("b-tische-2"), male = () => { const add = neuBild(svg, 330); tische(add, 3, 98, 1); wertetabelle(add, 208, "Tables", "Chairs", [["1", "6"], ["2", "10"], ["3", "14"], ["4", "18"], ["x", "?"]]); };
  const nach = (t, zehn) => { const add = neuBild(svg, 330); tische(add, 3, 98, 1); da(add(termText([360, 240], "4 · x + 2", 50, { farben: { 4: "t-gross", 2: "t-z" } })), zehn ? 1 : weich(t, 900, 400)); if (zehn) da(add(termText([360, 300], "4 · 10 + 2 = 42", 42, { farben: { 10: "t-gross", 2: "t-z" } })), weich(t, 900, 400)); else { da(add(text([344, 298], "4 at each table", 34, BLAU, "end")), weich(t, 1500, 400)); da(add(text([392, 298], "2 at the ends", 34, LILA, "start")), weich(t, 2100, 400)); } };
  folge($("a-tische-2"), [{ frage: "How many chairs are there for x tables? Build the expression with the cards. You won’t need all of them.", karten: ["x", "2", "6", "+", "4", "·"], soll: "4x+2", ok: "Each table has 4 chairs on its long sides, which is 4 · x. Then add 2 at the ends.",
    fehler: [["2x+4", "That works for 1 table. But for 2 tables you get 2 · 2 + 4 = 8, and there are 10. What does each table add?"], ["6x", "That works for 1 table. For 2 tables it would be 12, but there are 10."], ["4x", "For 1 table that would be 4 chairs. There are 6. Which ones are missing?"], ["x+4", "Each table adds 4 chairs. For x tables that is 4 · x."], ["6x+4", "For 1 table that would be 10 chairs. There are 6."], ["4x+6", "For 1 table that would be 10 chairs. There are 6. How many are left for the ends?"], ["6x+2", "For 1 table that would be 8 chairs. There are 6."]], sonst: "Test your expression with the table: substitute x = 1 and x = 2. You should get 6 and 10.", hilfen: ["Each table adds 4 blue chairs. For 3 tables that is 4 · 3, for x tables 4 · x.", "For 1 table, 4 · 1 = 4, but there are 6 chairs. The 2 at the ends are always missing.", "The expression is 4 · x + 2."] },
    { frage: "How many chairs are there for 10 tables?", einheit: "Chairs", wert: 42, ok: "4 · 10 + 2 = 42. You don’t have to draw 10 tables for that.", fehler: [{ wert: 48, text: "Order of operations: first 4 · 10, then add 2." }, { wert: 40, text: "The 2 chairs at the ends are still missing." }, { wert: 60, text: "Only a table on its own has 6 chairs. In a row, some chairs drop out." }], sonst: "Put 10 in for x in 4 · x + 2.", hilfen: ["4 · 10 + 2.", "40 + 2 = 42."] }],
    { zeig: i => { ruheBild(svg); i ? spiel(svg, 2600, t => nach(t, i === 2)) : male(); } }); }
{ const svg = $("b-heft"), F = 28, male = t => { const add = neuBild(svg, 270); [[100, 1], [320, 2], [590, 3]].forEach(([x, n]) => { const y = 112; for (let r = -n; r <= n; r++) for (const [a, b] of r ? [[r, 0], [0, r]] : [[0, 0]]) { const p = [x + a * F - F / 2, y + b * F - F / 2, F, F], u = weich(t, r ? 900 : 200, 600); add(kasten(...p, { fill: "#e6e0d4", stroke: GRAU, "stroke-width": 2 })); if (u) add(kasten(...p, { fill: r ? "#7fb2ea" : "#d06aa0", stroke: DUNKEL, "stroke-width": 2, opacity: u })); } add(text([x, 240], "x = " + n, 36, BLAU)); }); };
  male(1e6); beimZeigen.heft = einmal(() => spiel(svg, 1700, male)); }
$("heft-1").innerHTML = heftSchritte([
  ["Count the tiles in the first figures and make a table.", '<table><tr><th>x</th><td>1</td><td>2</td><td>3</td></tr><tr><th>Tiles</th><td>5</td><td>9</td><td>13</td></tr></table>'],
  ["Look for what stays the same: there is always 1 tile in the middle.", '<span class="t2">1</span>'],
  ["Look for what grows: there are 4 arms. Each arm has x tiles.", '<span class="t3">4 · x</span>'],
  ["Add the two together. That is the expression.", '<span class="t3">4x</span> + <span class="t2">1</span>'],
  ["Test the expression on a figure you have already counted. For x = 3 you should get 13.", "4 · 3 + 1 = 13 ✓"],
  ["Now you can work out big figures, too, such as figure 20.", "4 · 20 + 1 = 81"]]);
function hoelzer(svg, n, wie, t = 1e6, unten = "") {
  const add = neuBild(svg, unten ? 270 : 210), s = Math.min(150, 1340 / (n + 1)), h = s * .866, x0 = 360 - (n + 1) * s / 4, y0 = 106 + h / 2, P = i => [x0 + i * s / 2, i % 2 ? y0 - h : y0], F = ["#d6a35c", "#5b9be0", "#d06aa0"];
  let nr = 0; const holz = (a, b) => { const [p, q] = [P(a), P(b)], v = u => misch(p, q, u), vorn = nr < (wie === 2 ? 3 : 1), u = wie ? weich(t, vorn ? 200 : 700 + Math.floor((nr - 1) / 2) * 450, 300) : 0; add(linie(v(.1), v(.9), { stroke: "#8a6a3e", "stroke-width": 11 })); add(linie(v(.1), v(.9), { stroke: F[0], "stroke-width": 7 })); if (u) da(add(linie(v(.1), v(.9), { stroke: F[vorn ? 2 : 1], "stroke-width": 12 })), u); add(kreis(...v(.9), 7, { fill: "#b5322a" })); nr++; };
  holz(0, 1); for (let k = 2; k <= n + 1; k++) { holz(k - 1, k); holz(k - 2, k); } if (unten) da(add(termText([360, 234], unten, 42)), weich(t, 700 + n * 450, 400));
}
{ const svg = $("b-hoelzer"); folge($("a-hoelzer"), [
  { frage: "Test Lea’s expression 1 + 2 · x on the picture. What is it for x = 4?", wert: 9, ok: "1 + 2 · 4 = 1 + 8 = 9. There really are 9 matchsticks in the picture.", fehler: [{ wert: 12, text: "Order of operations: first 2 · 4, then add 1. Or did you count the triangles one by one? Neighbors share a matchstick." }, { wert: 25, text: "2 · 4 is 8, not 24." }, { wert: 8, text: "2 · 4 = 8 is right. The one matchstick from the start is still missing." }], sonst: "Put 4 in for x and multiply first.", hilfen: ["1 + 2 · 4.", "1 + 8 = 9."] },
  { frage: "Now Tom’s expression 3 + 2 · (x − 1). What is it for x = 4?", wert: 9, ok: "3 + 2 · (4 − 1) = 3 + 2 · 3 = 3 + 6 = 9.", fehler: [{ wert: 15, text: "Parentheses first: 4 − 1 = 3. Then 2 · 3. Add the 3 from the start at the very end." }, { wert: 10, text: "The parentheses hold 4 − 1. Work that out first." }, { wert: 6, text: "2 · 3 = 6 is right. The 3 matchsticks of the first triangle are still missing." }], sonst: "Parentheses first, then multiply, then add.", hilfen: ["The parentheses: 4 − 1 = 3.", "2 · 3 = 6.", "3 + 6 = 9."] },
  { frage: "Which expression matches the pattern?", antworten: [["only Lea’s", false, "Tom gets the same number. Look again at how he counts."], ["only Tom’s", false, "Lea gets the same number. Look again at how she counts."], ["both", true, "Both count the same matchsticks, just grouped differently. So they give the same number for every x. For x = 10: 1 + 2 · 10 = 21 and 3 + 2 · 9 = 21."]] }],
  { zeig: i => { ruheBild(svg); i === 0 ? hoelzer(svg, 4, 0) : i === 1 ? spiel(svg, 3000, t => hoelzer(svg, 4, 1, t, "Lea: 1 + 2 + 2 + 2 + 2")) : i === 2 ? spiel(svg, 3000, t => hoelzer(svg, 4, 2, t, "Tom: 3 + 2 + 2 + 2")) : spiel(svg, 5800, t => hoelzer(svg, 10, 1, t, "x = 10: 21 matchsticks")); } }); }
const apfel = (add, x, y, r = 50) => { add(el("path", { d: `M${x} ${y - r * .75}C${x - r * 1.5} ${y - r * 1.4} ${x - r * 1.3} ${y + r} ${x - r * .3} ${y + r}Q${x} ${y + r * .85} ${x + r * .3} ${y + r}C${x + r * 1.3} ${y + r} ${x + r * 1.5} ${y - r * 1.4} ${x} ${y - r * .75}Z`, fill: "#cf3b30", stroke: "#7d1f18", "stroke-width": 3 })); add(el("path", { d: `M${x} ${y - r * .75}Q${x + 2} ${y - r * 1.2} ${x + 10} ${y - r * 1.35}`, fill: "none", stroke: "#6b4720", "stroke-width": 6, "stroke-linecap": "round" })); add(el("path", { d: `M${x + 6} ${y - r}Q${x + 26} ${y - r * 1.45} ${x + 44} ${y - r * 1.1}Q${x + 26} ${y - r * .8} ${x + 6} ${y - r}Z`, fill: "#4f9a44" })); };
{ const svg = $("b-apfel"), male = (w, t = 1e6) => { const add = neuBild(svg, 330); [120, 340, 560].forEach((x, i) => { apfel(add, x, 94); const u = w === "a" ? 0 : weich(t, 200 + i * 350, 500), z = zettel(add, x, 206, 168, 62); add(linie([x, 144], [x, 176], { stroke: GRAU, "stroke-width": 3 })); gruppe(z, { transform: `scale(1 ${Math.max(Math.abs(Math.cos(u * Math.PI)), .05)})` })(termText([0, 3], u < .5 ? "a cents" : w + " cents", 36, { farben: { [w]: "t-gross" } })); });
    if (w === "a") add(termText([340, 290], "3a", 50)); else da(add(termText([340, 290], `3a = 3 · ${w} = ${3 * w} cents`, 44, { farben: { [w]: "t-gross" } })), weich(t, 1500, 400)); };
  folge($("a-apfel"), [{ frage: "What does the expression 3a give you?", antworten: [["3 apples", false, "a is not short for apple. a is a number: the price of one apple in cents. What do you get when you take that price times 3?"], ["the price of 3 apples in cents", true, "3a does not mean “3 apples.” a is the price of one apple, and 3 · a is the price of 3 apples. A variable always stands for a number, never for a thing."], ["the price of one apple in cents", false, "That would be just a. There is a 3 in front of the a, so it is 3 · a."]] },
    { frage: "This week a = 40. How many cents do the 3 apples cost?", einheit: "cents", wert: 120, ok: "3 · 40 = 120. The apples cost 120 cents, which is €1.20.", fehler: [{ wert: 340, text: "3a means 3 · a. The 40 doesn’t just move in next to the 3." }, { wert: 43, text: "Three apples cost three times as much as one. Multiply." }, { wert: 1.2, text: "€1.20 is right. But the question asks for the price in cents." }], sonst: "Put 40 in for a in 3 · a.", hilfen: ["3a means 3 · a.", "3 · 40 = 120."] }],
    { zeig: i => i < 2 ? male("a") : spiel(svg, 2200, t => male("40", t)) }); }
{ const svg = $("b-gewitter"), PX = 138, X0 = 92, male = (s, km, t = -1, von = km) => { const add = neuBild(svg, 390), x = X0 + PX * (von + (km - von) * (t < 0 ? 1 : weich(t, 0, 900))), erg = t < 0 ? 0 : weich(t, 900, 400);
    add(kasten(0, 0, 720, 292, { fill: "#b9c6d4" })); add(kasten(0, 292, 720, 98, { fill: "#fff" })); add(kasten(0, 276, 720, 18, { fill: "#6f9a58" }));
    add(kasten(X0 - 46, 204, 92, 74, { fill: "#f1e2c4", stroke: "#6b4720", "stroke-width": 3 })); add(el("path", { d: `M${X0 - 60} 206L${X0} 156L${X0 + 60} 206Z`, fill: "#b5482a", stroke: "#6b2a18", "stroke-width": 3 })); add(kasten(X0 - 12, 234, 24, 44, { fill: "#7a4b2a" }));
    add(el("path", { d: `M${x + 8} 116l-24 62h20l-10 98l44-118h-22l16-42z`, fill: "#ffd23f", stroke: "#8a6a00", "stroke-width": 3 })); for (const [a, b, r] of [[-54, 84, 32], [-14, 66, 42], [34, 76, 38], [-16, 98, 32], [22, 102, 28]]) add(kreis(x + a, b, r, { fill: "#4b5666" }));
    add(kasten(202, 14, 16, 16, { fill: DUNKEL })); add(kreis(210, 88, 62, { fill: "#fff", stroke: DUNKEL, "stroke-width": 6 })); add(gr(schrift([210, 78], s, "t-gross"), 50)); add(text([210, 118], "sec", 32));
    const p = { stroke: GRAU, "stroke-width": 3 }; add(linie([X0, 316], [x, 316], p)); for (const q of [X0, x]) add(linie([q, 306], [q, 326], p)); add(text([(X0 + x) / 2, 354], erg ? "≈ " + km + " km" : "? km", 40, ORANGE)); };
  const F = s => [{ wert: s * 3, text: "You multiplied by 3. The formula says divided by 3." }, { wert: s, text: `${s} is the number of seconds. Put it in for s and divide by 3.` }, { wert: s - 3, text: "The formula says divided by 3, not minus 3." }];
  folge($("a-gewitter"), [{ frage: "You count 12 seconds between the lightning and the thunder. About how far away is the storm?", einheit: "km", wert: 4, ok: "Put in s = 12: 12 ÷ 3 = 4. The storm is about 4 km away.", fehler: F(12), sonst: "Put the seconds in for s.", hilfen: ["s is 12. So it is 12 ÷ 3.", "12 ÷ 3 = 4."] },
    { frage: "At the next flash you count only 6 seconds. About how far away is the storm now?", einheit: "km", wert: 2, ok: "6 ÷ 3 = 2. The storm is getting closer. The formula is the same, only the number for s is new.", fehler: F(6), sonst: "Now put 6 in for s.", hilfen: ["s is 6. So it is 6 ÷ 3.", "6 ÷ 3 = 2."] }],
    { zeig: i => i === 0 ? male(12, 4) : i === 1 ? male(6, 2) : spiel(svg, 1800, t => male(6, 2, t, 4)) }); }
const SU = $("b-ueben"), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const ARTEN = {
  einsetz() {
    let a, x, b; do { a = zw(2, 5); x = zw(2, 8); b = zw(1, 6); } while (a === x || b === x || a === b || (a === 3 && x === 4) || (a === 2 && b === 3)); const T = `${a}x + ${b}`, B = t => { const add = neuBild(SU, 270), u = t < 0 ? 0 : weich(t, 200, 700), w = 100, x0 = 58; add(text([300, 34], `x = ${x}`, 40, BLAU)); for (let i = 0; i < a; i++) { tuete(add, x0 + i * w, 176, 1.05, "x", u); if (u) { const g = gruppe(add, { opacity: u }); for (let k = 0; k < x; k++) murmel(g, x0 + i * w - 24 + k % 3 * 24, 162 - Math.floor(k / 3) * 26, 11); } } for (let k = 0; k < b; k++) murmel(add, x0 + a * w - 16 + k % 3 * 34, 158 - Math.floor(k / 3) * 34, 15, "#d06aa0");
        if (t < 0) add(termText([360, 232], `${T} in all`, 40)); else da(add(termText([360, 232], `${a} · ${x} + ${b} = ${a * x + b}`, 44, { farben: { [x]: "t-gross" } })), weich(t, 900, 400)); };
    return { was: `There are x marbles in each of the ${a} bags. ${b === 1 ? "1 marble lies" : b + " marbles lie"} next to them. In all, that is ${T} marbles.`, zeig: i => i < 2 ? B(-1) : spiel(SU, 1500, B), schritte: [
      { frage: `x = ${x}. How many marbles are in the ${a} bags together, that is, ${a}x?`, einheit: "marbles", wert: a * x, ok: `${a} · ${x} = ${a * x}.`, fehler: [{ wert: +`${a}${x}`, text: `${a}x means ${a} · x. The ${x} doesn’t move in next to the ${a}.` }, { wert: a + x, text: `${a} bags with ${x} marbles each: multiply.` }, { wert: a * x + b, text: "That includes the single marbles. Here the question is only about the ones in the bags." }], sonst: `${a} bags with ${x} marbles in each.`, hilfen: [`${a}x means ${a} · x, so ${a} · ${x}.`, `${a} · ${x} = ${a * x}.`] },
      { frage: `How many marbles are there with the single ones, that is, ${T}?`, einheit: "marbles", wert: a * x + b, ok: `${a} · ${x} + ${b} = ${a * x} + ${b} = ${a * x + b}.`, fehler: [{ wert: a * (x + b), text: `Just add ${b} to ${a * x}.` }], sonst: `There are ${a * x} in the bags. What else gets added?`, hilfen: [`${a * x} from the bags and ${b} next to them.`, `${a * x} + ${b} = ${a * x + b}.`] }] };
  },
  satz() {
    const n = zw(3, 9), k = zw(3, 9), A = wuerfel([
      { t: `${k} less than x`, s: `x-${k}`, z: `x − ${k}`, f: [[`${k}-x`, `You start with x and take away ${k}. Try x = 20: ${k} less than 20 is ${20 - k}.`], [`x+${k}`, "That would be more than x."]], h: [`Start with a number: ${k} less than 20 is 20 − ${k}.`, `With x in place of 20: x − ${k}.`], r: [["", 200], [k + "", 70, 2]], e: 270 },
      { t: `${{ 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine" }[n]} times x`, s: `${n}x`, z: `${n}x`, f: [[`x+${n}`, `That would be only ${n} more than x.`]], h: [`It means ${n} times the number.`, `${n} · x, or ${n}x for short.`], r: Array(n).fill(["x", 60]), e: 60 },
      { t: `${k} more than twice x`, s: `2x+${k}`, z: `2x + ${k}`, f: [["2x", `That is twice x. It should be ${k} more.`], [`x+${k}`, "You need twice x."], [`${k}x+2`, `Twice means 2 · x. The ${k} gets added.`], [`2(x+${k})`, `Double only x. The ${k} is added once afterward.`]], h: ["Twice x is 2x.", `${k} more: 2x + ${k}.`], r: [["x", 200], ["x", 200], [k + "", 70, 1]], e: 200 },
      { t: "half of x", s: "x/2", z: "x ÷ 2", f: [["2x", "That would be twice x."], ["x-2", "That would be 2 less than x."], ["2/x", "x gets divided, not the 2."]], h: ["You get half when you divide by 2.", "x ÷ 2."], r: [["", 135], ["", 135, 2]], e: 270 }]);
    const B = t => { const add = neuBild(SU, t < 0 ? 190 : 240); add(text([14, 49], "number", 34, DUNKEL, "start")); add(kasten(130, 22, A.e, 52, { fill: "#cfe2f7", stroke: BLAU, "stroke-width": 3 })); add(text([130 + A.e / 2, 49], "x", 38, BLAU)); add(text([14, 145], "new", 34, DUNKEL, "start"));
      if (t < 0) { add(gr(schrift([160, 146], "?", "t-klein"), 52)); return; } let x = 130; const g = gruppe(add, { opacity: weich(t, 200, 700) }); A.r.forEach(([w, b, art = 0]) => { g(kasten(x, 118, b, 52, { fill: ["#cfe2f7", "#f3d3e4", "none"][art], stroke: [BLAU, LILA, GRAU][art], "stroke-width": 3, ...(art === 2 ? { "stroke-dasharray": "7 6" } : {}) })); if (w) g(text([x + b / 2, 145], w, 36, art ? LILA : BLAU)); x += b; }); da(add(termText([360, 212], A.z, 44)), weich(t, 900, 400)); };
    return { was: "The number x turns into a new number. We want the new number in the picture.", zeig: i => i ? spiel(SU, 1500, B) : B(-1), schritte: [{ frage: `Write as an expression: ${A.t}.`, soll: A.s, ok: `${A.t[0].toUpperCase() + A.t.slice(1)} is ${A.z}.`, fehler: A.f, sonst: "Try it with a number, such as 20. How do you calculate it? Then write x in place of 20.", hilfen: A.h }] };
  },
  tabelle() {
    let a, b; do { a = zw(2, 5); b = zw(1, 5); } while (a === b || (a === 4 && b < 3)); const W = v => a * v + b;
    const B = t => { const add = neuBild(SU, 370), u = t < 0 ? 0 : weich(t, 200, 700), zeile = (x, n, y, f) => { for (let k = 0; k < n; k++) { const p = [x - n * 14 + k * 28 + 1, y, 26, 26]; add(kasten(...p, { fill: "#e6e0d4", stroke: GRAU, "stroke-width": 2 })); if (u) add(kasten(...p, { fill: f, stroke: DUNKEL, "stroke-width": 2, opacity: u })); } };
      [1, 2, 3].forEach((v, i) => { const x = 302 + i * 160; for (let r = 0; r < v; r++) zeile(x, a, 156 - r * 28, "#7fb2ea"); zeile(x, b, 184, "#d06aa0"); }); if (t >= 0) da(add(termText([222, 40], `${a} · x + ${b}`, 46, { farben: { [a]: "t-gross", [b]: "t-z" } })), weich(t, 900, 400)); wertetabelle(add, 236, "Figure x", "Tiles", [1, 2, 3].map(v => [v + "", W(v) + ""]), { b: 160 }); };
    return { was: "Backward: you have the numbers, but the expression is missing. x is the figure number.", zeig: i => i ? spiel(SU, 1500, B) : B(-1), schritte: [{ frage: `Figure 1 has ${W(1)} tiles, figure 2 has ${W(2)}, figure 3 has ${W(3)}. It goes on like that. Which expression gives the number of tiles?`, soll: `${a}x+${b}`, ok: `Each time ${a} tiles are added: ${a}x. ${b === 1 ? "1 tile stays" : b + " tiles stay"} the same. Check: ${a} · 3 + ${b} = ${W(3)}.`, fehler: [[`${b}x+${a}`, `That works for x = 1. But for x = 2 you get ${2 * b + a}, and there are ${W(2)}.`], [`${W(1)}x`, `That works for x = 1. But for x = 2 you get ${2 * W(1)}, and there are ${W(2)}.`], [`${a}x`, `For x = 1 you get ${a}, but there are ${W(1)} tiles.`], [`x+${a}`, `${a} are added each time. That gives ${a} · x.`]], sonst: `Check with the table: x = 1 should give ${W(1)}, and x = 2 should give ${W(2)}.`, hilfen: [`From ${W(1)} to ${W(2)} to ${W(3)}, ${a} are added each time. That gives ${a}x.`, `For x = 1, ${a} · 1 = ${a}. But there are ${W(1)}, so ${b} are always missing.`, `The expression is ${a}x + ${b}.`] }] };
  },
  abzug() {
    let a, x, c; do { a = zw(2, 5); x = zw(2, 6); c = wuerfel([18, 24, 25, 28, 30, 32, 36]); } while (a * x >= c - 1 || a === x || c === 2 * a * x); const r = c - a * x, B = t => { const add = neuBild(SU, 410), z = Math.ceil(c / 9), G = i => 84 + i * 138; add(kasten(12, 14, 470, z * 48 + 16, { rx: 12, fill: "#8d99a8", stroke: "#4c5663", "stroke-width": 4 })); add(text([586, 44], `x = ${x}`, 38, BLAU)); add(termText([586, 100], `${c} − ${a}x`, 42)); if (t < 0) add(termText([586, 156], "= ?", 42)); else da(add(text([586, 156], "= " + r, 42, ORANGE)), weich(t, 1900, 400));
        for (let i = 0; i < a; i++) { gast(add, G(i), 372, 1, i); teller(add, G(i), 384, 58); } for (let i = 0; i < c; i++) { const p = [44 + i % 9 * 50, 46 + Math.floor(i / 9) * 48], k = c - 1 - i; if (t < 0 || k >= a * x) { keks(add, ...p, 18); continue; } const g = Math.floor(k / x), m = k % x, u = weich(t, 200 + g * 280 + m * 50, 500); keks(add, ...flug(p, [G(g) - 30 + m % 4 * 20, 380 - Math.floor(m / 4) * 15], u, 40), 18 - 6 * u); } };
    return { was: `There are ${c} cookies on the tray. ${a} guests each take x cookies. ${c} − ${a}x are left.`, zeig: i => i ? spiel(SU, 2400, B) : B(-1), schritte: [{ frage: `x = ${x}. How many cookies are left?`, einheit: "cookies", wert: r, ok: `${c} − ${a} · ${x} = ${c} − ${a * x} = ${r}.`, fehler: [{ wert: (c - a) * x, text: `You worked out ${c} − ${a} first. Multiply first: ${a} · ${x}.` }, { wert: a * x, text: "That is how many the guests take. The question is how many are left." }, { wert: c - x, text: `There are ${a} guests, not just one.` }, { wert: c - a - x, text: `${a}x means ${a} times x, not ${a} plus x.` }, { wert: c - +`${a}${x}`, text: `${a}x means ${a} · ${x}, not ${a}${x}.` }], sonst: `First work out how many cookies the ${a} guests take together.`, hilfen: [`The guests take ${a} · ${x} = ${a * x} cookies.`, `${c} − ${a * x} = ${r}.`] }] };
  },
  umfang() {
    const v = Math.random() < .5, n = v ? 3 : 2, m = wuerfel([3, 5, 6, 7, 8, 9]), T = `${n}a + ${m}`, s = 190, Q = v ? [[360 - s * .9, 240], [360 - s / 2, 240 - s * Math.sqrt(.84)], [360 + s / 2, 240 - s * Math.sqrt(.84)], [360 + s * .9, 240]] : [[270, 240], [360, 40], [450, 240]], last = Q.length - 1;
    const B = t => { const add = neuBild(SU, t < 0 ? 310 : 370), g = (add(el("polygon", { points: punkte(Q), fill: "#eef4fb" })), add(linie(Q[last], Q[0], { stroke: LILA, "stroke-width": 8 }))); add(text([360, 278], m + " cm", 38, LILA));
        for (let i = 0; i < last; i++) { const e = add(linie(Q[i], Q[i + 1], { stroke: BLAU, "stroke-width": 8 })), p = misch(Q[i], Q[i + 1], .5); add(text(v && i === 1 ? [p[0], p[1] + 34] : [p[0] + (p[0] < 360 ? -68 : 68), p[1]], "a cm", 40, BLAU)); if (t >= 0) blinkt(e, t, 200 + i * 500); } if (t >= 0) { blinkt(g, t, 200 + last * 500); da(add(termText([360, 334], T, 44, { farben: { [m]: "t-z" } })), weich(t, 500 * last + 900, 400)); } };
    return { was: `${v ? "Three" : "Two"} sides are equal, each a cm long. a stands for any length.`, zeig: i => i ? spiel(SU, 2900, B) : B(-1), schritte: [{ frage: "Write an expression for the perimeter in cm. The perimeter is the distance once around the outside.", name: "a", soll: `${n}a+${m}`, ok: `Once around: ${Array(n).fill("a").join(" + ")} + ${m}. In short: ${T}.`, fehler: [[`a+${m}`, `a appears ${n} times.`], [`${n}a`, `The side that is ${m} cm long is still missing.`], [`${n + 1}a`, `The bottom side is not a cm long. It is ${m} cm.`], [`${n * m}a`, "The sides get added."], [`${n + m}a`, `The ${m} has no a. It just gets added.`]], sonst: "Walk once around the outside and write down each side, with plus signs in between.", hilfen: [`Count how often a appears: ${n} times. That makes ${n}a.`, `Add the ${m} cm side: ${T}.`] }] };
  },
  bedeut() {
    const k = zw(4, 9), A = wuerfel([
      { w: "A bread roll costs b cents.", r: `the price of ${k} rolls in cents`, f: [`${k} rolls`, "the price of one roll in cents"], b: "b", d: "the price of one roll in cents", n: "1 roll", e: "b cents" },
      { w: "A dog eats h grams of food every day.", r: `how many grams of food the dog eats in ${k} days`, f: [`${k} dogs`, "how many grams of food the dog eats in one day"], b: "h", d: "how many grams of food the dog eats per day", n: "1 day", e: "h grams" },
      { w: "There are f bottles in each crate.", r: `how many bottles are in ${k} crates`, f: [`${k} bottles`, "how many bottles are in one crate"], b: "f", d: "how many bottles are in one crate", n: "1 crate", e: "f bottles" }]);
    const B = t => { const add = neuBild(SU, 240), z = zettel(add, 350, 74, 590, 100); z(text([-20, 2], A.n + ":", 40, DUNKEL, "end")); z(termText([10, 2], A.e, 40, { anker: "start" })); if (t < 0) add(termText([350, 188], `${k}${A.b}`, 50)); else da(add(termText([350, 188], `${k}${A.b} = ${k} · ${A.b}`, 50)), weich(t, 200, 500)); };
    const ant = [[A.r, true, `${A.b} is a number: ${A.d}. ${k}${A.b} is ${k} times as much.`], [A.f[0], false, `${A.b} is not a thing and not an abbreviation. ${A.b} is a number: ${A.d}. You have ${k} times that.`], [A.f[1], false, `That would be just ${A.b}. There is a ${k} in front of it, so it is ${k} · ${A.b}.`]].map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
    return { was: A.w, zeig: i => i ? spiel(SU, 900, B) : B(-1), schritte: [{ frage: `What does the expression ${k}${A.b} give you?`, antworten: ant }] };
  }
};
let nr = 0, akt = null, soll = null;
const PLAN = [], UEBEN = sortenZiel({ einsetz: "Substituting a number", satz: "Words to expression", bedeut: "What x means", tabelle: "Finding the expression" }, { warm: 0 }), MOEGLICH = ["einsetz", "satz", "tabelle", "abzug", "umfang", "bedeut"];
function ueben() {
  const art = PLAN[nr] || UEBEN.naechste() || wuerfel(MOEGLICH); let a; do a = ARTEN[art](); while (akt && a.schritte[0].frage + a.was === akt.schritte[0].frage + akt.was); akt = a; nr++;
  $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was; ruheBild(SU); soll = null;
  const wahr = (f, s) => s.soll ? gleich(f[0], s.soll) : f.wert === s.wert, schritte = a.schritte.map(s => s.fehler ? { ...s, fehler: s.fehler.filter(f => !wahr(f, s)) } : s);
  folge($("a-ueben"), schritte, { offen: true, zeig: i => { if (i < schritte.length) soll = schritte[i].soll ?? schritte[i].wert; a.zeig(i); SU.setAttribute("aria-label", "Drawing for the problem: " + a.was); }, dann: verraten => {
    UEBEN.erledigt(art);
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => { if (typeof soll === "number") return soll; probeTerm = String(soll); return KENNZAHL; };
const becher = (add, x, y, s = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})` })); g.append(el("path", { d: "M-15-34L-11 0H11L15-34Z", fill: "#e8963c", stroke: "#8a4b12", "stroke-width": 2.5 }), el("ellipse", { cx: 0, cy: -34, rx: 15, ry: 4, fill: "#fbe3c6", stroke: "#8a4b12", "stroke-width": 2 })); };
function schrank(svg, t, mitTerm) {
  const add = neuBild(svg, 440); add(kasten(20, 14, 680, 196, { fill: "#e9d3ae", stroke: "#7a4b2a", "stroke-width": 6 })); for (const y of [76, 138]) add(kasten(20, y, 680, 6, { fill: "#7a4b2a" }));
  for (let i = 0; i < 8; i++) gast(add, 52 + i * 88, 372, 1.05, i); if (mitTerm) add(termText([360, 412], "x = 8 guests, left: 30 − 2x", 40, { farben: { 8: "t-gross" } })); else if (t < 0) add(termText([360, 412], "left: 30 − 2x = ?", 42)); else da(add(termText([360, 412], "30 − 2 · 8 = 30 − 16 = 14", 42, { farben: { 8: "t-gross" } })), weich(t, 2300, 400));
  for (let i = 0; i < 30; i++) { const p = [62 + i % 10 * 66, 74 + Math.floor(i / 10) * 62], k = 29 - i; if (t < 0 || k >= 16) { becher(add, ...p); continue; } const g = Math.floor(k / 2), u = weich(t, 200 + k * 100, 500); becher(add, ...flug(p, [52 + g * 88 + (k % 2 ? 24 : -24), 356], u, 30), 1 - .25 * u); }
}
schrank($("b-erwisch-1"), -1, true);
erwisch([["2x means 2 times x.", "This line is correct. We often leave out the times dot."], ["I put in 8 for x: 30 − 2 · 8.", "This line is correct. The 8 is exactly where x was."], ["30 − 2 · 8 = 28 · 8.", null], ["28 · 8 = 224. There are 224 cups left.", "224 cups is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "30 − 2 · 8 = 30 − 16, because multiplying comes first.", 4: "" }, tipp: "Which comes first, multiplying or subtracting?", ok: "He worked out 30 − 2 first. But multiplying comes before subtracting. There were only 30 cups in the cupboard, so there is no way 224 are left." });
{ const svg = $("b-erwisch-2"); folge($("a-erwisch-2"), [{ frage: "What is 30 − 2x for x = 8?", einheit: "cups", wert: 14, ok: "2 · 8 = 16 cups are gone. 30 − 16 = 14.", fehler: [{ wert: 224, text: "That is his answer. Work out 2 · 8 first." }, { wert: 16, text: "The guests take 16 cups. The question is how many are left." }, { wert: 2, text: "2x means 2 times 8, not 28." }, { wert: 20, text: "2x means 2 times 8, not 2 plus 8." }, { wert: 22, text: "Each guest takes 2 cups, not just one." }], sonst: "How many cups do the 8 guests take together?", hilfen: ["Substitute: 30 − 2 · 8.", "Multiply first: 2 · 8 = 16.", "30 − 16 = 14."] }], { zeig: i => i ? spiel(svg, 2800, t => schrank(svg, t)) : schrank(svg, -1) }); }
const ZWOELF = Array.from({ length: 12 }, (_, i) => [408 + i % 6 * 54 + (i > 5 ? 14 : 0), i > 5 ? 408 : 338, .8, i + (i > 5 ? 1 : 0)]);
{ const svg = $("b-fest-4"), STECKT = ["steht", { arm: [150, 172, 1.3], gesicht: "verlegen" }], bild = (u, t, wer = "12 guests") => { const add = fest(svg, { px: 180, tuer: 1, gaeste: ZWOELF, wie: u > .8 ? "stolz" : STECKT, berg: 1, weg: u }); add(text([470, 220], wer, 40, BLAU)); if (t) zettel(add, 290, 56, 440, 84, 0, "#eaf2fb")(termText([0, 3], t, 46, { farben: { 12: "t-gross", 5: "t-z" } })); };
  folge($("a-fest-4"), [{ frage: "Write the expression for x guests: How many cookies does he need?", soll: "4x+5", ok: "4x for the guests and 5 for the professor: 4x + 5.", fehler: [["5x+4", "Each guest gets 4 cookies. The 5 appear only once, for the professor."], ["9x", "Only the 4 cookies are for every guest. The 5 get added once."], ["4x", "The professor wants 5 cookies, too."], ["x+9", "4 cookies for every guest: that is 4 · x."], ["4(x+5)", "Work out 4 · x for the guests. The 5 get added only once."]], sonst: "Think of the first notes: 4 · 1 + 5, 4 · 2 + 5, 4 · 3 + 5.", hilfen: ["The note for 3 guests said 4 · 3 + 5.", "Write x in place of 3: 4 · x + 5."] },
    { frage: "Now he counts the guests. There are 12. How many cookies does he have to bake?", einheit: "cookies", wert: 53, ok: "4 · 12 + 5 = 48 + 5 = 53. He doesn’t need the 100 notes anymore.", fehler: [{ wert: 417, text: "4x means 4 · 12, not 412." }, { wert: 48, text: "48 are for the guests. The professor wants 5, too." }, { wert: 68, text: "Order of operations: first 4 · 12, then add 5." }, { wert: 21, text: "4x means 4 times 12." }], sonst: "Put 12 in for x in 4x + 5.", hilfen: ["4 · 12 + 5.", "4 · 12 = 48.", "48 + 5 = 53."] }],
    { zeig: i => i === 0 ? bild(0, "", "x guests") : i === 1 ? bild(0, "4x + 5") : spiel(svg, 2600, t => bild(Math.max(weich(t, 300, 1400), .001), t > 1200 ? "4 · 12 + 5 = 53" : "4x + 5")) }); }
let endeLauf = 0;
async function szeneEine() {
  const ziel = $("szene-ende"), blase = $("blase-ende"), lauf = ++endeLauf, alt = () => lauf !== endeLauf || !ziel.offsetHeight; ziel.innerHTML = '<svg class="hell" role="img" aria-label="Professor Thumb stands next to a table. A single note hangs on the wall: 4x plus 5. A new guest gets 4 cookies. There is still 1 cookie on the professor’s plate."></svg>';
  const svg = ziel.firstChild, zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); }), sag = t => { blase.textContent = "Professor Thumb: " + t; blase.hidden = false; };
  const bild = (gx, u, wie) => { const add = fest(svg, { px: 110, wie, tuer: gx === null ? 0 : 1, gaeste: gx === null ? [] : [[gx, 392, 1.6, 4]] }); zettel(add, 330, 70, 270, 100, -1)(termText([0, 3], "4x + 5", 56, { farben: { 5: "t-z" } }));
    add(kasten(190, 300, 270, 16, { fill: "#8a5a34" })); for (const x of [204, 432]) add(kasten(x, 316, 14, 82, { fill: "#8a5a34" })); teller(add, 254, 292, 50); teller(add, 392, 292, 50);
    [KEKSE5[1], KEKSE5[0], ...KEKSE5.slice(2)].forEach(([a, b], i) => { const p = [254 + a * .9, 286 + b]; keks(add, ...(i ? flug(p, [392 + KEKSE4[i - 1][0], 286 + KEKSE4[i - 1][1]], weich(u, (i - 1) * .2, .4), 80) : p), 14); }); };
  blase.hidden = true;
  if (!ruhig) {
    bild(null, 0, "stolz"); sag("“One note. That’s all I need.”"); await warte(2600); if (alt()) return;
    await zeit(1400, u => bild(650 - 120 * u, 0, u > .4 ? "erschrickt" : "stolz")); if (alt()) return; sag("“One more guest. Now x = 13.”"); await warte(2600); if (alt()) return;
    await zeit(1900, u => bild(530, u, "steht")); if (alt()) return;
  }
  bild(530, 1, "verlegen"); sag("“Then one more guest came. He gets 4 of my 5 cookies. That leaves 1 for me.”");
}
beimZeigen.ende = szeneEine;
nachAntwort("a-maschine", { gesicht: "verlegen", satz: "“I wrote a note for 0 guests, too.”" });
nachAntwort("a-apfel", { satz: "“I substituted an apple for a. Now my calculator is all sticky.”" });
nachHilfe("a-strich", { seite: "links" });
starten();

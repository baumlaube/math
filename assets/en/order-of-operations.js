/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const KL = "var(--klein)", GR = "var(--gross)", ZZ = "var(--z)", LEISE = "var(--leise)";
const reihe = n => Array.from({ length: n }, (_, i) => i), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const neuBild = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const text = (add, x, y, t, px = 36, kl = "", anker = "middle") => add(gr(schrift([x, y], t, kl, anker), px));
const sicht = (e, u) => { e.setAttribute("opacity", u); return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93);
const still = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
function spanne(add, x0, x1, y, t, { farbe = LEISE, kl = "", ueber = false, px = 36, u = 1 } = {}) {
  const h = ueber ? 14 : -14, g = add(el("g", { opacity: u })); g.append(el("path", { d: `M${x0} ${y + h}V${y}H${x1}V${y + h}`, fill: "none", stroke: farbe, "stroke-width": 4 }));
  if (t) g.append(gr(schrift([(x0 + x1) / 2, y + (ueber ? -1 : 1) * (px * .5 + 10)], t, kl), px)); return g;
}
const FEST = "\u00a0", festMachen = t => t.replace(/\([^()]{1,14}\)/g, k => k.replace(/ /g, FEST)).replace(/(?<= )([+−·:=≈×÷]) (?=[\d(?])/g, "$1" + FEST).replace(/([\d²)]) (?=[+−·:×÷])/g, "$1" + FEST).replace(/(\d) (?=(€|m|m²|cm)\b|€)/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));
const teile = s => s.match(/\d+(?:,\d+)?²?|[+−×÷()]/g), alsText = l => l.join(" ").replace(/\( /g, "(").replace(/ \)/g, ")"), wertZahl = t => { const n = +t.replace("²", "").replace(",", "."); return /²/.test(t) ? n * n : n; };
const RECHNE = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
function naechster(l) {
  let a = 0, b = l.length, zu = l.indexOf(")"), k = zu >= 0; if (k) { b = zu; a = l.lastIndexOf("(", zu) + 1; }
  const finde = f => { for (let i = a; i < b; i++) if (f(l[i])) return i; return -1; };
  let op = finde(t => /²/.test(t)), art = "hoch"; if (op < 0) { op = finde(t => t === "×" || t === "÷"); art = "punkt"; } if (op < 0) { op = finde(t => t === "+" || t === "−"); art = "strich"; }
  if (op < 0) return null;
  const v = art === "hoch" ? op : op - 1, n = art === "hoch" ? op : op + 1, wert = rund(art === "hoch" ? wertZahl(l[op]) : RECHNE[l[op]](wertZahl(l[v]), wertZahl(l[n])), 4), ganz = k && v === a && n === b - 1;
  return { op, von: ganz ? v - 1 : v, bis: ganz ? n + 1 : n, wert, art: k ? "klammer" : art, was: l.slice(v, n + 1).join(" ") };
}
function weg(s) { let l = teile(s); const z = []; for (let n; (n = naechster(l));) { z.push({ l, n, t: alsText(l), m: [alsText(l.slice(0, n.von)), alsText(l.slice(n.von, n.bis + 1)), alsText(l.slice(n.bis + 1))] }); l = [...l.slice(0, n.von), zahl(n.wert, 4), ...l.slice(n.bis + 1)]; } z.push({ l, n: null, t: alsText(l) }); return z; }
const ergebnis = s => { const z = weg(s); return wertZahl(z[z.length - 1].l[0]); };
const ZB = { " ": .27, "×": .3, ":": .3, "(": .36, ")": .36, ",": .28, "?": .55, "²": .38 }, breit = (t, px) => [...t].reduce((s, c) => s + (ZB[c] ?? .6), 0) * px;
const TON = { klammer: ["t-z", ZZ], hoch: ["t-z", ZZ], punkt: ["t-klein", KL], strich: ["t-gross", GR] };
function zeilenBild(svg, z, t = 1e6, { frage = false, erste = 1, h = z.length, px: P = 48 } = {}) {
  const px = Math.min(P, 600 / breit(z[0].t, 1)), n = frage ? 2 : h, add = neuBild(svg, n * 76 + 26), x0 = Math.max(70, 360 - breit(z[0].t, px) / 2);
  const da = i => i < erste ? 1 : weich(t, 300 + (i - erste) * 1100, 500);
  z.forEach((r, i) => {
    if (frage && i) return; const y = 50 + i * 76, g = sicht(add(el("g")), da(i)); if (i) g.append(gr(schrift([x0 - px * .75, y], "="), px));
    const e = gr(schrift([x0, y], "", "", "start"), px); e.setAttribute("xml:space", "preserve"); g.append(e);
    if (r.n && !frage) { const [a, m, b] = r.m, [kl, f] = TON[r.n.art], s = m[0] === "(" || !a || a.endsWith("(") ? "" : " ", von = a + (a && !a.endsWith("(") ? " " : ""); e.append(el("tspan", {}, von), el("tspan", { class: kl }, m), el("tspan", {}, (b && !b.startsWith(")") ? " " : "") + b));
      const u = i + 1 < erste ? 1 : weich(t, 800 + (i + 1 - erste) * 1100 - 1100 + 300, 300), ts = e.childNodes, mb = ts[1].getComputedTextLength(), x = x0 + (mb ? ts[0].getComputedTextLength() : breit(von, px)); g.append(sicht(linie([x, y + px * .62], [x + (mb || breit(m, px)), y + px * .62], { stroke: f, "stroke-width": 4 }), u)); }
    else e.append(el("tspan", { class: r.n || r.offen ? "" : "t-z" }, r.t));
  });
  if (frage) { text(add, x0 - px * .75, 126, "=", px); text(add, x0, 126, "?", px, "t-klein", "start"); }
  svg.setAttribute("aria-label", "Calculation: " + (frage ? z[0].t + " = ?" : z.map(r => r.t).join(" = ")));
}
function folge(ziel, schritte, { zeig = () => {}, ende = null, offen = false, dann = () => {}, name = "Step" } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>` : "") + (n > 1 ? `<span class="nr">${name} ${i + 1} of ${n}</span>` : "") + s.frage + (s.zeile ? `<span class="stehtda">${s.zeile}</span>` : "");
    const ok = () => s.antworten ? s.antworten.find(a => a[1])[2] : typeof s.ok === "function" ? s.ok(s.v) : s.ok;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      if (s.danach) { s.danach(); const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter; b.onclick = () => { los(i + 1); inSicht(ziel); }; aus.append(b); return inSicht(aus); }
      los(i + 1, ok()); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, fertig });
    if (s.tipp) return tippen(ziel, { ...s, frage, fertig, letzt });
    if (s.setzen) return setzen(ziel, { ...s, frage, fertig, letzt });
    if (s.regler) return regler(ziel, { ...s, frage, fertig, merken: v => { s.v = v; } });
    const fertigWert = !letzt && ende !== null && ende !== s.wert ? ende : null;
    aufgabe(ziel, { einheit: "", tol: .0004, ...s, ok: ok(), auch: fertigWert ?? s.wert, fehler: (s.fehler || []).filter(([w]) => !nahe(w, s.wert, s.tol ?? 1e-6) && (fertigWert === null || !nahe(w, fertigWert, 1e-6))).map(([wert, text]) => ({ wert, text })), frage, offen: true, dann: (v, h) => {
      const aus = ziel.querySelector(".antwort"), frueh = fertigWert !== null && nahe(liesEn(ziel.querySelector("input").value), fertigWert, .006); if (frueh) aus.innerHTML = `<p><strong>Correct, and that is already the final answer.</strong> ${schritte[n - 1].ok}</p>`; fertig(aus, h, frueh); } });
  };
  ziel.addEventListener("submit", () => { const f = ziel.querySelector("input[type=text]"), v = f?.value.trim(); if (v && /^\d{1,3}([,\s]\d{3})+(?!\d)/.test(v)) f.value = v.replace(/(\d)[,\s](?=\d{3})/g, "$1"); }, true);
  los(0);
}
function huelle(ziel, frage, innen) { ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"); return { box, aus, sag: (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Correct.</strong> " : ""}${t}</p>`; inSicht(aus); } }; }
function wahl(ziel, { frage, antworten, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, '<div class="auswahl"></div>');
  antworten.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; sag(stimmt, rueck); if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); } }; });
}
const ZNAME = { "+": "plus", "−": "minus", "×": "times", "÷": "divided\u0020by" };
function tippen(ziel, { frage, tipp, nicht = {}, ok, fertig, letzt }) {
  const l = teile(tipp), n = naechster(l), { box, aus, sag } = huelle(ziel, frage, '<div class="tippzeile" role="group" aria-label="Calculation you can tap"></div>'), z = box.querySelector(".tippzeile"); let daneben = 0;
  l.forEach((t, i) => {
    if (!/[+−×÷²]/.test(t)) { z.insertAdjacentHTML("beforeend", `<span class="${/[()]/.test(t) ? "kl" : ""}">${t}</span>`); return; }
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-label", ZNAME[t] ? `${ZNAME[t]}, between ${l[i - 1]} and ${l[i + 1]}` : t.replace("²", " squared")); z.append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return;
      if (i === n.op) { b.classList.add("an"); box.classList.add("geloest"); sag(true, ok); return fertig(aus); }
      daneben++; const std = n.art === "klammer" ? "There are parentheses. What is inside them comes first." : n.art === "hoch" ? "Exponents come before multiplying and adding." : n.art === "punkt" && /[+−]/.test(t) ? `That is adding or subtracting. There is also a ${ZNAME[l[n.op]]=== "times" ? "multiplication" : "division"} sign here, and that comes first.` : "These two signs have the same rank. So you work from left to right.";
      sag(false, (nicht[t] || std) + (daneben > 1 ? ` Tap ${n.art === "hoch" || /²/.test(l[n.op]) ? "the " + l[n.op] : `the “${l[n.op]}” between ${l[n.op - 1]} and ${l[n.op + 1]}`}.` : "")); };
  });
}
function setzen(ziel, { frage, setzen: s, ziel: soll, hilfen, ok, fertig, beiWert }) {
  const l = teile(s), { box, aus, sag } = huelle(ziel, frage, `<div class="tippzeile" role="group" aria-label="Calculation where you place parentheses"></div><div class="fuss-knoepfe"><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></div>`), z = box.querySelector(".tippzeile"), h = box.querySelector(".hilfe"); let a = null, b = null, stufe = 0;
  const hilf = () => { stufe = Math.min(stufe + 1, hilfen.length); aus.className = "antwort hinweis"; aus.innerHTML = hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; inSicht(aus); }; h.onclick = hilf;
  const mal = () => { z.replaceChildren(); l.forEach((t, i) => {
    if (!/\d/.test(t)) return z.insertAdjacentHTML("beforeend", `<span>${t}</span>`);
    if (i === a) z.insertAdjacentHTML("beforeend", '<span class="kl">(</span>');
    const k = document.createElement("button"); k.type = "button"; k.textContent = t; k.classList.toggle("an", i === a || i === b); k.setAttribute("aria-label", a === null || b !== null ? `Open the parentheses before ${t}` : `Close the parentheses after ${t}`); z.append(k); if (i === b) z.insertAdjacentHTML("beforeend", '<span class="kl">)</span>');
    k.onclick = () => { if (box.classList.contains("geloest")) return;
      if (a === null || b !== null) { a = i; b = null; aus.className = "antwort hinweis"; aus.innerHTML = `<p>The parentheses open before the ${t}. Now tap the last number that should go inside.</p>`; mal(); return inSicht(aus); }
      if (i === a) return sag(false, "Parentheses around a single number change nothing. Tap another number.");
      b = Math.max(a, i); a = Math.min(a, i); const neu = [...l]; neu.splice(b + 1, 0, ")"); neu.splice(a, 0, "("); const w = ergebnis(alsText(neu)); mal(); beiWert(w);
      if (nahe(w, soll, 1e-6)) { box.classList.add("geloest"); h.hidden = true; sag(true, ok); return fertig(aus, stufe); }
      sag(false, `${alsText(neu)} = ${zahl(w)}. ${a === 0 && b === l.length - 1 ? "The parentheses go around the whole calculation, so nothing changes." : "We want " + soll + "."} Tap a number and try again.`); };
  }); };
  mal();
}
function regler(ziel, { frage, regler: [von, bis, je, start], einheit, passt, sonst, beiZug = () => {}, ok, fertig, merken, knopf = "That’s my estimate" }) {
  const { box, aus, sag } = huelle(ziel, frage, `<label class="regler"><output></output><input type="range" min="${von}" max="${bis}" step="${je}" value="${start}" aria-label="Your estimate in ${einheit}"></label><button type="button" class="haupt">${symbol("check")} ${knopf}</button>`), r = box.querySelector("input"), o = box.querySelector("output");
  const zug = () => { o.textContent = `${zahl(+r.value)} ${einheit}`; r.setAttribute("aria-valuetext", o.textContent); beiZug(+r.value); }; r.oninput = zug; zug(); let bewegt = false; r.addEventListener("input", () => { bewegt = true; });
  box.querySelector(".haupt").onclick = () => { if (box.classList.contains("geloest")) return; const v = +r.value; if (!bewegt) return sag(false, "Move the slider first."); if (!passt(v)) return sag(false, sonst(v)); r.disabled = true; merken(v); box.classList.add("geloest"); box.querySelector(".haupt").hidden = true; sag(true, typeof ok === "function" ? ok(v) : ok); fertig(aus); };
}
const BLAU = "#3b78b5", ORANGE = "#d9772b", RAND = "#3b2c21";
function stuhl(add, x, y, s = 1, f = BLAU, geist = false) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})`, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" })), d = "M4-24L1 0M23-24L27 0M2-24H24L28-57";
  if (geist) g.append(el("path", { d, stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "6 5" })); else g.append(el("path", { d, stroke: RAND, "stroke-width": 6.4 }), el("path", { d, stroke: f, "stroke-width": 3.8 })); return g;
}
function wk(add, x, y, s = 1, f = BLAU, geist = false) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${s})`, "stroke-linejoin": "round" })), d = "M-7-26H7L8 0L5 26H-5L-8 0Z";
  if (geist) g.append(el("path", { d, fill: "none", stroke: ZZ, "stroke-width": 2.6, "stroke-dasharray": "5 4" })); else g.append(el("path", { d, fill: f, stroke: RAND, "stroke-width": 2 }), el("path", { d: "M-9-3H9V3H-9Z", fill: "#b9c0c6", stroke: RAND, "stroke-width": 1.6 })); return g;
}
const FELD = k => 4 + k * 144, SITZ = (k, i) => FELD(k) + 27.5 + i * 27, WY = 100, WS = 1.4, bunt = i => i < 2 ? BLAU : ORANGE;
const packung = (add, k, attr = {}) => add(kasten(FELD(k), WY - 52, 136, 104, { rx: 10, fill: "#fff8e6", stroke: RAND, "stroke-width": 3, ...attr }));
const VORRAT = [[SITZ(0, 1), WY], [SITZ(1, 1), WY], ...[2, 3, 4].flatMap(k => reihe(4).map(i => [SITZ(k, i), WY]))], PL = i => 32 + i * 46 + (i < 2 ? 0 : 1 + Math.floor((i - 2) / 4)) * 18;
function unterschrift(add, u = 1) { spanne(add, SITZ(0, 1) - 20, SITZ(1, 1) + 20, WY + 72, "2 loose", { px: 34, u }); spanne(add, FELD(2), FELD(4) + 136, WY + 72, "3 packs of 4", { px: 34, u }); }
const tiefer = (add, dy) => { const g = add(el("g", { transform: `translate(0 ${dy})` })); return e => (g.append(e), e); };
function klammerBild(t) {
  const svg = $("b-leine-1"), alles = neuBild(svg, 350), add = tiefer(alles, 96), weg = t < 0 ? 0 : weich(t, 0, 400);
  if (weg < 1) unterschrift(add, 1 - weg); const zu = t < 0 ? 0 : weich(t, 2600, 500); if (zu < 1) [2, 3, 4].forEach(k => sicht(packung(add, k), 1 - zu));
  VORRAT.forEach((p, i) => { const u = t < 0 ? 0 : weich(t, 500 + i * 130, 900), [x, y] = misch(p, [PL(i), 140], u); wk(add, x, y - 40 * Math.sin(u * Math.PI), WS, bunt(i)); });
  if (t >= 0) { const u = weich(t, 3300, 400); spanne(alles, PL(0) - 18, PL(1) + 18, 292, "2", { farbe: GR, kl: "t-gross", px: 40, u }); for (const g of [0, 1, 2]) spanne(alles, PL(2 + g * 4) - 18, PL(5 + g * 4) + 18, 292, "4", { farbe: KL, kl: "t-klein", px: 40, u }); sicht(text(alles, 360, 60, "2 + 3 × 4", 46), weich(t, 3900, 400)); sicht(text(alles, 360, 126, "= 14 clothespins", 46, "t-z"), weich(t, 3900, 400)); }
  svg.setAttribute("aria-label", t < 0 ? "2 loose clothespins and 3 packs with 4 clothespins each" : "All the clothespins in one row: 2 loose ones, then 3 groups of 4, 14 in all");
}
klammerBild(-1);
folge($("a-leine-1"), [{ frage: "How many clothespins are there really?", einheit: "clothespins", wert: 14, ok: "3 packs of 4 make 12 clothespins. Add the 2 loose ones: 2 + 12 = 14.",
  fehler: [[20, "That is how the professor did it. First count what is in the packs. Then add the loose ones."], [12, "Those are the clothespins in the packs. The 2 loose ones are still missing."], [9, "4 is the number of clothespins in one pack. But there are 3 packs."], [6, "2 loose ones and one pack would be 6. But there are 3 packs."], [24, "You multiplied everything. The 2 loose clothespins only get added."]],
  sonst: "First work out just the packs. Then add the loose clothespins.", hilfen: ["3 packs with 4 clothespins each: 3 × 4 = 12.", "Add the 2 loose ones: 2 + 12 = 14."] }], { zeig: i => i ? spiel($("b-leine-1"), 4400, klammerBild) : 0 });
const FILMTEXT = "Professor Thumb stands on the beach next to a line with 5 towels. He needs 20 clothespins, 4 for each towel. In front of him are 2 loose clothespins and 3 packs of 4. He says 2 plus 3 equals 5, then 5 times 4 equals 20. Then all the clothespins are used: three towels hang tight, the fourth hangs crooked by only 2 clothespins, and the fifth is lying in the sand. At the end, 6 crabs hold the fourth and fifth towel on the line with their claws. The thought bubble says: 2 plus 3 times 4 equals 20. The 20 is crossed out in red. Below it: Why?";
beimZeigen["leine-1"] = einmal(filmBuehne($("leine-1"), szeneFilm("punkt-vor-strich-1", FILMTEXT)));
function erfunden(t) {
  const svg = $("b-zwanzig"), add = tiefer(neuBild(svg, 306), 70); [2, 3, 4].forEach(k => packung(add, k)); VORRAT.forEach(([x, y], i) => wk(add, x, y, WS, bunt(i)));
  if (t < 0) unterschrift(add);
  else { for (const j of [0, 1]) { const a = weich(t, 400 + j * 1100, 300); if (a) sicht(packung(add, j, { fill: "none", stroke: ZZ, "stroke-dasharray": "9 7" }), a); [0, 2, 3].forEach((i, q) => { const u = weich(t, 700 + j * 1100 + q * 250, 350); if (u) sicht(wk(add, SITZ(j, i), WY - 40 * (1 - u), WS, "", true), u); }); } sicht(spanne(add, FELD(0), FELD(4) + 136, WY + 72, "5 packs of 4 would be 20", { px: 34, farbe: ZZ, kl: "t-z" }), weich(t, 2900, 400)); }
  svg.setAttribute("aria-label", t < 0 ? "2 loose clothespins and 3 packs with 4 clothespins each" : "Each of the 2 loose clothespins gets 3 dashed, made-up ones. That would make 5 packs of 4.");
}
folge($("a-zwanzig"), [
  { frage: "What would he need to really have 5 × 4 clothespins?", antworten: [["5 loose clothespins and 4 packs", false, "5 × 4 means 5 equal groups, with 4 in each. So what would he need 5 of?"], ["2 loose clothespins and 3 packs of 4", false, "That is what he really has, and it makes 14."], ["5 packs with 4 clothespins each", true, "5 × 4 counts 5 full packs. So he counted the 2 loose clothespins as if they were packs, too."]] },
  { frage: "How many clothespins did he make up that way?", einheit: "clothespins", wert: 6, ok: "20 − 14 = 6. That is how many are missing on the line. Each loose one is 3 short of a full pack. 3 × 4 counts only the packs: 2 + 3 × 4 means 2 + 4 + 4 + 4. That is why you work out 3 × 4 first.", fehler: [[14, "14 are really there. The question is how many of the 20 do not exist."], [3, "3 is what one loose clothespin is short of a full pack. But there are 2 loose ones."], [20, "20 is his answer. How many of those do not exist?"]], sonst: "He gets 20, but there are really 14.", hilfen: ["His answer is 20, and the right one is 14.", "20 − 14 = 6."] }],
  { zeig: i => { if (i < 2) erfunden(-1); else { spiel($("b-zwanzig"), 3400, erfunden); } } });
const muenze = (add, x, y, r = 15) => { add(el("circle", { cx: x, cy: y, r, fill: "#f0c23b", stroke: "#8a6200", "stroke-width": 2.5 })); };
function pizza(add, x, y) { add(el("path", { d: `M${x} ${y + 62}L${x - 42} ${y - 12}Q${x} ${y - 34} ${x + 42} ${y - 12}Z`, fill: "#f4c65b", stroke: "#8a5a1e", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: `M${x - 42} ${y - 12}Q${x} ${y - 34} ${x + 42} ${y - 12}`, fill: "none", stroke: "#b9742c", "stroke-width": 10, "stroke-linecap": "round" })); for (const [a, b] of [[-14, 4], [13, 6], [0, 28]]) add(el("circle", { cx: x + a, cy: y + b, r: 7, fill: "#c2402b" })); }
function pizzaBild(t) {
  const svg = $("b-punkt"), add = neuBild(svg, 330), X = [140, 360, 580], u0 = t < 0 ? 0 : 1;
  X.forEach(x => { pizza(add, x, 186); text(add, x + 78, 206, "€5", 34, "t-klein"); });
  reihe(20).forEach(i => { const g = Math.floor((i - 5) / 5), u = t < 0 || i < 5 ? 0 : weich(t, 500 + g * 900 + (i % 5) * 80, 700), p = [31 + i * 34.6, 100], q = i < 5 ? p : [X[g] - 62 + (i % 5) * 31, 278]; muenze(add, ...misch(p, q, u)); });
  if (t < 0) text(add, 360, 46, "€20", 42, "t-gross"); else { sicht(text(add, 100, 46, "€5", 42, "t-z"), weich(t, 3400, 400)); sicht(text(add, 440, 100, "3 × 5 = €15 is gone", 36, "t-klein"), weich(t, 3400, 400)); }
  svg.setAttribute("aria-label", t < 0 ? "20 coins worth 1 euro each. Below them are 3 slices of pizza, each costing 5 euros." : "There are 5 coins under each slice of pizza. 5 coins are left over.");
}
const U = s => { const z = weg(s)[0]; return `${z.m[0]} <u>${z.m[1]}</u> ${z.m[2]}`.replace(/\( /g, "(").replace(/ \)/g, ")"); };
folge($("a-punkt"), [
  { frage: "Tap the sign you start with.", tipp: "20 − 3 × 5", ok: "First things first: you need to know what all 3 slices cost together.", nicht: { "−": "20 − 3 would be €20 minus 3 slices of pizza. That makes no sense. What do the 3 slices cost together?" } },
  { frage: "What is 3 × 5?", zeile: U("20 − 3 × 5"), wert: 15, ok: "3 slices cost €15.", fehler: [[8, "You worked out 3 + 5. There are 3 slices at €5 each."], [85, "Don’t start from the left. 3 × 5 comes first."]], sonst: "3 slices, and each one costs €5.", hilfen: ["5 + 5 + 5", "3 × 5 = 15."] },
  { frage: "How much money is left?", zeile: "20 − 15", einheit: "€", wert: 5, ok: "20 − 15 = 5. If you go from left to right, you get 17 × 5 = 85. You never had that much money.", fehler: [[85, "It can’t be more than €20. Take the €15 away from the €20."], [35, "You added. But you are spending the money."]], sonst: "Subtract 15 from 20.", hilfen: ["You had €20, and €15 of it is gone.", "20 − 15 = 5."] }],
  { ende: 5, zeig: i => { if (i < 3) return pizzaBild(-1); $("regel-1").hidden = false; spiel($("b-punkt"), 3900, pizzaBild); } });
const apfel = (add, x, y) => { add(el("circle", { cx: x, cy: y, r: 15, fill: "#c93b34", stroke: "#6e1b17", "stroke-width": 2.5 })); add(linie([x, y - 14], [x + 4, y - 23], { stroke: "#5a3b1e", "stroke-width": 3.5 })); };
const birne = (add, x, y) => { add(el("path", { d: `M${x} ${y - 21}Q${x + 8} ${y - 20} ${x + 8} ${y - 8}Q${x + 17} ${y} ${x + 14} ${y + 9}Q${x} ${y + 21} ${x - 14} ${y + 9}Q${x - 17} ${y} ${x - 8} ${y - 8}Q${x - 8} ${y - 20} ${x} ${y - 21}Z`, fill: "#b5c93f", stroke: "#5c6a16", "stroke-width": 2.5 })); add(linie([x, y - 20], [x - 3, y - 28], { stroke: "#5a3b1e", "stroke-width": 3.5 })); };
function tueten(t) {
  const svg = $("b-klammer"), add = neuBild(svg, 270);
  reihe(4).forEach(k => { const x = 16 + k * 176; add(el("path", { d: `M${x} 60L${x + 10} 210H${x + 150}L${x + 160} 60Z`, fill: "#e6cfa2", stroke: "#8a6a3e", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: `M${x + 50} 60Q${x + 80} 4 ${x + 110} 60`, fill: "none", stroke: "#8a6a3e", "stroke-width": 5 }));
    apfel(add, x + 54, 104); apfel(add, x + 106, 104); [34, 80, 126].forEach(d => birne(add, x + d, 170));
    if (t >= 0) sicht(text(add, x + 80, 242, 5 * (k + 1) + "", 42, k === 3 ? "t-z" : ""), weich(t, 400 + k * 700, 350)); });
  svg.setAttribute("aria-label", "4 bags. Each one holds 2 apples and 3 pears." + (t < 0 ? "" : " Counted: 5, 10, 15, 20."));
}
folge($("a-klammer"), [
  { frage: "Tap the sign you start with.", tipp: "(2 + 3) × 4", ok: "Parentheses first: you count how much fruit is in one bag.", nicht: { "×": "3 × 4 counts only the pears. But each bag also has 2 apples. That is why there are parentheses around 2 + 3." } },
  { frage: "What is 2 + 3?", zeile: U("(2 + 3) × 4"), wert: 5, ok: "There are 5 pieces of fruit in one bag.", fehler: [[6, "You worked out 2 × 3. There is a plus inside the parentheses."], [14, "That would be 2 + 3 × 4 without parentheses. First work out what is inside the parentheses."]], sonst: "Count the fruit in one bag.", hilfen: ["2 apples and 3 pears.", "2 + 3 = 5."] },
  { frage: "How much fruit is in all 4 bags?", zeile: "5 × 4", wert: 20, ok: "5 × 4 = 20. With parentheses you get 20. Without them you would get 2 + 12 = 14. The professor had only 3 full packs. Here all 4 bags are equally full.", fehler: [[14, "You get 14 without parentheses: 2 + 3 × 4. But here every bag also has 2 apples."], [9, "You worked out 5 + 4. There are 4 bags with 5 in each."]], sonst: "4 bags with 5 pieces of fruit each.", hilfen: ["There are 5 in each bag.", "5 × 4 = 20."] }],
  { ende: 20, zeig: i => { if (i < 3) tueten(-1); else { $("regel-2").hidden = false; spiel($("b-klammer"), 3000, tueten); } } });
function fliesen(t) {
  const svg = $("b-hoch"), add = neuBild(svg, 290), g = 52, f = (x, y, c) => add(kasten(x, y, g - 5, g - 5, { rx: 4, fill: c, "fill-opacity": .75, stroke: RAND, "stroke-width": 2.5 }));
  const lose = [[24, 150], [84, 150], [144, 150], [54, 90], [114, 90]]; lose.forEach(([x, y]) => f(x, y, BLAU));
  [300, 510].forEach(x => reihe(9).forEach(i => f(x + (i % 3) * g, 45 + Math.floor(i / 3) * g, ORANGE)));
  spanne(add, 22, 193, 216, "5", { farbe: GR, kl: "t-gross", px: 40 });
  if (t < 0) { spanne(add, 298, 455, 216, "3²", { farbe: KL, kl: "t-klein", px: 40 }); spanne(add, 508, 665, 216, "3²", { farbe: KL, kl: "t-klein", px: 40 }); }
  else { const u = weich(t, 300, 400), v = weich(t, 1500, 400); if (!v) { spanne(add, 298, 455, 216, "9", { farbe: KL, kl: "t-klein", px: 40, u }); spanne(add, 508, 665, 216, "9", { farbe: KL, kl: "t-klein", px: 40, u }); } else spanne(add, 298, 665, 216, "2 × 9 = 18", { farbe: KL, kl: "t-klein", px: 40, u: v }); }
  svg.setAttribute("aria-label", "5 single tiles. Next to them are 2 squares with 3 rows and 3 columns each." + (t < 0 ? "" : " That is 5 plus 2 times 9."));
}
folge($("a-hoch"), [
  { frage: "You first want to know how many tiles one whole square has. What do you tap for that?", tipp: "5 + 2 × 3²", ok: "Exponent first: that is how many tiles one square has.", nicht: { "×": "The times sign says: 2 squares. To use it, you need to know how many tiles one whole square has.", "+": "The 5 single tiles come in at the very end. How many are in one square?" } },
  { frage: "What is 3²?", zeile: U("5 + 2 × 3²"), wert: 9, ok: "3² = 3 × 3 = 9.", fehler: [[6, "3² means 3 × 3, not 3 × 2."], [36, "The small 2 at the top belongs only to the 3, not to the 2 in front."], [5, "3² means 3 × 3, not 3 + 2."]], sonst: "3² means 3 × 3.", hilfen: ["3 rows with 3 tiles each.", "3 × 3 = 9."] },
  { frage: "How many tiles are there in all?", zeile: "5 + 2 × 9", wert: 23, ok: "First 2 × 9 = 18. Then add: 5 + 18 = 23.", fehler: [[63, "You worked out 5 + 2 first. Multiply before you add: do 2 × 9 first."], [18, "Those are the two squares. The 5 single tiles are still missing."], [41, "You worked out 2 × 3 = 6 and then 6². One square has 9 tiles, and two have 18."], [16, "You added everything. 2 × 9 means two squares with 9 each."]], sonst: "First 2 × 9, then add 5.", hilfen: ["Multiply first: 2 × 9 = 18.", "5 + 18 = 23."] }],
  { ende: 23, zeig: i => { if (i < 3) fliesen(-1); else { $("regel-3").hidden = false; spiel($("b-hoch"), 2100, fliesen); } } });
function bus(t) {
  const svg = $("b-links"), add = neuBild(svg, 300); add(kasten(20, 40, 680, 150, { rx: 18, fill: "#e9b93c", stroke: "#6b5312", "stroke-width": 4 })); add(kasten(38, 56, 644, 84, { rx: 8, fill: "#eaf4fa", stroke: "#6b5312", "stroke-width": 3 })); for (const x of [130, 590]) { add(el("circle", { cx: x, cy: 192, r: 28, fill: "#3a3532" })); add(el("circle", { cx: x, cy: 192, r: 12, fill: "#c9c4bb" })); }
  reihe(20).forEach(i => { const wer = i < 7 ? 0 : i < 12 ? 2 : 1, u = !wer || t < 0 ? 0 : weich(t, (wer === 1 ? 400 : 2100) + (i % 8) * 60, 800), p = [56 + i * 32, 104], q = [wer === 1 ? 60 + (i - 12) * 30 : 440 + (i - 7) * 30, 256], [x, y] = misch(p, q, u), f = wer === 1 ? "#b84a00" : wer === 2 ? "#8a1660" : "#1259a8", c = t < 0 ? "#4f5a66" : f; add(el("circle", { cx: x, cy: y - 14, r: 9, fill: c })); add(el("path", { d: `M${x - 11} ${y + 16}Q${x - 11} ${y - 4} ${x} ${y - 4}Q${x + 11} ${y - 4} ${x + 11} ${y + 16}Z`, fill: c })); });
  if (t < 0) { text(add, 360, 20, "20 people on the bus", 34); text(add, 360, 258, "first 8 get off, then 5", 36); } else { sicht(text(add, 318, 256, "− 8", 38, "t-klein"), weich(t, 1300, 300)); sicht(text(add, 632, 256, "− 5", 38, "t-z"), weich(t, 2900, 300)); }
  svg.setAttribute("aria-label", t < 0 ? "A bus with 20 people. First 8 get off, then 5 more." : "8 people got off, then 5 more. 7 are still on the bus.");
}
function kekse(t) {
  const svg = $("b-links"), add = neuBild(svg, 300), zu = weich(t, 300, 900), X = [100, 273, 446, 620];
  if (t >= 0) X.forEach(x => sicht(add(el("ellipse", { cx: x, cy: 150, rx: 80, ry: 58, fill: "#eef1f4", stroke: "#7b8794", "stroke-width": 4 })), 1)); else X.forEach(x => add(el("ellipse", { cx: x, cy: 200, rx: 80, ry: 46, fill: "#eef1f4", stroke: "#7b8794", "stroke-width": 4 })));
  reihe(24).forEach(i => { const p = [50 + (i % 12) * 56, 50 + Math.floor(i / 12) * 44], k = i % 4, n = Math.floor(i / 4), q = [X[k] - 40 + (n % 3) * 40, 132 + Math.floor(n / 3) * 38], [x, y] = t < 0 ? p : misch(p, q, zu); add(el("circle", { cx: x, cy: y, r: 16, fill: "#c98a45", stroke: "#6d431a", "stroke-width": 2.5 })); for (const [a, b] of [[-5, -4], [5, -2], [-1, 6]]) add(el("circle", { cx: x + a, cy: y + b, r: 2.6, fill: "#4a2a12" })); });
  if (t < 0) text(add, 360, 272, "24 cookies, 4 plates, 2 are for you", 34); else sicht(spanne(add, 22, 351, 232, "your 2 plates", { farbe: ZZ, kl: "t-z", px: 36 }), weich(t, 1500, 400));
  svg.setAttribute("aria-label", t < 0 ? "24 cookies and 4 empty plates. 2 plates are for you." : "There are 6 cookies on each of the 4 plates. 2 plates are for you.");
}
const TL = ["There are 20 people on a bus. At the first stop 8 get off, and at the second stop 5 get off. Nobody gets on. <span class=\"ganz\">20 − 8 − 5</span> people stay on the bus.", "You share 24 cookies equally among 4 plates. 2 of the plates are for you. You get <span class=\"ganz\">24 ÷ 4 × 2</span> cookies."];
folge($("a-links"), [
  { frage: "How many people are still on the bus?", zeile: "20 − 8 − 5", wert: 7, ok: "First 20 − 8 = 12, then 12 − 5 = 7.", danach: () => spiel($("b-links"), 3300, bus), weiter: "On to the cookies", fehler: [[17, "You worked out 8 − 5 = 3 first. Then only 3 people would have gotten off. But first 8 get off, and then 5 more."], [12, "That is right after the first stop. Then 5 more get off."], [13, "13 people got off. How many are still on the bus?"]], sonst: "Take away the 8 first, then take the 5 away from that result.", hilfen: ["After the first stop: 20 − 8 = 12.", "After the second one: 12 − 5 = 7."] },
  { frage: "Tap the sign you start with for the cookies.", tipp: "24 ÷ 4 × 2", ok: "First you share. Then you take 2 plates.", nicht: { "×": "Then it would be 24 ÷ 8, so 8 plates. But there are only 4. What happens to the cookies first?" } },
  { frage: "How many cookies do you get?", zeile: U("24 ÷ 4 × 2"), wert: 12, ok: "24 ÷ 4 = 6 cookies on each plate. 6 × 2 = 12.", fehler: [[3, "You worked out 4 × 2 first. Multiplying and dividing have the same rank, so you start from the left."], [6, "That is how many are on one plate. You get 2 plates."]], sonst: "First 24 ÷ 4, then multiply the result by 2.", hilfen: ["There are 24 ÷ 4 = 6 cookies on each plate.", "2 plates: 6 × 2 = 12."] }],
  { zeig: i => { $("t-links").innerHTML = i === 0 ? TL[0] : TL[1]; $("h-links").textContent = i === 0 ? "How many people stay on the bus?" : "How many cookies do you get?"; if (i === 0) bus(-1); else if (i < 3) { still($("b-links")); kekse(-1); } else { $("regel-4").hidden = false; spiel($("b-links"), 2000, kekse); } } });
{ const z = weg("30 − 2 × (9 − 4) + 1"); zeilenBild($("b-heft"), z); beimZeigen.heft = einmal(() => spiel($("b-heft"), 4600, t => zeilenBild($("b-heft"), z, t)));
  $("heft-1").innerHTML = heftSchritte([
    ["Copy the problem. Find what comes first: the parentheses.", "30 − 2 × (9 − 4) + 1"],
    ["Work out the parentheses: 9 − 4 = 5. Copy everything else.", "= 30 − 2 × 5 + 1"],
    ["Now multiply: 2 × 5 = 10. The rest stays as it is.", "= 30 − 10 + 1"],
    ["Only minus and plus are left, so go from the left: 30 − 10 = 20.", "= 20 + 1"],
    ["Last step: 20 + 1 = 21.", "= 21"]]); }
function kette(t) {
  const svg = $("b-gleich"), add = neuBild(svg, 230), T = ["2 + 3", "=", "5 × 4", "=", "20"], X = [120, 236, 360, 484, 590];
  T.forEach((w, i) => text(add, X[i], 60, w, 52)); spanne(add, 50, 190, 104, t < 0 ? "?" : "5", { farbe: GR, kl: "t-gross", px: 46 }); spanne(add, 290, 430, 104, t < 0 ? "?" : "20", { farbe: KL, kl: "t-klein", px: 46 });
  if (t >= 0) { const u = weich(t, 500, 400); sicht(add(linie([222, 90], [250, 30], { stroke: ZZ, "stroke-width": 7 })), u); sicht(text(add, 236, 196, "not equal", 34, "t-z"), u); }
  svg.setAttribute("aria-label", t < 0 ? "2 plus 3 equals 5 times 4 equals 20. There is a question mark under 2 plus 3 and under 5 times 4." : "2 plus 3 is 5, but 5 times 4 is 20. The first equal sign is crossed out.");
}
folge($("a-gleich"), [
  { frage: "Compare what is on the left and right of the first =. Are they the same amount?", antworten: [["Yes, both are 20.", false, "Work out only the left part: what is 2 + 3?"], ["Yes, both are 5.", false, "Work out only the right part: what is 5 × 4?"], ["No, the left side is 5 and the right side is 20.", true, "2 + 3 is 5, but 5 × 4 is 20. The sign = says that both sides are the same amount. Mia uses it to mean “and then I keep going.” It can’t be used that way, even if the 20 at the end is right."]] },
  { frage: "How should Mia write (2 + 3) × 4?", antworten: [["(2 + 3) × 4 = 5 × 4 = 20", true, "Now everything is equal: 20 = 20 = 20. In each line, copy the whole calculation, including the part you have not done yet."], ["(2 + 3) = 5 × 4 = 20", false, "The left side of the first = still says only 2 + 3, which is 5. The × 4 is missing there."], ["2 + 3 × 4 = 5 × 4 = 20", false, "Without parentheses the left side is 2 + 12 = 14. The right side is 20."]] }],
  { zeig: i => { if (i === 0) kette(-1); else if (i === 1) spiel($("b-gleich"), 1200, kette); } });
function rechner(add, x, name, oben, unten, da = 1) {
  add(kasten(x, 8, 250, 394, { rx: 20, fill: "#4a5563", stroke: "#232a33", "stroke-width": 4 })); add(kasten(x + 18, 26, 214, 104, { rx: 8, fill: "#dcebd5", stroke: "#232a33", "stroke-width": 3 }));
  const e = text(add, x + 125, 52, oben, 30), r = text(add, x + 216, 102, unten, 46, "", "end"); for (const w of [e, r]) { w.style.fill = "#1c2a1c"; w.style.stroke = "none"; } sicht(r, da);
  [...(name === "Calculator A" ? ["C", "(", ")", "÷"] : ["C", "%", "√", "÷"]), "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "±", "="].forEach((k, i) => { const a = x + 20 + (i % 4) * 54, b = 144 + Math.floor(i / 4) * 50, op = i % 4 === 3; add(kasten(a, b, 48, 43, { rx: 8, fill: op ? "#e08a3a" : "#f2f4f6" })); const q = text(add, a + 24, b + 23, k, 30); q.style.fill = "#232a33"; q.style.stroke = "none"; });
  text(add, x + 125, 432, name, 36);
}
function zweiRechner(a = "2 + 3 × 4 =", ra = "14", b = "2 + 3 × 4 =", rb = "20", t = 1e6) { const svg = $("b-rechner"), add = neuBild(svg, 460); rechner(add, 70, "Calculator A", a, ra, weich(t, 400, 300)); rechner(add, 400, "Calculator B", b, rb, weich(t, 400, 300)); svg.setAttribute("aria-label", `Calculator A: ${a} ${ra}. Calculator B: ${b} ${rb}.`); }
folge($("a-rechner"), [
  { frage: "Which calculator follows the order of operations?", antworten: [["Calculator A", true, "2 + 3 × 4 = 2 + 12 = 14. Calculator B does the math right after each key: first 2 + 3, then times 4. Many small desk calculators work like that."], ["Calculator B", false, "Try it yourself: first 3 × 4, then add 2. What do you get?"], ["both", false, "The two answers are different. One of them breaks the rule."]] },
  { frage: "You only have calculator B. It always works from the left. What do you type so that you get the right answer for 2 + 3 × 4?", antworten: [["2 + 4 × 3 =", false, "Then B works out 2 + 4 = 6 and 6 × 3 = 18. Start with the multiplication."], ["3 + 2 × 4 =", false, "Then B works out 3 + 2 = 5 and 5 × 4 = 20. Start with the multiplication."], ["3 × 4 + 2 =", true, "First 3 × 4 = 12, then add 2: that makes 14. With addition you may switch the order."]] },
  { frage: "Now calculator A. You want to work out (2 + 3) × 4. What do you type?", antworten: [["2 + 3 × 4 =", false, "Without parentheses, A does 3 × 4 first. Then you get 14."], ["( 2 + 3 ) × 4 =", true, "You have to type the parentheses, too. Then you get 20. Test your own calculator: type 2 + 3 × 4 = and see if you get 14."]] }],
  { zeig: i => i < 2 ? zweiRechner() : i === 2 ? spiel($("b-rechner"), 900, t => zweiRechner(undefined, "14", "3 × 4 + 2 =", "14", t)) : spiel($("b-rechner"), 900, t => zweiRechner("(2 + 3) × 4 =", "20", "3 × 4 + 2 =", "14", t)) });
const karte = (add, x, y) => { const g = add(el("g", { transform: `translate(${x} ${y})` })); g.append(el("path", { d: "M0 0H76V14A9 9 0 0 0 76 32V46H0V32A9 9 0 0 0 0 14Z", fill: "#7fb2e0", stroke: "#1d3f63", "stroke-width": 3 })); const t = gr(schrift([38, 24], "€8"), 28); t.style.fill = "#10263d"; t.style.stroke = "none"; g.append(t); };
const popcorn = (add, x, y) => { const g = add(el("g", { transform: `translate(${x} ${y})` })); for (const [a, b] of [[8, 0], [22, -7], [36, -7], [50, 0], [29, 2]]) g.append(el("circle", { cx: a, cy: b, r: 9, fill: "#fff3c4", stroke: "#8a6a1e", "stroke-width": 2 })); g.append(el("path", { d: "M0 4H58L50 58H8Z", fill: "#f0a268", stroke: "#7a3310", "stroke-width": 3, "stroke-linejoin": "round" })); const t = gr(schrift([29, 32], "€3"), 27); t.style.fill = "#3b1606"; t.style.stroke = "none"; g.append(t); };
const KINO = [["4 kids go to the movies. Each one buys a ticket and popcorn.", "(8 + 3) × 4", 4, 4, "A ticket and popcorn go together: 8 + 3 = €11 for each kid. 4 times that is €44."], ["4 kids each buy a ticket. Together they buy one popcorn.", "8 × 4 + 3", 4, 1, "4 tickets are €32. The one popcorn gets added once: €35."], ["Leo buys a ticket for himself and 4 popcorns for his friends.", "8 + 3 × 4", 1, 4, "The ticket costs €8, and the 4 popcorns cost 3 × 4 = €12. That is €20 in all."]];
function kino(nr) {
  const svg = $("b-kino"), add = neuBild(svg, 190);
  if (nr < 0) { karte(add, 170, 82); popcorn(add, 460, 90); text(add, 208, 36, "Ticket", 34); text(add, 490, 36, "Popcorn", 34); svg.setAttribute("aria-label", "A movie ticket costs 8 euros, and popcorn costs 3 euros."); return; }
  const [, r, k, p] = KINO[nr]; if (nr === 0) reihe(4).forEach(i => { const x = 12 + i * 177; add(kasten(x, 14, 165, 100, { rx: 12, fill: "none", stroke: ZZ, "stroke-width": 4 })); karte(add, x + 9, 42); popcorn(add, x + 98, 36); });
  else { const b = k * 88 + p * 74 + 30, x = 360 - b / 2; reihe(k).forEach(i => karte(add, x + i * 88, 42)); reihe(p).forEach(i => popcorn(add, x + k * 88 + 30 + i * 74, 36)); }
  text(add, 360, 154, `${r} = €${ergebnis(r)}`, 44, "t-z"); svg.setAttribute("aria-label", `${r} = ${ergebnis(r)} euros`);
}
{ kino(-1); const ziel = $("a-kino"); ziel.innerHTML = '<div class="aufgabe"><p>First tap a calculation. Then tap the story that fits it.</p><div class="karten"></div><ol class="geschichten"></ol><div class="antwort" role="status"></div></div>';
  const aus = ziel.querySelector(".antwort"), K = ziel.querySelector(".karten"), G = ziel.querySelector(".geschichten"); let an = null, offen = 3; const sag = (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Correct.</strong> " : ""}${t}</p>`; inSicht(aus); };
  const NEIN = { "0-1": "Here 4 kids would buy only one popcorn. In this story, every kid gets one.", "0-2": "Here there would be only one €8 ticket. In this story, every kid buys a ticket.", "1-0": "The parentheses hold ticket and popcorn, both 4 times. In this story there is only one popcorn.", "1-2": "Here the popcorn is taken 4 times. In this story there are 4 tickets.", "2-0": "The parentheses hold ticket and popcorn, both 4 times. Leo buys only one ticket.", "2-1": "Here the ticket is taken 4 times. Leo buys only one ticket." };
  [2, 0, 1].forEach(r => { const b = document.createElement("button"); b.type = "button"; b.textContent = KINO[r][1]; b.onclick = () => { K.querySelectorAll("button").forEach(x => { x.classList.toggle("an", x === b); x.setAttribute("aria-pressed", x === b); }); an = [r, b]; }; K.append(b); });
  KINO.forEach(([g, r, , , grund], i) => { const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.textContent = g; li.append(b); G.append(li);
    b.onclick = () => { if (li.classList.contains("fertig")) return; if (!an) return sag(false, "First tap a calculation above."); if (an[0] !== i) return sag(false, NEIN[`${i}-${an[0]}`]);
      li.classList.add("fertig"); b.insertAdjacentHTML("beforeend", `<b>${r} = ${ergebnis(r)}</b>`); an[1].remove(); an = null; kino(i); offen--; sag(true, grund + (offen ? "" : " The same three numbers, three different answers. It all depends on what gets bought 4 times.")); $("b-kino").closest(".rahmen").classList.add("klebt"); if (!offen) geloest(ziel, aus); }; }); }
function schal(t, stufe = 0) {
  const svg = $("b-minus"), add = neuBild(svg, 236), e = 22, x = 30, st = { stroke: RAND, "stroke-width": 3 };
  add(kasten(x, 74, 30 * e, 62, { fill: BLAU, "fill-opacity": .45, ...st })); 
  if (t < 0) { spanne(add, x, x + 30 * e, 56, "€30", { ueber: true, farbe: GR, kl: "t-gross", px: 38 }); if (stufe) text(add, 360, 186, "Scarf: €12, today €5 off", 36); else { text(add, 360, 186, "30 − (12 − 5)", 44); } }
  else { const a = weich(t, 300, 500), b = weich(t, 1500, 700); add(kasten(x + 18 * e, 74, 12 * e, 62, { fill: ORANGE, "fill-opacity": .8 * a, ...st })); if (b) add(kasten(x + 18 * e, 74, 5 * e, 62, { fill: "#8cc06f", "fill-opacity": b, ...st }));
    spanne(add, x + 18 * e, x + 30 * e, 56, "€12", { ueber: true, farbe: KL, kl: "t-klein", px: 36, u: a }); if (b) { text(add, x + 20.5 * e, 106, "€5", 34).setAttribute("opacity", b); }
    const c = weich(t, 2500, 400); spanne(add, x, x + 23 * e - 3, 156, "€23 left", { farbe: ZZ, kl: "t-z", px: 38, u: c }); spanne(add, x + 23 * e + 3, x + 30 * e, 156, "€7 paid", { farbe: KL, kl: "t-klein", px: 29, u: c }); }
  svg.setAttribute("aria-label", t < 0 ? "A strip that stands for 30 euros." : "12 comes off the strip of 30, and 5 of that goes back. 23 euros are left, and 7 euros are paid.");
}
folge($("a-minus"), [
  { frage: "Which story fits?", antworten: [["You have €30. A scarf costs €12, and today it is €5 off. You buy it. How much money do you have left?", true, "The parentheses hold what you pay: 12 − 5. That comes off the €30."], ["You have €30. You buy a scarf for €12 and socks for €5. How much money do you have left?", false, "Here you spend €12 and then another €5: 30 − 12 − 5. But in the parentheses, the 5 is taken away from the 12."], ["You have €30. You get €12 as a gift and spend €5. How much money do you have then?", false, "Here the money goes up first: 30 + 12 − 5. But the calculation has a minus before the parentheses."]] },
  { frage: "Tap the sign you start with.", tipp: "30 − (12 − 5)", ok: "Parentheses first: what does the scarf cost today?" },
  { frage: "How much money do you have left?", zeile: U("30 − (12 − 5)"), einheit: "€", wert: 23, ok: "The scarf costs 12 − 5 = €7. 30 − 7 = 23.", fehler: [[13, "You worked out 30 − 12 − 5. But you don’t spend the €5. It makes the scarf cheaper. Do the parentheses first."], [7, "€7 is what the scarf costs. How much is left of your €30?"], [18, "The scarf no longer costs €12 today. It is €5 off."]], sonst: "Work out the parentheses first. Subtract the result from 30.", hilfen: ["Today the scarf costs 12 − 5 = €7.", "30 − 7 = 23."] }],
  { zeig: i => i === 0 ? schal(-1) : i < 3 ? schal(-1, 1) : spiel($("b-minus"), 3000, schal) });
function zielBild(rechnung, soll, ist, t = 1e6, von = ist) {
  const svg = $("b-setzen"), add = neuBild(svg, 250), X = n => 40 + n * 32, v = von + (ist - von) * weich(t, 200, 800); text(add, 360, 36, rechnung, 44);
  add(linie([X(0), 160], [X(20), 160], { stroke: LEISE, "stroke-width": 4 })); reihe(21).forEach(i => add(linie([X(i), i % 5 ? 153 : 148], [X(i), i % 5 ? 167 : 172], { stroke: LEISE, "stroke-width": 3 }))); [0, 5, 10, 15, 20].forEach(i => text(add, X(i), 194, i + "", 30));
  add(linie([X(soll), 160], [X(soll), 92], { stroke: ZZ, "stroke-width": 5 })); add(el("path", { d: `M${X(soll)} 90h-116v36h116z`, fill: ZZ })); const z = text(add, X(soll) - 58, 109, `Target ${soll}`, 30); z.style.fill = "var(--papier)"; z.style.stroke = "none";
  const w = Math.min(Math.max(v, 0), 20.4); add(el("circle", { cx: X(w), cy: 160, r: 12, fill: KL })); text(add, Math.min(Math.max(X(w), 60), 640), 230, `now ${zahl(ist)}`, 32, "t-klein"); svg.setAttribute("aria-label", `${rechnung} equals ${zahl(ist)}. The target is ${soll}.`);
}
{ const A = [["3 × 4 + 2", 18, "3 × (4 + 2) = 3 × 6 = 18.", ["18 is 3 × 6. How can you get 6 from 4 and 2?", "Open the parentheses before the 4 and close them after the 2: 3 × (4 + 2)."]], ["18 − 6 ÷ 2", 6, "(18 − 6) ÷ 2 = 12 ÷ 2 = 6.", ["6 is 12 ÷ 2. How can you get 12 from 18 and 6?", "Open the parentheses before the 18 and close them after the 6: (18 − 6) ÷ 2."]], ["15 − 7 − 2", 10, "15 − (7 − 2) = 15 − 5 = 10. Without parentheses you would get 8 − 2 = 6.", ["10 is 15 − 5. How can you get 5 from 7 and 2?", "Open the parentheses before the 7 and close them after the 2: 15 − (7 − 2)."]]];
  let alt = 0, k = 0; const zug = w => { const [r, s] = A[k], v = alt; alt = w; spiel($("b-setzen"), 1100, t => zielBild(r, s, w, t, v)); };
  folge($("a-setzen"), A.map(([r, s, ok, hilfen]) => ({ frage: `The answer should be ${s}. Tap the first and the last number that go inside the parentheses.`, setzen: r, ziel: s, ok, hilfen, beiWert: zug })), { name: "Problem", zeig: i => { if (i < 3) { k = i; alt = ergebnis(A[i][0]); still($("b-setzen")); zielBild(A[i][0], A[i][1], alt); } } }); }
function karten(t) {
  const svg = $("b-tauschen"), add = neuBild(svg, 240), u = t < 0 ? 0 : weich(t, 400, 900), K = [[130, "25", KL], [360, "17", GR], [590, "4", KL]], ziel = [130, 590, 360];
  K.forEach(([x, w, f], i) => { const p = x + (ziel[i] - x) * u, y = 76 + (i === 2 ? -48 : i === 1 ? 48 : 0) * Math.sin(u * Math.PI) * .8; add(kasten(p - 62, y - 46, 124, 92, { rx: 12, fill: "var(--papier)", stroke: t < 0 ? LEISE : f, "stroke-width": 5 })); text(add, p, y + 2, w, 56, t < 0 ? "" : i === 1 ? "t-gross" : "t-klein"); });
  text(add, 245, 78, "×", 56); text(add, 475, 78, "×", 56); if (t >= 0) { spanne(add, 70, 420, 142, "100", { farbe: KL, kl: "t-klein", px: 46, u: weich(t, 1600, 400) }); sicht(text(add, 590, 190, "100 × 17", 42, "t-z"), weich(t, 2300, 400)); }
  svg.setAttribute("aria-label", t < 0 ? "Three number cards: 25 times 17 times 4" : "The cards have been swapped: 25 times 4 is 100, then times 17.");
}
folge($("a-tauschen"), [
  { frage: "Which two is it easiest to multiply first?", antworten: [["25 and 17", false, "That works, but it is hard: 25 × 17 = 425. Look for a pair that makes 10, 100 or 1,000."], ["17 and 4", false, "That works, but it is hard: 17 × 4 = 68, and then you still have 68 × 25. Look for a pair that makes 10, 100 or 1,000."], ["25 and 4", true, "25 × 4 = 100. Think of money: 4 times 25 cents is 1 euro."]] },
  { frage: "What is 25 × 17 × 4?", wert: 1700, ok: "25 × 4 = 100 and 100 × 17 = 1,700. You may also swap numbers when there is only addition. Not with subtraction or division: 5 − 3 is not 3 − 5.", fehler: [[170, "You multiplied by 10. 25 × 4 is 100."], [117, "You worked out 100 + 17. It is times."], [100, "That is 25 × 4. The 17 is still missing."], [425, "That is 25 × 17. You still have to multiply by 4."]], sonst: "Multiply the 100 by 17.", hilfen: ["25 × 4 = 100.", "100 × 17: put two zeros after the 17. That is 1,700."] }],
  { zeig: i => i < 1 ? karten(-1) : spiel($("b-tauschen"), 2800, t => karten(i === 1 ? Math.min(t, 1500) : t)) });
function ueber50(i, t = 1e6) {
  const svg = $("b-ueber50"), add = neuBild(svg, 296), X = [60, 200, 660], y = 176, u = 1, v = i > 2 ? weich(t, 200, 900) : 0;
  const bogen = (a, b, h, f, w) => { const L = 900, e = add(el("path", { d: `M${a} ${y - 8}Q${(a + b) / 2} ${y - h} ${b} ${y - 8}`, fill: "none", stroke: f, "stroke-width": 6, "stroke-linecap": "round" })); if (w < 1) { e.setAttribute("stroke-dasharray", L); e.setAttribute("stroke-dashoffset", L * (1 - w)); } };
  add(linie([30, y], [700, y], { stroke: LEISE, "stroke-width": 4 })); [[X[0], "47"], [X[1], "50"], [X[2], i > 2 ? "85" : i === 2 ? "?" : "47 + 38"]].forEach(([x, w], k) => { add(linie([x, y - 12], [x, y + 12], { stroke: "var(--text)", "stroke-width": 5 })); text(add, w.length > 3 ? x - 22 : x, y + 40, w, w.length > 3 ? 36 : 42, k === 2 ? "t-z" : ""); });
  add(kasten(419, y - 8, 22, 16, { fill: "var(--papier)" })); for (const x of [416, 438]) add(linie([x - 6, y + 16], [x + 6, y - 16], { stroke: LEISE, "stroke-width": 4 }));
  bogen(X[0], X[1], 110, KL, u); text(add, 130, 88, i ? "+ 3" : "+ ?", 38, "t-klein"); if (i) bogen(X[1], X[2], 170, GR, i === 1 ? weich(t, 200, 700) : 1); if (i === 1) text(add, 430, 62, "+ ?", 38, "t-gross"); if (i >= 2) text(add, 430, 62, "+ 35", 38, "t-gross"); if (v && v < 1) add(el("circle", { cx: X[1] + (X[2] - X[1]) * v, cy: y, r: 12, fill: GR }));
  text(add, 360, 268, "In all, we need to add 38.", 32); svg.setAttribute("aria-label", `Number line: from 47 ${i ? "plus 3 " : ""}to 50, then on to ${i > 2 ? "85" : "the answer"}.`);
}
folge($("a-ueber50"), [
  { frage: "How far is it from 47 to 50?", wert: 3, ok: "47 + 3 = 50.", fehler: [[13, "From 47 to 60 it is 13. To 50 it is less."]], sonst: "Count on: 48, 49, 50.", hilfen: ["48, 49, 50", "It is 3."] },
  { frage: "You have used 3 of the 38. How many do you still have to add?", wert: 35, ok: "38 − 3 = 35.", fehler: [[41, "The 3 are already used. Subtract them from 38."], [38, "You have already added 3 of the 38."]], sonst: "Subtract 3 from 38.", hilfen: ["We need to add 38 in all, and 3 are done.", "38 − 3 = 35."] },
  { frage: "What is 47 + 38?", zeile: "50 + 35", wert: 85, ok: "50 + 35 = 85. You split 38 into 3 + 35 so that you could stop at a round number.", fehler: [[75, "Count the tens again: 5 tens and 3 tens."], [88, "You worked out 50 + 38. That counts the 3 up to 50 twice."]], sonst: "Add 35 to the 50.", hilfen: ["50 + 30 = 80.", "80 + 5 = 85."] }],
  { ende: 85, zeig: i => i === 0 ? ueber50(0) : i === 2 ? ueber50(2) : spiel($("b-ueber50"), 1200, t => ueber50(i, t)) });
function flaeche(a, b, t = 1e6) {
  const svg = $("b-verteilen"), add = neuBild(svg, 270), e = 25, x = 100, W = 20 * e, S = 3 * e, H = 6 * e, d = 26;
  add(kasten(x, 24, W, H, { fill: KL, "fill-opacity": .2, stroke: KL, "stroke-width": 4 })); add(kasten(x + W, 24, S, H, { fill: GR, "fill-opacity": .2, stroke: GR, "stroke-width": 4 }));
  for (const i of reihe(22)) add(linie([x + (i + 1) * e, 26], [x + (i + 1) * e, 22 + H], { stroke: LEISE, "stroke-width": 1.5, opacity: .55 })); for (const i of reihe(5)) add(linie([x + 2, 24 + (i + 1) * e], [x + W + S - 2, 24 + (i + 1) * e], { stroke: LEISE, "stroke-width": 1.5, opacity: .55 }));
  if (a) add(kasten(x + W / 2 - 56, 24 + H / 2 - 32, 112, 62, { rx: 8, fill: "var(--papier)" })); if (b) add(kasten(x + W + 6, 24 + H / 2 - 28, S - 12, 54, { rx: 8, fill: "var(--papier)" }));
  text(add, x + W / 2, 24 + H / 2, a, 50, "t-klein"); text(add, x + W + S / 2, 24 + H / 2, b, b.length > 1 ? 40 : 46, "t-gross"); spanne(add, x, x + W - 3, 194, "20", { px: 38 }); spanne(add, x + W + 3, x + W + S, 194, "3", { px: 38 }); add(linie([78, 26], [78, 22 + H], { stroke: LEISE, "stroke-width": 4 })); for (const y of [26, 22 + H]) add(linie([68, y], [88, y], { stroke: LEISE, "stroke-width": 4 })); text(add, 46, 24 + H / 2, "6", 38);
  svg.setAttribute("aria-label", `A rectangle, 6 tall. The left part is 20 long and has ${a || "?"} squares. The right part is 3 long and has ${b || "?"} squares.`.replace(/\?/g, "an unknown number of"));
}
folge($("a-verteilen"), [
  { frage: "How many squares are in the left part?", zeile: "6 × 20", wert: 120, ok: "6 × 20 = 120.", fehler: [[12, "6 × 2 = 12. But it is 20, so ten times as much."], [26, "You added. There are 6 rows with 20 squares each."]], sonst: "The left part is 20 long and 6 tall.", hilfen: ["20 is 2 tens. 6 × 2 tens = 12 tens.", "12 tens make 120, so 6 × 20 = 120."] },
  { frage: "How many squares are in the right part?", zeile: "6 × 3", wert: 18, ok: "6 × 3 = 18.", fehler: [[3, "3 is only the length. The right part is also 6 tall."], [9, "You added. There are 6 rows with 3 squares each."]], sonst: "The right part is 3 long and 6 tall.", hilfen: ["3 long and 6 tall", "6 × 3 = 18."] },
  { frage: "What is 6 × 23?", zeile: "120 + 18", wert: 138, ok: "120 + 18 = 138. Both parts are 6 tall, so you multiply both by 6: 6 × 23 = 6 × 20 + 6 × 3.", fehler: [[123, "You added the 3 only once. The right part is also 6 tall."], [128, "Almost. Add 120 and 18 again."]], sonst: "Add the two parts.", hilfen: ["120 on the left, 18 on the right.", "120 + 18 = 138."] }],
  { ende: 138, zeig: i => { if (i < 3) flaeche(i ? "120" : "?", i === 0 ? "" : i === 1 ? "?" : "18"); else spiel($("b-verteilen"), 1600, t => { flaeche("120", "18"); const r = $("b-verteilen").querySelectorAll("rect"); blinkt(r[0], t, 100); blinkt(r[1], t, 700); }); } });
function jacken(t, i = 9) {
  const svg = $("b-fast100"), add = neuBild(svg, i ? 310 : 154);
  reihe(7).forEach(k => { const x = 14 + k * 100; add(el("path", { d: `M${x + 32} 14L${x + 14} 26L${x + 1} 92L${x + 15} 96L${x + 25} 54V108H${x + 67}V54L${x + 77} 96L${x + 91} 92L${x + 78} 26L${x + 60} 14L${x + 46} 34Z`, fill: "#5b87b8", stroke: "#22405f", "stroke-width": 3, "stroke-linejoin": "round" })); add(linie([x + 46, 34], [x + 46, 106], { stroke: "#22405f", "stroke-width": 2.5 })); for (const q of [31, 53]) add(linie([x + q, 84], [x + q + 8, 84], { stroke: "#22405f", "stroke-width": 3 })); add(el("path", { d: `M${x + 32} 14L${x + 38} 38L${x + 46} 34L${x + 54} 38L${x + 60} 14`, fill: "none", stroke: "#22405f", "stroke-width": 2.5 })); const p = text(add, x + 46, 130, "€98", 30); 
    if (i > 0) { const u = i === 1 ? weich(t, 200 + k * 180, 400) : 1; const g = add(el("g", { opacity: u })); g.append(kasten(x + 4, 152, 86, 44, { rx: 4, fill: "#9fcf9a", stroke: "#2c5c2a", "stroke-width": 3 })); const e = gr(schrift([x + 47, 175], "100"), 30); e.style.fill = "#16351a"; e.style.stroke = "none"; g.append(e); }
    if (i > 0) { if (i > 1) { muenze(add, x + 47, 172 + 62 * (i === 2 ? weich(t, 200 + k * 180, 600) : 1), 20); const e = text(add, x + 47, 173 + 62 * (i === 2 ? weich(t, 200 + k * 180, 600) : 1), "2", 28); e.style.fill = "#3b2a00"; e.style.stroke = "none"; } else add(el("circle", { cx: x + 47, cy: 234, r: 20, fill: "none", stroke: LEISE, "stroke-width": 3, "stroke-dasharray": "5 6", opacity: weich(t, 1500, 400) })); } });
  if (i === 1) sicht(text(add, 360, 280, "€? too much in all", 34, "t-klein"), weich(t, 1500, 400)); else if (i === 2) sicht(text(add, 360, 280, "7 × 2 = €14 too much", 34, "t-klein"), weich(t, 1500, 400)); else if (i > 2) sicht(text(add, 360, 280, "700 − 14 = €686", 40, "t-z"), weich(t, 300, 400));
  svg.setAttribute("aria-label", "7 jackets, each costing 98 euros." + (i > 0 ? " Next to each jacket is a 100-euro bill." : "") + (i > 1 ? " Each jacket has 2 euros too much." : ""));
}
folge($("a-fast100"), [
  { frage: "Pretend each jacket costs €100. What would all 7 cost then?", einheit: "€", wert: 700, ok: "7 × 100 = 700. That is a bit too much.", fehler: [[107, "You added. There are 7 jackets at €100 each."]], sonst: "7 jackets at €100 each.", hilfen: ["7 times 100", "7 × 100 = 700."] },
  { frage: "Each jacket was €2 too much. How much is that for all 7 jackets?", einheit: "€", wert: 14, ok: "7 × 2 = 14.", fehler: [[2, "€2 is for one jacket. But you are buying 7."], [9, "You worked out 7 + 2. It is 7 times €2."]], sonst: "It is €2 for each of the 7 jackets.", hilfen: ["€2 for each jacket, and there are 7 jackets.", "7 × 2 = 14."] },
  { frage: "What do the 7 jackets really cost?", einheit: "€", wert: 686, ok: "700 − 14 = 686. As one calculation: 7 × 98 = 7 × 100 − 7 × 2.", fehler: [[698, "You took off only €2. Each of the 7 jackets was €2 too much."], [714, "The €14 was too much. Take it away."], [696, "Almost. Work out 700 − 14 again."]], sonst: "Take the €14 away from the €700.", hilfen: ["€700 was €14 too much.", "700 − 14 = 686."] }],
  { ende: 686, zeig: i => i === 0 ? jacken(1e6, 0) : spiel($("b-fast100"), 2100, t => jacken(t, i)) });
function sitzreihen(svg, a, b, k, t, was = "rows") {
  const n = a + b, e = Math.min(24, 250 / n), add = neuBild(svg, n * e + 104), dx = Math.min(560 / k, 30), x = 360 - dx * (k - 1) / 2 + 60, u = t < 0 ? 0 : weich(t, 400, 800), luft = 34 * (1 - u);
  reihe(n).forEach(j => reihe(k).forEach(i => add(el("circle", { cx: x + i * dx, cy: 18 + j * e + (j >= a ? luft : 0), r: Math.min(8, e * .36), fill: j < a ? KL : GR }))));
  const klam = (y0, y1, w, kl, f, o = 1) => { const g = add(el("g", { opacity: o })); g.append(el("path", { d: `M${x - 18} ${y0}H${x - 32}V${y1}H${x - 18}`, fill: "none", stroke: f, "stroke-width": 4 }), gr(schrift([x - 42, (y0 + y1) / 2], w, kl, "end"), 34)); }, y = j => 18 + j * e;
  if (u < 1) { klam(y(0) - 6, y(a - 1) + 6, a + "", "t-klein", KL, 1 - u); klam(y(a) + luft - 6, y(n - 1) + luft + 6, b + "", "t-gross", GR, 1 - u); } else klam(y(0) - 6, y(n - 1) + 6, n + "", "t-z", ZZ, 1);
  text(add, x + dx * (k - 1) / 2, n * e + 76, `${k} chairs in each row`, 32); svg.setAttribute("aria-label", t < 0 ? `Dots as chairs: ${a} rows on top and ${b} rows below, with ${k} chairs in each` : `All ${n} rows stand together, with ${k} chairs in each`);
}
folge($("a-reihen"), [
  { frage: "Two of these ways are correct. Which of them has you multiply by 17 only once?", antworten: [["First 6 × 17, then 4 × 17, then add", false, "That is correct, but you multiply by 17 twice. Once is enough. What is the same in every row?"], ["First 17 + 4, then times 6 and times 17", false, "Multiplying comes before adding. Also, 17 chairs and 4 rows are different things."], ["First add up all the rows, then multiply by 17", true, "Every row has 17 chairs. So you can add up the rows first. Then you multiply by 17 only once."]] },
  { frage: "How many rows are there in all?", einheit: "rows", wert: 10, ok: "6 + 4 = 10 rows.", fehler: [[24, "You worked out 6 × 4. The rows get put together: add them."], [34, "You worked out 17 + 17. The question only asks how many rows there are."]], sonst: "6 rows in the front and 4 rows in the back.", hilfen: ["6 in the front, 4 in the back.", "6 + 4 = 10."] },
  { frage: "How many chairs are there in all?", einheit: "chairs", wert: 170, ok: "10 × 17 = 170. This trick is called <strong>factoring out</strong>: now the 17 is written only once.", fehler: [[340, "You counted the 17 twice. There are 17 in each row, and there are 10 rows."], [102, "That is only the 6 rows in the front. The 4 in the back are missing."], [27, "You worked out 10 + 17. There are 10 rows with 17 each."]], sonst: "10 rows with 17 chairs each.", hilfen: ["10 rows with 17 chairs in each.", "10 × 17 = 170."] }],
  { ende: 170, zeig: i => { if (i < 3) sitzreihen($("b-reihen"), 6, 4, 17, -1); else { $("regel-5").hidden = false; spiel($("b-reihen"), 1500, t => sitzreihen($("b-reihen"), 6, 4, 17, t)); } } });
function plaetze(t) {
  const svg = $("b-saal"), add = neuBild(svg, 372), e = 19, dx = 18.6, x = 116, y = 24, W = 30 * dx, u = t < 0 ? 0 : weich(t, 300, 900);
  if (u) { add(kasten(x - 9, y - 9 , 30 * dx * u, 20 * e, { fill: KL, "fill-opacity": .25, stroke: KL, "stroke-width": 4 })); }
  reihe(19).forEach(j => reihe(31).forEach(i => add(el("circle", { cx: x + i * dx, cy: y + j * e, r: 5.6, fill: GR }))));
  text(add, 50, y + 150, "19", 38); text(add, 50, y + 184, "rows", 26); 
  svg.setAttribute("viewBox", "0 0 720 440"); if (t < 0) spanne(add, x - 8, x + W + 8, 380, "31 seats in each row", { px: 32 }); else sicht(text(add, x + W / 2, 419, "about 20 rows of 30: 600", 34, "t-klein"), weich(t, 1200, 400));
  svg.setAttribute("aria-label", "A hall with 19 rows and 31 seats in each row" + (t < 0 ? "" : ". A rectangle for 20 rows of 30 seats lies on top, and it fits almost exactly."));
}
folge($("a-saal"), [
  { frage: "First make a quick guess. Move the slider.", regler: [0, 2000, 50, 0], einheit: "seats", passt: v => v >= 350 && v <= 900, sonst: v => v < 350 ? "That is too few. Just 10 rows of 31 seats already make 310." : "That is too many. 10 rows of 31 seats make only 310.", ok: v => `${v} is in the right range. Now estimate more closely, with round numbers.` },
  { frage: "Round 19 and 31 to the nearest ten. What do you get when you multiply them?", zeile: "19 × 31 ≈ ?", wert: 600, ok: "19 is almost 20, and 31 is almost 30: 20 × 30 = 600. The sign ≈ means “is about.”", fehler: [[60, "2 × 3 = 6. For 20 × 30 you write two zeros after the 6, not one."], [589, "That is the exact answer. To estimate, you round first: 20 and 30."], [300, "19 is closer to 20 than to 10."], [800, "31 is closer to 30 than to 40."], [400, "19 becomes 20 and 31 becomes 30, not 40 and 10."], [50, "You worked out 20 + 30. There are 20 rows of 30."]], sonst: "Use 20 instead of 19 and 30 instead of 31.", hilfen: ["19 ≈ 20 and 31 ≈ 30.", "2 × 3 = 6, then write two zeros after it: 20 × 30 = 600."] },
  { frage: "The professor types 19 × 31 into a calculator and reads 5,890. Can that be right?", antworten: [["Yes, a calculator doesn’t make mistakes.", false, "The calculator doesn’t, but it is easy to hit a wrong key. Compare with your estimate of 600."], ["No, it should be about 600.", true, "5,890 is almost ten times as much. He typed one zero too many: 190 × 31. The correct number is 589 seats."], ["No, it should be exactly 600.", false, "600 is only an estimate. The exact answer may be a little different."]] }],
  { zeig: i => i < 2 ? plaetze(-1) : i === 2 ? spiel($("b-saal"), 1700, plaetze) : 0 });
function teppich(t, i = 0) {
  const svg = $("b-komma"), add = neuBild(svg, 330), e = 58, x = 150, y = 22, W = 6.9 * e, H = 4.1 * e, u = t < 0 ? 0 : weich(t, 300, 700);
  add(kasten(x, y, W, H, { fill: "#b7506a", "fill-opacity": .45, stroke: "#6e1f35", "stroke-width": 4 }));
  if (u) { reihe(28).forEach(k => sicht(add(kasten(x + (k % 7) * e, y + Math.floor(k / 7) * e, e, e, { fill: "none", stroke: "var(--text)", "stroke-width": 2, "stroke-dasharray": "6 6" })), weich(t, 300 + k * 40, 200))); sicht(add(kasten(x + W / 2 - 168, y + H / 2 - 32, 336, 62, { rx: 8, fill: "var(--papier)" })), weich(t, 1600, 400)); sicht(text(add, x + W / 2, y + H / 2, "about 28 m²", 44, "t-z"), weich(t, 1600, 400)); }
  spanne(add, x, x + W, y + H + 22, "6.9 m", { px: 36 }); add(linie([x - 24, y], [x - 24, y + H], { stroke: LEISE, "stroke-width": 4 })); for (const q of [y, y + H]) add(linie([x - 34, q], [x - 14, q], { stroke: LEISE, "stroke-width": 4 })); text(add, x - 40, y + H / 2, "4.1 m", 36, "", "end");
  svg.setAttribute("aria-label", "A rug, 6.9 meters long and 4.1 meters wide." + (t < 0 ? "" : " 28 squares of 1 square meter each lie on top."));
}
folge($("a-komma"), [
  { frage: "Round both numbers to the nearest meter. About how many square meters (m²) is that?", zeile: "6.9 × 4.1 ≈ ?", einheit: "m²", wert: 28, ok: "6.9 ≈ 7 and 4.1 ≈ 4, so 7 × 4 = 28.", fehler: [[24, "6.9 is closer to 7 than to 6."], [28.29, "That is the exact calculation. Estimating comes first, with rounded numbers: 7 and 4."], [11, "You worked out 7 + 4. For area you multiply length by width."], [35, "4.1 is closer to 4 than to 5."], [30, "That is close. Round each number by itself: 6.9 becomes 7 and 4.1 becomes 4."]], sonst: "Use 7 instead of 6.9 and 4 instead of 4.1.", hilfen: ["6.9 ≈ 7 and 4.1 ≈ 4.", "7 × 4 = 28."] },
  { frage: "The professor types 6.9 × 4.1 into a calculator. His note says 2829, but the decimal point is smudged. Which answer is correct?", antworten: [["2.829", false, "That is not even 3 square meters. Your estimate was 28."], ["28.29", true, "28.29 is very close to 28. Always estimate first. If you already know the answer, it is easy to round so that it fits."], ["282.9", false, "That is ten times your estimate. It is bigger than a tennis court."]] }],
  { zeig: i => { if (i < 1) teppich(-1); else if (i === 1) { $("h-komma").textContent = "Where does the decimal point go?"; spiel($("b-komma"), 2100, teppich); } } });
const HW = { x: 150, b: 372, e: 41 };
function haus(h, b, i) {
  const svg = $("b-haus"), add = neuBild(svg, 470), { x, b: y, e } = HW, W = 12 * e, H = 8 * e, tuer = (a, c, geist) => add(kasten(a, c, .95 * e, 2 * e, geist ? { fill: ZZ, "fill-opacity": .22, stroke: ZZ, "stroke-width": 3 } : { fill: "#8a4b2a", stroke: "#4a2412", "stroke-width": 3 }));
  add(kasten(0, y, 720, 12, { fill: "#8cb36c" })); add(kasten(x, y - H, W, H, { fill: "#e9d3a4", stroke: RAND, "stroke-width": 4 }));
  for (const [r, c] of [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [2, 2], [2, 3]]) add(kasten(x + (1.2 + c * 2.8) * e, y - H + (.8 + r * 2.6) * e, 1.2 * e, 1.3 * e, { fill: "#bfe0f2", stroke: RAND, "stroke-width": 3 }));
  const tx = x + 4.1 * e; tuer(tx, y - 2 * e); add(el("circle", { cx: tx + .78 * e, cy: y - e, r: 3.5, fill: "#f0c23b" })); if (i < 1) { const w = text(add, tx - 10, y - e, "2 m", 32, "", "end"); w.style.fill = "#24221f"; w.style.stroke = "#fff"; }
  const g = add(el("g", { transform: `translate(${x + W + 1.05 * e} ${y}) scale(${1.8 * e / 160})`, "stroke-linecap": "round", "stroke-linejoin": "round" })); if (profAn) g.innerHTML = profBild("peilt");
  if (i === 0) { const L = 96; text(add, L + 20, y + 40, "Pole", 34, "t-z"); for (let k = 0; k < h - .01; k += 2) { const s = Math.min(2, h - k); if (s === 2) text(add, L - 10, y - (k + 1) * e, "2 m", 30, "t-z", "end"); add(kasten(L, y - (k + s) * e, .95 * e, s * e, { fill: ZZ, "fill-opacity": .22, stroke: ZZ, "stroke-width": 3 })); } add(linie([10, y - h * e], [x + 90, y - h * e], { stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "9 7" })); }
  if (i === 1) { text(add, x - 14, y + 34, "Pole", 34, "t-z", "end"); for (let k = 0; k < b - .01; k += 2) { const s = Math.min(2, b - k), L2 = x + (k + 1) * e; if (s === 2) text(add, L2, y + 74, "2 m", 30, "t-z"); add(kasten(x + k * e, y + 16, s * e, .8 * e, { fill: ZZ, "fill-opacity": .22, stroke: ZZ, "stroke-width": 3 })); } add(linie([x + b * e, y - 70], [x + b * e, y + 54], { stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "9 7" })); }
  if (i > 0) { add(linie([116, y], [116, y - h * e], { stroke: KL, "stroke-width": 5 })); for (const q of [y, y - h * e]) add(linie([104, q], [128, q], { stroke: KL, "stroke-width": 5 })); text(add, 100, y - H / 2, `${zahl(h)} m`, 32, "t-klein", "end"); }
  if (i > 1) spanne(add, x, x + b * e, y + 34, `${zahl(b)} m`, { farbe: GR, kl: "t-gross", px: 36 }); if (i > 1) { add(kasten(x + W / 2 - (i === 2 ? 40 : 170), y - H / 2 - 36, i === 2 ? 80 : 340, 74, { rx: 8, fill: "var(--papier)" })); text(add, x + W / 2, y - H / 2 + 4, i === 2 ? "?" : `about ${zahl(rund(h * b))} m²`, 54, "t-z"); }
  svg.setAttribute("aria-label", "The wall of a house with a door that is 2 meters tall." + (i === 0 ? ` Next to it is a measuring pole made of doors, now ${zahl(h)} meters tall.` : ""));
}
{ let h = 2, b = 2; const S = [
  { frage: "Move the slider until the pole is as tall as the wall. Each piece of the pole is 2 m tall, as tall as the door.", regler: [1, 9, .5, 2], einheit: "m", passt: v => v >= 7 && v <= 9, sonst: v => v < 2 ? "Then the wall would be shorter than the door." : `${zahl(v)} m is too short. Compare the dashed line with the top edge of the wall.`, beiZug: v => { h = v; haus(h, b, 0); }, ok: v => `About 4 doors fit on top of each other, so that is about 8 m. You estimated ${zahl(v)} m.` },
  { frage: "Move the slider until the pole is as long as the wall. Each piece of the pole is 2 m long again.", regler: [1, 13.5, .5, 2], einheit: "m", passt: v => v >= 10.5 && v <= 13.5, sonst: v => `${zahl(v)} m is too short. Keep moving the slider until the dashed line reaches the right edge of the wall.`, beiZug: v => { b = v; haus(h, b, 1); }, ok: v => `About 12 m, so about 6 times the height of the door. You estimated ${zahl(v)} m.` },
  { get frage() { return `Use your estimates: ${zahl(h)} m tall and ${zahl(b)} m long. About how many square meters is the wall, including the door and windows?`; }, einheit: "m²", get wert() { return h * b; }, get tol() { return h * b * .08; }, get ok() { return `${zahl(h)} × ${zahl(b)} = ${zahl(h * b)}. For an estimate, “about ${zahl(Math.round(h * b / 10) * 10)} m²” is enough. Sizes worth knowing for this: a door is 2 m, a big step is 1 m, one floor of a house is about 3 m.`; }, get fehler() { return [[h + b, "You added. For area you multiply height by length."], [2 * (h + b), "That is the distance around the wall. For area you multiply height by length."]]; }, sonst: "Multiply height by length. You may round first.", get hilfen() { return [`Height times length: ${zahl(h)} × ${zahl(b)}`, `That is ${zahl(h * b)} m².`]; } }];
  folge($("a-haus"), S, { zeig: i => { $("h-haus").textContent = ["How tall is the wall of the house?", "How long is the wall of the house?"][i] || "About how big is the wall of the house?"; haus(h, b, i); } }); }
const SU = $("b-ueben");
const rechnungBild = r => { const z = weg(r); return i => i < 1 ? zeilenBild(SU, z, 1e6, { frage: true }) : spiel(SU, 700 + (z.length - 1) * 1100, t => zeilenBild(SU, z, t)); };
const nurText = r => { const z = weg(r), w = z.map(q => q.t), s = z.slice(0, -1).map((q, i) => `Step ${i + 1}: ${q.n.was} = ${zahl(q.n.wert, 4)}. Now you have ${w[i + 1]}.`); return s; };
const ARTEN = {
  punkt() {
    const plus = Math.random() < .5; let a, b, c; do { b = zw(2, 9); c = zw(3, 9); a = plus ? zw(3, 20) : b * c + zw(2, 25); } while (a === 5 || (a === 20 && b === 3) || b * c === a);
    const r = `${a} ${plus ? "+" : "−"} ${b} × ${c}`, e = ergebnis(r), l = (plus ? a + b : a - b) * c, B = rechnungBild(r), Z = weg(r);
    return { was: `Work out ${r}.`, ende: e, zeig: i => i === 0 ? zeilenBild(SU, [{ t: r, n: null, offen: true }]) : i === 1 ? zeilenBild(SU, [...Z.slice(0, -1), { t: "?", n: null }]) : B(1), schritte: [
      { frage: "What do you work out first? Type the result of that step.", wert: b * c, ok: `Multiply before you add or subtract: ${b} × ${c} = ${b * c}.`, fehler: [[plus ? a + b : a - b, `That is adding or subtracting. Multiplication comes first: ${b} × ${c}.`], [l, `You worked from left to right. ${b} × ${c} comes first.`]], sonst: `Find the times sign. What is ${b} × ${c}?`, hilfen: ["Multiply before you add or subtract.", `${b} · ${c} = ${b * c}.`] },
      { frage: `What is ${r}?`, wert: e, ok: `${a} ${plus ? "+" : "−"} ${b * c} = ${e}.`, fehler: [[l, "You worked from left to right. Multiplying comes before adding and subtracting."]], sonst: `Work out ${a} ${plus ? "+" : "−"} ${b * c}.`, hilfen: [`Now you have: ${a} ${plus ? "+" : "−"} ${b * c}.`, `That is ${e}.`] }] };
  },
  klammer() {
    const art = zw(0, 2); let r, f, x; if (art === 0) { const k = zw(3, 9), a = zw(2, 9), b = zw(2, 9); r = `${k} × (${a} + ${b})`; f = k * a + b; x = `You multiplied only the ${a} by ${k}. The parentheses hold ${a + b} in all.`; }
    else if (art === 1) { const k = zw(2, 6), b = zw(2, 8), a = b + zw(2, 9); r = `(${a} − ${b}) × ${k}`; f = a - b * k; x = "That is what you would get without parentheses. Do the parentheses first."; }
    else { const c = zw(2, 7), b = c + zw(2, 8), a = b + c + zw(3, 20); if (a === 30 && b === 12) return ARTEN.klammer(); r = `${a} − (${b} − ${c})`; f = a - b - c; x = `You subtracted both. But inside the parentheses, the ${c} is taken away from the ${b}. Only ${b - c} comes off.`; }
    const e = ergebnis(r), h = nurText(r), n = naechster(teile(r)); return { was: `Work out ${r}.`, zeig: rechnungBild(r), schritte: [{ frage: `What is ${r}?`, wert: e, ok: `Parentheses first: ${n.was} = ${n.wert}. Then ${weg(r)[1].t} = ${e}.`, fehler: [[f, x], [n.wert, "That is the part in parentheses. Now do the rest."]], sonst: "First work out what is inside the parentheses.", hilfen: ["Parentheses first.", ...h.slice(0, 1), `${weg(r)[1].t} = ${e}.`] }] };
  },
  rueck() {
    let a, b, x; do { a = zw(2, 12); b = zw(2, 6); x = zw(2, 9); } while (b === x || (a === 2 && b === 3)); const z = a + b * x, t = `${a} + ${b} × ? = ${z}`, bild = i => { const add = neuBild(SU, i ? 180 : 110), u = i ? `${a} + ${b} × ${x} = ${z}` : t; text(add, 360, 56, u, 50); if (i) text(add, 360, 132, `Check: ${a} + ${b * x} = ${z}`, 40, "t-z"); };
    return { was: "Work backward: Which number is hiding behind the question mark?", zeig: bild, schritte: [{ frage: `${t}. Which number does the question mark stand for?`, wert: x, ok: `Check: ${b} × ${x} = ${b * x}, and ${a} + ${b * x} = ${z}.`, fehler: [[z - a, `That is what ${b} × ? makes together. Which number times ${b} equals ${z - a}?`], [z / (a + b), `You worked out ${a} + ${b} first. Multiplying comes before adding.`]], sonst: k => k * b + a > z ? "That number is too big. Put it in and check." : "That number is too small. Put it in and check.", hilfen: [`Work backward: without the ${a}, you have ${z} − ${a} = ${z - a}.`, `${b} × ? = ${z - a}. So the number is ${z - a} ÷ ${b} = ${x}.`] }] };
  },
  links() {
    const art = zw(0, 2); let r, f; if (art === 0) { const c = zw(2, 9), b = c + zw(2, 9), a = b + c + zw(4, 30); if (a === 20 || a === 15) return ARTEN.links(); r = `${a} − ${b} − ${c}`; f = a - b + c; } else if (art === 1) { const c = zw(2, 9), b = zw(2, 9), a = b + c + zw(4, 30); r = `${a} − ${b} + ${c}`; f = a - b - c; } else { const c = zw(2, 4), b = zw(2, 6), a = b * c * zw(1, 4); if (a === 24 || a / b < 2) return ARTEN.links(); r = `${a} ÷ ${b} × ${c}`; f = a / b / c; }
    const e = ergebnis(r), z = weg(r); return { was: `Work out ${r}.`, zeig: rechnungBild(r), schritte: [{ frage: `What is ${r}?`, wert: e, ok: `From left to right: ${z[0].n.was} = ${z[0].n.wert}, then ${z[1].t} = ${e}.`, fehler: [[f, art === 1 ? "You added first. Adding does not come before subtracting. Start from the left." : "You started on the right. With the same rank, you start from the left."], [z[0].n.wert, "That is the first step. There is one more."]], sonst: "Both signs have the same rank. Start on the left.", hilfen: ["Start on the left.", ...nurText(r).slice(0, 1), `${z[1].t} = ${e}.`] }] };
  },
  geschichte() {
    const n = zw(3, 6), k = wuerfel([6, 7, 9, 10]), p = wuerfel([2, 4, 5].filter(v => v !== n)), alle = Math.random() < .5, r = alle ? `(${k} + ${p}) × ${n}` : `${k} × ${n} + ${p}`, e = ergebnis(r), falsch = ergebnis(alle ? `${k} × ${n} + ${p}` : `(${k} + ${p}) × ${n}`);
    const bild = i => { const add = neuBild(SU, i ? 250 : 180), b = Math.min(118, 690 / n), x0 = 360 - b * n / 2, ding = (x, y, w, f, t) => { add(kasten(x, y, w, 56, { rx: 8, fill: f, stroke: RAND, "stroke-width": 3 })); const q = text(add, x + w / 2, y + 29, t + " €", 30); q.style.fill = "#241a12"; q.style.stroke = "none"; };
      reihe(n).forEach(j => { ding(x0 + j * b + 6, 40, b - 12, "#9cc4e6", k); if (alle) ding(x0 + j * b + 6, 104, b - 12, "#f2b588", p); }); if (!alle) ding(360 - 52, 104, 104, "#f2b588", p); text(add, 360, 20, `${n} kids`, 30); if (i) text(add, 360, 212, `${r} = €${e}`, 42, "t-z"); };
    return { was: alle ? `${n} kids go to the pool. Each one pays €${k} to get in (blue) and buys an ice cream for €${p} (orange).` : `${n} kids go to the pool. Each one pays €${k} to get in (blue). Together they buy one box of fries for €${p} (orange).`, zeig: bild, schritte: [{ frage: "What does everything cost together?", einheit: "€", wert: e, ok: `${r} = ${e}.`, fehler: [[falsch, alle ? "You counted the ice cream only once. Every kid buys one." : "You counted the fries for every kid. They buy them only once."], [k * n, `That is only the admission. ${alle ? "The ice cream is" : "The fries are"} still missing.`], [k + p, "That is what just one kid pays. But there are more."]], sonst: "Think about what is paid for every kid and what is paid only once.", hilfen: alle ? [`One kid pays ${k} + ${p} = €${k + p}.`, `${n} kids: ${k + p} × ${n} = €${e}.`] : [`Admission for everyone: ${k} × ${n} = €${k * n}.`, `Then add €${p} once: ${k * n} + ${p} = €${e}.`] }] };
  },
  fast100() {
    const n = zw(3, 9), m = wuerfel([97, 98, 99, 101, 102].filter(v => !(v === 98 && n === 7))), d = m - 100, D = Math.abs(d), z = d < 0 ? "−" : "+", r = `${n} × ${m}`, e = n * m, w = [`${r}`, `${n} × 100 ${z} ${n} × ${D}`, `${n * 100} ${z} ${n * D}`, `${e}`];
    const bild = (i, t = 1e6) => { const add = neuBild(SU, i ? 330 : 120); w.slice(0, i ? 4 : 1).forEach((q, k) => sicht(text(add, 150, 50 + k * 76, (k ? "= " : "") + q + (i ? "" : " = ?"), 46, k === 3 ? "t-z" : "", "start"), k ? weich(t, k * 900 - 600, 400) : 1)); };
    return { was: `Work out ${r} the smart way, using ${n} × 100.`, zeig: i => i ? spiel(SU, 2800, t => bild(1, t)) : bild(0), schritte: [{ frage: `What is ${r}?`, wert: e, ok: `${n * 100} ${z} ${n * D} = ${e}.`, fehler: [[n * 100 + d, `You ${d < 0 ? "subtracted" : "added"} the ${D} only once. It is ${n} times ${D}.`], [n * 100 - n * d, d < 0 ? `${m} is less than 100. Subtract the extra.` : `${m} is more than 100. Add the extra.`], [n * 100, `That is ${n} × 100. The small difference is still missing.`]], sonst: `First work out ${n} × 100. Then ${n} times the small difference of ${D}.`, hilfen: [`${n} · 100 = ${n * 100}.`, `${m} is ${D} ${d < 0 ? "less" : "more"} than 100. ${n} times that: ${n} × ${D} = ${n * D}.`, `${n * 100} ${z} ${n * D} = ${e}.`] }] };
  },
  reihen() {
    const a = zw(3, 8), b = 10 - a, k = wuerfel([13, 14, 15, 16, 18, 19].filter(v => v)), r = `${a} × ${k} + ${b} × ${k}`; if (a === b) return ARTEN.reihen();
    return { was: `Work out ${r} the smart way. In the picture, every dot is a chair.`, zeig: i => i ? spiel(SU, 1500, t => sitzreihen(SU, a, b, k, t)) : sitzreihen(SU, a, b, k, -1), schritte: [{ frage: `How many chairs is ${r}?`, einheit: "chairs", wert: 10 * k, ok: `(${a} + ${b}) × ${k} = 10 × ${k} = ${10 * k}.`, fehler: [[20 * k, `The ${k} does not count twice. There are 10 rows of ${k}.`], [a * k, "That is only the first part."], [b * k, "That is only the second part."], [a * b * k, `The rows get put together: ${a} + ${b}, not ${a} × ${b}.`]], sonst: "How many rows are there in all?", hilfen: [`${a} + ${b} = 10 rows.`, `10 × ${k} = ${10 * k}.`] }] };
  },
  schaetzen() {
    let a, b, A, B; do { A = zw(2, 9) * 10; B = zw(2, 9) * 10; a = A + wuerfel([-2, -1, 1, 2]); b = B + wuerfel([-2, -1, 1, 2]); } while (A === B || A + B === 50);
    const e = A * B, bild = i => { const add = neuBild(SU, i ? 270 : 120); text(add, 360, 54, `${a} × ${b}${i ? "" : " ≈ ?"}`, 50); if (i) { text(add, 360, 134, `≈ ${A} × ${B} = ${e}`, 46, "t-klein"); text(add, 360, 214, `exact: ${a * b}`, 40, "t-z"); } };
    return { was: `Estimate ${a} × ${b}. Round both numbers to the nearest ten.`, zeig: bild, schritte: [{ frage: `About how much is ${a} × ${b}?`, wert: e, ok: `${A} × ${B} = ${e}. The exact answer, ${a * b}, is close to that.`, fehler: [[a * b, `That is the exact calculation. To estimate, you round first: ${A} and ${B}.`], [e / 10, `For ${A} × ${B} you write two zeros at the end, not one.`], [e * 10, `For ${A} × ${B} you write only two zeros at the end.`], [A + B, "You added. It says times."]], sonst: `Round ${a} and ${b} to the nearest ten.`, hilfen: [`${a} ≈ ${A} and ${b} ≈ ${B}.`, `${A / 10} × ${B / 10} = ${e / 100}, then write two zeros after it: ${e}.`] }] };
  },
  komma() {
    let a, b; do { a = zw(2, 9) * 10 + wuerfel([-2, -1, 1, 2]); b = zw(2, 9) * 10 + wuerfel([-2, -1, 1, 2]); } while ((a === 69 && b === 41) || a % 10 * (b % 10) % 10 === 0 || a === b); const p = a * b, x = zahl(a / 10), y = zahl(b / 10), e = p / 100, A = Math.round(a / 10), B = Math.round(b / 10);
    const bild = i => { const add = neuBild(SU, i ? 210 : 130); text(add, 360, 54, `${x} × ${y} = ${i ? zahl(e) : "?"}`, 50); text(add, 360, i ? 146 : 108, i ? `Estimate: ${A} × ${B} = ${A * B}` : `Digits: ${p}`, i ? 40 : 32, i ? "t-klein" : ""); };
    return { was: `Without decimal points, ${a} × ${b} = ${p}. Use an estimate to place the decimal point.`, zeig: bild, schritte: [{ frage: `What is ${x} × ${y}?`, wert: e, ok: `Estimate: ${A} × ${B} = ${A * B}. ${zahl(e)} is close to that.`, fehler: [[p / 10, `The estimate is ${A} × ${B} = ${A * B}. Your answer is ten times as big as the right one.`], [p / 1000, `The estimate is ${A} × ${B} = ${A * B}. Your answer is much too small.`], [p, "The decimal point is still missing."], [A * B, "That is the estimate. Now put the decimal point into the digits."]], sonst: `Take the digits ${p} and place the decimal point so that the number matches your estimate.`, hilfen: [`Round: ${x} ≈ ${A} and ${y} ≈ ${B}. ${A} × ${B} = ${A * B}.`, `Which number made from the digits ${p} is close to ${A * B}? ${zahl(e)}.`] }] };
  },
  hoch() {
    let a, b, c; do { a = zw(2, 12); b = zw(2, 5); c = zw(3, 5); } while (c === 3 && b === 2 || b === c); const r = `${a} + ${b} × ${c}²`, e = ergebnis(r);
    return { was: `Work out ${r}.`, zeig: rechnungBild(r), schritte: [{ frage: `What is ${r}?`, wert: e, ok: `${c}² = ${c * c}, then ${b} × ${c * c} = ${b * c * c}, then ${a} + ${b * c * c} = ${e}.`, fehler: [[a + (b * c) ** 2, `You worked out ${b} × ${c} first. The exponent belongs only to the ${c}.`], [a + b * c * 2, `${c}² means ${c} × ${c}, not ${c} × 2.`], [(a + b) * c * c, `You worked out ${a} + ${b} first. Adding comes last.`], [b * c * c, `The ${a} is still missing.`]], sonst: "First the exponent, then multiply, then add.", hilfen: [`Exponent: ${c}² = ${c} × ${c} = ${c * c}.`, `Multiply: ${b} × ${c * c} = ${b * c * c}.`, `Add: ${a} + ${b * c * c} = ${e}.`] }] };
  }
};
const PLAN = ["punkt", "klammer", "rueck", "geschichte", "links", "fast100", "schaetzen", "reihen", "hoch", "komma"];
const heikel = a => a.schritte.some(s => s.fehler.some(([w]) => nahe(w, s.wert, 1e-6) || (a.ende != null && s !== a.schritte[a.schritte.length - 1] && nahe(w, a.ende, 1e-6))));
const wuerfle = art => { let a; do a = ARTEN[art](); while (heikel(a)); return a; };
let richtig = 0, nr = 0, akt = null, soll = 0;
function ueben() {
  let a; do a = wuerfle(PLAN[nr] || wuerfel(PLAN)); while (akt && a.was === akt.was); akt = a; nr++; still(SU); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was;
  const n = a.schritte.length; folgeNeu(); folge($("a-ueben"), a.schritte, { offen: true, ende: a.ende ?? null, zeig: i => { if (i < n) soll = a.schritte[i].wert; a.zeig(i); if (!SU.getAttribute("aria-label") || i === 0) SU.setAttribute("aria-label", "Picture for the problem: " + a.was); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
}
function folgeNeu() { const a = $("a-ueben"), b = a.cloneNode(false); a.replaceWith(b); }
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll;
function keller(svg, t) {
  const add = neuBild(svg, 350), s = .92, u = t < 0 ? 0 : weich(t, 300, 900), v = t < 0 ? 0 : weich(t, 2200, 700);
  text(add, 190, 24, "4 rows", 32); reihe(4).forEach(j => reihe(7).forEach(i => { const x = 22 + i * 47, y = 100 + j * 62; if (i < 2) stuhl(add, x, y, s, BLAU); else { if (u < 1) sicht(stuhl(add, x, y, s, "", true), 1 - u); if (u) sicht(stuhl(add, x, y, s, ORANGE), u); } }));
  if (u < 1) sicht(text(add, 210, 324, "dashed: still missing", 32, "t-z"), 1 - u);
  add(kasten(440, 84, 262, 150, { rx: 10, fill: "var(--text)", "fill-opacity": .07, stroke: "var(--text)", "stroke-width": 4 })); text(add, 571, 116, "Basement", 34); const w = v >= .5 ? "16 + 6 = 22" : u > .6 ? "36 − 20 = 16" : "at first: 36"; text(add, 571, 180, w, t < 0 || w[0] === "a" ? 34 : 40, t < 0 ? "" : "t-z");
  text(add, 571, 284, "going back: 6 chairs", 32, "t-klein"); add(el("path", { d: "M571 264V244M561 254L571 242L581 254", fill: "none", stroke: KL, "stroke-width": 5, "stroke-linecap": "round" }));
  svg.setAttribute("aria-label", "4 rows with 7 places each. Every row already has 2 chairs, and 5 places are empty. There are 36 chairs in the basement. 6 chairs go back later." + (t > 3000 ? " In the end there are 22 chairs in the basement." : ""));
}
keller($("b-erwisch-1"), -1);
erwisch([["Parentheses first: 7 − 2 = 5. Now you have 36 − 4 × 5 + 6.", "This line is correct. 5 chairs are missing in every row."], ["Multiply first: 4 × 5 = 20. Now you have 36 − 20 + 6.", "This line is correct. He takes 20 chairs out of the basement."], ["Now add: 20 + 6 = 26. Now you have 36 − 26.", null], ["36 − 26 = 10. There are 10 chairs in the basement.", "The answer is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "From left to right: 36 − 20 = 16. Now you have 16 + 6.", 4: "" }, tipp: "What happens with the 6 chairs? Does that leave more or fewer in the basement?", ok: "He added before he subtracted. Both have the same rank, so you go from left to right. His way took the 6 chairs away instead of bringing them back." });
folge($("a-erwisch-2"), [{ frage: "How many chairs are in the basement at the end?", einheit: "chairs", wert: 22, ok: "36 − 4 × 5 + 6 = 36 − 20 + 6 = 16 + 6 = 22. With the 6 chairs brought back, there are 6 more than 16.", fehler: [[10, "That is his answer. The 6 chairs go back into the basement, so there are more of them."], [16, "That is how many there are before he brings the 6 back."], [166, "You worked out 36 − 4 first. There were never more than 36 chairs in the basement."], [14, "You worked out 4 × 7. But every row already has 2 chairs."], [20, "That is how many he takes out. How many are in the basement at the end?"]], sonst: "Parentheses, then multiply, then work from left to right.", hilfen: ["Parentheses: 7 − 2 = 5. Multiply: 4 × 5 = 20.", "From the left: 36 − 20 = 16.", "16 + 6 = 22."] }],
  { zeig: i => i ? spiel($("b-erwisch-2"), 3300, t => keller($("b-erwisch-2"), t)) : keller($("b-erwisch-2"), -1) });
function endeFrage() { const svg = $("b-ende"), add = neuBild(svg, 236); for (const i of [0, 1]) wk(add, ...VORRAT[i], WS, BLAU); for (const k of [2, 3, 4]) { packung(add, k, { fill: "#f0d9b0" }); text(add, FELD(k) + 68, WY + 2, "?", 62, "t-z").style.fill = "#8a1660"; } spanne(add, SITZ(0, 1) - 20, SITZ(1, 1) + 20, WY + 72, "2 loose", { px: 34 }); spanne(add, FELD(2), FELD(4) + 136, WY + 72, "3 packs of ?", { px: 34 }); svg.setAttribute("aria-label", "2 loose clothespins and 3 closed packs. The question is how many clothespins are in each pack."); }
function krabbe(add, x, y, k) {
  const g = add(el("g", { transform: `translate(${x} ${y}) scale(${k})`, "stroke-linecap": "round", "stroke-linejoin": "round" })), z = (d, f, b) => g.append(el("path", { d, fill: "none", stroke: f, "stroke-width": b })), R = { fill: "#e0523a", stroke: RAND, "stroke-width": 1.5 };
  z("M-9 5l-7 6M-6 8l-5 7M9 5l7 6M6 8l5 7", "#a83420", 2.4); z("M-10 1L-19 5M10 1L19 5M-4-5V-11M4-5V-11", "#a83420", 2.6);
  g.append(el("path", { d: "M-18 3q-9-2-9 6l6-2l-3 7q9-2 8-9zM18 3q9-2 9 6l-6-2l3 7q-9-2-8-9z", ...R }), el("ellipse", { cx: 0, cy: 2, rx: 12, ry: 8, ...R })); for (const s of [-4, 4]) g.append(el("circle", { cx: s, cy: -13, r: 3.6, fill: "#f3a27c", stroke: RAND, "stroke-width": 1 })); z("M-7-12.5H-1M1-12.5H7M-3 4q3 3 6 0", RAND, 1.4);
}
const BODEN = 316, LEINE = 104, TUCH = ["#f4cf4a", "#86cdbd", "#f09db0", "#b7a2dd", "#a6d089"], zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
function strand(svg, n, prof) {
  svg.setAttribute("viewBox", "0 0 720 430"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(kasten(0, 0, 720, 430, { fill: "#cdeafa" })); add(kasten(0, 226, 720, 52, { fill: "#5fb0d8" })); add(kasten(0, 276, 720, 154, { fill: "#f0dcae" }));
  const e = text(add, 420, 38, "2 + 3 × 6 = 2 + 18 = 20", 40); e.style.fill = "#24221f"; e.style.stroke = "none";
  for (const x of [168, 708]) add(linie([x, LEINE - 14], [x, 306], { stroke: "#8a5a34", "stroke-width": 9, "stroke-linecap": "round" })); add(linie([168, LEINE], [708, LEINE], { stroke: "#5b534a", "stroke-width": 4 }));
  TUCH.forEach((f, k) => { const x = 178 + k * 105; add(el("path", { d: `M${x} ${LEINE}H${x + 98}V${LEINE + 128}q-24 8-49 0t-49 0Z`, fill: f, stroke: RAND, "stroke-width": 3, "stroke-linejoin": "round" })); add(el("path", { d: `M${x + 3} ${LEINE + 100}q24 8 46 0t46 0`, fill: "none", stroke: "#fff", "stroke-width": 9 })); });
  reihe(n).forEach(i => wk(add, 178 + Math.floor(i / 4) * 105 + 13 + (i % 4) * 24, LEINE, .95, bunt(i)));
  add(el("ellipse", { cx: 480, cy: 396, rx: 226, ry: 26, fill: "#cfb67f" })); add(linie([480, 400], [480, 290], { stroke: "#8a5a34", "stroke-width": 7 })); add(el("path", { d: "M330 316Q480 226 630 316Q600 302 555 316Q520 300 480 316Q440 300 405 316Q360 302 330 316Z", fill: "#e8604c", stroke: RAND, "stroke-width": 3, "stroke-linejoin": "round" }));
  reihe(6).forEach(i => krabbe(add, 312 + i * 67, 384 + (i % 2) * 8, 1.2));
  if (prof) { svg.closest(".seite").querySelector(".blase").style.setProperty("--sp", "11%"); const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(78 ${BODEN + 60}) scale(.95)` })); g.innerHTML = profBild(prof); }
}
async function szeneEndlich() {
  const svg = $("b-ende"), blase = $("blase-ende"), nr = (laeufe.get(svg) || 0) + 1; laeufe.set(svg, nr); const alt = () => laeufe.get(svg) !== nr || !svg.getBoundingClientRect().height, zeit = zeitlauf(alt), sag = t => { blase.textContent = "Professor Thumb: " + t; blase.hidden = !profAn; }, P = w => profAn ? w : null;
  svg.setAttribute("aria-label", "5 towels hang on the line, each held by 4 clothespins: 2 blue and 18 orange, 20 in all. Six crabs rest under a beach umbrella."); svg.closest(".rahmen").classList.add("klebt");
  if (!ruhig) { strand(svg, 0, P("steht")); await warte(700); if (alt()) return; await zeit(3000, u => strand(svg, Math.round(20 * u), P("steht"))); if (alt()) return; sag("“18, 19, 20. This time it’s enough.”"); await warte(2300); if (alt()) return; }
  strand(svg, 20, P("stolz")); sag("“The crabs get the day off.”");
}
folge($("a-ende"), [{ frage: "There should be exactly 20 clothespins: 2 + 3 × ? = 20. How many go in each pack?", einheit: "clothespins", wert: 6, ok: "2 + 3 × 6 = 2 + 18 = 20.", fehler: [[4, "With 4 in each pack there were only 14. That was not enough at the start."], [18, "18 is what all 3 packs hold together. How many are in one?"], [5, "Then there would be 2 + 15 = 17 clothespins."]], sonst: k => `Check it: 2 + 3 × ${zahl(k)} = ${zahl(2 + 3 * k)}. We want 20.`, hilfen: ["Without the 2 loose ones, 20 − 2 = 18 are left for the packs.", "18 ÷ 3 = 6 clothespins in each pack."] }],
  { zeig: i => { if (i) { $("schluss").hidden = false; szeneEndlich(); } else endeFrage(); } });
nachAntwort("a-gleich", { gesicht: "verlegen", satz: "“Page 2 of my book has a line just like that. I’ll go get my eraser.”" });
nachHilfe("a-setzen", { seite: "links" });
nachAntwort("a-komma", { gesicht: "erschrocken", satz: "“I ordered 282.9 square meters. The rest is now in my neighbor’s yard.”" });
starten();

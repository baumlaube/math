/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const KL = "var(--klein)", GR = "var(--gross)", ZZ = "var(--z)", LEISE = "var(--leise)", GUT = "var(--gut)";
const BLAU = "#3b78b5", ORANGE = "#d9772b", LILA = "#a5418f", RAND = "#3b2c21";
const reihe = n => Array.from({ length: n }, (_, i) => i), zw = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const neuBild = (svg, h) => { svg.setAttribute("viewBox", `0 0 720 ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const kasten = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gr = (e, px) => { e.style.fontSize = px + "px"; return e; };
const text = (add, x, y, t, px = 36, kl = "", anker = "middle") => add(gr(schrift([x, y], t, kl, anker), px));
const sicht = (e, u) => { e.setAttribute("opacity", u); return e; };
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93);
const still = svg => { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove(); };
const name = (svg, t) => svg.setAttribute("aria-label", t);
function spanne(add, x0, x1, y, t, { farbe = LEISE, kl = "", ueber = false, px = 34, u = 1 } = {}) {
  const h = ueber ? 14 : -14, g = add(el("g", { opacity: u })); g.append(el("path", { d: `M${x0} ${y + h}V${y}H${x1}V${y + h}`, fill: "none", stroke: farbe, "stroke-width": 4 }));
  if (t) g.append(gr(schrift([(x0 + x1) / 2, y + (ueber ? -1 : 1) * (px * .5 + 10)], t, kl), px)); return g;
}
const perle = (add, x, y, r, f = BLAU, u = 1) => add(el("circle", { cx: x, cy: y, r, fill: f, stroke: RAND, "stroke-width": r > 8 ? 2 : 1.2, opacity: u }));
const teilerVon = n => reihe(n).map(i => i + 1).filter(t => n % t === 0), prim = n => n > 1 && teilerVon(n).length === 2, ggt = (a, b) => b ? ggt(b, a % b) : a, kgv = (a, b) => a * b / ggt(a, b);
const quer = n => [...String(n)].reduce((s, z) => s + +z, 0), faktoren = n => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f; };
const und = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1];
const FEST = "\u00a0", festMachen = t => t.replace(/(?<= )([+−·:=≈]) (?=[\d(?])/g, "$1" + FEST).replace(/([\d²)?]) (?=[+−·:=] )/g, "$1" + FEST).replace(/([\d²)?]) (?=[+−·:=]\u00a0)/g, "$1" + FEST);
function festIn(e) {
  if (e.nodeType === 3) { if (e.parentNode && !e.parentNode.closest?.("svg")) { const t = festMachen(e.data); if (t !== e.data && t.length < 400) e.data = t; } return; }
  if (e.nodeType === 1 && !e.closest("svg")) for (const k of [...e.childNodes]) festIn(k);
}
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(festIn))).observe(document.querySelector("main"), { childList: true, subtree: true });
festIn(document.querySelector("main"));
function folge(ziel, schritte, { zeig = () => {}, ende = null, offen = false, dann = () => {} } = {}) {
  const n = schritte.length; let verraten = false;
  const los = (i, vorher = "") => {
    const s = schritte[i], letzt = i === n - 1, frage = (vorher ? `<span class="schon${schritte[i - 1].neutral ? " " + "offen" : ""}">${schritte[i - 1].neutral ? "" : "<strong>Correct.</strong> "}${vorher}</span>` : "") + (n > 1 ? `<span class="nr">Step ${i + 1} of ${n}</span>` : "") + s.frage;
    const ok = () => s.antworten ? s.antworten.find(a => a[1])[2] : s.ok;
    const fertig = (aus, stufe = 0, frueh = false) => {
      if (stufe >= (s.hilfen?.length || 99)) verraten = true;
      if (letzt || frueh) { if (!offen) geloest(ziel, aus); zeig(n); return dann(verraten); }
      los(i + 1, ok()); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel);
    };
    zeig(i);
    if (s.antworten) return wahl(ziel, { ...s, frage, fertig });
    if (s.bau) return s.bau(ziel, { ...s, frage, fertig });
    const fertigWert = !letzt && ende !== null && ende !== s.wert ? ende : null;
    aufgabe(ziel, { einheit: "", tol: .0004, ...s, auch: fertigWert ?? s.auch ?? s.wert, fehler: (s.fehler || []).filter(([w]) => !nahe(w, s.wert, 1e-6) && !nahe(w, s.auch ?? s.wert, 1e-6) && (fertigWert === null || !nahe(w, fertigWert, 1e-6))).map(([wert, text]) => ({ wert, text })), frage, offen: true, dann: (v, h) => {
      const aus = ziel.querySelector(".antwort"), frueh = fertigWert !== null && nahe(liesEn(ziel.querySelector("input").value), fertigWert, .006); if (frueh) aus.innerHTML = `<p><strong>Correct, and that is already the final answer.</strong> ${schritte[n - 1].ok}</p>`; fertig(aus, h, frueh); } });
  };
  los(0);
}
function huelle(ziel, frage, innen) { ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p>${innen}<div class="antwort" role="status"></div></div>`; const box = ziel.firstChild, aus = box.querySelector(".antwort"); return { box, aus, sag: (gut, t) => { aus.className = "antwort " + (gut ? "ok" : "hinweis"); aus.innerHTML = `<p>${gut ? "<strong>Correct.</strong> " : ""}${t}</p>`; inSicht(aus); } }; }
function wahl(ziel, { frage, antworten, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, '<div class="auswahl"></div>');
  antworten.forEach(([t, stimmt, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; sag(stimmt, rueck); if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; fertig(aus); } }; });
}
function hilfeKnopf(h, aus, hilfen) { let stufe = 0; h.onclick = () => { stufe = Math.min(stufe + 1, hilfen.length); aus.className = "antwort hinweis"; aus.innerHTML = hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join(""); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; inSicht(aus); }; return () => stufe; }
const HILFE = `<button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button>`, PRUEFEN = `<button type="button" class="haupt">${symbol("check")}Check</button>`;
function mehrfach(ziel, { frage, zahlen, ist, warum, fehlt, hilfen, ok, fertig }) {
  const { box, aus, sag } = huelle(ziel, frage, `<div class="zahlen" role="group" aria-label="Numbers to tap"></div><div class="fuss-knoepfe">${PRUEFEN}${HILFE}</div>`), an = new Set(), h = box.querySelector(".hilfe"), stufe = hilfeKnopf(h, aus, hilfen);
  zahlen.forEach(n => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.setAttribute("aria-pressed", "false"); box.querySelector(".zahlen").append(b);
    b.onclick = () => { if (box.classList.contains("geloest")) return; an.has(n) ? an.delete(n) : an.add(n); b.classList.toggle("an", an.has(n)); b.setAttribute("aria-pressed", an.has(n)); }; });
  box.querySelector(".haupt").onclick = () => { const falsch = zahlen.find(n => an.has(n) && !ist(n)), offen = zahlen.filter(n => ist(n) && !an.has(n));
    if (!an.size) return sag(false, "First tap all the numbers that fit. Then tap “Check”.");
    if (falsch !== undefined) return sag(false, warum(falsch) + " Tap it again to take it away.");
    if (offen.length) return sag(false, `Everything you tapped is correct. ${offen.length === 1 ? "One number is" : offen.length + " numbers are"} still missing. ${fehlt ? fehlt(offen) : ""}`);
    box.classList.add("geloest"); box.querySelector(".fuss-knoepfe").hidden = true; box.querySelectorAll(".an").forEach(b => { b.classList.add("gut"); }); sag(true, ok); fertig(aus, stufe()); };
}
const vermute = antworten => ({ neutral: true, bau(ziel, s) { const { box } = huelle(ziel, s.frage, '<div class="auswahl"></div>'); antworten.forEach(([t, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b); b.onclick = () => { this.ok = rueck; s.fertig(box.querySelector(".antwort")); }; }); } });
function sortiere(ziel, { frage, arten, karten, lang = false, beiKarte = () => {}, tipp, ok, fertig }) {
  const los = (i, vorher = "") => {
    const nr = `<span class="nr">Card ${i + 1} of ${karten.length}</span>`, rein = frage.replace(/^<span class="schon">.*?<\/span>/, ""), kopf = i ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>${nr}` + rein.replace(/<span class="nr">.*?<\/span>/, "") : frage.slice(0, frage.length - rein.length) + rein.replace(/(<span class="nr">.*?<\/span>)?/, "$1" + nr);
    beiKarte(i); const k = karten[i], { box, aus, sag } = huelle(ziel, kopf, `<span class="karte${lang ? " lang" : ""}">${k.t}</span><div class="arten"></div><div class="fuss-knoepfe">${HILFE}</div>`), knopf = arten.find(a => a[0] === k.art)[1]; hilfeKnopf(box.querySelector(".hilfe"), aus, [tipp, `${k.ok} Tap “${knopf}”.`]);
    arten.forEach(([a, t]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".arten").append(b);
      b.onclick = () => { if (box.classList.contains("geloest")) return; if (a !== k.art) return sag(false, typeof k.sonst === "string" ? k.sonst : k.sonst[a]); box.classList.add("geloest"); if (i < karten.length - 1) { los(i + 1, k.ok); return inSicht(ziel); } box.querySelector(".fuss-knoepfe").hidden = true; b.style.borderColor = "var(--gut)"; beiKarte(karten.length); sag(true, k.ok + " " + ok); fertig(aus); }; });
  };
  los(0);
}
const EI = "#fdf3e1", PAPPE = "#a9bbb0", MULDE = "#73857b", UEBRIG = "#a5418f";
function ei(add, x, y, r, { rest = false, dreh = 0 } = {}) {
  const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${dreh})` })); if (rest) g.append(el("ellipse", { rx: r * 1.4, ry: r * 1.65, fill: "none", stroke: UEBRIG, "stroke-width": 5 }));
  g.append(el("path", { d: `M0 ${-r * 1.25}C${r * .72} ${-r * 1.25} ${r} ${-r * .15} ${r} ${r * .25}A${r} ${r * .95} 0 0 1 ${-r} ${r * .25}C${-r} ${-r * .15} ${-r * .72} ${-r * 1.25} 0 ${-r * 1.25}Z`, fill: EI, stroke: RAND, "stroke-width": 3 })); return g;
}
function schachtel(add, x, y, z, s, f, u = 1) {
  const g = add(el("g", { opacity: u })); g.append(kasten(x - 8, y - 8, s * f + 16, z * f + 16, { rx: 10, fill: PAPPE, stroke: RAND, "stroke-width": 4 }));
  for (const i of reihe(z * s)) g.append(el("circle", { cx: x + (i % s + .5) * f, cy: y + (Math.floor(i / s) + .5) * f, r: f * .43, fill: MULDE })); return g;
}
const fachOrt = (i, x, y, s, f) => [x + (i % s + .5) * f, y + (Math.floor(i / s) + .5) * f];
function eierFrage(t) {
  const svg = $("b-kisten-1"), add = neuBild(svg, 350), n = 13, f = 52, X = 230, Y = 34, u = i => t < 0 ? 0 : weich(t, 500 + i * 160, 700);
  if (t >= 0) schachtel(add, X, Y, 5, 2, f, weich(t, 0, 400));
  reihe(n).forEach(i => { const von = [36 + i * 54, 250], bis = i < 10 ? fachOrt(i, X, Y, 2, f) : [410 + (i - 10) * 66, 266], p = misch(von, bis, u(i)); ei(add, p[0], p[1] - 40 * Math.sin(Math.PI * u(i)), 18, { rest: i > 9 && u(i) > .5 }); });
  if (t < 0) { text(add, 360, 80, "5 equal rows", 38, ""); text(add, 360, 140, "left over: ?", 40, "t-z"); text(add, 360, 318, "13 eggs", 34); }
  else { const v = weich(t, 3300, 400); sicht(text(add, 530, 90, "13 ÷ 5 = 2 R 3", 40, ""), v); sicht(text(add, 476, 200, "3 left over", 40, "t-z"), v); sicht(text(add, 110, 170, "5 rows", 34, ""), v); sicht(text(add, 282, 330, "2 each", 34), v); }
  name(svg, t < 0 ? "13 eggs are lying side by side. They should go into 5 equal rows." : "5 rows with 2 eggs each. 3 eggs are left over.");
}
folge($("a-kisten-1"), [{ frage: "How many eggs are left over with 5 rows?", einheit: "eggs", wert: 3, ok: "Each row gets 2 eggs. That is 5 × 2 = 10. That leaves 3 of the 13 eggs. So 5 rows don’t work either.",
  fehler: [[1, "1 was left over with 2, 3 and 4 rows. Now there are 5 rows. Share out the eggs again."], [2, "2 eggs go into each row. The question is how many are left over."], [8, "Then each row would have only 1 egg. More eggs still fit."], [0, "5 × 2 = 10 and 5 × 3 = 15. 13 is in between."], [10, "10 eggs are in the rows. So how many are left over?"], [2.6, "You can’t cut up eggs. How many whole eggs are left over?"]],
  sonst: "Give each row one egg, then another one. Are there enough for a third round?", hilfen: ["5 rows with 1 egg each are 5 eggs. 5 rows with 2 eggs each are 10.", "For 3 in each row, he would need 15 eggs. So it stays at 2 each.", "13 − 10 = 3."] }], { zeig: i => i ? spiel($("b-kisten-1"), 3800, eierFrage) : eierFrage(-1) });
const FILMTEXT = "Professor Thumb is standing in a henhouse. There are 13 eggs on the table, and a hen sits in a nest next to it. In his thought bubble, the 13 eggs should go into a carton. He fills a carton with 2 rows of 6 eggs. One egg is left over. He fills a carton with 3 rows of 4 eggs. Again one egg is left over. He turns the carton, so now there are 4 rows of 3 eggs. There is still one egg left over. A chick hatches from this egg and hops over to the hen. He closes the lid, which says 12, and he beams. Then the hen lays a new egg, and it rolls onto the table. His thought bubble says: question mark times question mark equals 13.";
beimZeigen["kisten-1"] = einmal(filmBuehne($("kisten-1"), szeneFilm("primzahlen-1", FILMTEXT)));
const ZELL = 34, TX = 20;
function punkteBild(w, n = 12) {
  const svg = $("b-teiler-1"), voll = Math.floor(n / w), rest = n % w, add = neuBild(svg, 446);
  reihe(n).forEach(i => { const r = Math.floor(i / w); perle(add, TX + (i % w + .5) * ZELL, 24 + (r + .5) * ZELL, 13, r < voll ? BLAU : LILA); });
  const x = TX + w * ZELL + 6; add(linie([x, 16], [x, 432], { stroke: ZZ, "stroke-width": 6 })); add(el("circle", { cx: x, cy: 300, r: 24, fill: ZZ })); add(el("path", { d: `M${x - 6} 291l-8 9l8 9M${x + 6} 291l8 9l-8 9`, fill: "none", stroke: "var(--papier)", "stroke-width": 4, "stroke-linecap": "round", "stroke-linejoin": "round" }));
  text(add, 596, 70, `per row: ${w}`, 35); text(add, 596, 126, voll === 1 ? "1 row" : `${voll} rows`, 35, "t-gross"); text(add, 596, 182, rest ? `left over: ${rest}` : "left over: 0", 35, "t-z");
  name(svg, `12 dots in rows of ${w}. ${voll} full ${voll === 1 ? "row" : "rows"}, ${rest} left over.`);
}
function drehen(t) {
  const svg = $("b-teiler-1"), add = neuBild(svg, 380), c = 46, u = weich(t, 1300, 1300), w = Math.PI / 2 * u, M = [230, 190];
  reihe(12).forEach(i => { const x = (i % 6 - 2.5) * c, y = (Math.floor(i / 6) - .5) * c; perle(add, M[0] + x * Math.cos(w) - y * Math.sin(w), M[1] + x * Math.sin(w) + y * Math.cos(w), 17, i < 6 ? BLAU : ORANGE); });
  sicht(text(add, 550, 120, "2 × 6 = 12", 42), weich(t, 300, 400)); sicht(text(add, 550, 200, "6 × 2 = 12", 42), weich(t, 2700, 400)); sicht(text(add, 550, 280, "2 and 6", 42, "t-z"), weich(t, 3300, 400));
  name(svg, "2 rows of 6 dots are turning. Now there are 6 rows of 2 dots.");
}
(() => {
  const ziel = $("a-teiler-1"), alle = teilerVon(12), da = new Set(), svg = $("b-teiler-1"); let w = 5;
  const { box, aus, sag } = huelle(ziel, "Find all 6 row lengths where no dot is left over. Nothing left over? Then tap “It works.”", `<div class="stufen"><button type="button" class="zahl" aria-label="one dot less per row">−</button><output></output><button type="button" class="zahl" aria-label="one dot more per row">+</button><button type="button" class="haupt">${symbol("check")}It works</button>${HILFE}</div><p class="gefunden">Found: <span>none yet</span></p>`);
  const zu = () => box.classList.contains("geloest"), stell = v => { if (zu()) return; w = Math.min(Math.max(v, 1), 12); punkteBild(w); box.querySelector("output").textContent = w; }, [weniger, mehr] = box.querySelectorAll(".zahl");
  weniger.onclick = () => stell(w - 1); mehr.onclick = () => stell(w + 1);
  let zieht = false; const ort2 = e => { const r = svg.getBoundingClientRect(); stell(Math.round(((e.clientX - r.left) / r.width * 720 - TX - 6) / ZELL)); };
  svg.addEventListener("pointerdown", e => { if (zu()) return; zieht = true; svg.setPointerCapture(e.pointerId); ort2(e); }); svg.addEventListener("pointermove", e => zieht && ort2(e)); for (const x of ["pointerup", "pointercancel"]) svg.addEventListener(x, () => { zieht = false; });
  box.querySelector(".haupt").onclick = () => { if (zu()) return;
    if (12 % w) return sag(false, `With ${w} in each row, ${12% w === 1 ? "1 dot is" : `${12% w} dots are`} left over, shown in purple.`);
    if (da.has(w)) return sag(false, `You already have ${w}. Keep looking.`);
    da.add(w); box.querySelector(".gefunden span").textContent = [...da].sort((a, b) => a - b).join(", ");
    if (da.size < 6) { const k = alle.filter(v => !da.has(v)); aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Yes.</strong> 12 ÷ ${w} = ${12 / w}, no remainder. ${k.length === 1 ? "One is" : k.length + " are"} still missing.${k.every(v => v === 1 || v === 12) ? " Think about very short and very long rows, too." : ""}</p>`; return inSicht(aus); }
    box.classList.add("geloest"); box.querySelector(".stufen").hidden = true; sag(true, "1, 2, 3, 4, 6 and 12 are called the <strong>factors of 12</strong>: dividing leaves no remainder. 1 and 12 itself are always on the list. Turn the rectangle and you get two factors at once: 2 rows of 6 become 6 rows of 2."); geloest(ziel, aus); svg.style.cursor = "auto"; spiel(svg, 3900, drehen); };
  box.querySelector(".hilfe").onclick = () => { const k = alle.find(v => !da.has(v)); stell(k); aus.className = "antwort hinweis"; aus.innerHTML = `<p>Set ${k} per row, like in the picture now. Is a dot left over? If not, tap “It works.”</p>`; inSicht(aus); };
  stell(5);
})();
function bogenBild(svg, n) {
  const l = teilerVon(n), k = l.length, add = neuBild(svg, 260), X = i => 70 + i * 580 / (k - 1), y = 206;
  reihe(k / 2).forEach(i => { const a = X(i), b = X(k - 1 - i); add(el("path", { d: `M${a} ${y - 28}C${a} ${y - 60 - (k / 2 - i) * 38} ${b} ${y - 60 - (k / 2 - i) * 38} ${b} ${y - 28}`, fill: "none", stroke: [GR, KL, ZZ][i % 3], "stroke-width": 5 })); });
  l.forEach((t, i) => text(add, X(i), y, t, 46)); name(svg, `The factors of ${n}: ${l.join(", ")}. Arcs connect ${reihe(k / 2).map(i => `${l[i]} and ${l[k - 1 - i]}`).join(", ")}.`);
}
bogenBild($("b-heft-teiler"), 28);
$("heft-1").innerHTML = heftSchritte([["Start with 1. 1 times 28 is 28.", "1 × 28"], ["Then try 2. 28 ÷ 2 = 14, no remainder.", "2 × 14"], ["Try 3: 28 ÷ 3 = 9 R 1. So 3 is not a factor.", ""], ["Try 4: 28 ÷ 4 = 7, no remainder.", "4 × 7"], ["5 and 6 leave a remainder. At 7 you can stop: 7 × 4 is the same pair as 4 × 7. From here on, you only get the same pairs turned around.", ""], ["Now write them all in order, from smallest to largest. These are the factors of 28.", "{1, 2, 4, 7, 14, 28}"]]);
function paare36(t) {
  const svg = $("b-teiler-3"), add = neuBild(svg, t < 0 ? 120 : 330);
  if (t < 0) { text(add, 360, 60, "? × ? = 36", 54); return name(svg, "Question mark times question mark equals 36"); }
  [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]].forEach(([a, b], i) => sicht(text(add, 360, 46 + i * 60, `${a} × ${b} = 36`, 44, i === 4 ? "t-z" : ""), weich(t, 300 + i * 600, 400))); name(svg, "1 times 36, 2 times 18, 3 times 12, 4 times 9, 6 times 6");
}
folge($("a-teiler-3"), [{ frage: "Tap all the factors of 36.", bau: mehrfach, zahlen: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 24, 36], ist: n => 36 % n === 0,
  warum: n => `${n} is not a factor of 36: 36 ÷ ${n} = ${Math.floor(36 / n)} R ${36% n}.`, fehlt: o => o.includes(1) || o.includes(36) ? "Remember 1 and the number itself." : o.includes(6) ? "Which number times itself is 36?" : `Every factor has a partner. ${36 / o[0]} × ? = 36`,
  hilfen: ["1 × 36 and 2 × 18 are two pairs already.", "3 × 12 and 4 × 9 work too. 5 does not.", "6 × 6 = 36. The 6 counts only once. All the factors: 1, 2, 3, 4, 6, 9, 12, 18, 36."], ok: "36 has 9 factors. In 6 × 6, both partners are the same, so 6 counts only once." }], { zeig: i => i ? spiel($("b-teiler-3"), 3200, paare36) : paare36(-1) });
function spruenge(t) {
  const svg = $("b-vielfache"), add = neuBild(svg, 190), X = n => 40 + n * 10.3, y = 120;
  add(linie([30, y], [700, y], { stroke: "var(--text)", "stroke-width": 4 })); reihe(6).forEach(i => { const n = i * 12, neu = i === 5; add(linie([X(n), y - 10], [X(n), y + 10], { stroke: neu ? ZZ : "var(--text)", "stroke-width": 4 })); if (i) add(el("path", { d: `M${X(n - 12)} ${y - 16}Q${X(n - 6)} ${y - 92} ${X(n)} ${y - 16}`, fill: "none", stroke: neu ? ZZ : GR, "stroke-width": 5, "stroke-dasharray": neu ? "9 7" : "none" })); text(add, X(n), y + 40, neu ? "?" : n, 38, neu ? "t-z" : ""); });
  name(svg, "Number line with jumps of 12: 12, 24, 36, 48. The next number is missing.");
}
const VK = [[3, "t"], [24, "v"], [5, "k"], [1, "t"], [18, "k"], [120, "v"], [6, "t"]];
function vtafel(i) {
  const svg = $("b-vielfache"), add = neuBild(svg, 262), S = { t: [110, "Factors", GR, 204], v: [361, "Multiples", KL, 274], k: [612, "keins", LEISE, 204] }, z = { t: 0, v: 0, k: 0 };
  for (const a in S) { const [x, t, f, w] = S[a]; add(kasten(x - w / 2, 60, w, 190, { rx: 10, fill: "none", stroke: f, "stroke-width": 4 })); text(add, x, 32, t + (a === "k" ? "" : " of 12"), 31); }
  VK.slice(0, i).forEach(([n, a]) => { const k = z[a]++; text(add, S[a][0] - 52 + (k % 2) * 104, 106 + Math.floor(k / 2) * 64, n, 44); });
  if (i >= VK.length) { text(add, S.t[0] + 52, 170, 12, 44, "t-z"); text(add, S.v[0] - 52, 170, 12, 44, "t-z"); }
  name(svg, "Three boxes: factors of 12, multiples of 12, neither one. Sorted so far: " + (VK.slice(0, i).map(v => v[0]).join(", ") || "nothing yet"));
}
folge($("a-vielfache"), [
  { frage: "12, 24, 36, 48: Which multiple of 12 comes next?", wert: 60, ok: "48 + 12 = 60. That is 5 × 12.", fehler: [[50, "You don’t land on 50 when you count by 12s. Jump ahead by 12."], [6, "6 is a factor of 12. We want the next multiple of 12."], [72, "You skipped a number."], [96, "You doubled 48. Just add 12."]], sonst: "Start at 48 and jump 12 more.", hilfen: ["Each jump is 12 long.", "48 + 12 = 60."] },
  { frage: "Where does this number belong?", bau: (z, s) => sortiere(z, { ...s, arten: [["t", "factor of 12"], ["v", "multiple of 12"], ["k", "neither one"]], beiKarte: vtafel, tipp: "Ask two questions: Does the number divide 12 with no remainder? Or do you land on it when you count by 12s?", ok: "What about 12 itself? It is both a factor of 12 and a multiple of 12, because 1 × 12 = 12.", karten: [
    { t: "3", art: "t", ok: "12 ÷ 3 = 4, no remainder.", sonst: { v: "You don’t land on 3 when you count by 12s. But does 3 fit into 12?", k: "Divide 12 by 3. Is there a remainder?" } },
    { t: "24", art: "v", ok: "24 = 2 × 12.", sonst: { t: "24 is greater than 12, so it doesn’t fit into 12. But 12 fits into 24.", k: "Count by 12s." } },
    { t: "5", art: "k", ok: "12 ÷ 5 = 2 R 2, and you don’t land on 5 when you count by 12s.", sonst: { t: "12 ÷ 5 = 2 R 2. Something is left over.", v: "The smallest multiple of 12 here is 12." } },
    { t: "1", art: "t", ok: "12 ÷ 1 = 12. 1 is a factor of every whole number.", sonst: { v: "Counting by 12s starts at 12.", k: "Divide 12 by 1. Is there a remainder?" } },
    { t: "18", art: "k", ok: "18 is between 12 and 24. And it doesn’t fit into 12.", sonst: { t: "18 is greater than 12, so it doesn’t fit into 12.", v: "12, 24, 36: 18 is not on the list." } },
    { t: "120", art: "v", ok: "120 = 10 × 12.", sonst: { t: "120 is much greater than 12. Does 12 fit into 120?", k: "What is 10 × 12?" } },
    { t: "6", art: "t", ok: "12 ÷ 6 = 2, no remainder.", sonst: { v: "12 doesn’t fit into 6. But how about the other way around?", k: "Divide 12 by 6. Is there a remainder?" } }] }) }],
  { zeig: i => { if (i === 0) spruenge(); if (i === 2) $("regel-v").hidden = false; } });
function fuenfer(t) {
  const svg = $("b-regel-10"), add = neuBild(svg, 350), u = t < 0 ? 0 : weich(t, 400, 900), v = t < 0 ? 0 : weich(t, 1600, 400);
  reihe(3).forEach(k => reihe(10).forEach(i => { const o = i >= 5; perle(add, 80 + k * 110, 36 + i * 24 + (o ? 16 * u : 0), 11, u > .5 && o ? ORANGE : BLAU); }));
  reihe(7).forEach(i => perle(add, ...misch([500 + (i % 2) * 40, 60 + Math.floor(i / 2) * 40], i < 5 ? [480, 44 + i * 38] : [580 + (i - 5) * 40, 100], u), 13, i > 4 && v > .5 ? LILA : BLAU));
  text(add, 190, 322, "3 tens", 36); text(add, 520, 322, "7 ones", 36); if (v) { sicht(text(add, 524, 120, "5", 36, "t-gross"), v); sicht(text(add, 600, 160, "2 left over", 40, "t-z"), v); sicht(text(add, 400, 72, "5", 36, "t-gross"), v); sicht(text(add, 400, 214, "5", 36, "t-klein"), v); }
  name(svg, t < 0 ? "37 beads: 3 rods of 10 and 7 single beads." : "Each ten rod splits into two fives. 5 of the 7 single beads make another five, and 2 are left over.");
}
const ZT = [36, 45, 50, 67, 72, 85, 90, 13], endet = d => n => `${n} ÷ ${d} has a remainder. Look at the last digit.`;
folge($("a-regel-10"), [
  { frage: "Pack the 37 beads into groups of five. How many beads are left over?", einheit: "beads", wert: 2, ok: "Each ten is exactly two fives. The 7 ones make one more five, and 2 are left over.", fehler: [[7, "The tens divide evenly, that’s right. But you can still make a five from the 7 ones. How many beads are left then?"], [0, "The tens turn into fives. What about the 7 single beads?"], [3, "3 beads are missing for the next five. The question is how many are left over."], [6, "The tens make 6 fives. Pack the 7 ones too. What is left over?"], [8, "The eighth five would not be full. The question is what is left over."]], sonst: "First split each ten rod into fives. Then pack the 7 ones.", hilfen: ["A ten rod is 2 fives, so nothing is left over there.", "From the 7 ones, you pack 5. 7 − 5 = 2."] },
  { frage: "So what do you have to look at to see if a number is divisible by 5?", antworten: [["The last digit", true, "Tens always divide evenly by 5. Only the ones decide. That is also true for 2 and 10, because they fit exactly into a ten too."], ["The first digit", false, "The tens always divide evenly by 5. They don’t matter here."], ["The sum of the digits", false, "3 + 7 = 10, and 10 is divisible by 5. But 37 still had a remainder. The digit sum doesn’t help here."]] },
  { frage: "Tap all the numbers that are divisible by 2.", bau: mehrfach, zahlen: ZT, ist: n => n % 2 === 0, warum: endet(2), fehlt: () => "Does a number end in 0, 2, 4, 6 or 8?", hilfen: ["2, 4, 6 and 8 can be divided by 2, and so can 0.", "They are 36, 50, 72 and 90."], ok: "These are called even numbers." },
  { frage: "Tap all the numbers that are divisible by 5.", bau: mehrfach, zahlen: ZT, ist: n => n % 5 === 0, warum: endet(5), fehlt: () => "When you count by 5s, the numbers end in 5 or 0.", hilfen: ["5, 10, 15, 20: the last digit is 5 or 0.", "They are 45, 50, 85 and 90."], ok: "They end in 0 or 5." },
  { frage: "Tap all the numbers that are divisible by 10.", bau: mehrfach, zahlen: ZT, ist: n => n % 10 === 0, warum: endet(10), hilfen: ["For 10, not a single one may be left over.", "They are 50 and 90."], ok: "They end in 0. That’s why they are divisible by 2 and by 5, too." }],
  { zeig: i => { if (i === 0) fuenfer(-1); if (i === 1) spiel($("b-regel-10"), 2100, fuenfer); if (i === 5) $("regel-e").hidden = false; } });
function platte(add, x, y, c, u = 0, f = i => BLAU) { reihe(100).forEach(i => { const s = i % 10, z = Math.floor(i / 10), g = c * .34 * u; perle(add, x + s * c + Math.floor(s / 2) * g, y + z * c + Math.floor(z / 2) * g, c * .4, f(i, s, z)); }); }
const schach = u => (i, s, z) => u > .5 && (Math.floor(s / 2) + Math.floor(z / 2)) % 2 ? ORANGE : BLAU;
function vierer(stufe, t = 1e6) {
  const svg = $("b-regel-4"); let add;
  if (stufe < 0) { add = neuBild(svg, 170); reihe(10).forEach(i => perle(add, 90 + i * 60, 60, 24)); text(add, 360, 130, "1 ten", 38); return name(svg, "10 beads in a row."); }
  if (stufe < 1 || (stufe === 1 && t < 1e6)) { add = neuBild(svg, 350); const u = stufe ? weich(t, 300, 900) : 0; platte(add, 80, 30, 26, u, schach(u)); text(add, 560, 120, "1 hundred", 36); if (stufe) sicht(text(add, 560, 190, "25 fours", 40, "t-z"), weich(t, 1200, 400)); name(svg, stufe ? "A flat of 100 beads splits into 25 fours." : "A flat of 10 times 10 beads."); return; }
  if (stufe < 3) { add = neuBild(svg, 270); const u = stufe === 2 ? weich(t, 300, 700) : 0; reihe(3).forEach(k => platte(add, 20 + k * 186, 30, 14, .7, schach(1))); reihe(16).forEach(i => { const z = Math.floor(i / 2); perle(add, 614 + (i % 2) * 24, 24 + z * 22 + Math.floor(z / 2) * 9 * u, 9, u > .5 && Math.floor(z / 2) % 2 ? ORANGE : BLAU); });
    text(add, 280, 238, "3 hundreds", 34); text(add, 634, 238, "?", 42, "t-z"); return name(svg, "316 beads: 3 hundred flats made of groups of four, and 16 single beads."); }
  add = neuBild(svg, 230); reihe(5).forEach(k => platte(add, 16 + k * 112, 26, 8.4, .7, schach(1))); text(add, 280, 160, "500 divides evenly", 36); text(add, 642, 74, stufe === 4 ? "32" : "??", 52, "t-z"); text(add, 634, 160, stufe === 4 ? "= 8 × 4" : "divisible?", 31, "t-z"); name(svg, stufe === 4 ? "5 hundreds divide evenly by 4. 32 is 8 times 4, so that divides evenly too." : "5 hundreds made of groups of four. The last two digits are still open.");
}
folge($("a-regel-4"), [
  { frage: "Pack a ten into groups of four. How many beads are left over?", einheit: "beads", wert: 2, ok: "10 = 4 + 4 + 2. A ten does not divide evenly by 4. That’s why the last digit is not enough.", fehler: [[6, "One more group of four fits."], [0, "2 × 4 = 8 and 3 × 4 = 12. 10 is in between."]], sonst: "4 + 4 = 8. How much more do you need to get to 10?", hilfen: ["2 × 4 = 8.", "10 − 8 = 2."] },
  { frage: "Now a whole hundred. How many fours fit into 100?", einheit: "fours", wert: 25, ok: "25 × 4 = 100. Every hundred divides evenly by 4.", fehler: [[20, "20 × 4 = 80. More fours still fit."], [40, "40 × 4 = 160. That is too much."], [400, "You multiplied. Divide 100 by 4."]], sonst: "Divide 100 by 4.", hilfen: ["Half of 100 is 50. What is half of that?", "100 ÷ 4 = 25."] },
  { frage: "Now the number 316. The 3 hundreds divide evenly by 4. Which number do you still have to divide by 4?", wert: 16, ok: "316 = 300 + 16. And 16 = 4 × 4. So 316 is divisible by 4.", fehler: [[6, "Only the hundreds drop out. The one ten stays."], [4, "4 is what you divide by. But which number is still left?"], [300, "The 300 already divides evenly. What is left of 316?"], [79, "316 ÷ 4 = 79 is right. It’s easier if you leave out the 300. What is left then?"]], sonst: "Take the 3 hundreds away from 316.", hilfen: ["316 = 300 + ?", "16 is left."] },
  { frage: "Which of these numbers is divisible by 4?", antworten: [["518", false, "18 ÷ 4 = 4 R 2."], ["522", false, "22 ÷ 4 = 5 R 2."], ["532", true, "32 = 8 × 4, so 532 divides evenly by 4. You don’t have to look at the 5 hundreds."], ["542", false, "42 ÷ 4 = 10 R 2."]] }],
  { zeig: i => { if (i < 2) vierer(i - 1); if (i === 2) vierer(1.5); if (i === 3) vierer(3); if (i === 4) { $("regel-f").hidden = false; vierer(4); } } });
function neuner(stufe, t = 1e6) {
  const svg = $("b-regel-9"), GRAU = "#b9c4cc";
  if (stufe < 2) { const add = neuBild(svg, 370); if (stufe === 0) { reihe(10).forEach(i => perle(add, 90 + i * 60, 180, 24)); text(add, 360, 250, "1 ten", 38); return name(svg, "10 beads in a row."); }
    platte(add, 60, 40, 30); text(add, 550, 170, "1 hundred", 36); return name(svg, "A flat of 100 beads."); }
  if (stufe < 4) { const add = neuBild(svg, 348), u = stufe === 3 ? weich(t, 300, 500) : 0, v = stufe === 3 ? weich(t, 1300, 1100) : 0, w = stufe === 3 ? weich(t, 2500, 400) : 0, c = 17, eins = [];
    reihe(2).forEach(k => reihe(100).forEach(i => { const p = [28 + k * 190 + (i % 10) * c, 28 + Math.floor(i / 10) * c]; if (i === 99) eins.push(p); else perle(add, ...p, 7, u > .5 ? GRAU : BLAU); }));
    reihe(3).forEach(k => reihe(10).forEach(i => { const p = [430 + k * 42, 28 + i * c]; if (i === 9) eins.push(p); else perle(add, ...p, 7, u > .5 ? GRAU : BLAU); })); reihe(4).forEach(i => eins.push([610 + (i % 2) * 42, 60 + Math.floor(i / 2) * 42]));
    if (v < .5) { text(add, 200, 236, "2 hundreds", 33); text(add, 470, 236, "3 tens", 33); text(add, 630, 236, "4 ones", 33); }
    eins.forEach((p, i) => { const q = [60 + i * 40 + (i > 1 ? 24 : 0) + (i > 4 ? 24 : 0), 262]; perle(add, ...misch(p, q, v), 7 + 9 * v, u > .5 ? LILA : BLAU); }); if (w) sicht(text(add, 260, 310, "2  +  3  +  4  =  9 left over", 36, "t-z"), w);
    return name(svg, stufe === 2 ? "234 beads: 2 hundred flats, 3 ten rods, 4 single beads." : "Each flat and each rod leaves one bead over, plus the 4 single beads. That makes 9."); }
  const add = neuBild(svg, 170); reihe(9).forEach(i => perle(add, 90 + i * 62 + Math.floor(i / 3) * 26, 60, 24, [BLAU, ORANGE, "#5c9c57"][Math.floor(i / 3)])); text(add, 360, 130, "1 nine = 3 threes", 36); name(svg, "9 beads, split into 3 groups of three.");
}
const Q = n => `${[...String(n)].join(" + ")} = ${quer(n)}`;
folge($("a-regel-9"), [
  { frage: "Take a ten. Pack 9 beads. How many are left over?", einheit: "beads", wert: 1, ok: "10 = 9 + 1. Every ten leaves 1 bead over.", sonst: "Work out 10 − 9.", hilfen: ["10 − 9 = 1."] },
  { frage: "Take a hundred. Pack as many nines as you can. How many beads are left over?", einheit: "beads", wert: 1, ok: "100 = 99 + 1, and 99 = 11 × 9. Every hundred also leaves just 1 bead over.", fehler: [[10, "10 tens leave 10 beads over. You can pack 9 more of those."], [11, "11 is the number of full nines. How many beads are left over then?"], [19, "More nines still fit: 11 × 9 = 99."]], sonst: "How far do you get counting by 9s? 10 × 9 = 90, 11 × 9 = 99.", hilfen: ["11 × 9 = 99.", "100 − 99 = 1."] },
  { frage: "Now 234 beads: 2 hundreds, 3 tens, 4 ones. Each hundred and each ten leaves 1 bead over. Then there are the 4 ones. How many is that altogether?", einheit: "beads", wert: 9, auch: 9, ok: "2 + 3 + 4 = 9. And 9 beads make one more full nine. So 234 is divisible by 9. You added the digits. That is called the digit sum.", fehler: [[5, "The 4 ones are still there, too."], [2, "2 hundreds and 3 tens and 4 ones: count everything that is left over."], [0, "In the end nothing is left over, that’s right. But how many beads are there before you pack the last nine?"]], sonst: "2 from the hundreds, 3 from the tens and the 4 ones.", hilfen: ["2 hundreds leave 2 over, and 3 tens leave 3 over.", "2 + 3 + 4 = 9."] },
  { frage: "Tap all the numbers that are divisible by 9. Work out the digit sum.", bau: mehrfach, zahlen: [135, 261, 344, 478, 540, 613, 725, 819], ist: n => n % 9 === 0, warum: n => `For ${n}, the digit sum is ${Q(n)}. You can’t divide that by 9 without a remainder.`, fehlt: () => "18 is divisible by 9, too.", hilfen: ["Example: 135 has the digit sum 1 + 3 + 5 = 9. It works.", "261: 9. 344: 11. 478: 19. 540: 9. 613: 10. 725: 14. 819: 18.", "They are 135, 261, 540 and 819."], ok: "Their digit sum is 9 or 18." },
  { frage: "A nine is 3 threes. That’s why the digit sum also works for 3. Tap all the numbers that are divisible by 3.", bau: mehrfach, zahlen: [57, 71, 84, 103, 111, 142, 213, 325], ist: n => n % 3 === 0, warum: n => `For ${n}, the digit sum is ${Q(n)}. That is not divisible by 3.`, fehlt: () => "The digit sum can be 3, 6, 9, 12 and so on.", hilfen: ["57: 5 + 7 = 12, and 12 = 4 × 3. It works.", "71: 8. 84: 12. 103: 4. 111: 3. 142: 7. 213: 6. 325: 10.", "They are 57, 84, 111 and 213."], ok: "Their digit sum is 3, 6 or 12." }],
  { zeig: i => { const s = $("b-regel-9"); if (i === 3) return spiel(s, 3000, t => neuner(3, t)); if (i !== 0) still(s); neuner(Math.min(i, 5) + (i === 5 ? 1 : i === 4 ? 1 : 0)); if (i === 5) $("regel-g").hidden = false; } });
function toms(stufe, t = 1e6) {
  const svg = $("b-falle-4"), add = neuBild(svg, stufe ? 230 : 300);
  if (stufe === 0) { reihe(2).forEach(k => reihe(10).forEach(i => perle(add, 150 + k * 60, 24 + i * 24, 11))); reihe(6).forEach(i => perle(add, 480 + i % 2 * 44, 60 + Math.floor(i / 2) * 44, 13)); text(add, 180, 276, "2 tens", 34); text(add, 502, 276, "6 ones", 34); return name(svg, "26 beads: 2 ten rods and 6 single beads."); }
  if (stufe === 2) { reihe(10).forEach(i => perle(add, 90 + i * 60, 110, 24)); text(add, 360, 190, "1 ten in fours: ? left over", 34); return name(svg, "10 beads in a row."); }
  reihe(10).forEach(i => perle(add, 66 + i * 58 + Math.floor(i / 4) * 34, 110, 23, i < 4 ? BLAU : i < 8 ? ORANGE : LILA)); text(add, 153, 190, "4", 40); text(add, 420, 190, "4", 40); text(add, 627, 190, "2 left over", 36, "t-z"); name(svg, "A ten is two fours, with 2 beads left over.");
}
folge($("a-falle-4"), [
  { frage: "Pack 26 beads into groups of four. How many are left over?", einheit: "beads", wert: 2, ok: "6 × 4 = 24, and 2 are left over. 26 is not divisible by 4. So Tom is not right.", fehler: [[6, "6 is the number of full fours. How many beads are left over then?"], [0, "Count by 4s: 20, 24, 28. Do you land on 26?"], [8, "8 is the digit sum. Really pack the 26 beads into fours."]], sonst: "Count by 4s until just before 26.", hilfen: ["6 × 4 = 24.", "26 − 24 = 2."] },
  { frage: "Why is that? In the digit sum, each ten counts as just 1 bead. How many beads does a ten really leave over when you pack fours?", einheit: "beads", wert: 2, ok: "10 = 4 + 4 + 2. With nines, each ten leaves exactly 1 bead over, so the digit sum helps there. With fours, 2 are left over. So it doesn’t help.", fehler: [[1, "1 is left over when you pack nines. Here you are packing fours."], [6, "One more group of four fits."]], sonst: "4 + 4 = 8. How much more do you need to get to 10?", hilfen: ["2 × 4 = 8.", "10 − 8 = 2."] },
  { frage: "For which divisors does the digit sum help you?", antworten: [["For all of them", false, "It just went wrong with 4."], ["For 4 and 8", false, "It just went wrong with 4. With 8, too, a ten leaves two beads over, not one."], ["For 3 and 9", true, "For 2, 5 and 10 you look at the last digit, and for 4 at the last two digits."]] }],
  { zeig: i => { toms([0, 2, 3, 3][i]); if (i === 3) $("regel-h").hidden = false; } });
function reihenBild(t) {
  const svg = $("b-prim-1"), add = neuBild(svg, 460);
  reihe(12).forEach(k => { const n = k + 2, y = 26 + k * 37, p = prim(n), g = p ? n : n / faktoren(n)[0], u = t < 0 ? 0 : weich(t, 300 + k * 220, 500); text(add, 40, y, n, 34).style.fill = u > .5 && p ? GUT : "";
    reihe(n).forEach(i => perle(add, 100 + i * 36 + (p ? 0 : Math.floor(i / g) * 26 * u), y, 13, u > .5 ? (p ? "#4f9a57" : Math.floor(i / g) % 2 ? ORANGE : BLAU) : "#9fb3c4")); });
  reihe(12).forEach(i => perle(add, 520 + (i % 4) * 36, 36 + Math.floor(i / 4) * 36, 13, Math.floor(i / 4) % 2 ? ORANGE : BLAU)); text(add, 574, 154, "12 = 3 × 4", 36);
  name(svg, t < 0 ? "The numbers 2 to 13, each shown as one row of dots. Next to them, 12 dots as 3 rows of 4." : "4, 6, 8, 9, 10 and 12 break into equal pieces. 2, 3, 5, 7, 11 and 13 stay whole.");
}
folge($("a-prim-1"), [{ frage: "Which numbers <strong>can’t</strong> be arranged in several equal rows? Tap all of them.", bau: mehrfach, zahlen: reihe(12).map(i => i + 2), ist: prim, warum: n => { const f = faktoren(n)[0]; return `${n} works in several rows: ${f} rows of ${n / f}.`; }, fehlt: o => o.includes(2) ? "Try the smallest number too: 2 dots." : "Can you really make several equal rows for every number you left out?",
  hilfen: ["4 = 2 × 2, 6 = 2 × 3, 8 = 2 × 4. These numbers don’t belong.", "9 = 3 × 3, 10 = 2 × 5 and 12 = 3 × 4 don’t belong either.", "That leaves 2, 3, 5, 7, 11 and 13."], ok: "These are called <strong>prime numbers</strong>. 13 is one too. That’s why something was always left over with the 13 eggs. The other numbers break into equal pieces in the picture." }],
  { zeig: i => { if (i) { $("regel-p").hidden = false; spiel($("b-prim-1"), 3400, reihenBild); } else reihenBild(-1); } });
function teilerTafel(stufe) {
  const svg = $("b-eins-zwei"), Z = stufe < 2 ? [1] : [1, 2, 4, 6, 8], add = neuBild(svg, 60 + Z.length * 56), S = n => ({ 1: stufe ? "1" : "?" })[n] ?? (stufe > 2 || n > 2 ? teilerVon(n).join(", ") : "?");
  text(add, 110, 30, "Number", 34); text(add, 330, 30, "Factors", 34); text(add, 590, 30, "How many?", 34); add(linie([30, 56], [690, 56], { stroke: LEISE, "stroke-width": 3 }));
  Z.forEach((n, i) => { const y = 88 + i * 56, l = S(n), da = l !== "?", zwei = da && teilerVon(n).length === 2; text(add, 110, y, n, 42, zwei ? "t-z" : ""); text(add, 330, y, l, 40, da ? "" : "t-z"); text(add, 590, y, da ? teilerVon(n).length : "?", 42, zwei || !da ? "t-z" : ""); });
  name(svg, "Table: number, its factors, how many factors. " + Z.map(n => `${n}: ${S(n)}`).join("; "));
}
folge($("a-eins-zwei"), [
  { frage: "How many factors does 1 have?", einheit: "factors", wert: 1, ok: "Only 1 itself.", fehler: [[2, "1 and itself are the same number here. It counts only once."], [0, "It does have one: 1 ÷ 1 = 1, no remainder."]], sonst: "Which numbers divide 1 with no remainder?", hilfen: ["1 ÷ 1 = 1. Bigger numbers don’t fit into 1.", "There is only one factor: 1."] },
  { frage: "A prime number has exactly two factors. So is 1 a prime number?", antworten: [["Yes, it can only be divided by 1 and itself", false, "That sounds right. But for 1, “1” and “itself” are the same thing. There must be two different factors."], ["No, it has only one factor", true, "1 is not a prime number. The smallest prime number is 2."]] },
  { frage: "How many even prime numbers are there?", einheit: "", wert: 1, ok: "Only 2. Every other even number has at least three factors: 1, 2 and itself.", fehler: [[0, "Count the factors of 2: they are 1 and 2. So exactly two."], [2, "2 is one. What would the second one be? Every bigger even number can also be divided by 2."]], sonst: "Even numbers are divisible by 2. Which of them still have only two factors?", hilfen: ["4 has three factors: 1, 2 and 4. For 6, 8 and 10, 2 is in the list too.", "Only 2 itself has exactly two: 1 and 2. So there is 1 even prime number."] }],
  { zeig: teilerTafel });
(() => {
  const feld = $("sieb-feld"), aus = $("sieb-text"), h = $("sieb-hilfe"), weg = new Set(), pr = new Set(), B = {}; let phase = "eins", p = 1, offen = 0, laeuft = false, fertig = false;
  const N = 60, naechste = () => reihe(N).map(i => i + 1).find(n => !weg.has(n) && !pr.has(n)), rest = () => reihe(N).map(i => i + 1).filter(n => n > p && n % p === 0 && !weg.has(n));
  const sag = (t, art = "") => { aus.className = "meldung " + (art ? "antwort " + art : "dein-auftrag"); aus.innerHTML = `<p>${t}</p>`; };
  const streich = n => { weg.add(n); B[n].classList.add("weg"); B[n].setAttribute("aria-label", n + ", crossed out"); }, kreis = n => { pr.add(n); B[n].classList.add("prim"); B[n].setAttribute("aria-label", n + ", prime"); };
  const suche = vor => { phase = "prim"; sag(vor + " <strong>Now tap the smallest number that is still left.</strong>"); };
  function schluss() {
    reihe(N).map(i => i + 1).filter(n => !weg.has(n)).forEach(kreis); fertig = true; h.hidden = true; aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Done. Everything left is a prime number.</strong> Next would be 11. But its multiples 22, 33, 44 and 55 are already gone. The first new one would be 11 × 11 = 121. There are ${pr.size} prime numbers up to 60.</p>`; geloest($("sieb-feld"), aus); inSicht(aus);
  }
  async function raeumen() { laeuft = true; const l = rest(); for (const n of l) { streich(n); await warte(60); } laeuft = false; const q = p; if (q === 7) return schluss(); suche(`All the multiples of ${q} are gone, only ${q} itself stays.${q === 2 ? "" : q === 3 ? " 6 and 12 were already gone, because they are also multiples of 2." : ""}`); }
  function tipp(n) {
    if (laeuft || fertig) return; const r = t => { sag(t, "hinweis"); };
    if (phase === "eins") { if (n !== 1) return r("First cross out 1. It has only one factor. Tap 1."); streich(1); return suche("1 is gone."); }
    if (weg.has(n)) return r(`${n} is already crossed out. ${phase === "prim" ? "Look for the smallest number that is still left." : `Look for a multiple of ${p} that is still there.`}`);
    if (phase === "prim") { const s = naechste(); if (n !== s) return r(pr.has(n) ? `${n} is already circled. Look for the next one.` : `${n} is still there, but there is a smaller one. Start at the top left.`); kreis(n); p = n; phase = "viel"; offen = Math.min(3, rest().length); return sag(`${n} is a prime number, so it stays. Its other multiples are not prime, because they have ${n} as a factor. ${n === 7 ? "<strong>Only one of them is still there. Tap it.</strong>" : `<strong>Tap three multiples of ${n}.</strong> The sieve crosses out the rest.`}`); }
    if (n === p) return r(`${p} itself stays, it is a prime number. We are looking for its multiples, for example ${p} × ${rest()[0] / p}.`);
    if (n % p) return r(`${n} is not a multiple of ${p}: ${n} ÷ ${p} = ${Math.floor(n / p)} R ${n % p}.`);
    streich(n); offen--; if (offen > 0) return sag(`${n} = ${n / p} × ${p}, so cross it out. <strong>Left to go: ${offen === 1 ? "one" : offen}.</strong>`); sag(`${n} = ${n / p} × ${p}, so cross it out.`); raeumen();
  }
  reihe(N).forEach(i => { const n = i + 1, b = document.createElement("button"); b.type = "button"; b.textContent = n; B[n] = b; b.onclick = () => tipp(n); feld.append(b); });
  h.onclick = () => { if (laeuft || fertig) return; const n = phase === "eins" ? 1 : phase === "prim" ? naechste() : rest()[0]; sag(phase === "eins" ? "Tap 1. It is not a prime number." : phase === "prim" ? `The smallest number still left is ${n}. Tap it.` : `${n / p} × ${p} = ${n}. Tap ${n}.`, "hinweis"); B[n].focus({ preventScroll: true }); };
  sag("1 is not a prime number. <strong>Tap it to cross it out.</strong>");
})();
function verdacht(stufe) {
  const svg = $("b-verdaechtig"), punkte2 = (add, z, w, c, y) => reihe(z * w).forEach(i => perle(add, 360 + (i % w - (w - 1) / 2) * c, y + Math.floor(i / w) * c, c * .4, Math.floor(i / w) % 2 ? ORANGE : BLAU));
  if (stufe < 0) { const add = neuBild(svg, 120); text(add, 360, 60, "51", 60); return name(svg, "The number 51"); }
  if (stufe === 0) { const add = neuBild(svg, 120); text(add, 360, 60, "51 = ? × ?", 54); return name(svg, "51 equals question mark times question mark"); }
  if (stufe === 1) { const add = neuBild(svg, 270); punkte2(add, 3, 17, 40, 34); text(add, 360, 166, "51 = 3 × 17", 40); text(add, 360, 230, "91 = ? × ?", 50, "t-z"); return name(svg, "51 dots in 3 rows of 17. Below: 91 equals question mark times question mark"); }
  if (stufe === 2) { const add = neuBild(svg, 330); [[2, 1], [3, 1], [5, 2], [7, 6]].forEach(([d, r], i) => text(add, 360, 46 + i * 58, `97 ÷ ${d} = ${Math.floor(97 / d)} R ${r}`, 40)); text(add, 360, 288, "Now what?", 40, "t-z"); return name(svg, "97 divided by 2, 3, 5 and 7: there is always a remainder."); }
  const add = neuBild(svg, 360); punkte2(add, 7, 13, 34, 30); text(add, 360, 280, "91 = 7 × 13", 38); text(add, 360, 334, "97 is a prime number", 38).style.fill = GUT; name(svg, "91 dots in 7 rows of 13");
}
folge($("a-verdaechtig"), [
  { frage: "What’s your guess: Is 51 a prime number?", ...vermute([["Yes", "Your guess: 51 is a prime number. Now check it."], ["No", "Your guess: 51 is not a prime number. Now check it."]]) },
  { frage: "Find a factor of 51 that is not 1 and not 51. If there is none, type 0.", wert: 3, auch: 17, ok: "51 = 3 × 17. So 51 is not a prime number. The digit sum 5 + 1 = 6 gave it away.", fehler: [[0, "There is one. What does the digit sum of 51 tell you?"], [1, "1 always works. Find a different factor."], [51, "The number itself always works. Find a different factor."], [7, "7 × 7 = 49. You don’t land on 51 when you count by 7s."]], sonst: n => n > 1 && Number.isInteger(n) && n < 51 ? `51 ÷ ${n} = ${Math.floor(51 / n)} R ${51% n}. Think about the digit sum.` : "Look for a whole number between 1 and 51.", hilfen: ["The digit sum of 51 is 5 + 1 = 6.", "6 is divisible by 3, so 51 is too. 51 ÷ 3 = 17."] },
  { frage: "What about 91? Again, find a factor that is not 1 and not 91. If there is none, type 0.", wert: 7, auch: 13, ok: "91 = 7 × 13. So 91 is not a prime number either. Just being odd doesn’t make a number prime.", fehler: [[0, "There is one. Try 7 as well."], [1, "1 always works. Find a different factor."], [91, "The number itself always works. Find a different factor."], [3, "The digit sum is 9 + 1 = 10. So 3 doesn’t work."], [9, "The digit sum is 9 + 1 = 10. So 9 doesn’t work."]], sonst: n => n > 1 && Number.isInteger(n) && n < 91 ? `91 ÷ ${n} = ${Math.floor(91 / n)} R ${91% n}. Try these in order: 2, 3, 5, 7.` : "Look for a whole number between 1 and 91.", hilfen: ["2, 3 and 5 don’t work. The divisibility rules show you that. Try 7.", "70 = 10 × 7, and that leaves 21 = 3 × 7. Together, 13 × 7 = 91."] },
  { frage: "Now 97. You can’t divide it by 2, 3, 5 or 7 without a remainder. Is that enough to be sure it is prime?", antworten: [["No, I have to try every number up to 96", false, "You don’t need that many. The next prime number is 11. What is 11 × 11?"], ["Yes, that is enough", true, "You have tried all the smaller prime numbers. Now both factors would have to be at least 11. But 11 × 11 = 121, which is already more than 97. So 97 is a prime number."]] }],
  { zeig: i => verdacht(i - 1) });
const blaetter = b => b.k ? b.k.flatMap(blaetter) : [b], tief = b => b.k ? 1 + Math.max(...b.k.map(tief)) : 0;
function baumBild(svg, b, { waehl = null, klick = null, stufen = 3, h = 40 } = {}) {
  const l = blaetter(b), add = neuBild(svg, 100 + stufen * 96 + h - 40), d = Math.min(160, 600 / l.length), ort3 = (k, t) => { k.y = 48 + t * 96; if (k.k) { k.k.forEach(c => ort3(c, t + 1)); k.x = (k.k[0].x + k.k[1].x) / 2; } }; l.forEach((k, i) => { k.x = 360 + (i - (l.length - 1) / 2) * d; }); ort3(b, 0);
  const kanten = k => k.k?.forEach(c => { add(linie([k.x, k.y], [c.x, c.y], { stroke: LEISE, "stroke-width": 5 })); kanten(c); }); kanten(b);
  const knoten = k => { const p = prim(k.n), g = add(el("g")), t = el("text", { x: k.x, y: k.y + 1, "text-anchor": "middle", "dominant-baseline": "middle" }, k.n); g.append(el("circle", { cx: k.x, cy: k.y, r: 38, fill: p ? "#2e7d46" : "var(--papier)", stroke: k === waehl ? ZZ : p ? "#1c5230" : KL, "stroke-width": k === waehl ? 8 : 4 }), gr(t, 40)); if (p) { t.style.fill = "#fff"; t.style.stroke = "none"; }
    if (klick && !p && !k.k) { g.setAttribute("class", "baum-knoten"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button"); g.setAttribute("aria-label", `factor ${k.n}`); g.onclick = () => klick(k); g.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); klick(k); } }; } k.k?.forEach(knoten); }; knoten(b);
  svg.setAttribute("role", klick ? "group" : "img"); name(svg, `Tree: ${b.n} is now ${l.map(k => k.n).join(" times ")}`); return add;
}
(() => {
  const svg = $("b-baum-1"), ziel = $("a-baum-1"), { box, aus, sag } = huelle(ziel, '<span class="nr"></span><span></span>', `<div class="zahlen baum-wahl"></div><div class="fuss-knoepfe">${HILFE}</div>`), hilf = box.querySelector(".fuss-knoepfe"), feld = box.querySelector(".baum-wahl"), [nr, frage] = box.querySelectorAll("p:first-child span"); let baum, akt, erste = null, runde = 1;
  feld.style.gridTemplateColumns = "repeat(2.1fr)";
  const zeige2 = () => { baumBild(svg, baum, { waehl: akt, klick: k => { akt = k; zeige2(); } }); frage.textContent = akt ? `How do you split ${akt.n}?` : ""; feld.replaceChildren(); hilf.hidden = !akt; if (!akt) return;
    const n = akt.n, paare = teilerVon(n).filter(t => t * t <= n).map(t => [t, n / t]); [...paare.slice(1), paare[0]].forEach(([a, b]) => { const k = document.createElement("button"); k.type = "button"; k.textContent = `${a} × ${b}`; feld.append(k); k.onclick = () => nimm(a, b, n); }); };
  const nimm = (a, b, n) => {
    if (a === 1) return sag(false, `1 × ${n} = ${n} is true. It just doesn’t help here, because you get ${n} again. Pick a multiplication without 1.`);
    if (n === 60 && runde === 2 && a === erste.k[0].n) return sag(false, "That’s how you started your first tree. Start a different way this time.");
    akt.k = [{ n: a }, { n: b }]; akt = blaetter(baum).find(k => !prim(k.n)) || null; aus.className = "antwort"; aus.innerHTML = ""; zeige2(); if (!akt) voll(); };
  const voll = () => { const l = blaetter(baum).map(k => k.n).join(" × ");
    if (runde === 1) { erste = baum; frage.textContent = "The first tree is finished."; aus.className = "antwort ok"; aus.innerHTML = `<p><strong>60 = ${l}</strong>. All the ends are prime numbers. Do you get something else if you start a different way?</p>`; const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = "Start a second tree"; b.onclick = () => { runde = 2; start(); inSicht(box); }; aus.append(b); return inSicht(aus); }
    box.classList.add("geloest"); frage.textContent = "Both trees are finished."; const l1 = blaetter(erste).map(k => k.n).join(" × "); sag(true, `Your first tree: ${l1}. Your second tree: ${l}. Written in order, both are <strong>60 = 2 × 2 × 3 × 5</strong>. The path doesn’t matter. You always get the same prime numbers. They are called the <strong>prime factors</strong>.`); geloest(ziel, aus);
    spiel(svg, 2400, t => { const add = baumBild(svg, baum, { stufen: 4 }), b = blaetter(baum), s = [...b].sort((x, y) => x.n - y.n); b.forEach(k => { const i = s.indexOf(k), u = weich(t, 500, 1300), [x, y] = misch([k.x, k.y], [360 + (i - 1.5) * 120, 430], u); if (u > 0) { const g = add(el("g")); g.append(el("circle", { cx: x, cy: y, r: 38, fill: "#2e7d46", stroke: "#1c5230", "stroke-width": 4 })); const q = gr(schrift([x, y + 1], k.n), 40); q.style.fill = "#fff"; q.style.stroke = "none"; g.append(q); if (i && u === 1) text(add, x - 60, y, "×", 50); } }); }); };
  hilf.firstChild.onclick = () => { const n = akt.n, a = teilerVon(n).find(t => t > 1 && !(n === 60 && runde === 2 && t === erste.k[0].n)); aus.className = "antwort hinweis"; aus.innerHTML = `<p>${n} ÷ ${a} = ${n / a}, no remainder. Tap “${a} × ${n / a}”.</p>`; inSicht(aus); };
  const start = () => { baum = { n: 60 }; akt = baum; nr.textContent = `Tree ${runde} of 2`; aus.className = "antwort"; aus.innerHTML = runde === 2 ? "<p>This time, start with a different multiplication.</p>" : ""; if (runde === 2) aus.className = "antwort hinweis"; zeige2(); };
  start();
})();
baumBild($("b-heft-baum"), { n: 84, k: [{ n: 2 }, { n: 42, k: [{ n: 2 }, { n: 21, k: [{ n: 3 }, { n: 7 }] }] }] });
$("heft-2").innerHTML = heftSchritte([["84 is even. Pull out a 2: 84 ÷ 2 = 42.", "84 = 2 × 42"], ["42 is even too. 42 ÷ 2 = 21.", "84 = 2 × 2 × 21"], ["21 is not even. Its digit sum is 3, so 3 works. 21 ÷ 3 = 7.", "84 = 2 × 2 × 3 × 7"], ["7 is a prime number. You are done. Do the check:", "2 × 2 × 3 × 7 = 4 × 3 × 7<br>= 12 × 7 = 84"]]);
const KEKS = "#b9742c", BONBON = "#e07aa5";
function ware(add, x, y, r, bonbon, u = 1) { if (bonbon) { const g = add(el("g", { opacity: u })); g.append(el("path", { d: `M${x - r * .5} ${y}l${-r * .6} ${-r * .5}v${r}zM${x + r * .5} ${y}l${r * .6} ${-r * .5}v${r}z`, fill: BONBON, stroke: RAND, "stroke-width": 1.5 }), el("circle", { cx: x, cy: y, r: r * .72, fill: BONBON, stroke: RAND, "stroke-width": 2 })); } else { perle(add, x, y, r, KEKS, u); for (const [a, b] of [[-.35, -.2], [.3, -.35], [.1, .4]]) add(el("circle", { cx: x + a * r, cy: y + b * r, r: r * .17, fill: "#4a2a12", opacity: u })); } }
function tuetenBild(n, a = 18, b = 24, t = 1e6) {
  const svg = $("b-tueten"), add = neuBild(svg, 330), W = 700 / n, ka = Math.floor(a / n), kb = Math.floor(b / n), ra = a % n, rb = b % n, c = Math.max(1, Math.floor((W - 24) / 34));
  reihe(n).forEach(k => { const x = 10 + k * W, m = Math.min(5, W * .06), innen = (x + W / 2); add(el("path", { d: `M${x + m} 34L${x + m + 3} 224H${x + W - m - 3}L${x + W - m} 34Z`, fill: "#e8d5ae", stroke: "#8a6a3e", "stroke-width": 3, "stroke-linejoin": "round" }));
    const lege = (anz, y0, bon, ab) => reihe(anz).forEach(i => { const z = Math.floor(i / c), inR = Math.min(c, anz - z * c), y = y0 + z * 28, u = weich(t, ab + k * 120 + i * 60, 450); ware(add, innen + (i % c - (inR - 1) / 2) * 34, y - 60 * (1 - u), 11, bon, u); }); lege(ka, 62, false, 200); lege(kb, 144, true, 700); });
  if (ra + rb) { text(add, 14, 284, "left over:", 34, "t-z", "start"); let x = 146; reihe(ra).forEach(() => { ware(add, x, 284, 12, false); x += 32; }); x += 14; reihe(rb).forEach(() => { ware(add, x, 284, 12, true); x += 36; }); } else text(add, 360, 284, t < 1e6 ? "in each bag: 3 cookies, 4 candies" : "nothing left over", 36, "t-z");
  name(svg, `${n} ${n === 1 ? "bag" : "bags"}, with ${ka} cookies and ${kb} candies in each. Left over: ${ra} cookies and ${rb} candies.`);
}
(() => {
  const ziel = $("a-tueten"), { box, aus, sag } = huelle(ziel, "Set the greatest number of bags with nothing left over.", `<div class="stufen"><button type="button" class="zahl" aria-label="one bag less">−</button><output></output><button type="button" class="zahl" aria-label="one bag more">+</button>${PRUEFEN}${HILFE}</div>`); let n = 4;
  const zu = () => box.classList.contains("geloest"), stell = v => { if (zu()) return; n = Math.min(Math.max(v, 1), 18); tuetenBild(n); box.querySelector("output").textContent = n; aus.className = "antwort"; aus.innerHTML = ""; }, [weniger, mehr] = box.querySelectorAll(".zahl"); weniger.onclick = () => stell(n - 1); mehr.onclick = () => stell(n + 1);
  hilfeKnopf(box.querySelector(".hilfe"), aus, ["18 cookies can be shared evenly among 1, 2, 3, 6, 9 or 18 bags. These are the factors of 18.", "24 candies can be shared evenly among 1, 2, 3, 4, 6, 8, 12 or 24 bags.", "Both lists have 1, 2, 3 and 6. The greatest of these is 6. Set 6 bags."]);
  box.querySelector(".haupt").onclick = () => { if (zu()) return; const a = 18 % n, b = 24 % n; if (a || b) return sag(false, `With ${n} bags, ${[a && `${a} ${a === 1 ? "cookie" : "cookies"}`, b && `${b} ${b === 1 ? "candy" : "candies"}`].filter(Boolean).join(" and ")} ${a + b === 1 ? "is" : "are"} left over.`); if (n < 6) return sag(false, `${n === 1 ? "1 bag works" : n + " bags work"}. But you can make even more bags.`);
    box.classList.add("geloest"); box.querySelector(".stufen").hidden = true; sag(true, "With 6 bags, each one has 3 cookies and 4 candies. 6 is a factor of 18 and a factor of 24, and no bigger number is both. That’s why 6 is called the <strong>greatest common factor</strong> of 18 and 24."); $("regel-t").hidden = false; geloest(ziel, aus); spiel($("b-tueten"), 2600, t => tuetenBild(6, 18, 24, Math.min(t, 1e5))); };
  stell(4);
})();
function busBild(a, b, treffer = 0) {
  const svg = $("b-busse"), add = neuBild(svg, 336), X = m => 50 + m * 12.6;
  const bus = (y, f) => { add(kasten(8, y - 50, 96, 40, { rx: 8, fill: f, stroke: RAND, "stroke-width": 3 })); reihe(3).forEach(i => add(kasten(17 + i * 27, y - 43, 21, 14, { fill: "#dff1fb" }))); for (const x of [30, 82]) add(el("circle", { cx: x, cy: y - 9, r: 9, fill: "#2b2b2b" })); };
  [[92, BLAU, 8, a, "every 8 min", "t-gross"], [212, ORANGE, 12, b, "every 12 min", "t-klein"]].forEach(([y, f, je, k, t, kl]) => { bus(y, f); text(add, 124, y - 30, t, 33, kl, "start"); add(linie([X(0), y + 14], [700, y + 14], { stroke: LEISE, "stroke-width": 4 })); reihe(k + 1).forEach(i => { const m = i * je; if (X(m) > 700) return; perle(add, X(m), y + 14, 11, treffer && m === 24 ? LILA : f); text(add, X(m), y + 46, m, 31, treffer && m === 24 ? "t-z" : ""); }); });
  text(add, 360, 306, treffer > .5 ? "after 24 minutes: both together" : "minutes after both left", 32, treffer > .5 ? "t-z" : ""); if (treffer) add(el("rect", { x: X(24) - 28, y: 86, width: 56, height: 192, rx: 14, fill: "none", stroke: ZZ, "stroke-width": 5, opacity: treffer }));
  name(svg, `Blue bus: leaves after ${reihe(a + 1).map(i => i * 8).join(", ")} minutes. Orange bus: after ${reihe(b + 1).map(i => i * 12).join(", ")} minutes.`);
}
(() => { let a = 0, b = 0; busBild(0, 0); const zeichne = () => { if (!$("a-busse").querySelector(".geloest")) busBild(a, b); }; $("bus-a").onclick = () => { a = Math.min(a + 1, 6); zeichne(); }; $("bus-b").onclick = () => { b = Math.min(b + 1, 4); zeichne(); }; })();
folge($("a-busse"), [{ frage: "After how many minutes do both buses leave at the same time again for the first time?", einheit: "minutes", wert: 24, ok: "The blue bus leaves after 8, 16, <strong>24</strong> minutes, the orange one after 12, <strong>24</strong>. 24 is a multiple of 8 and of 12, and it is the smallest one they share. That’s why it is called the <strong>least common multiple</strong>.",
  fehler: [[96, "8 × 12 = 96. Both buses leave then too, but not for the first time. It happens sooner."], [48, "Both leave together then, but not for the first time."], [4, "4 is the greatest common factor. After 4 minutes, no bus has left yet."], [20, "You worked out 8 + 12. After 20 minutes, neither bus leaves."], [0, "At 0, both have just left. We want the next time."], [16, "After 16 minutes, only the blue bus leaves."], [12, "After 12 minutes, only the orange bus leaves."], [8, "After 8 minutes, only the blue bus leaves."]],
  sonst: "Write down both lists: 8, 16, … and 12, 24, … Which number shows up first in both?", hilfen: ["Blue bus: 8, 16, 24, 32.", "Orange bus: 12, 24, 36.", "24 is the first number in both lists."] }],
  { zeig: i => { if (!i) return; $("bus-knoepfe").hidden = true; $("regel-b").hidden = false; spiel($("b-busse"), 3200, t => busBild(Math.min(Math.floor(t / 550), 3), Math.min(Math.floor(t / 800), 2), weich(t, 2100, 500))); } });
(() => {
  const svg = $("b-heft-ggt"), add = neuBild(svg, 262), zeile = (y, l, gem, x0, d) => l.forEach((n, i) => { const x = x0 + i * d; text(add, x, y, n, 36, gem.includes(n) ? "t-z" : ""); if (n === gem[gem.length - 1]) add(el("circle", { cx: x, cy: y - 1, r: 27, fill: "none", stroke: ZZ, "stroke-width": 4 })); });
  const Z = [[34, "Factors of 12", teilerVon(12), [1, 2, 4], 70], [92, "Factors of 20", teilerVon(20), [1, 2, 4], 70], [166, "Multiples of 12", [12, 24, 36, 48, 60], [60], 86], [224, "Multiples of 20", [20, 40, 60], [60], 100]]; Z.forEach(([y, t, l, g, d]) => { text(add, 16, y, t, 36, "", "start"); zeile(y, l, g, 324, d); }); add(linie([16, 129], [704, 129], { stroke: "var(--linie)", "stroke-width": 3 })); name(svg, "Factors of 12: 1, 2, 3, 4, 6, 12. Factors of 20: 1, 2, 4, 5, 10, 20. Greatest common factor: 4. Multiples of 12: 12, 24, 36, 48, 60. Multiples of 20: 20, 40, 60. Least common multiple: 60.");
  $("heft-3").innerHTML = "<p><strong>Greatest common factor</strong></p>" + heftSchritte([["List all the factors of both numbers.", "12: {1, 2, 3, 4, 6, 12}<br>20: {1, 2, 4, 5, 10, 20}"], ["Both lists have 1, 2 and 4. Take the greatest one.", "GCF(12, 20) = 4"]]) + "<p><strong>Least common multiple</strong></p>" + heftSchritte([["List the multiples of both numbers until one shows up in both.", "12, 24, 36, 48, 60<br>20, 40, 60"], ["60 is the first number in both lists. 60 = 5 × 12 and 60 = 3 × 20.", "LCM(12, 20) = 60"]]);
})();
function geschichte(i) {
  const svg = $("b-unterscheiden"), add = neuBild(svg, 290);
  if (i === 0) { [[30, 90, BLAU], [45, 190, ORANGE]].forEach(([l, y, f]) => { add(linie([30, y], [30 + l * 14.4, y], { stroke: f, "stroke-width": 14 })); text(add, 30 + l * 7.2, y - 36, `${l} cm`, 38); }); text(add, 360, 256, "all pieces the same length", 36, "t-z"); return name(svg, "Two strings: 30 centimeters and 45 centimeters long."); }
  if (i === 1) { [[200, "#c93b34", "every 6 s"], [520, "#3f9a4a", "every 10 s"]].forEach(([x, f, t]) => { add(kasten(x - 26, 150, 52, 40, { fill: "#8b8f94", stroke: RAND, "stroke-width": 3 })); add(el("path", { d: `M${x - 44} 150V96a44 44 0 0 1 88 0V150Z`, fill: f, stroke: RAND, "stroke-width": 4 })); text(add, x, 234, t, 38); }); return name(svg, "A red light blinks every 6 seconds, a green one every 10 seconds."); }
  if (i === 2) { const m = 1.25; add(kasten(150, 26, 240 * m, 160 * m, { fill: "#cfe3ea", stroke: RAND, "stroke-width": 5 })); add(kasten(550, 90, 60, 60, { fill: "#8fc0cf", stroke: RAND, "stroke-width": 4 })); text(add, 580, 186, "? cm", 36, "t-z"); text(add, 300, 260, "240 cm", 36); text(add, 76, 126, "160 cm", 36); return name(svg, "A wall, 240 centimeters wide and 160 centimeters high. Next to it is a square tile, and we want its size."); }
  const b = 236, m = 14, T = i === 5 ? [3, 2] : [1, 1]; add(linie([60, b + 2], [660, b + 2], { stroke: LEISE, "stroke-width": 4 })); [[190, 4, BLAU, T[0]], [450, 6, ORANGE, T[1]]].forEach(([x, h, f, k]) => { reihe(k).forEach(j => add(kasten(x - 60, b - (j + 1) * h * m, 120, h * m, { fill: f, stroke: RAND, "stroke-width": 4 }))); text(add, x + (x < 300 ? -70 : 70), b - h * m / 2, `${h} cm`, 34, "", x < 300 ? "end" : "start"); });
  if (i === 5) { add(linie([120, b - 12 * m], [520, b - 12 * m], { stroke: ZZ, "stroke-width": 4, "stroke-dasharray": "10 8" })); text(add, 320, b - 12 * m - 30, "12 cm", 38, "t-z"); } else text(add, 360, 60, "Towers equally tall: ? cm", 36, "t-z"); name(svg, i === 5 ? "3 blue and 2 orange blocks: both towers are 12 centimeters tall." : "One blue block, 4 centimeters tall, and one orange block, 6 centimeters tall.");
}
folge($("a-unterscheiden"), [
  { frage: "Do you need the GCF or the LCM here?", bau: (z, s) => sortiere(z, { ...s, lang: true, arten: [["g", "GCF"], ["k", "LCM"]], beiKarte: i => geschichte(Math.min(i, 3)), tipp: "Is something being cut into equal parts? Or does something repeat until both line up again?", ok: "", karten: [
    { t: "One string is 30 cm long, another is 45 cm. You cut both of them, with nothing left over. All the pieces from both strings should be the same length, and as long as possible.", art: "g", ok: "You are splitting something up. The length must be a factor of 30 and of 45.", sonst: "You are cutting something up. A piece can’t be longer than the shorter string. An LCM would be at least 45." },
    { t: "A red light blinks every 6 seconds, a green one every 10 seconds. Both just blinked together. When will they blink together again?", art: "k", ok: "Both repeat until they line up again.", sonst: "Nothing is being split up here. Both lights keep blinking. It takes at least 10 seconds." },
    { t: "A wall is 240 cm wide and 160 cm high. It gets square tiles, all the same size. No tile is cut. The tiles should be as big as possible.", art: "g", ok: "The wall is being split up. The tile has to fit into the width and into the height.", sonst: "The tiles have to fit on the wall. So they can’t be bigger than 160 cm." },
    { t: "You are building two towers. The blue one has blocks that are 4 cm tall. The orange one has blocks that are 6 cm tall. When are both towers the same height for the first time?", art: "k", ok: "Block on block until both are the same height.", sonst: "The towers grow. Both are taller than a single block." }] }), ok: "This is an LCM problem: block on block until both are the same height." },
  { frage: "The blue tower has 4 cm blocks, the orange one has 6 cm blocks. At what height are the two towers equally tall for the first time?", einheit: "cm", wert: 12, ok: "12 = 3 × 4 and 12 = 2 × 6. So LCM(4, 6) = 12.", fehler: [[24, "At 24 cm they are the same height too. But it happens sooner."], [2, "2 is the GCF. No tower can be that short, because one block is already 4 cm tall."], [10, "You worked out 4 + 6. You don’t land on 10 when you count by 4s."]], sonst: "Count by 4s and by 6s: Which number shows up first in both lists?", hilfen: ["Blue: 4, 8, 12, 16. Orange: 6, 12, 18.", "12 is the first number in both lists."] }],
  { zeig: i => { if (i === 1) geschichte(3); if (i === 2) { $("regel-u").hidden = false; geschichte(5); } } });
function streifen(t) {
  const svg = $("b-kuerzen"), add = neuBild(svg, 210), x = 24, B = 672, u = t < 0 ? 0 : weich(t, 500, 900), st = { stroke: RAND };
  add(kasten(x, 40, B, 80, { fill: "#fff" })); add(kasten(x, 40, B * 2 / 3, 80, { fill: ORANGE, opacity: .85 })); reihe(41).forEach(i => { const k = (i + 1) % 14 === 0; add(linie([x + (i + 1) * 16, 40], [x + (i + 1) * 16, 120], { ...st, "stroke-width": k ? 1.6 + 3 * u : 1.6, opacity: k ? 1 : 1 - u })); }); add(kasten(x, 40, B, 80, { fill: "none", ...st, "stroke-width": 5 }));
  text(add, 360, 166, u < .5 ? "28 of 42 equal parts" : "2 of 3 equal parts", 36, u < .5 ? "" : "t-z"); name(svg, t < 0 ? "A strip made of 42 equal parts, 28 are orange." : "The same strip made of 3 equal parts, 2 are orange.");
}
const B2 = (a, b) => bruch(a, b);
folge($("a-kuerzen"), [
  { frage: "What is the greatest common factor (GCF) of 28 and 42?", wert: 14, ok: "28 = 2 × 14 and 42 = 3 × 14.", fehler: [[7, "7 is a factor of both. But there is a greater common factor."], [2, "2 is a factor of both. But there is a greater common factor."], [84, "84 is the LCM. To simplify, you need a number that fits into both."], [28, "28 doesn’t fit into 42 without a remainder."]], sonst: "Factors of 28: 1, 2, 4, 7, 14, 28. Which of them also fit into 42?", hilfen: ["Factors of 28: 1, 2, 4, 7, 14, 28.", "Start with the greatest one: 42 ÷ 28 has a remainder. 42 ÷ 14 = 3. So 14."] },
  { frage: `In ${B2(28, 42)}, divide the top and bottom by 14. What is the new numerator?`, wert: 2, ok: "28 ÷ 14 = 2.", fehler: [[14, "You cut it in half. Divide by 14."], [3, "That is the denominator. The numerator is on top."]], sonst: "Work out 28 ÷ 14.", hilfen: ["The numerator is on top: 28.", "28 ÷ 14 = 2."] },
  { frage: "And what is the new denominator?", wert: 3, ok: `42 ÷ 14 = 3. So ${B2(28, 42)} = ${B2(2, 3)}. You can also divide twice: first by 2, then by 7. With the GCF, once is enough.`, fehler: [[21, "You cut it in half. Divide by 14."], [2, "That is the numerator. The denominator is on the bottom."]], sonst: "Work out 42 ÷ 14.", hilfen: ["The denominator is on the bottom: 42.", "42 ÷ 14 = 3."] }],
  { zeig: i => i === 3 ? spiel($("b-kuerzen"), 1700, streifen) : streifen(-1) });
const SU = $("b-ueben");
const zeilenBild = l => { const add = neuBild(SU, 24 + l.length * 64); l.forEach(([t, kl = ""], i) => { const b = t.length * 21; if (Array.isArray(t)) t.forEach((z, j) => text(add, 105 + j * 170, 44 + i * 64, z, 42, kl)); else text(add, 360, 44 + i * 64, t, b > 680 ? 38 * 680 / b * 1.0 : 40, kl); }); };
const ARTEN = {
  teiler() { const n = wuerfel([18, 20, 30, 32, 40, 42, 44, 45, 50]), l = teilerVon(n), k = zw(1, l.length / 2 - 1), a = l[k], b = n / a, zeigA = Math.random() < .5, weg = zeigA ? b : a, bek = n / weg, m = l.length;
    return { was: `The list shows all the factors of ${n}, in order. One is missing.`, zeig: i => zeilenBild([[`Factors of ${n}:`], [l.map(t => t === weg && !i ? "?" : t).join(",  "), i ? "t-z" : ""]]), schritte: [{ frage: `Which factor of ${n} is missing?`, wert: weg, ok: `${Math.min(a, b)} × ${Math.max(a, b)} = ${n}.`, sonst: v => v > 0 && Number.isInteger(v) && n % v === 0 ? `${v} is a factor, but it is already in the list.` : Number.isInteger(v) && v > 0 && v < n ? `${n} ÷ ${v} = ${Math.floor(n / v)} R ${n % v}. That is not a factor.` : !Number.isInteger(v) || v < 1 ? "A factor is a whole number, 1 or greater." : "A factor is never greater than the number itself.", fehler: [], hilfen: ["Factors come in pairs. Find the partner of each factor.", `${bek} has no partner: ${bek} × ? = ${n}.`, `${n} ÷ ${bek} = ${weg}.`] }] }; },
  rueck() { const f = wuerfel([[2, 3, 7], [2, 2, 5], [3, 3, 5], [2, 5, 7], [2, 3, 11], [2, 2, 2, 3], [3, 5, 5], [2, 3, 3, 5], [2, 2, 7]]), n = f.reduce((a, b) => a * b), s = f.reduce((a, b) => a + b), t = f.join(" × ");
    return { was: "Backwards: A number was broken into prime factors.", zeig: i => zeilenBild([[`${i ? n : "?"} = ${t}`, "t-z"]]), schritte: [{ frage: "Which number was it?", wert: n, ok: `${t} = ${n}.`, fehler: [[s, "You added. There are times signs between the numbers."]], sonst: "Multiply all the numbers, one after another.", hilfen: [`${f[0]} × ${f[1]} = ${f[0] * f[1]}.`, `Then keep going: ${f[0] * f[1]} × ${f.slice(2).join(" × ")} = ${n}.`] }] }; },
  ggt() { const g = zw(3, 9), [a, b] = wuerfel([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), x = g * a, y = g * b, [d1, d2, w1, w2] = wuerfel([["apples", "pears", "baskets", "baskets"], ["red beads", "blue beads", "boxes", "boxes"], ["pencils", "notebooks", "folders", "folders"]]);
    if (x === 18 && y === 24 || x === 12 && y === 20) return ARTEN.ggt();
    return { was: `You have ${x} ${d1} and ${y} ${d2}. You are packing ${w1}. They should all have exactly the same things in them, and nothing may be left over.`, zeig: i => zeilenBild(i ? [[`Factors of ${x}: ${teilerVon(x).join(", ")}`], [`Factors of ${y}: ${teilerVon(y).join(", ")}`], [`GCF(${x}, ${y}) = ${g}`, "t-z"]] : [[`${x} ${d1}`, "t-gross"], [`${y} ${d2}`, "t-klein"], [`How many ${w1}?`, "t-z"]]), schritte: [{ frage: `What is the greatest number of ${w1} you can pack?`, einheit: w1, wert: g, ok: `GCF(${x}, ${y}) = ${g}. Each one gets ${a} ${d1} and ${b} ${d2}.`, fehler: [[kgv(x, y), "That is the LCM. For splitting things up, you need the GCF."], [a, `That is the number of ${d1} in each one. The question is how many ${w1} there are.`], [b, `That is the number of ${d2} in each one. The question is how many ${w1} there are.`]], sonst: v => v > 0 && x % v === 0 && y % v === 0 ? `${v} works. But you can make even more.` : "The number must be a factor of both.", hilfen: [`Factors of ${x}: ${teilerVon(x).join(", ")}.`, `Factors of ${y}: ${teilerVon(y).join(", ")}.`, `The greatest number in both lists is ${g}.`] }] }; },
  kgv() { let a, b; do { a = zw(4, 10); b = a + zw(1, 6); } while (b > 12 || b % a === 0 || (a === 8 && b === 12) || (a === 4 && b === 6)); const k = kgv(a, b), [t1, t2] = wuerfel([["A red light blinks", "a blue one"], ["The bus leaves", "the train"], ["A frog croaks", "another one"]]), e = t1.startsWith("The bus") ? "minutes" : "seconds", v = n => reihe(k / n).map(i => (i + 1) * n);
    const kurz = l => l.length > 7 ? [...l.slice(0, 5), "…", ...l.slice(-1)] : l; return { was: `${t1} every ${a} ${e}, ${t2} every ${b} ${e}. Both just happened at the same time.`, zeig: i => zeilenBild(i ? [[kurz(v(a)).join(", "), "t-gross"], [kurz(v(b)).join(", "), "t-klein"], [`LCM(${a}, ${b}) = ${k}`, "t-z"]] : [[`every ${a} ${e}`, "t-gross"], [`every ${b} ${e}`, "t-klein"], ["When together again?", "t-z"]]), schritte: [{ frage: `After how many ${e} does it happen at the same time again for the first time?`, einheit: e, wert: k, ok: `${k} = ${k / a} × ${a} and ${k} = ${k / b} × ${b}.`, fehler: [[a * b, "It works there too. But it happens sooner."], [ggt(a, b), "That is the GCF. Nothing has happened yet that early."], [a + b, "You added. Look for a number that is in both lists."]], sonst: w => w > 0 && w % a === 0 && w % b === 0 ? "It works there too. But it happens sooner." : "Look for the first number that is in both lists.", hilfen: [`Count by ${b}s: ${v(b).slice(0, 3).join(", ")} …`, `Each time, check if ${a} fits into it.`, `It works at ${k}: ${k / a} × ${a} = ${k}.`] }] }; },
  regel() { const d = wuerfel([3, 4, 9]), ja = zw(12, 90) * d + (d === 4 ? 100 : 0), l = [ja]; while (l.length < 4) { const n = zw(101, 899); if (n % d && !l.includes(n)) l.push(n); } l.sort((a, b) => a - b); const wie = n => d === 4 ? `The last two digits of ${n} are ${String(n).slice(-2)}. Dividing by 4 leaves a remainder.` : `The digit sum of ${n} is ${Q(n)}. Dividing by ${d} leaves a remainder.`;
    return { was: `Only one of the four numbers is divisible by ${d}.`, zeig: i => zeilenBild([[l], [i ? `${ja} = ${ja / d} × ${d}` : `Which one is divisible by ${d}?`, "t-z"]]), schritte: [{ frage: `Which one is divisible by ${d}? Type the number.`, wert: ja, ok: d === 4 ? `${+String(ja).slice(-2)} is divisible by 4, so ${ja} is too.` : `Digit sum: ${Q(ja)}. That is divisible by ${d}.`, fehler: l.filter(n => n !== ja).map(n => [n, wie(n)]), sonst: "Type one of the four numbers.", hilfen: [d === 4 ? "For each number, look only at the last two digits." : "Work out the digit sum of each number.", `It works for ${ja}.`] }] }; },
  prim() { const p = wuerfel([41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83]), l = [p], alle = [33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93]; while (l.length < 4) { const n = wuerfel(alle); if (!l.includes(n)) l.push(n); } l.sort((a, b) => a - b);
    return { was: "Only one of the four numbers is a prime number.", zeig: i => zeilenBild([[l], [i ? `${p} is a prime number` : "Which one is a prime number?", "t-z"]]), schritte: [{ frage: "Which one is the prime number? Type it.", wert: p, ok: `You can’t divide ${p} by 2, 3, 5 or 7, and 11 × 11 is already more than ${p}.`, fehler: l.filter(n => n !== p).map(n => [n, `${n} = ${faktoren(n)[0]} × ${n / faktoren(n)[0]}. That is not a prime number.`]), sonst: "Type one of the four numbers.", hilfen: ["For each number, try 3 (digit sum) and 7.", l.filter(n => n !== p).map(n => `${n} = ${faktoren(n)[0]} × ${n / faktoren(n)[0]}`).join(", ") + `. That leaves ${p}.`] }] }; },
  faktor() { const n = wuerfel([36, 48, 54, 66, 70, 72, 78, 90, 100, 120, 126, 132]), f = faktoren(n), i0 = zw(0, f.length - 1), x = f[i0], r = f.filter((_, i) => i !== i0), pr = r.reduce((a, b) => a * b), mit = w => f.map((v, i) => i === i0 ? w : v).join(" × ");
    return { was: `${n} is broken into prime factors. One is missing.`, zeig: i => zeilenBild([[`${n} = ${mit(i ? x : "?")}`, "t-z"]]), schritte: [{ frage: "Which prime number is missing?", wert: x, ok: `${mit(x)} = ${n}.`, fehler: [[n - r.reduce((a, b) => a + b), "There are times signs between the numbers, not plus signs."], [pr, `${pr} is what you get from the numbers that are already there. What is still missing to get ${n}?`]], sonst: "First multiply the numbers that are already there.", hilfen: [`${r.join(" × ")} = ${pr}.`, `${pr} × ? = ${n}. ${n} ÷ ${pr} = ${x}.`] }] }; },
  kuerz() { const g = wuerfel([4, 6, 8, 9, 12, 15]), [a, b] = wuerfel([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6]]), x = a * g, y = b * g;
    if (x === 28) return ARTEN.kuerz(); return { was: `Simplify ${x}/${y} as far as you can.`, zeig: i => { const add = neuBild(SU, 150), br = (c, o, u, kl) => { text(add, c, 42, o, 42, kl); add(linie([c - 36, 74], [c + 36, 74], { stroke: "var(--text)", "stroke-width": 4 })); text(add, c, 110, u, 42, kl); }; br(250, x, y, ""); text(add, 360, 74, "=", 42); br(470, i ? a : "?", i > 1 ? b : "?", "t-z"); }, schritte: [
      { frage: `What is the GCF of ${x} and ${y}?`, wert: g, ok: `${x} = ${a} × ${g} and ${y} = ${b} × ${g}.`, fehler: [[kgv(x, y), "That is the LCM. To simplify, you need the GCF."], [y - x, g === y - x ? "" : `${y - x} is the difference. It doesn’t fit into both numbers.`]], sonst: v => v > 0 && x % v === 0 && y % v === 0 ? `${v} is a factor of both. But there is a greater number.` : "The number has to divide both with no remainder.", hilfen: [`Factors of ${x}: ${teilerVon(x).join(", ")}.`, `The greatest of these that also fits into ${y} is ${g}.`] },
      { frage: `Divide the top and bottom by ${g}. What is the new denominator, the number on the bottom?`, wert: b, ok: `${x}/${y} = ${a}/${b}.`, fehler: [[a, "That is the numerator. The denominator is on the bottom."]], sonst: `Work out ${y} ÷ ${g}.`, hilfen: [`${y} ÷ ${g} = ${b}.`] }] }; },
  rest() { const k = zw(4, 9), v = zw(4, 8), r = zw(1, k - 1), n = k * v + r; if (n === 34 && k === 5 || n === 22 && k === 4 || r === v) return ARTEN.rest();
    return { was: `${n} marbles go into rows of ${k}. Only the last row is not full.`, zeig: i => { if (!i) return zeilenBild([[`${n} marbles, ${k} per row`], ["left over: ?", "t-z"]]); const c = 40, add = neuBild(SU, 40 + (v + 1) * c); reihe(n).forEach(j => perle(add, 60 + (j % k) * c, 30 + Math.floor(j / k) * c, 15, j < k * v ? (Math.floor(j / k) % 2 ? ORANGE : BLAU) : LILA)); text(add, 560, 60, `${v} × ${k} = ${k * v}`, 36); text(add, 560, 120, `${r} left over`, 38, "t-z"); }, schritte: [{ frage: "How many marbles are in the last row?", einheit: "marbles", wert: r, ok: `${n} ÷ ${k} = ${v} R ${r}. So ${k} is not a factor of ${n}.`, fehler: [[v, `That is how many full rows there are. What is left over?`], [k - r, "That is how many are missing from the last row. The question is how many are in it."]], sonst: `Count by ${k}s until just before ${n}.`, hilfen: [`${v} × ${k} = ${k * v}.`, `${n} − ${k * v} = ${r}.`] }] }; }
};
const PLAN = ["teiler", "rueck", "ggt", "regel", "kgv", "prim", "kuerz", "faktor", "rest"];
const heikel = a => a.schritte.some(s => (s.fehler || []).some(([w]) => nahe(w, s.wert, 1e-6)));
const wuerfle = art => { let a; do a = ARTEN[art](); while (heikel(a)); return a; };
let richtig = 0, nr = 0, akt = null, soll = 0;
function ueben() {
  let a; do a = wuerfle(PLAN[nr] || wuerfel(PLAN)); while (akt && a.was === akt.was && a.schritte[0].wert === akt.schritte[0].wert); akt = a; nr++; still(SU); $("ueb-neu").classList.remove("haupt"); $("ueb-gegeben").textContent = a.was;
  const n = a.schritte.length, alt = $("a-ueben"); alt.replaceWith(alt.cloneNode(false)); folge($("a-ueben"), a.schritte, { offen: true, zeig: i => { if (i < n) soll = a.schritte[i].wert; a.zeig(n > 1 ? i : i ? 1 : 0); name(SU, "Picture for the problem: " + [...SU.querySelectorAll("text")].map(t => t.textContent).join("; ")); }, dann: verraten => {
    if (verraten) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => soll;
function saele(svg, t) {
  const add = neuBild(svg, 300), v = t < 0 ? 0 : weich(t, 1500, 400); text(add, 360, 34, "130 chairs", 42);
  reihe(4).forEach(k => { const x = 14 + k * 176, u = t < 0 ? 0 : weich(t, 200 + k * 250, 350); add(kasten(x, 72, 164, 130, { rx: 6, fill: "#f0dfc0", stroke: RAND, "stroke-width": 4 })); const e = text(add, x + 82, 106, `Hall ${k + 1}`, 32), w = text(add, x + 82, 164, u > .5 ? "32" : "?", 46); for (const q of [e, w]) { q.style.fill = "#24221f"; q.style.stroke = "none"; } });
  if (v) { sicht(text(add, 370, 262, "2 chairs left over", 40, "t-z"), v); for (const x of [120, 172]) add(sicht(el("path", { d: `M${x} 284V258H${x + 22}V284M${x + 22} 258V232`, fill: "none", stroke: LILA, "stroke-width": 5, "stroke-linecap": "round" }), v)); } else if (svg.id === "b-erwisch-2") text(add, 360, 262, "left over: ?", 40, "t-z");
  name(svg, t < 0 ? "130 chairs should go into 4 halls." : "There are 32 chairs in each of the 4 halls. 2 chairs are left over.");
}
saele($("b-erwisch-1"), -1);
erwisch([["It only works if 4 is a factor of 130.", "This line is right. With 4 halls, 130 has to be divisible by 4."], ["The digit sum of 130 is 1 + 3 + 0 = 4.", "This line is right. He added the digits correctly."], ["The digit sum 4 is divisible by 4. So 130 is divisible by 4, too.", null], ["No chair is left over.", "That is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "For 4, you look at the last two digits. 30 is not divisible by 4. So 130 is not divisible by 4 either.", 4: "Some chairs are left over." }, tipp: "For which divisors can you use the digit sum?", ok: "The digit sum only helps with 3 and 9. For 4, you look at the last two digits, here 30. And you don’t land on 30 when you count by 4s." });
folge($("a-erwisch-2"), [{ frage: "How many chairs are left over?", einheit: "chairs", wert: 2, ok: "The hundred divides evenly by 4. 30 ÷ 4 = 7 R 2. Each hall gets 32 chairs, and 2 are left over.", fehler: [[0, "That’s what the professor says. Divide 30 by 4: Is there a remainder?"], [32, "That is how many chairs go into each hall. How many are left over?"], [32.5, "There are no half chairs. 32 chairs go into each hall. How many are left over?"], [30, "The hundred divides evenly, that’s right. But you can still share out 30 chairs."], [6, "Every hall can still get one more chair."], [7, "7 fours fit into 30. So how many chairs are left?"]], sonst: "The hundred divides evenly by 4. Now look only at the 30.", hilfen: ["100 ÷ 4 = 25, so nothing is left over. 30 chairs are left.", "7 × 4 = 28.", "30 − 28 = 2."] }],
  { zeig: i => i ? spiel($("b-erwisch-2"), 2200, t => saele($("b-erwisch-2"), t)) : saele($("b-erwisch-2"), -1) });
const zeitlauf = alt => (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
function endeFrage(i) {
  const svg = $("b-ende"), add = neuBild(svg, 250);
  if (i === 0) { reihe(13).forEach(k => ei(add, 36 + k * 54, 110, 19)); text(add, 360, 196, "13 eggs", 36); return name(svg, "13 eggs in a row."); }
  text(add, 310, 50, "2 equal rows, ? each", 38, "t-z"); reihe(12).forEach(k => ei(add, 34 + k * 50, 130, 18)); ei(add, 666, 130, 18, { rest: true }); text(add, 310, 206, "12 eggs", 36); text(add, 660, 206, "1 aside", 34, "t-z"); name(svg, "12 eggs in a row, and one egg next to them. The 12 should make 2 equal rows.");
}
const HENNE = `<path d="M22-20q16-12 14-20q-16 2-22 12z" fill="#e9e2d2"/><ellipse cx="4" cy="-13" rx="22" ry="15" fill="#fff"/><circle cx="-17" cy="-29" r="10" fill="#fff"/><path d="M-24-39q3-8 7-1q4-7 7 2z" fill="#d6402b" stroke="none"/><path d="M-27-30l-10 4l10 3z" fill="#e8930c" stroke="none"/><circle cx="-20" cy="-31" r="2" fill="#222" stroke="none"/>`;
const NEST = [600, 262], TISCH = 268;
function stall(svg, { eier = [], zu = 0, hoch = 0, prof = null }) {
  svg.setAttribute("viewBox", "0 0 720 420"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e);
  add(kasten(0, 0, 720, 420, { fill: "#d9b585" })); for (const i of reihe(6)) add(linie([0, 52 + i * 52], [720, 52 + i * 52], { stroke: "#c39a66", "stroke-width": 3 })); add(kasten(0, 330, 720, 90, { fill: "#c9a468" }));
  if (prof) { svg.closest(".seite")?.querySelector(".blase:not([hidden])")?.style.setProperty("--sp", prof.x / 7.2 + "%"); const g = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${prof.x} 384) scale(-1.5 1.5)` })); g.innerHTML = profBild(prof.wie || "steht"); }
  for (const x of [196, 474]) add(kasten(x, TISCH, 18, 116, { fill: "#6b4023", stroke: RAND, "stroke-width": 3 })); add(kasten(176, TISCH, 334, 18, { rx: 4, fill: "#8a5630", stroke: RAND, "stroke-width": 4 }));
  add(kasten(526, TISCH, 160, 116, { rx: 4, fill: "#9a683c", stroke: RAND, "stroke-width": 4 })); for (const y of [306, 344]) add(linie([528, y], [684, y], { stroke: RAND, "stroke-width": 3 }));
  const h = add(el("g", { transform: `translate(${NEST[0] + 4} ${NEST[1] - 24 - hoch}) scale(2)`, stroke: "#8b8272", "stroke-width": 1.6, "stroke-linejoin": "round" })); h.innerHTML = HENNE;
  const eierDavor = eier.filter(e => !e[3]); for (const [x, y] of eier.filter(e => e[3])) ei(add, x, y, 16);
  add(el("path", { d: `M534 236Q606 258 678 236L664 ${TISCH}H548Z`, fill: "#e8c14f", stroke: RAND, "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: "M552 250l18 10M590 254l16 9M626 262l18-9M650 252l10 7", fill: "none", stroke: "#a67f1e", "stroke-width": 4, "stroke-linecap": "round" }));
  schachtel(add, SX, SY, 2, 6, FA); for (const [x, y, rest] of eierDavor) ei(add, x, y, 14, { rest });
  if (zu) { add(kasten(SX - 8, SY - 8, 6 * FA + 16, (2 * FA + 16) * zu, { rx: 10, fill: PAPPE, stroke: RAND, "stroke-width": 4 })); if (zu === 1) { const e = text(add, SX + 3 * FA, SY + FA + 2, "2 × 6 = 12", 40); e.style.fill = "#24221f"; e.style.stroke = "none"; } }
}
const SX = 198, SY = 174, FA = 42;
async function szeneEnde2() {
  const svg = $("b-ende"), blase = $("blase-ende"), nr = (laeufe.get(svg) || 0) + 1; laeufe.set(svg, nr); const alt = () => laeufe.get(svg) !== nr || !svg.getBoundingClientRect().height, zeit = zeitlauf(alt), sag = t => { blase.textContent = "Professor Thumb: " + t; blase.hidden = !profAn; }, P = wie => profAn ? { x: 96, wie } : null;
  svg.closest(".rahmen").classList.add("klebt"); name(svg, "12 eggs are in a closed carton, 2 rows of 6. The thirteenth egg is back in the nest under the hen.");
  const START = reihe(12).map(i => [212 + i % 6 * 30 + (i > 5 ? 14 : 0), i > 5 ? 118 : 148]), drin = reihe(12).map(i => fachOrt(i, SX, SY, 6, FA)), L = [490, 250], freut = ["steht", { gesicht: "stolz" }], zeigt = ["steht", { arm: [70, 80], gesicht: "stolz" }];
  if (!ruhig) {
    const reihen = u => reihe(12).map(i => { const v = weich(u * 1900, i * 110, 600), p = misch(START[i], drin[i], v); return [p[0], p[1]]; });
    stall(svg, { eier: [...reihen(0), [...L, true]], prof: P() }); await warte(500); if (alt()) return;
    await zeit(1900, u => stall(svg, { eier: [...reihen(u), [...L, true]], prof: P(zeigt) })); if (alt()) return; await warte(400); if (alt()) return;
    await zeit(400, u => stall(svg, { eier: [...drin, [...L, true]], zu: Math.max(u, .02), prof: P(freut) })); if (alt()) return; await warte(700); if (alt()) return;
    await zeit(900, u => { const v = weich(u * 900, 100, 700), p = misch(L, [562, 226], v); stall(svg, { eier: [...drin, [p[0], p[1] - 60 * Math.sin(Math.PI * v), v < .5, v > .7]], zu: 1, hoch: 26 * Math.sin(Math.PI * Math.min(u * 1.05, 1)), prof: P(freut) }); }); if (alt()) return;
  }
  sag("“Twelve go in the carton. The hen gets number thirteen back.”"); stall(svg, { zu: 1, prof: P(freut) });
}
folge($("a-ende"), [
  { frage: "Why can’t 13 eggs be put into several equal rows with at least 2 eggs in each?", antworten: [["Because 13 is a prime number", true, "The only factors of 13 are 1 and 13. So you can only make 1 row of 13 eggs, or 13 rows of 1 egg."], ["Because 13 is odd", false, "15 is odd too, and 3 rows of 5 work. The reason is something else."], ["Because 13 is too big", false, "24 is bigger, and 4 rows of 6 work."]] },
  { frage: "He puts one egg aside. The others go into 2 equal rows. How many eggs go into each row?", einheit: "eggs", wert: 6, ok: "13 − 1 = 12, and 12 ÷ 2 = 6. Nothing is left over.", fehler: [[6.5, "That would be 13 ÷ 2. But one egg is set aside."], [12, "There are 12 eggs altogether. They go into 2 rows."], [7, "2 × 7 = 14. He doesn’t have that many eggs."], [24, "You multiplied. The 12 eggs are shared between 2 rows."]], sonst: "How many eggs are still there? Share them between 2 rows.", hilfen: ["13 − 1 = 12 eggs.", "12 ÷ 2 = 6."] }],
  { zeig: i => { $("ende-titel").textContent = i ? "How long will each row be?" : "Why didn’t it work with 13 eggs?"; if (i < 2) return endeFrage(i); $("schluss").hidden = false; szeneEnde2(); } });
nachAntwort("a-prim-1", { gesicht: "stolz", satz: "“It was 13’s fault. I knew it.”" });
nachAntwort("a-busse", { gesicht: "verlegen", satz: "“I’ve been waiting for both of them for 23 minutes.”" });
nachAntwort("a-erwisch-2", { gesicht: "verlegen", seite: "links", satz: "“Two chairs are still in the hallway. I’m sitting on one.”" });
starten();

/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const W6 = () => 1 + Math.floor(Math.random() * 6), mal = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const br = (o, u) => bruch(o, u), KL = "var(--klein)", GR = "var(--gross)", ZF = "var(--z)", TX = "var(--text)", PA = "var(--papier)";
const malen = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (p, t, kl = "", anker) => { const e = schrift(p, t, kl, anker); e.classList.add("gr"); return e; };
const kasten = (x, y, width, height, attr) => el("rect", { x, y, width, height, ...attr }), kreis = (cx, cy, r, attr) => el("circle", { cx, cy, r, ...attr });
function tippbar(e, name, f) {
  e.classList.add("tippbar"); for (const [k, v] of [["role", "button"], ["tabindex", 0], ["aria-label", name]]) e.setAttribute(k, v);
  e.addEventListener("click", f); e.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); f(); } }); return e;
}
const fokusHalten = (svg, f) => { const n = svg.contains(document.activeElement) && document.activeElement.getAttribute("aria-label"); f(); if (n) [...svg.querySelectorAll(".tippbar")].find(e => e.getAttribute("aria-label") === n)?.focus({ preventScroll: true }); };
function wahl(ziel, { frage, antworten, dann, offen = false }) {
  ziel.hidden = false; let daneben = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  for (const [t, ja, rueck] of antworten) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = `<p>${ja ? "<strong>Correct.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (!ja) return void daneben++;
      box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (!offen) geloest(ziel, aus); dann && dann(daneben);
    };
  }
}
function teile(ziel, liste, { ende, offen = false } = {}) {
  const n = liste.length, letzt = liste[n - 1], zuvor = []; let i = 0, zaehlt = true;
  const los = () => {
    const t = liste[i], schluss = i === n - 1, frage = (n > 1 ? `Part ${i + 1} of ${n}: ` : "") + t.frage;
    const weiter = () => { t.dann?.(); if (schluss) return ende?.(zaehlt); zuvor.push(t.kurz || t.ok); i++; los(); inSicht(ziel); ziel.querySelector("input")?.focus({ preventScroll: true }); };
    ziel.wert = t.wert;
    if (t.antworten) wahl(ziel, { ...t, frage, offen: offen || !schluss, dann: weiter });
    else aufgabe(ziel, { tol: .01, einheit: "", ...(!schluss && letzt.wert !== undefined ? { auch: letzt.wert } : {}), ...t, frage, offen: offen || !schluss, dann: (v, stufe) => {
      if (t.hilfen?.length && stufe >= t.hilfen.length) zaehlt = false;
      const e = liesEn(ziel.querySelector("input").value);
      if (schluss || letzt.wert === undefined || nahe(e, t.wert, t.tol ?? .01) || nahe(e, t.auch ?? NaN, .006)) return weiter();
      i = n - 1; ziel.wert = letzt.wert; const a = ziel.querySelector(".antwort"); ziel.querySelector(".aufgabe>p:not(.war)").textContent = letzt.frage; ziel.querySelector(".eingabe>span").textContent = letzt.einheit || "";
      a.innerHTML = `<p><strong>Correct.</strong> That is already the final answer. ${letzt.ok}</p>`; if (!offen) geloest(ziel, a); letzt.dann?.(); ende?.(zaehlt);
    } });
    if (zuvor.length) ziel.firstChild.insertAdjacentHTML("afterbegin", `<p class="war"><strong>Correct.</strong> ${zuvor[zuvor.length - 1]}</p>`);
  };
  ziel.hidden = false; los();
}
const AUGEN = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function wuerfelBild(add, x, y, s, n, { mark = false, farbe = null } = {}) {
  const g = el("g"); add(g);
  g.append(kasten(x - s / 2, y - s / 2, s, s, { rx: s * .18, fill: farbe || PA, stroke: mark ? KL : n ? TX : "var(--leise)", "stroke-width": mark ? 8 : 3.5, ...(n === "?" || !n ? { "stroke-dasharray": "9 7" } : {}) }));
  if (n === "?") g.append(s > 60 ? gross([x, y + 3], "?", "t-z") : schrift([x, y + 2], "?", "t-z"));
  else for (const [a, b] of AUGEN[n] || []) g.append(kreis(x + a * s * .26, y + b * s * .26, s * .095, { fill: farbe ? "#fff" : mark ? KL : TX }));
  return g;
}
const TROPFEN = (x, y, r = 6) => el("path", { d: `M${x} ${y - r * 1.8}Q${x + r * 1.3} ${y} ${x} ${y + r}Q${x - r * 1.3} ${y} ${x} ${y - r * 1.8}Z`, fill: "#3f95d1", stroke: "#1f6397", "stroke-width": 1.5 });
function treffer(add, x, y, n, k, { spalten = 10, a = 42, r = 14 } = {}) {
  const f = mal(n, i => i < k); let s = 7 * n + k; for (let i = n - 1; i > 0; i--) { s = (s * 1103 + 377) % 10007; const j = s % (i + 1); [f[i], f[j]] = [f[j], f[i]]; }
  f.forEach((ja, i) => add(kreis(x + (i % spalten) * a, y + Math.floor(i / spalten) * a, r, { fill: ja ? KL : "none", stroke: ja ? KL : "var(--leise)", "stroke-width": 3 })));
}
const legende = (add, y, ja = "made", nein = "missed") => { add(kreis(150, y, 14, { fill: KL, stroke: KL, "stroke-width": 3 })); add(schrift([176, y + 2], ja, "t-klein", "start")); add(kreis(430, y, 14, { fill: "none", stroke: "var(--leise)", "stroke-width": 3 })); add(schrift([456, y + 2], nein, "", "start")); };
const HOSEN = [["blue", "#3a6ea5"], ["gray", "#858c96"], ["beige", "#dcb878"]], SHIRTS = [["red", "#d6402b"], ["yellow", "#f4c62e"], ["white", "#ffffff"], ["purple", "#8a4fb0"]];
const SHIRT = "M-.52-.26L-.2-.5Q0-.36.2-.5L.52-.26L.38-.04L.25-.13V.42H-.25V-.13L-.38-.04Z", HOSE = "M-.25-.45H.25L.31.5H.07L0-.12L-.07.5H-.31Z";
const stoff = (d, x, y, s, fill) => el("path", { d, transform: `translate(${x} ${y}) scale(${s})`, fill, stroke: "#3b2c21", "stroke-width": 3 / s, "stroke-linejoin": "round" });
const outfit = (x, y, s, h, t) => { const g = el("g"); g.append(stoff(HOSE, x, y + s * .22, s * .56, HOSEN[h][1]), stoff(SHIRT, x, y - s * .25, s * .56, SHIRTS[t][1])); return g; };
const NAMEN = [["A", "Ali", "#d6402b"], ["B", "Bea", "#2f6fb5"], ["C", "Cem", "#2f8a4c"], ["D", "Dana", "#8a4fb0"], ["E", "Eva", "#b8730a"], ["F", "Finn", "#4a5560"], ["G", "", "#a02d5e"], ["H", "", "#0b6868"]];
function kind(x, y, s, i) {
  const g = el("g"), k = s / 100, p = (d, a) => g.append(el("path", { d, transform: `translate(${x} ${y}) scale(${k})`, "stroke-linejoin": "round", ...a }));
  p("M-15-34V-3H-3V-30H3V-3H15V-34Z", { fill: "#3d4754" }); p("M-24-66Q0-76 24-66L22-28H-22Z", { fill: NAMEN[i][2], stroke: "#3b2c21", "stroke-width": 2 });
  g.append(kreis(x, y - 83 * k, 16 * k, { fill: ["#f2c6a0", "#c98d5e", "#e2ab7c", "#8a5a3a"][i % 4], stroke: "#3b2c21", "stroke-width": 2 }));
  p("M-17-85Q-16-102 0-102Q16-102 17-85Q8-94 0-93Q-8-94-17-85Z", { fill: ["#3b2c21", "#b5701f", "#1d1a19", "#5b2714"][(i + 1) % 4] });
  const t = schrift([x, y - 46 * k], NAMEN[i][0]); t.style.cssText = `fill:#fff;stroke:none;font-size:${31 * k}px;font-weight:800`; g.append(t); return g;
}
const profDazu = (add, x, y, s, h = "steht", links = false) => { const p = add(el("g", { class: "prof-da", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) scale(${links ? s : -s} ${s})` })); p.innerHTML = profBild(h); return p; };
const MITSCHIRM = { arm: [130, 175], arm2: [-14, 4], hand: "faust" };
const SCHIRMAUF = `<path d="M-28.5-112L-14-206" stroke="#3b2c21" stroke-width="3"/><path d="M-82-160Q-78-206-14-210Q50-206 54-160Q43-170 32-162Q21-172 9-163Q-3-173-14-163Q-26-173-37-163Q-49-172-60-162Q-71-170-82-160Z" fill="#f4c430" stroke="#7a5200" stroke-width="2"/><path d="M-37-163Q-34-196-14-210Q4-196 9-163M-14-210V-217" fill="none" stroke="#7a5200" stroke-width="2"/>`;
const SCHIRMZU = `<path d="M-16-46V4" stroke="#3b2c21" stroke-width="3"/><path d="M-20-38L-12-38L-15.4 0H-16.6Z" fill="#f4c430" stroke="#7a5200" stroke-width="1.5"/>`;
function bude(svg, { wuerfe = [], schirm = "auf", gesicht = "freundlich", offen = false, absetzen = false } = {}) {
  svg.classList.add("hell"); const add = malen(svg, 450), t = (z, x, y, s) => { const e = schrift([x, y], s); e.style.cssText = "fill:#24221f;stroke:none;font-size:33px"; z.append(e); };
  const HOLZ = { fill: "#b07a45", stroke: "#5f3d1f", "stroke-width": 3 }, seil = (z, x, y0, y1) => z.append(linie([x, y0], [x, y1], { stroke: "#5b4a38", "stroke-width": 4 }));
  add(kasten(0, 0, 720, 340, { fill: "#cdeafc" })); add(kasten(0, 330, 720, 120, { fill: "#8cc36c" }));
  for (const x of [28, 678]) add(kasten(x, 24, 14, 342, HOLZ));
  mal(5, i => add(kasten(404, 24 + i * 26, 72, 26, { fill: i % 2 ? "#f6ecd2" : "#5f86a8", stroke: "#34526b", "stroke-width": 2 })));
  const w = wuerfe[wuerfe.length - 1], oben = add(el("g"));
  if (w !== 6) { seil(oben, 186, 20, 40); oben.append(el("path", { d: "M170 62V76M202 62V76", stroke: "#5b4a38", "stroke-width": 3 }), kreis(186, 50, 19, { fill: "#ffb3c8", stroke: "#d46a8c", "stroke-width": 3 }), kasten(167, 72, 38, 36, { rx: 4, fill: "#fff", stroke: "#24221f", "stroke-width": 3 })); t(oben, 186, 91, "6"); }
  for (const x of [352, 528]) seil(add(el("g")), x, 20, 56);
  const eimer = add(el("g")); eimer.style.transformOrigin = "440px 56px"; eimer.append(el("ellipse", { cx: 440, cy: 56, rx: 106, ry: 9, fill: "#3f95d1", stroke: "#3f474f", "stroke-width": 3 }), el("path", { d: "M332 56Q440 72 548 56L530 118H350Z", fill: "#8f9aa5", stroke: "#3f474f", "stroke-width": 4, "stroke-linejoin": "round" }), kasten(358, 72, 164, 38, { rx: 4, fill: "#fff", stroke: "#24221f", "stroke-width": 3 })); t(eimer, 440, 92, "1 2 3 4 5");
  mal(9, i => add(el("path", { d: `M${i * 80} 0H${i * 80 + 80}V16Q${i * 80 + 40} 44 ${i * 80} 16Z`, fill: i % 2 ? "#f6ecd2" : "#3c9a94", stroke: "#24221f", "stroke-width": 2 })));
  add(el("path", { d: "M385 304V366M535 304V366", stroke: "#5f3d1f", "stroke-width": 10 })); add(kasten(359, 292, 202, 16, HOLZ));
  const stein = wuerfelBild(add, 440, 250, 78, offen ? "?" : w || "?", {}); stein.style.transformOrigin = "440px 250px";
  const auf = schirm === "auf", p = add(el("g", { class: "prof-da", "stroke-linecap": "round", "stroke-linejoin": "round", transform: "translate(170 362) scale(-1.15 1.15)" }));
  p.innerHTML = profBild(["steht", { ...(auf ? MITSCHIRM : {}), gesicht }]) + `<g class="schirm">${auf ? SCHIRMAUF : SCHIRMZU}</g>`;
  if (absetzen) add(linie([313, 390], [313, 436], { stroke: "#24221f", "stroke-width": 4 }));
  mal(6, i => wuerfelBild(add, 40 + i * 58 + (absetzen && i === 5 ? 26 : 0), 412, 48, i < wuerfe.length ? wuerfe[i] : offen && i === wuerfe.length ? "?" : "", { mark: wuerfe[i] === 6 }));
  return { p, eimer, stein, add };
}
async function wurfZeigen(svg, vorher, neu) {
  if (!ruhig) { const { stein } = bude(svg, { wuerfe: vorher }); await stein.animate([{ transform: "translateY(-70px) rotate(-50deg)", easing: "ease-in" }, { transform: "none", offset: .6 }, { transform: "translateY(-12px)", offset: .8 }, { transform: "none" }], { duration: 480 }).finished; }
  const b = bude(svg, { wuerfe: [...vorher, neu] });
  if (neu === 6) { b.add(el("path", { d: "M509 250L541 250L525 292Z", fill: "#d99a4e", stroke: "#8a5a22", "stroke-width": 3 })); b.add(kreis(525, 240, 18, { fill: "#ffb3c8", stroke: "#d46a8c", "stroke-width": 3 })); return; }
  if (ruhig) return;
  b.eimer.animate([{ transform: "none" }, { transform: "rotate(-26deg)", offset: .3 }, { transform: "rotate(-26deg)", offset: .7 }, { transform: "none" }], { duration: 700 });
  await Promise.all(mal(18, i => { const x = 342 + i * 3, zu = 112 + i * 8.6, y = 122 + Math.abs(i - 8.5) * 3, d = b.add(TROPFEN(x, 104, 8)), seite = (i - 8.5) * 5; d.setAttribute("opacity", 0);
    return d.animate([{ opacity: 1, transform: "none" }, { opacity: 1, transform: `translate(${zu - x}px,${y - 112}px)`, offset: .55 }, { opacity: 1, transform: `translate(${zu - x + seite}px,${y - 30}px)` }], { duration: 620, delay: 150 + (i % 5) * 45, easing: "ease-in" }).finished; }));
}
let meine = [], rollt = false; bude($("b1"));
$("b1-los").onclick = async () => {
  if (rollt) return; if (meine.length === 6) meine = [];
  const neu = W6(), vorher = meine; meine = [...meine, neu]; rollt = true; await wurfZeigen($("b1"), vorher, neu); rollt = false;
  const n = meine.length, s = meine.filter(v => v === 6).length;
  $("b1-text").textContent = n < 6 ? `Roll ${n}: a ${neu}. ${neu === 6 ? "Ice cream!" : "Water, but the umbrella is open."}` : `6 rolls, ${s === 0 ? "no six" : s === 1 ? "one six" : s + " sixes"}. Next time it will look different. Six rolls are too few to learn anything about the number cube.`;
  $("b1-los").textContent = n === 6 ? "6 more rolls" : "Roll"; if (n === 6) { fertigMit($("bude-1")); inSicht($("b1-text")); }
};
const FILMTEXT = "A carnival booth. A sign with a 6 hangs under an ice cream scoop, and a tub full of water says 1 2 3 4 5. Professor Thumb stands below, with an open umbrella and an empty cone. Four dice lie in front of him: 3, 1, 4, 4. He wonders if the 6 is coming. The next number cube drops out of a chute: a 2. The tub tips, and the umbrella keeps him dry. He thinks: after five rolls without a 6, a 6 has to come now. He closes the umbrella and holds up his cone. Is that right? Is the 6 more likely now than usual?";
beimZeigen["bude-1"] = einmal(filmBuehne($("bude-1"), szeneFilm("zufall-zaehlen-1", FILMTEXT)));
(() => {
  const add = malen($("c1"), 230), ball = (x, y, rot) => { add(kreis(x, y, 27, { fill: rot ? "#d6402b" : "#2f6fb5", stroke: "#24221f", "stroke-width": 3 })); };
  add(el("path", { d: "M205 40Q170 210 250 216H470Q550 210 515 40", fill: "var(--leise)", "fill-opacity": .14, stroke: TX, "stroke-width": 5 })); add(el("path", { d: "M192 40H528", stroke: TX, "stroke-width": 8, "stroke-linecap": "round" }));
  [[270, 180, 1], [330, 182, 1], [390, 180, 0], [450, 180, 1], [305, 128, 1], [420, 128, 1]].forEach(b => ball(...b));
  add(schrift([90, 130], "5 red")).style.fill = "#d6402b"; add(schrift([630, 130], "1 blue", "t-gross"));
})();
const SICHER = [
  ["The marble is green.", 0, "There is no green marble in the bag. This can’t happen."],
  ["The marble is red.", 1, "Most of the time it is red. But the blue marble is in the bag too. So it can turn out differently.", "Almost certain is not certain."],
  ["The marble is red or blue.", 2, "There are no other colors in the bag. One of these two always comes out."],
  ["The marble is blue.", 1, "It doesn’t happen often. But there is a blue marble, so it can happen."]];
let sicherDa = 0;
SICHER.forEach(([t, r, warum, extra]) => {
  const d = document.createElement("div"); d.innerHTML = `<p>${t}</p><div class="drei" role="group" aria-label="${t}"></div>`; $("sicher-zeilen").append(d);
  ["impossible", "possible, but not certain", "certain"].forEach((w, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = w; d.lastChild.append(b); b.onclick = () => {
    const m = $("sicher-text"); if (i !== r) { m.className = "antwort hinweis"; m.textContent = `“${t}” ${warum}`; return inSicht(m); }
    b.classList.add("ja"); d.querySelectorAll("button").forEach(x => { x.disabled = true; }); sicherDa++; m.className = "antwort ok"; const satz = `<p><strong>Correct.</strong> ${extra || warum}</p>`; m.innerHTML = satz;
    if (sicherDa === SICHER.length) { m.innerHTML = "<div>" + satz + "<p><strong>Impossible:</strong> never happens. <strong>Certain:</strong> always happens. <strong>Possible, but not certain:</strong> it can happen, but it doesn’t have to.</p></div>"; geloest(m, m); } inSicht(m); }; });
});
function saeulen(add, y0, h, werte, max, text, { x0 = 90, a = 104, b = 66, mark = 5 } = {}) {
  werte.forEach((v, i) => { const x = x0 + i * a, hh = Math.min(v / max, 1.03) * h; add(kasten(x - b / 2, y0 - hh, b, hh, { fill: i === mark ? KL : GR, "fill-opacity": .7 })); if (text) add(schrift([x, y0 - hh - 20], text(v), i === mark ? "t-klein" : "t-gross")); wuerfelBild(add, x, y0 + 36, 48, i + 1); });
  add(linie([x0 - a / 2 + 4, y0], [x0 + 5.5 * a - 4, y0], { stroke: TX, "stroke-width": 4 }));
}
function gedBild(z, u = 1) {
  const add = malen($("g1"), 490); [3, 1, 4, 4, 2, "?"].forEach((n, i) => wuerfelBild(add, 90 + i * 104, 44, 66, n));
  add(schrift([298, 104], "5 rolls, no six")); add(schrift([610, 104], "next", "t-z"));
  saeulen(add, 380, 190, z.map(v => v * u), 1150, z[0] ? v => Math.round(v) : null);
  add(schrift([360, 465], "How often each number was the next roll"));
}
gedBild([0, 0, 0, 0, 0, 0]);
const naechste = n => { const z = [0, 0, 0, 0, 0, 0]; let ohne = 0; while (n) { const w = W6(); if (ohne === 5) { z[w - 1]++; n--; ohne = 0; } else ohne = w === 6 ? 0 : ohne + 1; } return z; };
let gedLauf = 0;
$("g1-tipp").querySelectorAll("button").forEach(b => { b.onclick = () => { $("g1-text").textContent = `Your guess: ${b.textContent}. Now check it.`; $("g1-tipp").hidden = true; $("g1-los").hidden = false; $("g1-los").focus({ preventScroll: true }); }; });
$("g1-los").onclick = () => {
  const z = naechste(6000), l = ++gedLauf, t0 = performance.now(); $("g1-los").textContent = "Try it again";
  if (ruhig) gedBild(z); else requestAnimationFrame(function s(t) { if (l !== gedLauf) return; const u = Math.min(Math.max((t - t0) / 1000, 0), 1); gedBild(z, u); if (u < 1) requestAnimationFrame(s); });
  if ($("a-g1").hidden) wahl($("a-g1"), { frage: "What do the bars show? After five rolls without a six, does a six come up much more often than the other numbers?", antworten: [
    ["Yes, it has not come for a long time", false, "Compare the orange bar for six with the other five. Is it much taller?"],
    ["No, it comes up much less often", false, "Compare the orange bar for six with the other five. Is it much shorter?"],
    ["No, all six numbers come up about equally often", true, "The number cube has no memory. It doesn’t know what happened before. Every number is as likely as ever. So a six does not have to come, not even after five rolls without one. The professor was wrong. Small differences between the bars are chance. Try it again: then a different bar will be ahead."]] });
};
const gleich = l => l.map((v, i) => v === l[i - 1] || v === l[i + 1]), paare = l => l.filter((v, i) => i && v === l[i - 1]).length;
function dreissig(add, l, y, markiert) { const g = markiert ? gleich(l) : []; mal(30, i => wuerfelBild(add, 48 + (i % 10) * 69, y + Math.floor(i / 10) * 66, 52, l[i] || "", { mark: g[i] })); }
const LISTEA = [2, 5, 1, 6, 3, 4, 1, 5, 2, 6, 4, 3, 6, 1, 5, 2, 4, 6, 3, 5, 1, 4, 2, 3, 6, 5, 3, 1, 4, 2];
const LISTEB = [4, 3, 2, 2, 6, 1, 5, 4, 1, 2, 6, 1, 3, 3, 1, 2, 3, 4, 4, 6, 2, 2, 6, 2, 2, 2, 4, 6, 4, 5];
const listenBild = m => { const add = malen($("f2"), 540); add(schrift([22, 26], "List A", "", "start")); dreissig(add, LISTEA, 80, m); add(schrift([22, 294], "List B", "", "start")); dreissig(add, LISTEB, 348, m); };
dreissig(malen($("f1"), 210), [], 40); listenBild(false);
$("f1-los").onclick = () => {
  const l = mal(30, W6), p = paare(l); dreissig(malen($("f1"), 210), l, 40, true); $("f1-los").textContent = "Roll 30 times again";
  $("f1-text").textContent = p ? `Orange: the same number came right again ${p} times.` : "This time the same number never came twice in a row. That is very rare. Roll again.";
  if (p) $("f2-teil").hidden = false;
};
wahl($("a-f2"), { frage: "Which list do you think the professor made up?", dann: () => listenBild(true), antworten: [
  ["List A", true, "In List A, the same number never comes twice in a row. In 1,000 real lists of 30 rolls, that happens only about 5 times. So it is not completely certain, but very likely. In List B, a two even came three times in a row. With real chance, streaks like this are normal."],
  ["List B", false, "In List B, equal numbers often sit next to each other. Look at your own 30 rolls: did that happen there too?"]] });
const ZWANZIG = [4, 2, 1, 4, 4, 6, 4, 4, 1, 5, 6, 6, 2, 1, 1, 3, 2, 3, 2, 3], vier = new Set();
const ZAHLWORT = ["", "one", "two", "three", "four", "five", "six"], platz20 = i => [90 + (i % 5) * 96, 46 + Math.floor(i / 5) * 78];
function zwanzig(t = null) {
  const add = malen($("h1"), 326); let v = 0, r = 5;
  ZWANZIG.forEach((n, i) => { const a = platz20(i), z = platz20(n === 4 ? v++ : r++), u = t === null ? 0 : weich(t, 300, 1200), p = misch(a, z, u), g = wuerfelBild(add, p[0], p[1], 62, n, { mark: vier.has(i) });
    if (t === null) tippbar(g, `Roll ${i + 1}: ${n}`, () => { const m = $("h1-text"); if (vier.size === 5) return; if (n !== 4) { m.textContent = `That is a ${ZAHLWORT[n]}. We are looking for a four.`; return; }
      vier.add(i); fokusHalten($("h1"), () => zwanzig()); m.textContent = `Fours found: ${vier.size}.${vier.size < 5 ? " There are more." : ""}`; if (vier.size === 5) h1Frage(); }); });
  if (t > 1600) add(schrift([530, 48], "5 of 20", "t-klein", "start"));
}
zwanzig();
function h1Frage() {
  $("h1-text").innerHTML = "There are <strong>5</strong>. This number is called the <strong>frequency</strong>: you count how often something happened.";
  aufgabe($("a-h1"), { frage: "5 of 20 rolls are a four. What percent is that?", einheit: "%", wert: 25, auch: .25, tol: .01, dann: () => bewegung($("h1"), 2000, zwanzig),
    ok: `${br(5, 20)} = ${br(1, 4)} = 25%. This share is called the <strong>relative frequency</strong>. “Relative” means: compared with all the rolls. A share you find by trying things out is also called <strong>experimental probability</strong>.`,
    fehler: [{ wert: 5, text: "5 is the count. We want its share of all 20 rolls, as a percent." }, { wert: 4, text: "20 ÷ 5 = 4. So every fourth roll is a four. What percent is one fourth?" }, { wert: 20, text: "20 is all the rolls. What part of them is 5 rolls?" }, { wert: 75, text: "That is the share of the other numbers. The question asks about the four." }],
    sonst: "Divide 5 by 20. Then change it to a percent.", hilfen: ["The share is 5 out of 20, as a fraction 5/20.", "5 goes into 20 four times. So it is one fourth.", "All rolls are 100%. One fourth of that: 100% ÷ 4 = 25%."] });
}
(() => { const add = malen($("h2"), 310); treffer(add, 80, 34, 40, 8, { a: 60, r: 17 }); legende(add, 280); })();
$("heft-1").innerHTML = heftSchritte([["Count the made shots. That is the frequency.", "Made: 8"], ["Count all the shots, including the misses.", "Shots: 40"], ["Divide the made shots by all the shots.", `${br(8, 40)} = 8 ÷ 40 = 0.2`], ["For a percent, multiply by 100.", "0.2 × 100 = 20, so 20%"], ["Write your answer as a sentence.", "The relative frequency is 20%."]]);
const quoteBild = (a = "?%", b = "?%") => { const add = malen($("h3"), 360); legende(add, 330); [["Ana", 20, 12, 44, a], ["Ben", 30, 15, 176, b]].forEach(([n, w, k, y, p]) => { add(schrift([20, y], n, "", "start")); add(schrift([20, y + 44], `${k} of ${w}`, "t-klein", "start")); treffer(add, 210, y, w, k, { a: 40, r: 13 }); add(schrift([655, y + 22], p, "t-z")); }); };
quoteBild();
teile($("a-h3"), [
  { frage: "What percent of her shots did Ana make?", einheit: "%", wert: 60, auch: .6, dann: () => quoteBild("60%"), ok: "Ana: 12 ÷ 20 = 0.6 = 60%.",
    fehler: [{ wert: 12, text: "12 is the frequency. Divide it by all of Ana’s shots." }, { wert: 40, text: "That is the percent that missed. The question asks about made shots." }, { wert: 24, tol: .1, text: "Which number goes on the bottom? Ana shot 20 times." }, { wert: 150, text: "You divided by the 8 misses. Divide by all 20 shots." }], sonst: "Divide Ana’s made shots by all of Ana’s shots.", hilfen: ["12 out of 20 shots: 12/20.", "12 ÷ 20 = 0.6.", "0.6 = 60%."] },
  { frage: "And what percent did Ben make?", einheit: "%", wert: 50, auch: .5, dann: () => quoteBild("60%", "50%"), ok: "Ben: 15 ÷ 30 = 0.5 = 50%. Ana makes 60% of her shots, Ben only 50%. So far Ana is the better shooter. Ben only made more shots because he shot more often.",
    fehler: [{ wert: 15, text: "15 is the frequency. Divide it by all of Ben’s shots." }, { wert: 75, text: "You divided by 20. That is how often Ana shot. Ben shot 30 times." }, { wert: 100, text: "You divided by the misses. Divide by all 30 shots." }], sonst: "Divide Ben’s made shots by all of Ben’s shots.", hilfen: ["15 out of 30 shots: 15/30.", "15 is half of 30.", "Half is 50%."] }]);
function vieleBild(n, z = [0, 0, 0, 0, 0, 0]) {
  const add = malen($("v1"), 450), y = p => 350 - p * 270 / 60; for (const p of [0, 20, 40, 60]) { add(linie([92, y(p)], [705, y(p)], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([82, y(p)], p + "%", "", "end")); }
  saeulen(add, 350, 270, z.map(v => n ? v / n * 100 : 0), 60, null, { x0: 142, a: 102, b: 62, mark: -1 });
  add(schrift([400, 28], n ? `Share after ${n} rolls` : "Share of all rolls", "t-gross"));
}
vieleBild(0); const gedrueckt = { 10: 0, 100: 0, 1000: 0 };
document.querySelectorAll("#v1-knoepfe button").forEach(b => { b.onclick = () => {
  const n = +b.dataset.n, z = [0, 0, 0, 0, 0, 0]; mal(n, () => z[W6() - 1]++); vieleBild(n, z); gedrueckt[n]++; if (gedrueckt[n] > 1) b.classList.add("da");
  const p = z.map(v => rund(v / n * 100, 1)), fehlt = Object.keys(gedrueckt).filter(k => gedrueckt[k] < 2);
  $("v1-text").textContent = `${n} rolls: smallest share ${zahl(Math.min(...p))}%, biggest share ${zahl(Math.max(...p))}%.` + (fehlt.length ? ` Still to press: ${fehlt.join(", ")}.` : "");
  if (!fehlt.length && $("a-v1").hidden) wahl($("a-v1"), { frage: "With how many rolls are the six bars usually almost the same height?", antworten: [
    ["With 10 rolls", false, "Press “10 rolls” a few more times. Does the picture stay calm, or does it jump around?"],
    ["With 1,000 rolls", true, "With few rolls, the shares jump a lot. With many rolls, they settle down: each number then comes up in about 17% of the rolls. <span class=\"merksatz\">The more trials, the more the relative frequency usually settles down.</span>"],
    ["It is the same every time", false, "Press 10 and 1,000 in turn. When are the differences between the bars bigger?"]] });
}; });
const muenzBild = (a = "", b = "") => {
  const add = malen($("v2"), 330), x = 30, w = 660; [["10 flips", 6, 10, 52, a], ["1,000 flips", 510, 1000, 188, b]].forEach(([t, k, n, y, p]) => {
    add(schrift([x, y - 24], p ? `${t}: ${p} heads` : t, "", "start")); add(kasten(x, y, w * k / n, 62, { fill: KL, "fill-opacity": .5 })); add(kasten(x, y, w, 62, { fill: "none", stroke: TX, "stroke-width": 4 })); add(linie([x + w * k / n, y], [x + w * k / n, y + 62], { stroke: TX, "stroke-width": 3 }));
    add(schrift([x + 14, y + 32], `${k} heads`, "t-klein", "start")); add(schrift([x + w - 14, y + 32], `${n - k} tails`, "", "end")); });
  for (const [a, b] of [[46, 122], [182, 264]]) add(linie([360, a], [360, b], { stroke: ZF, "stroke-width": 4, "stroke-dasharray": "11 9" })); add(schrift([360, 292], "one half", "t-z"));
};
muenzBild();
teile($("a-v2"), [
  { frage: "In 1,000 flips: how many more heads than half are there?", einheit: "heads", wert: 10, kurz: "Half of 1,000 is 500. 510 − 500 = 10. That is 10 more heads.", ok: "", fehler: [{ wert: 20, text: "20 is the difference between heads and tails. We want the difference from half, which is 500." }, { wert: 1, text: "That was with 10 flips. Now we are talking about 1,000 flips." }, { wert: 510, text: "That is how often heads came up. How much more than half is that?" }], sonst: "What is half of 1,000? Compare it with 510.", hilfen: ["Half of 1,000 is 500.", "Heads came up 510 times.", "510 − 500 = 10."] },
  { frage: "What percent of the 1,000 flips are heads?", einheit: "%", wert: 51, auch: .51, dann: () => muenzBild("60%", "51%"), ok: "510 ÷ 1,000 = 0.51 = 51%. With 10 flips it was 6 ÷ 10 = 60%.", fehler: [{ wert: 510, text: "That is the count. Divide it by all 1,000 flips." }, { wert: 5.1, text: "0.51 is not 5.1%. Work out 0.51 times 100." }, { wert: 50, text: "Exactly half would be 500. But it is 510." }, { wert: 49, text: "That is the share of tails. We want heads." }], sonst: "Divide 510 by 1,000. Then change it to a percent.", hilfen: ["510 ÷ 1000 = 0.51.", "0.51 = 51%."] },
  { frage: "What is smaller with 1,000 flips than with 10 flips?", antworten: [
    ["The distance from one half in percent", true, "First 60% instead of 50%, then 51% instead of 50%. But counted in flips, the distance grew, from 1 to 10. Chance does not catch up. With 1,000 flips, 10 extra heads are just hard to notice."],
    ["The distance from half, counted in flips", false, "Counted in flips: first 1 head too many, then 10 heads too many. Did that get smaller?"],
    ["Both", false, "Compare the counts: first 1 head too many, then 10 heads too many."]] }]);
const BECHER = [["on its side", .66], ["upside down", .22], ["right side up", .12]], lage = [0, 0, 0]; let letzteLagen = [];
const becher = (x, y, art, s = 1) => { const g = el("g", { transform: `translate(${x} ${y}) scale(${s}) rotate(${[90 + 9, 180, 0][art]})` }); g.append(el("path", { d: "M-24-30L-17 30Q0 36 17 30L24-30Z", fill: "#f0a35c", stroke: "#7a3d10", "stroke-width": 3, "stroke-linejoin": "round" }), el("ellipse", { cx: 0, cy: -30, rx: 24, ry: 8, fill: art === 1 ? "#f0a35c" : "#7a3d10", stroke: "#7a3d10", "stroke-width": 3 })); return g; };
function becherBild() {
  const add = malen($("e1"), 330), n = lage[0] + lage[1] + lage[2]; BECHER.forEach(([t], i) => { const x = 125 + i * 235; add(becher(x, 60, i, 1.25)); add(schrift([x, 130], t)); add(gross([x, 180], n ? lage[i] : "–", i ? "t-gross" : "t-klein")); });
  add(schrift([360, 236], n ? `${n} tosses, the last 10:` : "No tosses yet")); mal(10, i => letzteLagen[i] === undefined ? 0 : add(becher(50 + i * 69, 290, letzteLagen[i], .72)));
}
becherBild();
$("e1-los").onclick = () => {
  let n = lage[0] + lage[1] + lage[2]; if (n >= 200) { lage.fill(0); n = 0; letzteLagen = []; }
  mal(n ? 190 : 10, () => { const z = Math.random(), a = z < BECHER[0][1] ? 0 : z < BECHER[0][1] + BECHER[1][1] ? 1 : 2; lage[a]++; letzteLagen.push(a); }); letzteLagen = letzteLagen.slice(-10); becherBild(); n = n ? 200 : 10;
  $("e1-text").textContent = n === 10 ? `It landed on its side ${lage[0]} times out of 10. But 10 tosses are not many. Keep tossing until you have 200.` : `It landed on its side ${lage[0]} times out of 200.`;
  $("e1-los").textContent = n === 10 ? "Toss 190 more times" : "Start over"; if (n === 10) return;
  if (!$("e1-los").fertig) { $("e1-los").fertig = true; $("e1-los").hidden = true; becherFrage(lage[0]); }
};
function becherFrage(s) {
  const w = s / 2; aufgabe($("a-e1"), { frage: "In what percent of tosses will this cup probably land on its side? Estimate with your 200 tosses.", einheit: "%", wert: w, auch: w / 100, tol: 5, dann: () => { $("e1-los").hidden = false; },
    ok: `${s} ÷ 200 = ${zahl(w / 100, 3)} = ${zahl(w, 1)}%. So a good estimate is about ${Math.round(w)}%. This is the <strong>experimental probability</strong>. With many trials it is a good estimate of the true probability.`,
    fehler: [{ wert: s, text: `${s} is the count in 200 tosses. Percent means: out of 100.` }, { wert: 100 / 3, tol: 1, text: "There are three ways to land, but they are not equally likely. Look at how often each one happened." }, { wert: 100 - w, tol: 2, text: "That is how often it stands right side up. The question asks how often it lands on its side." }].filter(f => Math.abs(f.wert - w) > 7),
    sonst: `Divide ${s} by 200. Then change it to a percent.`, hilfen: [`It landed on its side in ${s} of 200 tosses.`, "Percent means: out of 100. 100 is half of 200.", `Half of ${s} is ${zahl(w, 1)}. So about ${zahl(w, 1)}%.`] });
}
const fairBild = (mehr = false) => { const add = malen($("e2"), mehr ? 330 : 240); [["#c5311f", "Red cube", "10 rolls", "4 sixes", 180], ["#2563a8", "Blue cube", "600 rolls", "190 sixes", 540]].forEach(([f, a, b, c, x]) => { wuerfelBild(add, x, 52, 82, 6, { farbe: f }); add(schrift([x, 124], a)); add(schrift([x, 168], b, "t-gross")); add(schrift([x, 210], c, "t-klein")); if (mehr) { add(schrift([x, 262], "a fair cube:", "t-z")); add(schrift([x, 302], x < 360 ? "about 1 to 2" : "about 100", "t-z")); } }); };
fairBild();
const sechsen = n => { let s = 0; for (let i = 0; i < n; i++) if (W6() === 6) s++; return s; }, oft = (n, ab) => { let k = 0; for (let i = 0; i < 1000; i++) if (sechsen(n) >= ab) k++; return k; };
teile($("a-e2"), [
  { frage: "You roll a fair number cube 600 times. How many sixes are there if exactly every sixth roll is a six?", einheit: "sixes", wert: 100, dann: () => fairBild(true), ok: "600 ÷ 6 = 100. This uses the <strong>theoretical probability</strong> of a six, 1/6. With real rolls, there are usually a few more or fewer. In 10 rolls there are about 1 to 2 sixes, because 10 ÷ 6 is between 1 and 2.",
    fehler: [{ wert: 190, text: "That is how many the blue cube had. The question asks about a fair number cube." }, { wert: 300, text: "That would be every second roll. Here it is every sixth." }, { wert: 3600, text: "You can’t have more sixes than rolls. Divide by 6." }, { wert: 6, text: "Every sixth roll is a six. How many is that in 600 rolls?" }], sonst: "Every sixth roll is a six. How many is that in 600 rolls?", hilfen: ["Every sixth roll is a six.", "So divide the number of rolls by 6.", "600 ÷ 6 = 100."] },
  { frage: "For which number cube do you have a better reason to say, “That one is unfair”?", antworten: [
  ["The red one", false, "4 instead of 1 to 2 sounds like a lot. But with only 10 rolls, the number of sixes jumps around. That could easily be chance."],
  ["Both the same", false, "One cube was rolled many more times. Which result can you trust more?"],
  ["The blue one", true, `190 sixes are far more than 100, and that is with very many rolls. The computer tested fair dice 1,000 times. 4 or more sixes in 10 rolls happened ${oft(10, 4)} times. 190 or more sixes in 600 rolls happened ${oft(600, 190)} times. <span class="merksatz">Don’t jump to conclusions from just a few trials.</span>`]] }]);
function hochBild(svg, n, k, alle, wert, was = "by bike", wer = "asked") {
  const add = malen(svg, 330), x = 24, w = 672, b = w * n / alle; add(schrift([x, 28], `${n} ${wer}`, "t-gross", "start")); add(kasten(x, 50, b, 58, { fill: GR, "fill-opacity": .16, stroke: TX, "stroke-width": 3 })); add(kasten(x, 50, b * k / n, 58, { fill: KL, "fill-opacity": .55 })); add(schrift([x + b + 16, 80], `${k} ${was}`, "t-klein", "start"));
  add(schrift([x, 168], `${alle} in all`, "t-gross", "start")); add(kasten(x, 190, w, 58, { fill: GR, "fill-opacity": .16, stroke: TX, "stroke-width": 3 })); if (wert) mal(alle / n, i => { add(kasten(x + i * b, 190, b * k / n, 58, { fill: KL, "fill-opacity": .55 })); if (i) add(linie([x + i * b, 190], [x + i * b, 248], { stroke: TX, "stroke-width": 2 })); }); add(schrift([x, 290], `${wert || "?"} ${was}`, "t-z", "start"));
}
hochBild($("e3"), 40, 14, 600);
teile($("a-e3"), [
  { frage: "Scale it up: how many of the 600 students ride their bikes then?", einheit: "students", wert: 210, dann: () => hochBild($("e3"), 40, 14, 600, 210), ok: "600 ÷ 40 = 15. The picture shows 15 groups. In each one, about 14 ride a bike: 15 × 14 = 210. This is called <strong>scaling up</strong>. It works with percents too: 14 ÷ 40 = 35%, and 35% of 600 is 210. It is not exact. Another group would give a slightly different number.",
    fehler: [{ wert: 200, text: "200 is a good estimate. Here you should calculate exactly: how many times do 40 students fit into 600?" }, { wert: 14, text: "14 was out of 40 students. But the school has 600." }, { wert: 15, text: "15 is right as a middle step: that is how many times the group fits into the school. In each group, about 14 ride a bike." }, { wert: 574, text: "You added the gap. Multiply instead, because the share stays the same." }, { wert: 390, text: "Those are the students who do not ride a bike." }, { wert: 35, text: "35% is the share, that is right. How many students are 35% of 600?" }], sonst: "How many times does the group of 40 fit into the whole school?", hilfen: ["How many times do 40 students fit into 600 students? 600 ÷ 40 = 15.", "So the school is like 15 groups like this. In each one, about 14 ride a bike.", "15 × 14 = 210."] }]);
const kleid = { h: null, t: null, da: [] };
function angezogen(h, t) {
  let b = profBild("steht"); if (h !== null) b = b.replaceAll("#3a5682", HOSEN[h][1]).replaceAll("#2f4870", HOSEN[h][1]);
  if (t !== null) b = b.replaceAll("#8d6538", SHIRTS[t][1]).replaceAll("#9a7040", SHIRTS[t][1]).replace('<g class="arm">', `<path d="M-6-92Q-11-91-12-86L-11-68L-13.8-46Q0-43.4 15-46L12.2-68L13.8-86Q12-91 5.4-92Q0-88-6-92Z" fill="${SHIRTS[t][1]}" stroke="#3b2c21" stroke-width="1.5"/><g class="arm">`);
  return b;
}
function schrank() {
  const add = malen($("k1"), 440), { h, t } = kleid, p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", class: "prof-da", transform: "translate(620 322) scale(1.8)" })); p.innerHTML = angezogen(h, t);
  const ding = (d, x, y, i, liste, art, name) => { const g = add(el("g")), an = kleid[art] === i; g.append(kasten(x - 54, y - 58, 108, 116, { rx: 12, fill: an ? "var(--tipp)" : "transparent", stroke: an ? KL : "var(--linie)", "stroke-width": an ? 7 : 3 }), stoff(d, x, y, 84, liste[i][1])); tippbar(g, `${name} ${liste[i][0]}`, () => anziehen(art, i)); };
  SHIRTS.forEach((_, i) => ding(SHIRT, 70 + i * 122, 70, i, SHIRTS, "t", "Shirt")); HOSEN.forEach((_, i) => ding(HOSE, 70 + i * 122, 204, i, HOSEN, "h", "Pants"));
  add(linie([10, 330], [710, 330], { stroke: "var(--linie)", "stroke-width": 3 })); kleid.da.forEach(([a, b], i) => add(outfit(38 + i * 58, 388, 86, a, b)));
}
function anziehen(art, i) {
  if ($("kleider-1").querySelector(".geloest")) return; kleid[art] = i; const { h, t, da } = kleid, m = $("k1-text");
  if (h === null || t === null) m.textContent = h === null ? "Now pick pants." : "Now pick a shirt.";
  else if (da.some(([a, b]) => a === h && b === t)) m.textContent = `Shirt ${SHIRTS[t][0]}, pants ${HOSEN[h][0]}: you already had that one. It does not count again.`;
  else { da.push([h, t]); m.textContent = `Shirt ${SHIRTS[t][0]}, pants ${HOSEN[h][0]}: that is outfit number ${da.length}.`; }
  fokusHalten($("k1"), schrank);
}
schrank(); $("k1-text").textContent = "Your outfits show up at the bottom of the picture.";
function tabelle(t) {
  const add = malen($("k1"), 440), da = kleid.da; SHIRTS.forEach((s, i) => add(stoff(SHIRT, 190 + i * 108, 42, 62, s[1]))); HOSEN.forEach((s, i) => { add(stoff(HOSE, 90, 142 + i * 112, 68, s[1])); if (t > 700 + i * 700) add(schrift([638, 142 + i * 112], "4 outfits", "t-klein")); });
  add(linie([145, 84], [560, 84], { stroke: "var(--linie)", "stroke-width": 3 })); add(linie([145, 84], [145, 430], { stroke: "var(--linie)", "stroke-width": 3 }));
  HOSEN.forEach((_, h) => SHIRTS.forEach((_, s) => { const i = da.findIndex(([a, b]) => a === h && b === s), von = i < 0 ? [90, 142 + h * 112] : [38 + i * 58, 388], u = weich(t, 200 + h * 700 + s * 90, 600); if (i < 0 && !u) return; const p = misch(von, [190 + s * 108, 142 + h * 112], u); add(outfit(p[0], p[1], 86, h, s)); }));
}
aufgabe($("a-k1"), { frage: "How many different outfits are there?", einheit: "outfits", wert: 12, tol: .01, dann: () => bewegung($("k1"), 2700, tabelle, 7),
  ok: "Each pair of pants goes with 4 shirts. There are 3 pairs of pants. So 4 + 4 + 4, which is 3 × 4 = 12. The table shows each outfit exactly once.",
  fehler: [{ wert: 7, text: "3 + 4 = 7. That is how many pieces of clothing there are. But an outfit is pants together with a shirt." }, { wert: 24, text: "You counted every outfit twice. Blue pants with a red shirt is the same as a red shirt with blue pants." }, { wert: 4, text: "Those are the outfits with just one pair of pants. There are two more pairs." }, { wert: 3, text: "Then each pair of pants would have only one shirt. But every shirt goes with every pair of pants." }],
  sonst: "Take the blue pants. How many shirts go with them? And with the other pants?", hilfen: ["Keep the blue pants on and change only the shirt. That is 4 outfits.", "With the gray pants there are 4 again, and with the beige ones too.", "4 + 4 + 4 = 12."] });
const PROFLISTE = [25, 72, 57, 25, 75, 52]; let doppelt = false;
const karte = (x, y, t, b, attr = {}) => { const g = el("g"); g.append(kasten(x - b / 2, y - 38, b, 76, { rx: 9, fill: PA, stroke: TX, "stroke-width": 3.5, ...attr }), schrift([x, y + 2], t)); return g; };
function listeBild(t = null) {
  const add = malen($("k2"), t === null ? 240 : 330); [2, 5, 7].forEach((z, i) => add(karte(270 + i * 90, 50, z, 66, { fill: "var(--tipp)" })));
  if (t === null) return void PROFLISTE.forEach((z, i) => { const w = doppelt && i === 3, g = add(karte(67 + i * 117, 180, z, 100, doppelt && z === 25 ? { stroke: KL, "stroke-width": 7 } : {})); if (w) add(linie([67 + i * 117 - 42, 208], [67 + i * 117 + 42, 152], { stroke: KL, "stroke-width": 6 })); if (!doppelt) tippbar(g, `Number ${z}, spot ${i + 1}`, () => tippListe(z)); });
  [[25, 27], [52, 57], [72, 75]].forEach((r, i) => { const x = 130 + i * 230; add(schrift([x, 128], `starts with ${r[0] / 10 | 0}`, "t-gross")); r.forEach((z, j) => { const v = PROFLISTE.indexOf(z), u = weich(t, 300 + i * 500, 900), p = misch(v < 0 ? [x, 420] : [67 + v * 117, 180], [x, 196 + j * 90], u); add(karte(p[0], p[1], z, 100, v < 0 ? { stroke: ZF, "stroke-width": 7 } : {})); }); });
}
listeBild();
function tippListe(z) {
  const m = $("k2-text"); if (z !== 25) { m.textContent = `The ${z} is there only once. Compare each number with all the others.`; return; }
  doppelt = true; listeBild(); $("k2-auftrag").hidden = true; m.innerHTML = "<strong>Correct.</strong> 25 is in there twice. It only counts once.";
  aufgabe($("a-k2"), { frage: "Which number is missing from the list?", einheit: "", wert: 27, tol: .01, dann: () => bewegung($("k2"), 2400, listeBild), ok: "If you go in order, you won’t miss any: first all numbers that start with 2, then with 5, then with 7. Each digit comes first twice. That is 3 × 2 = 6 numbers.",
    fehler: [{ wert: 22, text: "For 22 you need two cards with a 2. There is only one." }, { wert: 55, text: "For 55 you need two cards with a 5. There is only one." }, { wert: 77, text: "For 77 you need two cards with a 7. There is only one." }, ...[25, 52, 57, 72, 75].map(w => ({ wert: w, text: `${w} is already in the list.` }))],
    sonst: "Use only the cards 2, 5 and 7. Start with the 2: what can come after it?", hilfen: ["Go in order: which numbers start with 2?", "After the 2 you can put the 5 or the 7.", "25 is there. 27 is missing."] }); inSicht($("a-k2"));
}
const VOR = ["Soup", "Salad"], HAUPT = ["Pizza", "Pasta", "Rice"], offenB = [false, false];
function baum(t = null) {
  const drei = t !== null, add = malen($("k3"), drei ? 400 : 330), X = i => 190 + i * 340, x = (i, j) => X(i) + (j - 1) * 113, L = { stroke: "var(--leise)", "stroke-width": 4 };
  VOR.forEach((n, i) => { add(linie([360, 22], [X(i), 84], L)); if (offenB[i]) HAUPT.forEach((_, j) => { add(linie([X(i), 134], [x(i, j), 216], L)); if (drei) mal(3, k => { const u = weich(t, 300 + (i * 3 + j) * 250 + k * 60, 400), e = [x(i, j) + (k - 1) * 34, 344]; if (!u) return; add(linie([x(i, j), 266], misch([x(i, j), 266], e, u), L)); if (u === 1) add(kreis(e[0], e[1], 12, { fill: [KL, GR, ZF][k] })); }); }); });
  add(kreis(360, 20, 9, { fill: TX }));
  VOR.forEach((n, i) => { const g = add(el("g")); g.append(kasten(X(i) - 68, 78, 136, 60, { rx: 12, fill: "var(--tipp)", stroke: offenB[i] ? TX : KL, "stroke-width": offenB[i] ? 3 : 6 }), schrift([X(i), 110], n));
    if (offenB[i]) HAUPT.forEach((h, j) => add(schrift([x(i, j), 242], h, "t-gross"))); else tippbar(g, n, () => { offenB[i] = true; baum(); if (offenB[0] && offenB[1]) { $("k3-auftrag").hidden = true; baumFrage(); } }); });
  if (!drei && offenB[0] && offenB[1]) add(schrift([360, 300], "Each end is one meal."));
}
baum();
const baumFrage = () => teile($("a-k3"), [
  { frage: "How many different meals are there?", einheit: "meals", wert: 6, auch: 6, ok: "The tree has 6 ends. Each of the 2 appetizers has 3 main dishes: 2 × 3 = 6.", fehler: [{ wert: 5, text: "2 + 3 = 5. That is how many dishes are on the menu. But a meal is two dishes together. Count the ends at the very bottom." }, { wert: 3, text: "Those are only the meals with one appetizer. The other appetizer gives just as many." }, { wert: 8, text: "You counted soup and salad too. A meal is only complete when you reach the bottom." }], sonst: "Count the ends at the very bottom of the tree.", hilfen: ["With soup there are 3 meals: with pizza, with pasta, with rice.", "With salad there are 3 too.", "2 × 3 = 6."] },
  { frage: "Now every meal also gets a dessert. There are 3 desserts. How many meals are there then?", einheit: "meals", wert: 18, dann: () => bewegung($("k3"), 2300, baum), ok: "3 new branches grow from each of the 6 ends: 6 × 3 = 18. Or in one step, 2 × 3 × 3 = 18. <span class=\"merksatz\">Counting principle: if you take one from each group and everything goes together, multiply the numbers of choices.</span>",
    fehler: [{ wert: 9, text: "6 + 3 = 9 is not right here. 3 new branches grow from each of the 6 ends." }, { wert: 8, text: "You added up all the dishes. Think of the tree: 3 new branches grow from every end." }, { wert: 6, text: "There were 6 without dessert. Now each of these meals comes with 3 different desserts." }], sonst: "Picture the tree. 3 new branches grow from each of the 6 ends.", hilfen: ["So far there are 6 meals.", "Each of them comes with 3 different desserts.", "6 × 3 = 18."] }]);
let ringe = [4, 7];
function schloss(fest = null, unten = "") {
  const add = malen($("r1"), 400), z = fest === null ? ringe : String(fest).padStart(3, "0").split("").map(Number);
  const klein = z.length === 2, X = i => klein ? 402 + i * 140 : 332 + i * 140;
  if (!klein) { add(el("path", { d: "M96 40V330Q96 372 130 372Q160 372 160 336", fill: "none", stroke: "#7a4b2a", "stroke-width": 12, "stroke-linecap": "round" })); add(el("path", { d: "M62 70Q96 20 130 70L104 300H88Z", fill: "#c22a22", stroke: "#6b1512", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: "M96 48L92 296M96 48L110 200", stroke: "#6b1512", "stroke-width": 3, fill: "none" })); }
  add(el("path", { d: klein ? "M330 170H270Q214 170 214 201Q214 232 270 232H330" : "M262 170H140Q74 170 74 201Q74 232 140 232H262", fill: "none", stroke: "#7d8791", "stroke-width": 16 }));
  add(kasten(klein ? 322 : 252, 134, klein ? 300 : 440, 134, { rx: 20, fill: "#d9a521", stroke: "#6e500c", "stroke-width": 5 }));
  z.forEach((v, i) => { const x = X(i); add(kasten(x - 48, 118, 96, 166, { rx: 20, fill: "#e9e4d8", stroke: "#24221f", "stroke-width": 4 })); add(kasten(x - 48, 162, 96, 78, { fill: "#fff", stroke: "#24221f", "stroke-width": 3 }));
    for (const [y, n, g, f] of [[142, v + 1, 30, "#8b8578"], [203, v, 68, "#24221f"], [262, v + 9, 30, "#8b8578"]]) { const t = gross([x, y], n % 10); t.style.cssText = `fill:${f};stroke:none;font-size:${g}px`; add(t); }
    if (fest === null) for (const [y, d, w] of [[58, 1, "up"], [344, -1, "down"]]) { const g = add(el("g")); g.append(kasten(x - 50, y - 46, 100, 92, { rx: 14, fill: PA, stroke: TX, "stroke-width": 3.5 }), el("path", { d: `M${x - 24} ${y + 13 * d}L${x} ${y - 14 * d}L${x + 24} ${y + 13 * d}`, fill: "none", stroke: TX, "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" })); tippbar(g, `Dial ${i + 1} ${w}`, () => { ringe[i] = (ringe[i] + d + 10) % 10; fokusHalten($("r1"), () => schloss()); }); } });
  if (unten) add(schrift([472, 330], unten, "t-z"));
}
schloss();
teile($("a-r1"), [
  { frage: "How many settings does the small lock with 2 dials have?", dann: () => { ringe = [4, 0, 7]; $("r1").setAttribute("aria-label", "The professor’s combination lock has three dials. It hangs on his umbrella."); schloss(); }, einheit: "settings", wert: 100, ok: "Each of the 10 digits on the first dial goes with 10 digits on the second: 10 × 10 = 100. They are 00, 01, 02 up to 99.",
    fehler: [{ wert: 20, text: "You did 10 + 10. But each first digit goes with all 10 digits on the second dial." }, { wert: 81, text: "From 0 to 9 there are 10 digits, not 9. The 0 counts." }, { wert: 99, text: "Almost. 99 is the last setting. But 00 counts too." }, { wert: 90, text: "The same digit can show up twice. So 33 works too. And the first digit can be 0." }], sonst: "How many digits are on one dial? Each of them goes with every digit on the second dial.", hilfen: ["Each dial has 10 digits: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9.", "If the first digit is 0, there are 10 choices for the second. With 1 there are 10 again, and so on.", "10 × 10 = 100."] },
  { frage: "The professor’s lock has 3 dials. How many settings does it have?", einheit: "settings", wert: 1000, dann: () => bewegung($("r1"), 4200, t => schloss(Math.round(999 * weich(t, 300, 3700)), "000 to 999"), 90), ok: "10 × 10 × 10 = 1,000. Those are all the settings from 000 to 999. If the professor needs 3 seconds for each one, it takes up to 50 minutes.",
    fehler: [{ wert: 30, text: "You did 10 + 10 + 10. But each of the 100 settings of two dials gets 10 new digits." }, { wert: 999, text: "Almost. 999 is the last setting. But 000 counts too." }, { wert: 720, text: "That would be right if each digit could be used only once. Here, 555 works too." }, { wert: 729, text: "From 0 to 9 there are 10 digits, not 9." }, { wert: 27, text: "From 0 to 9 there are 10 digits. And you have to multiply." }, { wert: 110, text: "Each of the 100 settings goes with 10 new digits. So multiply, don’t add." }], sonst: "2 dials have 100 settings. Each of them goes with 10 digits on the third dial.", hilfen: ["2 dials: 100 settings.", "The third dial has 10 digits. Each one goes with each of the 100 settings.", "100 × 10 = 1000."] }]);
let steht = []; const PLATZ = i => 105 + i * 170;
function reiheBild() {
  const add = malen($("r2"), 400); mal(4, i => { if (!steht.includes(i)) tippbar(add(kind(PLATZ(i), 158, 148, i)), NAMEN[i][1], () => { if (steht.length > 3) return; steht.push(i); fokusHalten($("r2"), reiheBild); reiheText(); }); });
  mal(4, i => { const x = PLATZ(i); add(kasten(x - 66, 186, 132, 162, { rx: 10, fill: "none", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "9 8" })); if (steht[i] !== undefined) add(kind(x, 340, 144, steht[i])); add(schrift([x, 376], `Spot ${i + 1}`)); });
}
function reiheText() {
  const n = steht.length; $("r2-text").textContent = n < 4 ? `Tap the kid for spot ${n + 1}.` : `Your line: ${steht.map(i => NAMEN[i][1]).join(", ")}. That is one of many.`;
  $("r2-neu").hidden = n < 4; if (n === 4 && $("a-r2").hidden) reiheFrage();
}
$("r2-neu").onclick = () => { steht = []; reiheBild(); reiheText(); }; reiheBild(); reiheText();
const reihen4 = (() => { const r = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) if (a !== b && b !== c && a !== c) r.push([a, b, c, 6 - a - b - c]); return r; })();
function alleReihen(t) { const add = malen($("r2"), 400); reihen4.forEach((r, k) => { if (t < 200 + k * 110) return; r.forEach((i, j) => { const e = schrift([44 + Math.floor(k / 6) * 176 + j * 34, 46 + (k % 6) * 60], NAMEN[i][0]); e.style.fill = NAMEN[i][2]; add(e); }); }); }
const reiheFrage = () => teile($("a-r2"), [
  { frage: "One kid was already in spot 1. How many kids could you still choose for spot 2?", einheit: "students", wert: 3, ok: "There are 4 kids, and one is already in spot 1. So 3 were left to choose for spot 2.", fehler: [{ wert: 4, text: "4 was the number for spot 1. Then one kid is already standing." }, { wert: 1, text: "1 kid goes into spot 2. The question asks how many you could choose from." }, { wert: 2, text: "There are 2 only at spot 3. At spot 2, just one kid is already in line." }], sonst: "There are 4 kids. One is already in spot 1.", hilfen: ["At the start there are 4 kids.", "One is already in spot 1: 4 − 1 = 3."] },
  { frage: "How many different lines can the 4 kids make?", einheit: "lines", wert: 24, tol: .01, dann: () => { $("r2-neu").hidden = true; bewegung($("r2"), 3200, alleReihen, 50); },
  ok: "For spot 1 you can choose from 4 kids, for spot 2 from 3, then 2, and at the end 1. Each choice goes with each next one: 4 × 3 × 2 × 1 = 24.",
  fehler: [{ wert: 10, text: "You did 4 + 3 + 2 + 1. Think of the tree: each kid in spot 1 goes with 3 kids for spot 2. So multiply." }, { wert: 16, text: "4 kids and 4 spots, that is right. But whoever is in spot 1 is not available for spot 2. The choices get fewer." }, { wert: 256, text: "That would be right if one kid could stand in more than one spot. But after each spot, one kid is gone." }, { wert: 12, text: "4 × 3 = 12 is the first two spots. For spot 3 there are still 2 kids to choose from." }, { wert: 4, text: "That is how many kids can stand in spot 1. Then the choosing goes on." }],
  sonst: "How many kids could you choose for spot 1? How many for spot 2? And then?", hilfen: ["Spot 1: 4 kids to choose from. Spot 2: 3 left.", "The first two spots: 4 × 3 = 12 ways.", "Spot 3: 2 left. Spot 4: 1 left. So 4 × 3 × 2 × 1 = 24."] }]);
const EIN = "ABCDEFGHIJ", ecke = (i, n, cx, cy, r) => { const w = 2 * Math.PI * i / n - Math.PI / 2; return [cx + r * Math.cos(w), cy + r * Math.sin(w)]; };
const haende = new Set(); let gewaehlt = null;
function handBild(t = null) {
  const add = malen($("r3"), 400), P = i => ecke(i, 5, 360, 205, 158), F = [KL, GR, ZF, "var(--gut)"]; let k = 0;
  if (t === null) for (const h of haende) add(linie(P(+h[0]), P(+h[1]), { stroke: KL, "stroke-width": 7 }));
  else mal(4, i => { let n = 0; for (let j = i + 1; j < 5; j++) { const u = weich(t, 200 + k++ * 330, 300); if (u) { add(linie(P(i), misch(P(i), P(j), u), { stroke: F[i], "stroke-width": 7 })); n++; } } if (n) { const e = add(schrift([24, 60 + i * 52], `${EIN[i]}: ${n} new`, "", "start")); e.style.fill = F[i]; } });
  mal(5, i => { const [x, y] = P(i), g = add(el("g")); g.append(kreis(x, y, 40, { fill: NAMEN[i][2], stroke: gewaehlt === i && t === null ? TX : PA, "stroke-width": gewaehlt === i && t === null ? 9 : 4 })); const s = gross([x, y + 2], NAMEN[i][0]); s.style.cssText = "fill:#fff;stroke:none"; g.append(s); if (t === null) tippbar(g, "Person " + NAMEN[i][0], () => handTipp(i)); });
}
function handTipp(i) {
  const m = $("r3-text"); if (gewaehlt === null || gewaehlt === i) { gewaehlt = gewaehlt === i ? null : i; m.textContent = gewaehlt === null ? "" : `${EIN[i]} holds out a hand. To whom?`; }
  else { const a = Math.min(i, gewaehlt), b = Math.max(i, gewaehlt), s = `${a}${b}`; m.textContent = haende.has(s) ? `${EIN[a]} and ${EIN[b]} have already shaken hands. Handshakes so far: ${haende.size}.` : (haende.add(s), `${EIN[a]} and ${EIN[b]} shake hands. Handshakes so far: ${haende.size}.`); gewaehlt = null; }
  fokusHalten($("r3"), () => handBild());
}
handBild();
teile($("a-r3"), [
  { frage: "How many handshakes are there in all?", einheit: "handshakes", wert: 10, dann: () => bewegung($("r3"), 3700, handBild, 93), ok: "Each line in the picture is one handshake. There are 10.",
    fehler: [{ wert: 20, text: "5 × 4 = 20. But then you count every handshake twice: once for A and once for B. It is only one." }, { wert: 25, text: "Nobody shakes their own hand." }, { wert: 5, text: "Then not everyone would have shaken hands with everyone. A alone shakes hands with 4 people." }, { wert: 4, text: "That is how often A shakes hands. The others shake hands with each other too." }, { wert: 15, text: "You did 5 + 4 + 3 + 2 + 1. But A shakes hands with only 4 people, not with A." }, { wert: 120, text: "Nobody is lining up here. You are counting pairs." }],
    sonst: "Go in order: A shakes hands with 4 people. Who does B still have to shake hands with?", hilfen: ["A shakes hands with B, C, D and E: 4 times.", "B already had A. New are C, D, E: 3 times. For C it is 2 more, for D 1 more.", "4 + 3 + 2 + 1 = 10."] },
  { frage: "There is another way: each of the 5 people shakes hands with 4 people, 5 × 4 = 20. Why do you have to divide by 2 after that?", antworten: [
    ["Because every handshake is counted twice", true, "The line between A and B is counted once for A and once for B. But it is only one handshake. So 5 × 4 ÷ 2 = 10."],
    ["Because everyone has two hands", false, "Each person uses only one hand. Look at the line between A and B: for whom did you count it?"],
    ["Because half of the people don’t join in", false, "All 5 join in. Look at the line between A and B: for whom did you count it?"]] }]);
(() => {
  const add = malen($("m1"), 285); mal(2, i => add(el("path", { d: `M${40 + i * 90} 84Q${40 + i * 90} 30 ${75 + i * 90} 30Q${110 + i * 90} 30 ${110 + i * 90} 84Z`, fill: ["#d6402b", "#2f6fb5"][i], stroke: "#3b2c21", "stroke-width": 3 })));
  mal(5, i => add(kasten(28 + i * 40, 112, 26, 94, { rx: 5, fill: ["#f4c62e", "#8a4fb0", "#2f8a4c", "#ffffff", "#4a5560"][i], stroke: "#3b2c21", "stroke-width": 3 })));
  mal(5, i => add(kasten(282 + i * 33, 90 - i % 2 * 14, 29, 116 + i % 2 * 14, { rx: 3, fill: NAMEN[i][2], stroke: "#3b2c21", "stroke-width": 3 }))); add(linie([268, 210], [462, 210], { stroke: "#7a4b2a", "stroke-width": 9 }));
  const P = i => ecke(i, 4, 598, 118, 82); mal(4, i => { for (let j = i + 1; j < 4; j++) add(linie(P(i), P(j), { stroke: "var(--leise)", "stroke-width": 4 })); }); mal(4, i => { const [x, y] = P(i), t = schrift([x, y + 2], EIN[i]); add(kreis(x, y, 25, { fill: NAMEN[i][2] })); t.style.cssText = "fill:#fff;stroke:none"; add(t); });
  ["1", "2", "3"].forEach((t, i) => add(gross([[128, 364, 598][i], 256], t)));
})();
$("heft-2").innerHTML = heftSchritte([
  ["<strong>How many combinations of 1 hat and 1 scarf are there?</strong> There are 2 hats and 5 scarves. One from each group, so multiply.", "2 × 5 = 10 combinations"],
  ["<strong>How many ways can you order 5 books on a shelf?</strong> There is only one of each book. So you have 1 fewer choice at each spot.", "5 × 4 × 3 × 2 × 1 = 120 orders"],
  ["<strong>4 teams play, each one against every other one exactly once. How many games is that?</strong> Each team has 3 opponents. A against B is the same game as B against A, so divide by 2.", "4 × 3 ÷ 2 = 6 games"]]);
function treppe(zahlen = false) {
  const add = malen($("m2"), 370); [[245, 150, "Silver", "#c9ced3", 5], [360, 110, "Gold", "#f4c62e", 6], [475, 186, "Bronze", "#cf8a4e", 4]].forEach(([x, y, t, f, n]) => { add(kasten(x - 57, y, 114, 220 - y, { fill: f, stroke: "#3b2c21", "stroke-width": 3 })); const e = add(schrift([x, 246], t)); if (t === "Bronze") { e.setAttribute("x", x + 6); } add(gross([x, y - 32], zahlen ? n : "?", "t-z")); });
  if (zahlen) add(schrift([24, 34], "Kids to choose from:", "t-z", "start"));
  mal(6, i => add(kind(70 + i * 116, 366, 96, i)));
}
treppe();
aufgabe($("a-m2"), { frage: "How many ways can the three medals be handed out?", einheit: "ways", wert: 120, tol: .01, dann: () => treppe(true),
  ok: "Gold: 6 kids to choose from. Silver: 5 left. Bronze: 4 left. So 6 × 5 × 4 = 120. You stop after three places because there are only three medals.",
  fehler: [{ wert: 720, text: "You counted all 6 places. But there are only three medals. Stop after the third place." }, { wert: 15, text: "You did 6 + 5 + 4. But each kid with gold goes with 5 kids for silver. So multiply." }, { wert: 216, text: "One kid can’t have both gold and silver. The choices get fewer each time." }, { wert: 18, text: "6 kids and 3 medals, that is right. But go place by place: how many kids can win gold? How many can win silver after that?" }, { wert: 20, text: "That is how many groups of three there are. But here it also matters who gets gold, silver and bronze." }, { wert: 6, text: "That is how many kids can win gold. Then go on with silver." }],
  sonst: "Go place by place: how many kids can win gold? How many can still win silver then?", hilfen: ["Gold: 6 kids to choose from.", "Silver: one kid already has gold. There are 5 left. Bronze: 4 left.", "6 × 5 × 4 = 120."] });
const BUNT = ["#d6402b", "#f4c62e", "#2f6fb5", "#ffffff", "#2f8a4c", "#8a4fb0"];
const gruppen = (svg, zeilen, unten) => { const add = malen(svg, 70 * zeilen.length + (unten ? 70 : 20)); zeilen.forEach(([t, n], i) => { const y = 46 + i * 70; add(schrift([20, y], t, "", "start")); if (n === "?") add(gross([330, y], "?", "t-z")); else mal(n, k => add(kasten(300 + k * 52, y - 19, 38, 38, { rx: i === 1 ? 19 : 6, fill: BUNT[(k + i * 2) % 6], stroke: "#3b2c21", "stroke-width": 2 }))); }); if (unten) add(schrift([20, 46 + zeilen.length * 70], unten, "t-klein", "start")); };
const leute = (svg, n, plaetze) => { const add = malen(svg, 250); mal(n, i => { const x = 360 + (i - (n - 1) / 2) * 62; add(kreis(x, 46, 26, { fill: NAMEN[i % 8][2] })); const s = schrift([x, 48], EIN[i]); s.style.cssText = "fill:#fff;stroke:none"; add(s); }); const a = Math.min(150, 700 / plaetze.length); plaetze.forEach((t, i) => { const x = 360 + (i - (plaetze.length - 1) / 2) * a; add(kasten(x - 34, 108, 68, 76, { rx: 9, fill: "none", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "9 8" })); add(schrift([x, 216], t)); }); };
const rundeUm = (svg, n, linien) => { const add = malen(svg, 330), P = i => ecke(i, n, 360, 166, 130); if (linien) mal(n, i => { for (let j = i + 1; j < n; j++) add(linie(P(i), P(j), { stroke: KL, "stroke-width": 3 })); }); mal(n, i => { const [x, y] = P(i); add(kreis(x, y, 26, { fill: NAMEN[i % 8][2] })); const s = schrift([x, y + 2], EIN[i]); s.style.cssText = "fill:#fff;stroke:none"; add(s); }); };
const prod = (n, k) => mal(k, i => n - i).reduce((a, b) => a * b, 1), kette = (n, k, z = "×") => mal(k, i => n - i).join(` ${z} `);
const NIMM = {
  gruppen() {
    let a, b, c; do { a = wuerfel([2, 3, 4, 5, 6]); b = wuerfel([3, 4, 5]); c = wuerfel([2, 3]); } while (a === 4 && b === 3 && c === 2);
    const [t, A, B, C, was] = wuerfel([["A sundae is made of 1 ice cream flavor, 1 sauce and 1 topping.", "ice cream flavors", "sauces", "toppings", "sundaes"], ["An outfit is made of 1 pair of pants, 1 shirt and 1 hat.", "pairs of pants", "shirts", "hats", "outfits"], ["A bike gets 1 frame, 1 seat and 1 bell.", "frames", "seats", "bells", "bikes"]]);
    return { zahl: [a, b, c], bild: s => gruppen(s, [[A, a], [B, b], [C, c]]), label: `${a} ${A}, ${b} ${B}, ${c} ${C}.`, text: `${t} There are ${a} different ${A}, ${b} different ${B} and ${c} different ${C}. Everything goes together.`, teile: [
      { frage: `First use only ${A} and ${B}. How many ways are there?`, wert: a * b, ok: `${a} × ${b} = ${a * b}.`, fehler: [{ wert: a + b, text: "You added. One from each group means: multiply." }], sonst: "One from each group: multiply the two numbers.", hilfen: ["One from each group means: multiply.", `${a} × ${b} = ${a * b}.`] },
      { frage: `How many different ${was} are there in all?`, wert: a * b * c, ok: `${a} × ${b} × ${c} = ${a * b * c}.`, fehler: [{ wert: a * b + c, text: `You did + ${c}. But each of the ${a * b} ways shows up ${c} times.` }, { wert: a + b + c, text: "You added everything. One from each group means: multiply." }, { wert: a * b, text: `You still need the ${C}.` }], sonst: `Each of the ${a * b} ways shows up ${c} times.`, hilfen: [`So far there are ${a * b}.`, `Each of them shows up ${c} times.`, `${a * b} × ${c} = ${a * b * c}.`] }] };
  },
  anteil() {
    const n = wuerfel([20, 25, 50]), k = wuerfel(mal(Math.floor(n * .8) - 2, i => i + 3).filter(k => k * 2 !== n && !(n === 20 && k === 12) && !(n === 20 && k === 5))), p = k * 100 / n;
    const [t, was] = wuerfel([["shoots at the basket n times and scores k times", "of made shots"], ["draws from a bag n times and gets red k times", "of red"]]), wer = wuerfel(["Lina", "Emre", "Noah", "Zoe"]);
    return { zahl: [n, k], bild: s => { const r = Math.ceil(n / 10), add = malen(s, r * 58 + 74); treffer(add, 80, 34, n, k, { a: 60, r: 17 }); legende(add, r * 58 + 44, ...(was === "of red" ? ["red", "another color"] : [])); }, label: `${n} circles, ${k} of them filled in.`, text: `${wer} ${t.replace("n times", n + " times").replace("k times", k + " times")}.`, teile: [
      { frage: "For relative frequency you divide by a number. Which one?", wert: n, ok: `You divide by all the trials, so by ${n}.`, auch: p, fehler: [{ wert: k, text: `${k} goes on top of the fraction. All the trials go on the bottom.` }, { wert: n - k, text: "Don’t divide by the other trials, divide by all of them." }], sonst: "How many trials were there in all?", hilfen: ["You divide by all the trials.", `That is ${n}.`] },
      { frage: `What is the relative frequency ${was} as a percent?`, einheit: "%", wert: p, auch: k / n, ok: `${br(k, n)} = ${zahl(k / n)} = ${p}%.`, fehler: [{ wert: k, text: `${k} is the frequency. Divide it by ${n}.` }, { wert: 100 - p, text: "That is the share of the other trials." }, { wert: k / (n - k) * 100, tol: 1, text: "You divided by the other trials. Divide by all of them." }], sonst: `Divide ${k} by ${n}. Then change it to a percent.`, hilfen: [`Divide: ${k} ÷ ${n}.`, `${k} ÷ ${n} = ${zahl(k / n)}.`, `${zahl(k / n)} = ${p}%.`] }] };
  },
  rueck() {
    const a = wuerfel([3, 4, 5, 6]), b = wuerfel([3, 4, 5, 6, 7, 8].filter(b => b !== a && !(a === 3 && b === 4))), n = a * b;
    return { zahl: [a, b], bild: s => gruppen(s, [["pairs of pants", a], ["shirts", "?"]], `${n} outfits in all`), label: `${a} pairs of pants, an unknown number of shirts, ${n} outfits in all.`, text: `This time backward: Tim has ${a} different pairs of pants and some different shirts. Every shirt goes with every pair of pants. He can wear ${n} different outfits of 1 pair of pants and 1 shirt.`, teile: [
      { frage: "How many shirts does he have?", einheit: "shirts", wert: b, ok: `${a} × ${b} = ${n}, so ${n} ÷ ${a} = ${b}.`, fehler: [{ wert: n - a, text: "You subtracted. But you get outfits by multiplying." }, { wert: n * a, text: "Multiplying takes you from shirts to outfits. Going backward, you divide." }], sonst: `${a} times what is ${n}?`, hilfen: ["Pants times shirts gives the outfits.", `${a} times what is ${n}?`, `${n} ÷ ${a} = ${b}.`] }] };
  },
  reihe() {
    const [n, k] = wuerfel([[6, 6], [7, 7], [5, 3], [7, 3], [8, 3], [7, 2], [9, 2]]), w = prod(n, k), alle = n === k;
    return { zahl: [n, k], bild: s => leute(s, n, mal(k, i => alle ? i + 1 : `Spot ${i + 1}`)), label: `${n} kids and ${k} spots.`, text: alle ? `${n} kids line up in a row. Each kid stands in exactly one spot.` : `${n} kids run a race. Only ${k === 2 ? "1st and 2nd place get" : "1st, 2nd and 3rd place get"} a prize. There are no ties.`, teile: [
      { frage: alle ? "How many different lines are possible?" : `How many ways are there to fill the first ${k} places?`, wert: w, ok: `${kette(n, k)} = ${w}.`, fehler: [{ wert: mal(k, i => n - i).reduce((a, b) => a + b, 0), text: "You added. Each choice goes with each next one. So multiply." }, { wert: n ** k, text: "After each spot, one kid is gone. You have 1 fewer choice each time." }, { wert: n * k, text: "Go spot by spot. You have 1 fewer choice each time." }, ...(alle ? [] : [{ wert: prod(n, n), text: `You counted all the spots. This is only about the first ${k}.` }, { wert: w / prod(k, k), text: "It also matters who is in which place. So you don’t divide here." }])], sonst: `For spot 1 there are ${n} kids. How many are there for spot 2?`, hilfen: [`Spot 1: ${n} kids to choose from.`, `Spot 2: ${n - 1} left. It goes down by 1 each time until ${k} spots are filled.`, `${kette(n, k)} = ${w}.`] }] };
  },
  paare() {
    const n = wuerfel([6, 7, 8, 9, 10]), w = n * (n - 1) / 2, [t, f] = wuerfel([[`${n} teams play a tournament. Each team plays every other team exactly once.`, "How many games is that?"], [`${n} people clink glasses. Each one clinks with every other person exactly once.`, "How many clinks are there?"]]);
    return { zahl: [n, 0], bild: s => rundeUm(s, n), danach: s => rundeUm(s, n, true), label: `${n} points in a circle.`, text: t, teile: [
      { frage: f, wert: w, ok: `Each one has ${n - 1} others: ${n} × ${n - 1} = ${n * (n - 1)}. Every pair is counted twice, so divide by 2: ${w}.`, fehler: [{ wert: n * (n - 1), text: "Now every pair is counted twice: A with B and B with A." }, { wert: n * n / 2, text: "Nobody is their own partner. Each one has only " + (n - 1) + " others." }, { wert: n * n, text: "Nobody is their own partner. And every pair is counted twice." }, { wert: n / 2, text: "That is how many pairs there can be at the same time. But everyone meets everyone." }], sonst: `How many others does A meet? Work that out for all ${n}. Think about the doubles.`, hilfen: [`Each one has ${n - 1} others.`, `${n} × ${n - 1} = ${n * (n - 1)}. Here every pair is counted twice.`, `${n * (n - 1)} ÷ 2 = ${w}.`] }] };
  },
  hoch() {
    const n = wuerfel([20, 25, 50]), f = wuerfel([4, 6, 8, 12]), k = wuerfel([3, 4, 6, 7, 8, 9]), N = n * f, w = k * f, [t, was, q] = wuerfel([[`In a factory, ${n} lamps are picked at random and tested. ${k} of them are broken. There are ${N} lamps in all.`, "broken", "The share is the same everywhere. How many lamps are broken in all, then?"], [`${n} students are picked at random and asked. ${k} of them have a dog. The whole school has ${N} students.`, "with a dog", "The share is the same everywhere. How many students at the school have a dog, then?"]]);
    return { zahl: [n, k, f], bild: s => hochBild(s, n, k, N, 0, was, was === "broken" ? "checked" : "asked"), danach: s => hochBild(s, n, k, N, w, was, was === "broken" ? "checked" : "asked"), label: `Checked: ${n}, ${was}: ${k}. Total: ${N}. Find the number ${was}.`, text: t + " Scale it up.", teile: [
      { frage: q, wert: w, ok: `${N} ÷ ${n} = ${f}. So ${f} × ${k} = ${w}. This is an estimate.`, fehler: [{ wert: k, text: `${k} was out of ${n}. But there are ${N} in all.` }, { wert: N - w, text: "Those are the others." }, { wert: f, text: `${f} is right as a middle step: that is how many times the group fits. Now multiply by ${k}.` }, { wert: N - n + k, text: "You added the gap. The share stays the same, so multiply." }], sonst: `How many times does ${n} fit into ${N}?`, hilfen: [`${N} ÷ ${n} = ${f}. That is how many times the group fits.`, `Each group has about ${k}.`, `${f} × ${k} = ${w}.`] }] };
  },
  code() {
    const [k, r] = wuerfel([[3, 2], [5, 2], [6, 2], [7, 2], [4, 3], [5, 3], [6, 3]]), w = k ** r;
    return { zahl: [k, r], bild: s => { const add = malen(s, 170); mal(r, i => { add(kasten(290 - (r - 2) * 50 + i * 100 - 40, 20, 80, 90, { rx: 10, fill: PA, stroke: TX, "stroke-width": 4 })); add(gross([290 - (r - 2) * 50 + i * 100, 67], "?", "t-z")); }); add(schrift([360, 144], `Digits: ${mal(k, i => i + 1).join(", ")}`, "t-gross")); }, label: `${r} empty boxes. Digits 1 to ${k}.`, text: `A secret code has ${r} places, shown by the question marks. Only the digits 1 to ${k} are allowed. The same digit can be used more than once.`, teile: [
      { frage: "How many secret codes are possible?", wert: w, ok: `At each place you can choose from all ${k} digits again: ${mal(r, () => k).join(" × ")} = ${w}.`, fehler: [{ wert: k * r, text: `You did ${k} × ${r}. But each first digit goes with all ${k} digits again.` }, { wert: prod(k, r), text: "That would be right if each digit could be used only once. Here it can be used more than once." }, { wert: r ** k, text: `The other way around: there are ${r} places, and each one has ${k} digits to choose from.` }], sonst: `How many digits can you choose for the first place? And for the second?`, hilfen: [`First place: ${k} digits to choose from.`, `Second place: ${k} again, because digits can repeat.`, `${mal(r, () => k).join(" × ")} = ${w}.`] }] };
  },
  denken() {
    if (Math.random() < .5) { const k = wuerfel([4, 5, 6, 7]);
      return { zahl: ["m", k], bild: s => { const add = malen(s, 130), a = 700 / (k + 1); mal(k + 1, i => { const x = 360 + (i - k / 2) * a; add(kreis(x, 65, 40, { fill: PA, stroke: TX, "stroke-width": 4, ...(i === k ? { "stroke-dasharray": "9 7" } : {}) })); add(schrift([x, 67], i === k ? "?" : "H", i === k ? "t-z" : "")); }); }, label: `Heads ${k} times, then a question mark.`, text: `A fair coin shows heads or tails. Heads came up ${k} times in a row, shown as H in the picture. Now it is flipped again.`, teile: [{ frage: "What is true about the next flip?", antworten: [["Tails is more likely, because tails is due", false, "The coin doesn’t know what happened before. It has no memory."], ["Heads is more likely, because heads is on a streak", false, "A streak doesn’t change the coin. It has no memory."], ["Heads and tails are equally likely", true, "The coin has no memory. Streaks are normal with chance."]] }] }; }
    const a = wuerfel([[5, 4], [4, 3], [5, 5]]), b = wuerfel([[200, 140], [300, 180], [400, 260]]);
    return { zahl: ["s", ...a, ...b], bild: s => { const add = malen(s, 130); [["Lea", ...a], ["Tim", ...b]].forEach(([n, w, k], i) => { add(schrift([24, 36 + i * 58], n, "", "start")); add(schrift([130, 36 + i * 58], `${w} shots, ${k} made`, i ? "t-gross" : "t-klein", "start")); }); }, label: `Lea: ${a[0]} shots, ${a[1]} made. Tim: ${b[0]} shots, ${b[1]} made.`, text: `Lea takes ${a[0]} shots and makes ${a[1]}. Tim takes ${b[0]} shots and makes ${b[1]}.`, teile: [{ frage: "Whose shooting skill can you judge more accurately?", antworten: [["Lea’s, because she has the higher rate", false, `Her rate is higher. But with only ${a[0]} shots, that could be chance.`], ["Tim’s, because he shot many more times", true, "With many trials, the relative frequency is steadier. So it is the better estimate."], ["Both equally well", false, "Think of the picture with 10 and with 1,000 rolls. When did the bars jump around?"]] }] };
  }
};
const PLAN = ["gruppen", "anteil", "rueck", "reihe", "denken", "paare", "hoch", "code"];
let richtig = 0, nr = 0, fig = null;
function gezaehlt(zaehlt, warum) {
  $("ueb-neu").classList.add("haupt"); if (!zaehlt) { $("ueb-stand").textContent = `${warum} Try another one. ${richtig} of 3 problems correct.`; return; }
  richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
  if (richtig >= 3) { fertigMit($("ueben")); $("ueb-neu").classList.remove("haupt"); }
}
function ueben() {
  const art = PLAN[nr] || wuerfel(PLAN), alt = fig && String(fig.zahl); let a; nr++; do a = NIMM[art](); while (String(a.zahl) === alt);
  fig = a; $("ueb-neu").classList.remove("haupt"); a.bild($("s7")); $("s7").setAttribute("aria-label", a.label); $("ueb-gegeben").textContent = a.text;
  const l = a.teile.map(t => { if (t.antworten) return t; const f = (t.fehler || []).filter((x, i, alle) => Math.abs(x.wert - t.wert) > .02 && !alle.slice(0, i).some(y => Math.abs(y.wert - x.wert) < 1e-6)); return { ...t, fehler: f }; });
  let daneben = 0; if (l[0].antworten) l[0].dann = n => { daneben = n; };
  teile($("a-ueben"), l, { offen: true, ende: z => { a.danach?.($("s7")); gezaehlt(z && !daneben, daneben ? "This one doesn’t count, because you may have guessed." : "This one was already in the help."); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => $("a-ueben").wert;
function fruehstueck(svg) {
  const add = malen(svg, 380), R = "#7a4b2a"; add(kasten(0, 0, 720, 380, { fill: "#fdf3df" })); profDazu(add, 620, 366, 1.35, ["steht", { arm: [60, 100] }], true);
  add(kasten(16, 316, 500, 18, { fill: "#c98f56", stroke: R, "stroke-width": 3 })); for (const x of [40, 490]) add(linie([x, 334], [x, 370], { stroke: R, "stroke-width": 12 }));
  const t = (y, s) => add(schrift([24, y], s, "", "start")); t(56, "4 breads"); t(154, "3 toppings"); t(262, "2 drinks");
  mal(4, i => add(el("path", { d: `M${280 + i * 70} 78V46Q${270 + i * 70} 22 ${307 + i * 70} 22Q${344 + i * 70} 22 ${334 + i * 70} 46V78Z`, fill: ["#e0ad68", "#a8713a", "#f3dcae", "#6b4524"][i], stroke: "#5b3314", "stroke-width": 4, "stroke-linejoin": "round" })));
  mal(3, i => { add(kasten(284 + i * 84, 132, 56, 48, { rx: 6, fill: ["#c22a22", "#f4c62e", "#6b3f1d"][i], stroke: "#3b2c21", "stroke-width": 3 })); add(kasten(280 + i * 84, 118, 64, 16, { rx: 4, fill: "#fff", stroke: "#3b2c21", "stroke-width": 3 })); });
  mal(2, i => add(el("path", { d: `M${240 + i * 100} 230H${296 + i * 100}L${288 + i * 100} 312H${248 + i * 100}Z`, fill: ["#ffffff", "#f39a2b"][i], stroke: "#3b2c21", "stroke-width": 3 })));
}
fruehstueck($("w1")); fruehstueck($("w2"));
erwisch([["3 toppings go with each bread.", "This line is right. Every topping can go on every bread."], ["4 × 3 = 12. There are 12 different sandwiches.", "This line is right. One from each group, so multiply."], ["Then there are 2 drinks: 12 + 2 = 14 breakfasts.", null], ["On day 15, I will have to repeat a breakfast.", "That follows from his line before. The first mistake is higher up."]],
  { richtig: { 3: "Each of the 12 sandwiches goes with each of the 2 drinks: 12 × 2.", 4: "" }, tipp: "Each sandwich can go with either drink. Where does he get this wrong?", ok: "He added the drinks. But each sandwich comes with each drink." });
aufgabe($("a-w2"), { frage: "How many different breakfasts are there?", einheit: "breakfasts", wert: 24, tol: .01, ok: "12 sandwiches, each with 2 drinks: 12 × 2 = 24. Or in one step, 4 × 3 × 2 = 24.",
  fehler: [{ wert: 14, text: "That is his wrong answer. Each of the 12 sandwiches goes with each of the 2 drinks." }, { wert: 9, text: "You added everything. One from each group means: multiply." }, { wert: 12, text: "Those are the sandwiches. Now comes the choice of drink." }], sonst: "There are 12 sandwiches. Each of them comes with 2 drinks.", hilfen: ["4 × 3 = 12 sandwiches.", "Each of them comes with one drink and with the other.", "12 × 2 = 24."] });
const FUENF = [1, 5, 2, 2, 4]; bude($("z1"), { wuerfe: FUENF, schirm: "zu", offen: true, gesicht: "verlegen", absetzen: true });
function schluss(t) {
  const an = t > 700, da = t > 1900, { add } = bude($("z1"), { wuerfe: da ? [...FUENF, 6] : FUENF, schirm: an ? "auf" : "zu", offen: !da, absetzen: true, gesicht: t > 2900 ? "erschrocken" : "freundlich" });
  if (!da) return; const u = weich(t, 2200, 600), y = 64 + u * 66; add(el("path", { d: u < 1 ? `M167 ${y - 14}a19 19 0 1 0 38 0a19 19 0 1 0-38 0` : `M150 ${y + 8}Q160 ${y - 30} 186 ${y - 28}Q214 ${y - 30} 222 ${y + 10}Q212 ${y + 24} 204 ${y + 4}Q196 ${y + 30} 184 ${y + 2}Q172 ${y + 22} 166 ${y + 2}Q156 ${y + 18} 150 ${y + 8}Z`, fill: "#ffb3c8", stroke: "#d46a8c", "stroke-width": 3 }));
}
wahl($("a-z1"), { frage: "The professor wants to stay dry. What do you tell him before the next roll?", antworten: [
  ["Umbrella open. Five numbers bring water, only one brings ice cream.", true, "That is true for every roll, no matter what happened before. This time a six came after all. Your advice was still good: nobody could know that ahead of time."],
  ["Umbrella closed. After five rolls without a six, a six is due.", false, "He thought so too at first. Does the number cube know what happened before?"],
  ["Umbrella open. This number cube never rolls a six.", false, "Opening the umbrella is good. But the reason is wrong: the number cube is fair. A six is always possible."]],
  dann: () => { bewegung($("z1"), 3400, schluss, 93); $("blase-ende").textContent = "Professor Thumb: “The umbrella was right. Only the ice cream didn’t know that.”"; $("blase-ende").hidden = false; $("ende-merke").hidden = false; } });
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d) ([+−·×÷=]) (?=[\d?])/g, "$1\u00a0$2\u00a0").replace(/(\d) (?=%|€)/g, "$1\u00a0").replace(/(\d)-mal/g, "$1\u2011mal"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachAntwort("a-g1", { satz: "“The number cube doesn’t remember a thing. I do: the umbrella stays open.”" });
nachAntwort("a-r3", { seite: "links", satz: "“I shook my own hand too. I guess that doesn’t count.”" });
nachAntwort("a-w2", { gesicht: "verlegen", satz: "“Then I have missed ten breakfasts.”" });
starten();

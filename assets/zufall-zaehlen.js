"use strict";
/* Lektion Zufall und Möglichkeiten: Zeichnungen, Zufallsversuche und Inhalt. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben: gezählt orange, alle Versuche blau, gesucht lila. Versuche laufen mit echtem Zufall, Aufgaben mit fester Lösung haben feste, vorher gewürfelte Daten. */
const W6 = () => 1 + Math.floor(Math.random() * 6), mal = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const br = (o, u) => bruch(o, u), KL = "var(--klein)", GR = "var(--gross)", ZF = "var(--z)", TX = "var(--text)", PA = "var(--papier)";
const malen = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${h}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const gross = (p, t, kl = "", anker) => { const e = schrift(p, t, kl, anker); e.classList.add("gr"); return e; };
const kasten = (x, y, width, height, attr) => el("rect", { x, y, width, height, ...attr }), kreis = (cx, cy, r, attr) => el("circle", { cx, cy, r, ...attr });
/* Ein Ding im Bild wird zum Knopf, auch mit der Tastatur */
function tippbar(e, name, f) {
  e.classList.add("tippbar"); for (const [k, v] of [["role", "button"], ["tabindex", 0], ["aria-label", name]]) e.setAttribute(k, v);
  e.addEventListener("click", f); e.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); f(); } }); return e;
}
/* Nach dem Neuzeichnen den Tastaturfokus auf demselben Knopf lassen */
const fokusHalten = (svg, f) => { const n = svg.contains(document.activeElement) && document.activeElement.getAttribute("aria-label"); f(); if (n) [...svg.querySelectorAll(".tippbar")].find(e => e.getAttribute("aria-label") === n)?.focus({ preventScroll: true }); };

/* ---------- Aufgaben mit mehreren Teilen ---------- */
function wahl(ziel, { frage, antworten, dann, offen = false }) {
  ziel.hidden = false; let daneben = 0;
  ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort");
  for (const [t, ja, rueck] of antworten) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t; box.querySelector(".auswahl").append(b);
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = `<p>${ja ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (!ja) return void daneben++;
      box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (!offen) geloest(ziel, aus); dann && dann(daneben);
    };
  }
}
/* liste: Aufgaben wie bei aufgabe() oder wahl(), nacheinander im selben Kasten. Wer gleich das Endergebnis eintippt, ist fertig.
   ende(zaehlt): zaehlt ist false, wenn die Lösung schon ganz in der Hilfe stand. offen: Seite noch nicht als fertig melden (Üben). */
function teile(ziel, liste, { ende, offen = false } = {}) {
  const n = liste.length, letzt = liste[n - 1], zuvor = []; let i = 0, zaehlt = true;
  const los = () => {
    const t = liste[i], schluss = i === n - 1, frage = (n > 1 ? `Teil ${i + 1} von ${n}: ` : "") + t.frage;
    const weiter = () => { t.dann?.(); if (schluss) return ende?.(zaehlt); zuvor.push(t.kurz || t.ok); i++; los(); inSicht(ziel); ziel.querySelector("input")?.focus({ preventScroll: true }); };
    ziel.wert = t.wert;
    if (t.antworten) wahl(ziel, { ...t, frage, offen: offen || !schluss, dann: weiter });
    else aufgabe(ziel, { tol: .01, einheit: "", ...(!schluss && letzt.wert !== undefined ? { auch: letzt.wert } : {}), ...t, frage, offen: offen || !schluss, dann: (v, stufe) => {
      if (t.hilfen?.length && stufe >= t.hilfen.length) zaehlt = false;
      const e = lies(ziel.querySelector("input").value);
      if (schluss || letzt.wert === undefined || nahe(e, t.wert, t.tol ?? .01) || nahe(e, t.auch ?? NaN, .006)) return weiter();
      i = n - 1; ziel.wert = letzt.wert; const a = ziel.querySelector(".antwort"); ziel.querySelector(".aufgabe>p:not(.war)").textContent = letzt.frage; ziel.querySelector(".eingabe>span").textContent = letzt.einheit || "";
      a.innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Endergebnis. ${letzt.ok}</p>`; if (!offen) geloest(ziel, a); letzt.dann?.(); ende?.(zaehlt);
    } });
    if (zuvor.length) ziel.firstChild.insertAdjacentHTML("afterbegin", `<p class="war"><strong>Richtig.</strong> ${zuvor[zuvor.length - 1]}</p>`);
  };
  ziel.hidden = false; los();
}

/* ---------- Kleine Bilder ---------- */
const AUGEN = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/* Würfel, Mitte (x|y), Kante s. n = Augen, "?" oder leer. mark: orange umrandet */
function wuerfelBild(add, x, y, s, n, { mark = false, farbe = null } = {}) {
  const g = el("g"); add(g);
  g.append(kasten(x - s / 2, y - s / 2, s, s, { rx: s * .18, fill: farbe || PA, stroke: mark ? KL : n ? TX : "var(--leise)", "stroke-width": mark ? 8 : 3.5, ...(n === "?" || !n ? { "stroke-dasharray": "9 7" } : {}) }));
  if (n === "?") g.append(s > 60 ? gross([x, y + 3], "?", "t-z") : schrift([x, y + 2], "?", "t-z"));
  else for (const [a, b] of AUGEN[n] || []) g.append(kreis(x + a * s * .26, y + b * s * .26, s * .095, { fill: farbe ? "#fff" : mark ? KL : TX }));
  return g;
}
const TROPFEN = (x, y, r = 6) => el("path", { d: `M${x} ${y - r * 1.8}Q${x + r * 1.3} ${y} ${x} ${y + r}Q${x - r * 1.3} ${y} ${x} ${y - r * 1.8}Z`, fill: "#3f95d1", stroke: "#1f6397", "stroke-width": 1.5 });
/* n Kreise, k davon ausgefüllt (Treffer), Reihenfolge fest gemischt */
function treffer(add, x, y, n, k, { spalten = 10, a = 42, r = 14 } = {}) {
  const f = mal(n, i => i < k); let s = 7 * n + k; for (let i = n - 1; i > 0; i--) { s = (s * 1103 + 377) % 10007; const j = s % (i + 1); [f[i], f[j]] = [f[j], f[i]]; }
  f.forEach((ja, i) => add(kreis(x + (i % spalten) * a, y + Math.floor(i / spalten) * a, r, { fill: ja ? KL : "none", stroke: ja ? KL : "var(--leise)", "stroke-width": 3 })));
}
/* Was die Kreise bedeuten */
const legende = (add, y, ja = "Treffer", nein = "daneben") => { add(kreis(150, y, 14, { fill: KL, stroke: KL, "stroke-width": 3 })); add(schrift([176, y + 2], ja, "t-klein", "start")); add(kreis(430, y, 14, { fill: "none", stroke: "var(--leise)", "stroke-width": 3 })); add(schrift([456, y + 2], nein, "", "start")); };
const HOSEN = [["blau", "#3a6ea5"], ["grau", "#858c96"], ["beige", "#dcb878"]], SHIRTS = [["rot", "#d6402b"], ["gelb", "#f4c62e"], ["weiß", "#ffffff"], ["lila", "#8a4fb0"]];
const SHIRT = "M-.52-.26L-.2-.5Q0-.36.2-.5L.52-.26L.38-.04L.25-.13V.42H-.25V-.13L-.38-.04Z", HOSE = "M-.25-.45H.25L.31.5H.07L0-.12L-.07.5H-.31Z";
const stoff = (d, x, y, s, fill) => el("path", { d, transform: `translate(${x} ${y}) scale(${s})`, fill, stroke: "#3b2c21", "stroke-width": 3 / s, "stroke-linejoin": "round" });
/* Ein Outfit, Mitte (x|y), Gesamthöhe s */
const outfit = (x, y, s, h, t) => { const g = el("g"); g.append(stoff(HOSE, x, y + s * .22, s * .56, HOSEN[h][1]), stoff(SHIRT, x, y - s * .25, s * .56, SHIRTS[t][1])); return g; };
const NAMEN = [["A", "Ali", "#d6402b"], ["B", "Bea", "#2f6fb5"], ["C", "Cem", "#2f8a4c"], ["D", "Dana", "#8a4fb0"], ["E", "Eva", "#b8730a"], ["F", "Finn", "#4a5560"], ["G", "", "#a02d5e"], ["H", "", "#0b6868"]];
/* Kind von vorne mit Buchstaben auf dem Bauch, Füße bei (x|y), Höhe s */
function kind(x, y, s, i) {
  const g = el("g"), k = s / 100, p = (d, a) => g.append(el("path", { d, transform: `translate(${x} ${y}) scale(${k})`, "stroke-linejoin": "round", ...a }));
  p("M-15-34V-3H-3V-30H3V-3H15V-34Z", { fill: "#3d4754" }); p("M-24-66Q0-76 24-66L22-28H-22Z", { fill: NAMEN[i][2], stroke: "#3b2c21", "stroke-width": 2 });
  g.append(kreis(x, y - 83 * k, 16 * k, { fill: ["#f2c6a0", "#c98d5e", "#e2ab7c", "#8a5a3a"][i % 4], stroke: "#3b2c21", "stroke-width": 2 }));
  p("M-17-85Q-16-102 0-102Q16-102 17-85Q8-94 0-93Q-8-94-17-85Z", { fill: ["#3b2c21", "#b5701f", "#1d1a19", "#5b2714"][(i + 1) % 4] });
  const t = schrift([x, y - 46 * k], NAMEN[i][0]); t.style.cssText = `fill:#fff;stroke:none;font-size:${31 * k}px;font-weight:800`; g.append(t); return g;
}
const profDazu = (add, x, y, s, h = "steht", links = false) => { const p = add(el("g", { class: "prof-da", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) scale(${links ? s : -s} ${s})` })); p.innerHTML = profBild(h); return p; };

/* ---------- 1 Die Wurfbude ---------- */
const FILMWURF = [3, 1, 4, 4, 2, 5], MITSCHIRM = { arm: [130, 175], arm2: [-14, 4], hand: "faust" };
const SCHIRMAUF = `<path d="M-28.5-112L-14-206" stroke="#3b2c21" stroke-width="3"/><path d="M-82-160Q-78-206-14-210Q50-206 54-160Q43-170 32-162Q21-172 9-163Q-3-173-14-163Q-26-173-37-163Q-49-172-60-162Q-71-170-82-160Z" fill="#c22a22" stroke="#6b1512" stroke-width="2"/><path d="M-37-163Q-34-196-14-210Q4-196 9-163M-14-210V-217" fill="none" stroke="#6b1512" stroke-width="2"/>`;
const SCHIRMZU = `<path d="M-16-46V4" stroke="#3b2c21" stroke-width="3"/><path d="M-20-38L-12-38L-15.4 0H-16.6Z" fill="#c22a22" stroke="#6b1512" stroke-width="1.5"/>`;
/* wuerfe: Zahlen auf dem Streifen unten. schirm: auf | zu. nass, gesicht. offen: das nächste Feld zeigt ein Fragezeichen */
function bude(svg, { wuerfe = [], schirm = "auf", nass = false, gesicht = "freundlich", offen = false, absetzen = false } = {}) {
  svg.classList.add("hell"); const add = malen(svg, 450), t = (x, y, s, f) => { const e = schrift([x, y], s); e.style.cssText = `fill:${f};stroke:#fff;font-size:33px`; return add(e); };
  add(kasten(0, 0, 720, 340, { fill: "#cdeafc" })); add(kasten(0, 330, 720, 120, { fill: "#8cc36c" }));
  add(el("path", { d: "M36 366V26H300", fill: "none", stroke: "#7a4b2a", "stroke-width": 12, "stroke-linejoin": "round" })); // Pfosten mit Balken
  add(linie([186, 30], [186, 44], { stroke: "#444", "stroke-width": 4 }));
  const eimer = add(el("g")); eimer.style.transformOrigin = "186px 50px"; eimer.append(el("path", { d: "M152 46H220L212 104H160Z", fill: "#8f9aa5", stroke: "#3f474f", "stroke-width": 4, "stroke-linejoin": "round" }), el("path", { d: "M155 64H217M157 88H215", stroke: "#5f6a75", "stroke-width": 3 }), el("ellipse", { cx: 186, cy: 46, rx: 34, ry: 7, fill: nass ? "#3f474f" : "#3f95d1", stroke: "#3f474f", "stroke-width": 3 }));
  if (nass) eimer.style.transform = "rotate(110deg)"; // umgekippt und leer
  if (nass) add(el("ellipse", { cx: 172, cy: 366, rx: 92, ry: 14, fill: "#4a9ad0" }));
  add(el("path", { d: "M352 304V366M462 304V366", stroke: "#7a4b2a", "stroke-width": 10 })); add(kasten(326, 292, 162, 16, { fill: "#c98f56", stroke: "#7a4b2a", "stroke-width": 3 }));
  const w = wuerfe[wuerfe.length - 1], stein = wuerfelBild(add, 407, 250, 78, offen ? "?" : w || "?", {}); stein.style.transformOrigin = "407px 250px";
  add(kasten(506, 96, 200, 196, { rx: 8, fill: "#fff", stroke: "#24221f", "stroke-width": 3 })); add(linie([606, 292], [606, 366], { stroke: "#7a4b2a", "stroke-width": 10 }));
  t(606, 126, "Sechs:", "#24221f"); t(606, 166, "1 Eis", "#1d6b34"); t(606, 222, "sonst:", "#24221f"); t(606, 262, "Wasser", "#1259a8");
  const auf = schirm === "auf", p = add(el("g", { class: "prof-da", "stroke-linecap": "round", "stroke-linejoin": "round", transform: "translate(170 362) scale(-1.15 1.15)" }));
  let bild = profBild(["steht", { ...(auf ? MITSCHIRM : {}), gesicht }]); if (nass) bild = bild.replaceAll("#f3f1ec", "#a9cfe8").replaceAll("#8d6538", "#5f4a35").replaceAll("#9a7040", "#6b533b");
  p.innerHTML = bild + `<g class="schirm">${auf ? SCHIRMAUF : SCHIRMZU}</g>`;
  if (nass) for (const [x, y] of [[132, 240], [210, 252], [150, 300], [196, 312], [118, 200], [222, 206], [168, 268]]) add(TROPFEN(x, y, 6));
  if (absetzen) add(linie([313, 390], [313, 436], { stroke: "#24221f", "stroke-width": 4 })); // fünf Würfe, dann der sechste
  mal(6, i => wuerfelBild(add, 40 + i * 58 + (absetzen && i === 5 ? 26 : 0), 412, 48, i < wuerfe.length ? wuerfe[i] : offen && i === wuerfe.length ? "?" : "", { mark: wuerfe[i] === 6 }));
  if (svg.dataset.hoch) denkRaum(svg, +svg.dataset.hoch, "#cdeafc"); // im Film: Platz für die Denkblase
  return { p, eimer, stein, add };
}
/* Der Stein rollt, dann ist die neue Zahl da. Danach Wasser oder Eis. */
async function wurfZeigen(svg, vorher, neu, { schirm = "auf", alt = () => false, gesicht = "freundlich", absetzen = false, nachher = () => {} } = {}) {
  if (!ruhig) {
    const { stein } = bude(svg, { wuerfe: vorher, schirm, gesicht, absetzen }); await stein.animate([{ transform: "none" }, { transform: "translateY(-70px) rotate(200deg)" }, { transform: "rotate(360deg)" }], { duration: 420, easing: "ease-in-out" }).finished; if (alt()) return;
  }
  const alle = [...vorher, neu], trocken = schirm === "auf" || neu === 6, b = bude(svg, { wuerfe: alle, schirm, gesicht, absetzen });
  if (neu === 6) { b.add(el("path", { d: "M392 172L422 172L407 214Z", fill: "#d99a4e", stroke: "#8a5a22", "stroke-width": 3 })); b.add(kreis(407, 162, 19, { fill: "#ffb3c8", stroke: "#d46a8c", "stroke-width": 3 })); return; }
  if (ruhig) { if (!trocken) { bude(svg, { wuerfe: alle, schirm, nass: true, gesicht: "erschrocken", absetzen }); nachher(); } return; }
  b.eimer.animate([{ transform: "none" }, { transform: "rotate(110deg)", offset: .3 }, { transform: "rotate(110deg)", offset: .7 }, { transform: "none" }], { duration: 620 });
  const tr = mal(16, i => { const x = 156 + i * 4, d = b.add(TROPFEN(x, 108, 7)), y = schirm === "auf" ? 24 + Math.abs(i - 7.5) * 3 : 60, seite = (i - 7.5) * 14; d.setAttribute("opacity", 0);
    return d.animate([{ opacity: 1, transform: "none" }, { opacity: 1, transform: `translate(0,${y}px)`, offset: .35 }, { opacity: 1, transform: `translate(${schirm === "auf" ? seite : seite * .3}px,${schirm === "auf" ? y + 60 : 220}px)` }], { duration: 480, delay: 130 + (i % 4) * 40, easing: "ease-in" }).finished; });
  await warte(330); if (alt()) return;
  if (!trocken) { bude(svg, { wuerfe: alle, schirm, nass: true, gesicht: "erschrocken", absetzen }); return nachher(); }
  await Promise.all(tr);
}
/* Denkblase: fünf Würfe ohne Sechs, was kommt jetzt? Am Schluss: Kommt die Sechs jetzt eher? */
const denkReihe = (g, sechster, mehr = {}) => { FILMWURF.slice(0, 5).forEach((w, i) => wuerfelBild(e => (g.append(e), e), 126 + i * 74, -108, 60, w, {})); wuerfelBild(e => (g.append(e), e), 548, -108, 104, sechster, mehr); };
const wasKommt = g => denkReihe(g, "?");
const jetztSechs = g => { denkReihe(g, 6); g.append(el("rect", { x: 486, y: -170, width: 124, height: 124, rx: 22, fill: "none", stroke: "#b84a00", "stroke-width": 9 })); }; // sein Denkfehler: Die Sechs ist dran
const jetztEher = g => { wuerfelBild(e => (g.append(e), e), 214, -108, 116, 6, {}); denkText(g, 450, -106, "eher?", 100, DENKFRAGE); };
async function szeneBude(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = "Professor Daumen: " + t; blase.hidden = false; };
  blase.hidden = true; ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen steht unter einem Eimer mit Wasser und hält einen Schirm. Er würfelt fünfmal, nie kommt eine Sechs. In seiner Denkblase sind die fünf Würfe, dann ein Würfel mit Fragezeichen. Dann denkt er: Jetzt kommt die Sechs. Er macht den Schirm zu. Beim sechsten Wurf kommt eine Fünf. Der Eimer kippt, und er ist nass. In der Denkblase ist jetzt ein Würfel mit Sechs, daneben steht: eher, mit Fragezeichen."></svg>';
  const svg = ziel.firstChild, NASS = "„Der Würfel hat wohl nicht mitgezählt.“", absetzen = true, fuenf = FILMWURF.slice(0, 5), KASTEN = { x: 30, y: -208, b: 650, h: 200 }; svg.dataset.hoch = 214;
  const frage = () => denkBlase(svg, { ...KASTEN, kopf: [250, 210] }, jetztEher);
  if (ruhig) { bude(svg, { wuerfe: FILMWURF, schirm: "zu", nass: true, gesicht: "erschrocken", absetzen }); frage(); sag(NASS); return fertig(); }
  bude(svg, { absetzen }); await warte(400); if (alt()) return;
  await wurfZeigen(svg, [], fuenf[0], { alt, absetzen }); if (alt()) return;
  for (let i = 2; i <= 5; i++) { bude(svg, { wuerfe: fuenf.slice(0, i), absetzen }); await warte(260); if (alt()) return; }
  await denkAblauf(svg, alt, { ...KASTEN, kopf: [282, 212] }, wasKommt, jetztSechs); if (alt()) return;
  bude(svg, { wuerfe: fuenf, schirm: "zu", gesicht: "stolz", absetzen }); sag("„Den Schirm brauche ich nicht mehr.“"); await warte(1000); if (alt()) return;
  await wurfZeigen(svg, fuenf, 5, { schirm: "zu", alt, gesicht: "stolz", absetzen, nachher: () => sag(NASS) }); if (alt()) return;
  await warte(900); if (alt()) return;
  await denkBlende(frage(), 0, 1); await warte(1300); if (!alt()) fertig();
}
let meine = [], rollt = false; bude($("b1"));
$("b1-los").onclick = async () => {
  if (rollt) return; if (meine.length === 6) meine = [];
  const neu = W6(), vorher = meine; meine = [...meine, neu]; rollt = true; await wurfZeigen($("b1"), vorher, neu); rollt = false;
  const n = meine.length, s = meine.filter(v => v === 6).length;
  $("b1-text").textContent = n < 6 ? `Wurf ${n}: eine ${neu}. ${neu === 6 ? "Ein Eis!" : "Wasser, aber der Schirm ist auf."}` : `6 Würfe, ${s === 0 ? "keine Sechs" : s === 1 ? "eine Sechs" : s + " Sechsen"}. Beim nächsten Mal sieht es anders aus. Sechs Würfe sind zu wenig, um etwas über den Würfel zu lernen.`;
  $("b1-los").textContent = n === 6 ? "Noch einmal 6 Würfe" : "Würfeln"; if (n === 6) { fertigMit($("bude-1")); inSicht($("b1-text")); }
};
beimZeigen["bude-1"] = einmal(filmBuehne($("bude-1"), szeneBude));

/* ---------- 2 Kein Gedächtnis ---------- */
(() => {
  const add = malen($("c1"), 230), ball = (x, y, rot) => { add(kreis(x, y, 27, { fill: rot ? "#d6402b" : "#2f6fb5", stroke: "#24221f", "stroke-width": 3 })); };
  add(el("path", { d: "M205 40Q170 210 250 216H470Q550 210 515 40", fill: "var(--leise)", "fill-opacity": .14, stroke: TX, "stroke-width": 5 })); add(el("path", { d: "M192 40H528", stroke: TX, "stroke-width": 8, "stroke-linecap": "round" }));
  [[270, 180, 1], [330, 182, 1], [390, 180, 0], [450, 180, 1], [305, 128, 1], [420, 128, 1]].forEach(b => ball(...b));
  add(schrift([90, 130], "5 rot")).style.fill = "#d6402b"; add(schrift([630, 130], "1 blau", "t-gross"));
})();
const SICHER = [
  ["Die Kugel ist grün.", 0, "Im Beutel ist keine grüne Kugel. Das kann nicht passieren."],
  ["Die Kugel ist rot.", 1, "Meistens wird es Rot. Aber die blaue Kugel ist auch im Beutel. Es kann also anders kommen.", "Fast sicher ist noch nicht sicher."],
  ["Die Kugel ist rot oder blau.", 2, "Andere Farben gibt es im Beutel nicht. Eine von beiden kommt immer."],
  ["Die Kugel ist blau.", 1, "Es klappt nur selten. Aber eine blaue Kugel ist da, also kann es passieren."]];
let sicherDa = 0;
SICHER.forEach(([t, r, warum, extra]) => {
  const d = document.createElement("div"); d.innerHTML = `<p>${t}</p><div class="drei" role="group" aria-label="${t}"></div>`; $("sicher-zeilen").append(d);
  ["unmöglich", "möglich, aber nicht sicher", "sicher"].forEach((w, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = w; d.lastChild.append(b); b.onclick = () => {
    const m = $("sicher-text"); if (i !== r) { m.className = "antwort hinweis"; m.textContent = `„${t}“ ${warum}`; return inSicht(m); }
    b.classList.add("ja"); d.querySelectorAll("button").forEach(x => { x.disabled = true; }); sicherDa++; m.className = "antwort ok"; const satz = `<p><strong>Richtig.</strong> ${extra || warum}</p>`; m.innerHTML = satz;
    if (sicherDa === SICHER.length) { m.innerHTML = "<div>" + satz + "<p><strong>Unmöglich:</strong> kommt nie. <strong>Sicher:</strong> kommt immer. <strong>Möglich, aber nicht sicher:</strong> kann kommen, muss aber nicht.</p></div>"; geloest(m, m); } inSicht(m); }; });
});

/* Sechs Säulen. hoehen: Werte, max: Wert ganz oben, text: was über der Säule steht */
function saeulen(add, y0, h, werte, max, text, { x0 = 90, a = 104, b = 66, mark = 5 } = {}) {
  werte.forEach((v, i) => { const x = x0 + i * a, hh = Math.min(v / max, 1.03) * h; add(kasten(x - b / 2, y0 - hh, b, hh, { fill: i === mark ? KL : GR, "fill-opacity": .7 })); if (text) add(schrift([x, y0 - hh - 20], text(v), i === mark ? "t-klein" : "t-gross")); wuerfelBild(add, x, y0 + 36, 48, i + 1); });
  add(linie([x0 - a / 2 + 4, y0], [x0 + 5.5 * a - 4, y0], { stroke: TX, "stroke-width": 4 }));
}
function gedBild(z, u = 1) {
  const add = malen($("g1"), 490); [3, 1, 4, 4, 2, "?"].forEach((n, i) => wuerfelBild(add, 90 + i * 104, 44, 66, n));
  add(schrift([298, 104], "5-mal keine Sechs")); add(schrift([610, 104], "nächster", "t-z"));
  saeulen(add, 380, 190, z.map(v => v * u), 1150, z[0] ? v => Math.round(v) : null);
  add(schrift([360, 465], "So oft kam jede Zahl als nächster Wurf"));
}
gedBild([0, 0, 0, 0, 0, 0]);
/* Wirklich würfeln: erst wenn 5 Würfe in Folge ohne Sechs da sind, zählt der nächste */
const naechste = n => { const z = [0, 0, 0, 0, 0, 0]; let ohne = 0; while (n) { const w = W6(); if (ohne === 5) { z[w - 1]++; n--; ohne = 0; } else ohne = w === 6 ? 0 : ohne + 1; } return z; };
let gedLauf = 0;
$("g1-tipp").querySelectorAll("button").forEach(b => { b.onclick = () => { $("g1-text").textContent = `Deine Vermutung: ${b.textContent}. Jetzt prüfst du sie.`; $("g1-tipp").hidden = true; $("g1-los").hidden = false; $("g1-los").focus({ preventScroll: true }); }; });
$("g1-los").onclick = () => {
  const z = naechste(6000), l = ++gedLauf, t0 = performance.now(); $("g1-los").textContent = "Noch einmal ausprobieren";
  if (ruhig) gedBild(z); else requestAnimationFrame(function s(t) { if (l !== gedLauf) return; const u = Math.min(Math.max((t - t0) / 1000, 0), 1); gedBild(z, u); if (u < 1) requestAnimationFrame(s); });
  if ($("a-g1").hidden) wahl($("a-g1"), { frage: "Was zeigen die Säulen? Kommt die Sechs nach fünf Würfen ohne Sechs viel öfter als die anderen Zahlen?", antworten: [
    ["Ja, sie war ja lange nicht da", false, "Vergleich die orange Säule der Sechs mit den anderen fünf. Ist sie viel höher?"],
    ["Nein, sie kommt viel seltener", false, "Vergleich die orange Säule der Sechs mit den anderen fünf. Ist sie viel niedriger?"],
    ["Nein, alle sechs Zahlen kommen ungefähr gleich oft", true, "Der Würfel hat kein Gedächtnis. Er weiß nicht, was vorher kam. Jede Zahl kommt so leicht wie immer. Kleine Unterschiede zwischen den Säulen sind Zufall. Probier es noch einmal aus: Dann ist eine andere Säule vorn."]] });
};

/* 30 Würfe in drei Reihen. paare: gleiche Nachbarn orange */
const gleich = l => l.map((v, i) => v === l[i - 1] || v === l[i + 1]), paare = l => l.filter((v, i) => i && v === l[i - 1]).length;
function dreissig(add, l, y, markiert) { const g = markiert ? gleich(l) : []; mal(30, i => wuerfelBild(add, 48 + (i % 10) * 69, y + Math.floor(i / 10) * 66, 52, l[i] || "", { mark: g[i] })); }
const LISTEA = [2, 5, 1, 6, 3, 4, 1, 5, 2, 6, 4, 3, 6, 1, 5, 2, 4, 6, 3, 5, 1, 4, 2, 3, 6, 5, 3, 1, 4, 2]; // erfunden: jede Zahl 5-mal, nie zwei gleiche nebeneinander
const LISTEB = [4, 3, 2, 2, 6, 1, 5, 4, 1, 2, 6, 1, 3, 3, 1, 2, 3, 4, 4, 6, 2, 2, 6, 2, 2, 2, 4, 6, 4, 5]; // wirklich gewürfelt
const listenBild = m => { const add = malen($("f2"), 540); add(schrift([22, 26], "Liste A", "", "start")); dreissig(add, LISTEA, 80, m); add(schrift([22, 294], "Liste B", "", "start")); dreissig(add, LISTEB, 348, m); };
dreissig(malen($("f1"), 210), [], 40); listenBild(false);
$("f1-los").onclick = () => {
  const l = mal(30, W6), p = paare(l); dreissig(malen($("f1"), 210), l, 40, true); $("f1-los").textContent = "Noch einmal 30-mal würfeln";
  $("f1-text").textContent = p ? `Orange: ${p}-mal kam dieselbe Zahl gleich noch einmal.` : "Diesmal kam nie dieselbe Zahl zweimal hintereinander. Das ist sehr selten. Würfle noch einmal.";
  if (p) $("f2-teil").hidden = false;
};
wahl($("a-f2"), { frage: "Welche Liste hat sich der Professor wohl ausgedacht?", dann: () => listenBild(true), antworten: [
  ["Liste A", true, "In Liste A kommt nie zweimal dieselbe Zahl hintereinander. Bei 1000 echten Listen mit 30 Würfen passiert das nur ungefähr 5-mal. Ganz sicher ist es also nicht, aber sehr wahrscheinlich. In Liste B kam sogar dreimal hintereinander die Zwei. Beim echten Zufall sind solche Serien normal."],
  ["Liste B", false, "In Liste B stehen oft gleiche Zahlen nebeneinander. Schau auf deine eigenen 30 Würfe: Kam das dort auch vor?"]] });

/* ---------- 3 Wie oft? ---------- */
const ZWANZIG = [4, 2, 1, 4, 4, 6, 4, 4, 1, 5, 6, 6, 2, 1, 1, 3, 2, 3, 2, 3], vier = new Set(); // wirklich gewürfelt, 5-mal die Vier
const ZAHLWORT = ["", "Eins", "Zwei", "Drei", "Vier", "Fünf", "Sechs"], platz20 = i => [90 + (i % 5) * 96, 46 + Math.floor(i / 5) * 78];
function zwanzig(t = null) {
  const add = malen($("h1"), 326); let v = 0, r = 5;
  ZWANZIG.forEach((n, i) => { const a = platz20(i), z = platz20(n === 4 ? v++ : r++), u = t === null ? 0 : weich(t, 300, 1200), p = misch(a, z, u), g = wuerfelBild(add, p[0], p[1], 62, n, { mark: vier.has(i) });
    if (t === null) tippbar(g, `Wurf ${i + 1}: ${n}`, () => { const m = $("h1-text"); if (vier.size === 5) return; if (n !== 4) { m.textContent = `Das ist eine ${ZAHLWORT[n]}. Gesucht ist die Vier.`; return; }
      vier.add(i); fokusHalten($("h1"), () => zwanzig()); m.textContent = `${vier.size}-mal die Vier.${vier.size < 5 ? " Es gibt noch mehr." : ""}`; if (vier.size === 5) h1Frage(); }); });
  if (t > 1600) add(schrift([530, 48], "5 von 20", "t-klein", "start"));
}
zwanzig();
function h1Frage() {
  $("h1-text").innerHTML = "Es sind <strong>5</strong>. Diese Zahl heißt <strong>absolute Häufigkeit</strong>: Du zählst, wie oft etwas passiert ist.";
  aufgabe($("a-h1"), { frage: "5 von 20 Würfen sind eine Vier. Wie viel Prozent sind das?", einheit: "%", wert: 25, auch: .25, tol: .01, dann: () => bewegung($("h1"), 2000, zwanzig),
    ok: `${br(5, 20)} = ${br(1, 4)} = 25 %. Dieser Anteil heißt <strong>relative Häufigkeit</strong>. „Relativ“ heißt hier: verglichen mit allen Würfen.`,
    fehler: [{ wert: 5, text: "5 ist die Anzahl. Gesucht ist der Anteil an allen 20 Würfen, in Prozent." }, { wert: 4, text: "20 : 5 = 4. Jeder vierte Wurf ist also eine Vier. Wie viel Prozent sind ein Viertel?" }, { wert: 20, text: "20 sind alle Würfe. Welcher Teil davon sind 5 Würfe?" }, { wert: 75, text: "Das ist der Anteil der anderen Zahlen. Gefragt ist die Vier." }],
    sonst: "Teile 5 durch 20. Dann rechne in Prozent um.", hilfen: ["Der Anteil ist 5 von 20, als Bruch 5/20.", "5 passt 4-mal in 20. Also ist es ein Viertel.", "Alle Würfe sind 100 %. Ein Viertel davon: 100 % : 4 = 25 %."] });
}
(() => { const add = malen($("h2"), 310); treffer(add, 80, 34, 40, 8, { a: 60, r: 17 }); legende(add, 280); })();
$("heft-1").innerHTML = heftSchritte([["Zähl die Treffer. Das ist die absolute Häufigkeit.", "Treffer: 8"], ["Zähl alle Würfe, auch die Fehlwürfe.", "Würfe: 40"], ["Teile die Treffer durch alle Würfe.", `${br(8, 40)} = 8 : 40 = 0,2`], ["Für Prozent rechnest du mal 100.", "0,2 · 100 = 20, also 20 %"], ["Schreib einen Antwortsatz.", "Die relative Häufigkeit ist 20 %."]]);
const quoteBild = (a = "? %", b = "? %") => { const add = malen($("h3"), 360); legende(add, 330); [["Ana", 20, 12, 44, a], ["Ben", 30, 15, 176, b]].forEach(([n, w, k, y, p]) => { add(schrift([20, y], n, "", "start")); add(schrift([20, y + 44], `${k} von ${w}`, "t-klein", "start")); treffer(add, 210, y, w, k, { a: 40, r: 13 }); add(schrift([655, y + 22], p, "t-z")); }); };
quoteBild();
teile($("a-h3"), [
  { frage: "Wie viel Prozent ihrer Würfe hat Ana getroffen?", einheit: "%", wert: 60, auch: .6, dann: () => quoteBild("60 %"), ok: "Ana: 12 : 20 = 0,6 = 60 %.",
    fehler: [{ wert: 12, text: "12 ist die absolute Häufigkeit. Teile sie durch alle Würfe von Ana." }, { wert: 40, text: "So viel Prozent gingen daneben. Gefragt sind die Treffer." }, { wert: 24, tol: .1, text: "Welche Zahl gehört nach unten? Ana hat 20-mal geworfen." }, { wert: 150, text: "Du hast durch die 8 Fehlwürfe geteilt. Teile durch alle 20 Würfe." }], sonst: "Teile Anas Treffer durch alle Würfe von Ana.", hilfen: ["12 von 20 Würfen: 12/20.", "12 : 20 = 0,6.", "0,6 = 60 %."] },
  { frage: "Und wie viel Prozent hat Ben getroffen?", einheit: "%", wert: 50, auch: .5, dann: () => quoteBild("60 %", "50 %"), ok: "Ben: 15 : 30 = 0,5 = 50 %. Ana trifft bei 60 % ihrer Würfe, Ben nur bei 50 %. Bisher trifft also Ana besser. Ben hat nur mehr Treffer, weil er öfter geworfen hat.",
    fehler: [{ wert: 15, text: "15 ist die absolute Häufigkeit. Teile sie durch alle Würfe von Ben." }, { wert: 75, text: "Du hast durch 20 geteilt. So oft hat Ana geworfen. Ben warf 30-mal." }, { wert: 100, text: "Du hast durch die Fehlwürfe geteilt. Teile durch alle 30 Würfe." }], sonst: "Teile Bens Treffer durch alle Würfe von Ben.", hilfen: ["15 von 30 Würfen: 15/30.", "15 ist die Hälfte von 30.", "Die Hälfte sind 50 %."] }]);

/* ---------- 4 Viele Würfe ---------- */
function vieleBild(n, z = [0, 0, 0, 0, 0, 0]) {
  const add = malen($("v1"), 450), y = p => 350 - p * 270 / 60; for (const p of [0, 20, 40, 60]) { add(linie([92, y(p)], [705, y(p)], { stroke: "var(--linie)", "stroke-width": 3 })); add(schrift([82, y(p)], p + " %", "", "end")); }
  saeulen(add, 350, 270, z.map(v => n ? v / n * 100 : 0), 60, null, { x0: 142, a: 102, b: 62, mark: -1 });
  add(schrift([400, 28], n ? `Anteil bei ${n} Würfen` : "Anteil an allen Würfen", "t-gross"));
}
vieleBild(0); const gedrueckt = { 10: 0, 100: 0, 1000: 0 };
document.querySelectorAll("#v1-knoepfe button").forEach(b => { b.onclick = () => {
  const n = +b.dataset.n, z = [0, 0, 0, 0, 0, 0]; mal(n, () => z[W6() - 1]++); vieleBild(n, z); gedrueckt[n]++; if (gedrueckt[n] > 1) b.classList.add("da");
  const p = z.map(v => rund(v / n * 100, 1)), fehlt = Object.keys(gedrueckt).filter(k => gedrueckt[k] < 2);
  $("v1-text").textContent = `${n} Würfe: kleinster Anteil ${zahl(Math.min(...p))} %, größter Anteil ${zahl(Math.max(...p))} %.` + (fehlt.length ? ` Noch zu drücken: ${fehlt.join(", ")}.` : "");
  if (!fehlt.length && $("a-v1").hidden) wahl($("a-v1"), { frage: "Bei wie vielen Würfen sind die sechs Säulen meistens fast gleich hoch?", antworten: [
    ["Bei 10 Würfen", false, "Drück noch ein paar Mal auf „10 Würfe“. Bleibt das Bild ruhig, oder springt es?"],
    ["Bei 1000 Würfen", true, "Bei wenigen Würfen springen die Anteile stark. Bei vielen Würfen werden sie ruhig: Jede Zahl kommt dann bei ungefähr 17 % der Würfe. <span class=\"merksatz\">Je mehr Versuche, desto ruhiger wird meistens die relative Häufigkeit.</span>"],
    ["Das ist bei allen gleich", false, "Drück abwechselnd auf 10 und auf 1000. Wo sind die Unterschiede zwischen den Säulen größer?"]] });
}; });
const muenzBild = (a = "", b = "") => {
  const add = malen($("v2"), 330), x = 30, w = 660; [["10 Würfe", 6, 10, 52, a], ["1000 Würfe", 510, 1000, 188, b]].forEach(([t, k, n, y, p]) => {
    add(schrift([x, y - 24], p ? `${t}: ${p} Kopf` : t, "", "start")); add(kasten(x, y, w * k / n, 62, { fill: KL, "fill-opacity": .5 })); add(kasten(x, y, w, 62, { fill: "none", stroke: TX, "stroke-width": 4 })); add(linie([x + w * k / n, y], [x + w * k / n, y + 62], { stroke: TX, "stroke-width": 3 }));
    add(schrift([x + 14, y + 32], `${k}-mal Kopf`, "t-klein", "start")); add(schrift([x + w - 14, y + 32], `${n - k}-mal Zahl`, "", "end")); });
  for (const [a, b] of [[46, 122], [182, 264]]) add(linie([360, a], [360, b], { stroke: ZF, "stroke-width": 4, "stroke-dasharray": "11 9" })); add(schrift([360, 292], "die Hälfte", "t-z"));
};
muenzBild();
teile($("a-v2"), [
  { frage: "Bei 1000 Würfen: Wie viele Kopf mehr als die Hälfte sind es?", einheit: "Kopf", wert: 10, kurz: "Die Hälfte von 1000 ist 500. 510 − 500 = 10. Das sind 10 Kopf mehr.", ok: "", fehler: [{ wert: 20, text: "20 ist der Unterschied zwischen Kopf und Zahl. Gefragt ist der Unterschied zur Hälfte, also zu 500." }, { wert: 1, text: "Das war bei 10 Würfen. Jetzt geht es um 1000 Würfe." }, { wert: 510, text: "So oft kam Kopf. Wie viel mehr als die Hälfte ist das?" }], sonst: "Wie viel ist die Hälfte von 1000? Vergleich mit 510.", hilfen: ["Die Hälfte von 1000 ist 500.", "Kopf kam 510-mal.", "510 − 500 = 10."] },
  { frage: "Wie viel Prozent der 1000 Würfe sind Kopf?", einheit: "%", wert: 51, auch: .51, dann: () => muenzBild("60 %", "51 %"), ok: "510 : 1000 = 0,51 = 51 %. Bei 10 Würfen waren es 6 : 10 = 60 %.", fehler: [{ wert: 510, text: "Das ist die Anzahl. Teile sie durch alle 1000 Würfe." }, { wert: 5.1, text: "0,51 ist nicht 5,1 %. Rechne 0,51 mal 100." }, { wert: 50, text: "Genau die Hälfte wäre 500. Es sind aber 510." }, { wert: 49, text: "Das ist der Anteil von Zahl. Gefragt ist Kopf." }], sonst: "Teile 510 durch 1000. Dann rechne in Prozent um.", hilfen: ["510 : 1000 = 0,51.", "0,51 = 51 %."] },
  { frage: "Was ist bei 1000 Würfen kleiner als bei 10 Würfen?", antworten: [
    ["Der Abstand zur Hälfte in Prozent", true, "Erst 60 % statt 50 %, dann 51 % statt 50 %. In Stück ist der Abstand aber gewachsen, von 1 auf 10. Der Zufall holt nichts nach. Bei 1000 Würfen fallen 10 Kopf mehr nur kaum auf."],
    ["Der Abstand zur Hälfte in Stück", false, "In Stück: erst 1 Kopf zu viel, dann 10 Kopf zu viel. Ist das kleiner geworden?"],
    ["Beides", false, "Vergleich in Stück: erst 1 Kopf zu viel, dann 10 Kopf zu viel."]] }]);

/* ---------- 5 Ausprobieren ---------- */
const BECHER = [["liegt", .66], ["steht kopf", .22], ["steht", .12]], lage = [0, 0, 0]; let letzteLagen = [];
/* art 0 Seite, 1 Öffnung unten, 2 Boden unten. Mitte (x|y) */
const becher = (x, y, art, s = 1) => { const g = el("g", { transform: `translate(${x} ${y}) scale(${s}) rotate(${[90 + 9, 180, 0][art]})` }); g.append(el("path", { d: "M-24-30L-17 30Q0 36 17 30L24-30Z", fill: "#f0a35c", stroke: "#7a3d10", "stroke-width": 3, "stroke-linejoin": "round" }), el("ellipse", { cx: 0, cy: -30, rx: 24, ry: 8, fill: art === 1 ? "#f0a35c" : "#7a3d10", stroke: "#7a3d10", "stroke-width": 3 })); return g; };
function becherBild() {
  const add = malen($("e1"), 330), n = lage[0] + lage[1] + lage[2]; BECHER.forEach(([t], i) => { const x = 125 + i * 235; add(becher(x, 60, i, 1.25)); add(schrift([x, 130], t)); add(gross([x, 180], n ? lage[i] : "–", i ? "t-gross" : "t-klein")); });
  add(schrift([360, 236], n ? `${n} Würfe, die letzten 10:` : "Noch kein Wurf")); mal(10, i => letzteLagen[i] === undefined ? 0 : add(becher(50 + i * 69, 290, letzteLagen[i], .72)));
}
becherBild();
$("e1-los").onclick = () => {
  let n = lage[0] + lage[1] + lage[2]; if (n >= 200) { lage.fill(0); n = 0; letzteLagen = []; }
  mal(n ? 190 : 10, () => { const z = Math.random(), a = z < BECHER[0][1] ? 0 : z < BECHER[0][1] + BECHER[1][1] ? 1 : 2; lage[a]++; letzteLagen.push(a); }); letzteLagen = letzteLagen.slice(-10); becherBild(); n = n ? 200 : 10;
  $("e1-text").textContent = n === 10 ? `${lage[0]}-mal von 10 bleibt er liegen. Aber 10 Würfe sind wenig. Wirf weiter, bis es 200 sind.` : `${lage[0]}-mal von 200 bleibt er liegen.`;
  $("e1-los").textContent = n === 10 ? "Noch 190-mal werfen" : "Neu anfangen"; if (n === 10) return;
  if (!$("e1-los").fertig) { $("e1-los").fertig = true; $("e1-los").hidden = true; becherFrage(lage[0]); }
};
function becherFrage(s) {
  const w = s / 2; aufgabe($("a-e1"), { frage: "Bei wie viel Prozent der Würfe bleibt dieser Becher wohl liegen? Schätze mit deinen 200 Würfen.", einheit: "%", wert: w, auch: w / 100, tol: 5, dann: () => { $("e1-los").hidden = false; },
    ok: `${s} : 200 = ${zahl(w / 100, 3)} = ${zahl(w, 1)} %. Darum schätzt man ungefähr ${Math.round(w)} %. Die relative Häufigkeit bei vielen Versuchen ist eine gute Schätzung für die Chance.`,
    fehler: [{ wert: s, text: `${s} ist die Anzahl bei 200 Würfen. Prozent heißt: von 100.` }, { wert: 100 / 3, tol: 1, text: "Es gibt drei Lagen, aber sie kommen nicht gleich leicht. Schau, wie oft jede vorkam." }, { wert: 100 - w, tol: 2, text: "So oft steht er. Gefragt ist, wie oft er liegt." }].filter(f => Math.abs(f.wert - w) > 7),
    sonst: `Teile ${s} durch 200. Dann rechne in Prozent um.`, hilfen: [`Bei ${s} von 200 Würfen bleibt er liegen.`, "Prozent heißt: von 100. 100 ist die Hälfte von 200.", `Die Hälfte von ${s} ist ${zahl(w, 1)}. Also ungefähr ${zahl(w, 1)} %.`] });
}
const fairBild = (mehr = false) => { const add = malen($("e2"), mehr ? 330 : 240); [["#c5311f", "Roter Würfel", "10 Würfe", "4 Sechsen", 180], ["#2563a8", "Blauer Würfel", "600 Würfe", "190 Sechsen", 540]].forEach(([f, a, b, c, x]) => { wuerfelBild(add, x, 52, 82, 6, { farbe: f }); add(schrift([x, 124], a)); add(schrift([x, 168], b, "t-gross")); add(schrift([x, 210], c, "t-klein")); if (mehr) { add(schrift([x, 262], "fair wären", "t-z")); add(schrift([x, 302], x < 360 ? "etwa 1 bis 2" : "etwa 100", "t-z")); } }); };
fairBild();
const sechsen = n => { let s = 0; for (let i = 0; i < n; i++) if (W6() === 6) s++; return s; }, oft = (n, ab) => { let k = 0; for (let i = 0; i < 1000; i++) if (sechsen(n) >= ab) k++; return k; };
teile($("a-e2"), [
  { frage: "Du wirfst einen fairen Würfel 600-mal. Wie viele Sechsen sind es, wenn genau jeder sechste Wurf eine Sechs ist?", einheit: "Sechsen", wert: 100, dann: () => fairBild(true), ok: "600 : 6 = 100. Beim echten Würfeln sind es meistens ein paar mehr oder weniger. Bei 10 Würfen sind es etwa 1 bis 2 Sechsen, denn 10 : 6 liegt zwischen 1 und 2.",
    fehler: [{ wert: 190, text: "So viele waren es beim blauen Würfel. Gefragt ist der faire Würfel." }, { wert: 300, text: "Das wäre jeder zweite Wurf. Hier ist es jeder sechste." }, { wert: 3600, text: "Mehr Sechsen als Würfe geht nicht. Teile durch 6." }, { wert: 6, text: "Jeder sechste Wurf ist eine Sechs. Wie viele sind das bei 600 Würfen?" }], sonst: "Jeder sechste Wurf ist eine Sechs. Wie viele sind das bei 600 Würfen?", hilfen: ["Jeder sechste Wurf ist eine Sechs.", "Teile also die Würfe durch 6.", "600 : 6 = 100."] },
  { frage: "Bei welchem Würfel hast du den besseren Grund zu sagen: „Der ist unfair“?", antworten: [
  ["Beim roten", false, "4 statt 1 bis 2 klingt viel. Aber bei nur 10 Würfen springt die Zahl der Sechsen stark. Das kann leicht Zufall sein."],
  ["Bei beiden gleich", false, "Mit einem Würfel wurde viel öfter geworfen. Bei welchem kannst du dem Ergebnis mehr trauen?"],
  ["Beim blauen", true, `190 Sechsen sind viel mehr als 100, und das bei sehr vielen Würfen. Der Computer hat faire Würfel 1000-mal getestet. 4 oder mehr Sechsen bei 10 Würfen: ${oft(10, 4)}-mal. 190 oder mehr Sechsen bei 600 Würfen: ${oft(600, 190)}-mal. <span class="merksatz">Aus wenigen Versuchen darfst du nicht viel schließen.</span>`]] }]);
/* Kurzer Balken: gefragt. Langer Balken: alle. */
function hochBild(svg, n, k, alle, wert, was = "mit dem Rad", wer = "gefragt") {
  const add = malen(svg, 330), x = 24, w = 672, b = w * n / alle; add(schrift([x, 28], `${n} ${wer}`, "t-gross", "start")); add(kasten(x, 50, b, 58, { fill: GR, "fill-opacity": .16, stroke: TX, "stroke-width": 3 })); add(kasten(x, 50, b * k / n, 58, { fill: KL, "fill-opacity": .55 })); add(schrift([x + b + 16, 80], `${k} ${was}`, "t-klein", "start"));
  add(schrift([x, 168], `${alle} insgesamt`, "t-gross", "start")); add(kasten(x, 190, w, 58, { fill: GR, "fill-opacity": .16, stroke: TX, "stroke-width": 3 })); if (wert) mal(alle / n, i => { add(kasten(x + i * b, 190, b * k / n, 58, { fill: KL, "fill-opacity": .55 })); if (i) add(linie([x + i * b, 190], [x + i * b, 248], { stroke: TX, "stroke-width": 2 })); }); add(schrift([x, 290], `${wert || "?"} ${was}`, "t-z", "start"));
}
hochBild($("e3"), 40, 14, 600);
teile($("a-e3"), [
  { frage: "Rechne genau hoch: Wie viele von den 600 Kindern kommen dann mit dem Rad?", einheit: "Kinder", wert: 210, dann: () => hochBild($("e3"), 40, 14, 600, 210), ok: "600 : 40 = 15. Im Bild siehst du 15 Gruppen. In jeder sind ungefähr 14 mit dem Rad: 15 · 14 = 210. Das nennt man <strong>hochrechnen</strong>. Mit Prozent geht es auch: 14 : 40 = 35 %, und 35 % von 600 sind 210. Genau ist das nicht. Eine andere Gruppe gibt eine etwas andere Zahl.",
    fehler: [{ wert: 200, text: "Als Schätzung ist 200 gut. Hier sollst du genau rechnen: Wie oft passen 40 Kinder in 600?" }, { wert: 14, text: "14 waren es bei 40 Kindern. In der Schule sind aber 600." }, { wert: 15, text: "15 stimmt als Zwischenschritt: So oft passt die Gruppe in die Schule. In jeder Gruppe sind ungefähr 14 mit dem Rad." }, { wert: 574, text: "Du hast die Lücke dazugezählt. Rechne mal, denn der Anteil bleibt gleich." }, { wert: 390, text: "Das sind die Kinder, die nicht mit dem Rad kommen." }, { wert: 35, text: "35 % ist der Anteil, das stimmt. Wie viele Kinder sind 35 % von 600?" }], sonst: "Wie oft passt die Gruppe mit 40 Kindern in die ganze Schule?", hilfen: ["Wie oft passen 40 Kinder in 600 Kinder? 600 : 40 = 15.", "Die Schule ist also wie 15 solche Gruppen. In jeder sind ungefähr 14 mit dem Rad.", "15 · 14 = 210."] }]);

/* ---------- 6 Kombinieren ---------- */
const kleid = { h: null, t: null, da: [] };
function angezogen(h, t) {
  let b = profBild("steht"); if (h !== null) b = b.replaceAll("#3a5682", HOSEN[h][1]).replaceAll("#2f4870", HOSEN[h][1]);
  if (t !== null) b = b.replaceAll("#8d6538", SHIRTS[t][1]).replaceAll("#9a7040", SHIRTS[t][1]).replace('<g class="arm">', `<path d="M-6-92Q-11-91-12-86L-11-68L-13.8-46Q0-43.4 15-46L12.2-68L13.8-86Q12-91 5.4-92Q0-88-6-92Z" fill="${SHIRTS[t][1]}" stroke="#3b2c21" stroke-width="1.5"/><g class="arm">`);
  return b;
}
function schrank() {
  const add = malen($("k1"), 440), { h, t } = kleid, p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", class: "prof-da", transform: "translate(620 322) scale(1.8)" })); p.innerHTML = angezogen(h, t);
  const ding = (d, x, y, i, liste, art, name) => { const g = add(el("g")), an = kleid[art] === i; g.append(kasten(x - 54, y - 58, 108, 116, { rx: 12, fill: an ? "var(--tipp)" : "transparent", stroke: an ? KL : "var(--linie)", "stroke-width": an ? 7 : 3 }), stoff(d, x, y, 84, liste[i][1])); tippbar(g, `${name} ${liste[i][0]}`, () => anziehen(art, i)); };
  SHIRTS.forEach((_, i) => ding(SHIRT, 70 + i * 122, 70, i, SHIRTS, "t", "Shirt")); HOSEN.forEach((_, i) => ding(HOSE, 70 + i * 122, 204, i, HOSEN, "h", "Hose"));
  add(linie([10, 330], [710, 330], { stroke: "var(--linie)", "stroke-width": 3 })); kleid.da.forEach(([a, b], i) => add(outfit(38 + i * 58, 388, 86, a, b)));
}
function anziehen(art, i) {
  if ($("kleider-1").querySelector(".geloest")) return; kleid[art] = i; const { h, t, da } = kleid, m = $("k1-text");
  if (h === null || t === null) m.textContent = h === null ? "Jetzt noch eine Hose." : "Jetzt noch ein Shirt.";
  else if (da.some(([a, b]) => a === h && b === t)) m.textContent = `Shirt ${SHIRTS[t][0]}, Hose ${HOSEN[h][0]}: Das hattest du schon. Es zählt nicht noch einmal.`;
  else { da.push([h, t]); m.textContent = `Shirt ${SHIRTS[t][0]}, Hose ${HOSEN[h][0]}: Das ist Outfit Nummer ${da.length}.`; }
  fokusHalten($("k1"), schrank);
}
schrank(); $("k1-text").textContent = "Unten im Bild siehst du deine Outfits.";
/* Die Outfits wandern in eine Tabelle: jede Hose eine Zeile, jedes Shirt eine Spalte */
function tabelle(t) {
  const add = malen($("k1"), 440), da = kleid.da; SHIRTS.forEach((s, i) => add(stoff(SHIRT, 190 + i * 108, 42, 62, s[1]))); HOSEN.forEach((s, i) => { add(stoff(HOSE, 90, 142 + i * 112, 68, s[1])); if (t > 700 + i * 700) add(schrift([638, 142 + i * 112], "4 Outfits", "t-klein")); });
  add(linie([145, 84], [560, 84], { stroke: "var(--linie)", "stroke-width": 3 })); add(linie([145, 84], [145, 430], { stroke: "var(--linie)", "stroke-width": 3 }));
  HOSEN.forEach((_, h) => SHIRTS.forEach((_, s) => { const i = da.findIndex(([a, b]) => a === h && b === s), von = i < 0 ? [90, 142 + h * 112] : [38 + i * 58, 388], u = weich(t, 200 + h * 700 + s * 90, 600); if (i < 0 && !u) return; const p = misch(von, [190 + s * 108, 142 + h * 112], u); add(outfit(p[0], p[1], 86, h, s)); }));
}
aufgabe($("a-k1"), { frage: "Wie viele verschiedene Outfits gibt es?", einheit: "Outfits", wert: 12, tol: .01, dann: () => bewegung($("k1"), 2700, tabelle, 7),
  ok: "Zu jeder Hose passen 4 Shirts. Es gibt 3 Hosen. Also 4 + 4 + 4, das ist 3 · 4 = 12. In der Tabelle ist jedes Outfit genau einmal.",
  fehler: [{ wert: 7, text: "3 + 4 = 7. So viele Kleidungsstücke sind es. Ein Outfit ist aber eine Hose zusammen mit einem Shirt." }, { wert: 24, text: "Du hast jedes Outfit doppelt gezählt. Hose blau mit Shirt rot ist dasselbe wie Shirt rot mit Hose blau." }, { wert: 4, text: "Das sind die Outfits mit einer einzigen Hose. Es gibt noch zwei andere Hosen." }, { wert: 3, text: "Dann hätte jede Hose nur ein Shirt. Jedes Shirt darf aber zu jeder Hose." }],
  sonst: "Nimm die blaue Hose. Wie viele Shirts passen dazu? Und bei den anderen Hosen?", hilfen: ["Lass die blaue Hose an und wechsle nur das Shirt. Das sind 4 Outfits.", "Mit der grauen Hose sind es wieder 4, mit der beigen auch.", "4 + 4 + 4 = 12."] });

const PROFLISTE = [25, 72, 57, 25, 75, 52]; let doppelt = false;
const karte = (x, y, t, b, attr = {}) => { const g = el("g"); g.append(kasten(x - b / 2, y - 38, b, 76, { rx: 9, fill: PA, stroke: TX, "stroke-width": 3.5, ...attr }), schrift([x, y + 2], t)); return g; };
function listeBild(t = null) {
  const add = malen($("k2"), t === null ? 240 : 330); [2, 5, 7].forEach((z, i) => add(karte(270 + i * 90, 50, z, 66, { fill: "var(--tipp)" })));
  if (t === null) return void PROFLISTE.forEach((z, i) => { const w = doppelt && i === 3, g = add(karte(67 + i * 117, 180, z, 100, doppelt && z === 25 ? { stroke: KL, "stroke-width": 7 } : {})); if (w) add(linie([67 + i * 117 - 42, 208], [67 + i * 117 + 42, 152], { stroke: KL, "stroke-width": 6 })); if (!doppelt) tippbar(g, `Zahl ${z}, Stelle ${i + 1}`, () => tippListe(z)); });
  [[25, 27], [52, 57], [72, 75]].forEach((r, i) => { const x = 130 + i * 230; add(schrift([x, 128], `vorn ${r[0] / 10 | 0}`, "t-gross")); r.forEach((z, j) => { const v = PROFLISTE.indexOf(z), u = weich(t, 300 + i * 500, 900), p = misch(v < 0 ? [x, 420] : [67 + v * 117, 180], [x, 196 + j * 90], u); add(karte(p[0], p[1], z, 100, v < 0 ? { stroke: ZF, "stroke-width": 7 } : {})); }); });
}
listeBild();
function tippListe(z) {
  const m = $("k2-text"); if (z !== 25) { m.textContent = `Die ${z} steht nur einmal da. Vergleich jede Zahl mit allen anderen.`; return; }
  doppelt = true; listeBild(); $("k2-auftrag").hidden = true; m.innerHTML = "<strong>Richtig.</strong> Die 25 ist doppelt. Sie zählt nur einmal.";
  aufgabe($("a-k2"), { frage: "Welche Zahl fehlt in der Liste?", einheit: "", wert: 27, tol: .01, dann: () => bewegung($("k2"), 2400, listeBild), ok: "Mit Ordnung vergisst du nichts: erst alle Zahlen mit 2 vorn, dann mit 5, dann mit 7. Jede Ziffer steht zweimal vorn. Das sind 3 · 2 = 6 Zahlen.",
    fehler: [{ wert: 22, text: "Für 22 brauchst du zwei Karten mit der 2. Es gibt nur eine." }, { wert: 55, text: "Für 55 brauchst du zwei Karten mit der 5. Es gibt nur eine." }, { wert: 77, text: "Für 77 brauchst du zwei Karten mit der 7. Es gibt nur eine." }, ...[25, 52, 57, 72, 75].map(w => ({ wert: w, text: `Die ${w} steht schon in der Liste.` }))],
    sonst: "Nimm nur die Karten 2, 5 und 7. Fang mit der 2 an: Was kann dahinter stehen?", hilfen: ["Geh der Reihe nach: Welche Zahlen fangen mit 2 an?", "Hinter der 2 kann die 5 stehen oder die 7.", "25 steht da. 27 fehlt."] }); inSicht($("a-k2"));
}

const VOR = ["Suppe", "Salat"], HAUPT = ["Pizza", "Nudeln", "Reis"], offenB = [false, false];
function baum(t = null) {
  const drei = t !== null, add = malen($("k3"), drei ? 400 : 330), X = i => 190 + i * 340, x = (i, j) => X(i) + (j - 1) * 113, L = { stroke: "var(--leise)", "stroke-width": 4 };
  VOR.forEach((n, i) => { add(linie([360, 22], [X(i), 84], L)); if (offenB[i]) HAUPT.forEach((_, j) => { add(linie([X(i), 134], [x(i, j), 216], L)); if (drei) mal(3, k => { const u = weich(t, 300 + (i * 3 + j) * 250 + k * 60, 400), e = [x(i, j) + (k - 1) * 34, 344]; if (!u) return; add(linie([x(i, j), 266], misch([x(i, j), 266], e, u), L)); if (u === 1) add(kreis(e[0], e[1], 12, { fill: [KL, GR, ZF][k] })); }); }); });
  add(kreis(360, 20, 9, { fill: TX }));
  VOR.forEach((n, i) => { const g = add(el("g")); g.append(kasten(X(i) - 68, 78, 136, 60, { rx: 12, fill: "var(--tipp)", stroke: offenB[i] ? TX : KL, "stroke-width": offenB[i] ? 3 : 6 }), schrift([X(i), 110], n));
    if (offenB[i]) HAUPT.forEach((h, j) => add(schrift([x(i, j), 242], h, "t-gross"))); else tippbar(g, n, () => { offenB[i] = true; baum(); if (offenB[0] && offenB[1]) { $("k3-auftrag").hidden = true; baumFrage(); } }); });
  if (!drei && offenB[0] && offenB[1]) add(schrift([360, 300], "Jedes Ende ist ein Menü."));
}
baum();
const baumFrage = () => teile($("a-k3"), [
  { frage: "Wie viele verschiedene Menüs gibt es?", einheit: "Menüs", wert: 6, auch: 6, ok: "Der Baum hat 6 Enden. An jeder der 2 Vorspeisen hängen 3 Hauptgerichte: 2 · 3 = 6.", fehler: [{ wert: 5, text: "2 + 3 = 5. So viele Gerichte stehen auf der Karte. Ein Menü sind aber zwei Gerichte zusammen. Zähl die Enden ganz unten." }, { wert: 3, text: "Das sind nur die Menüs mit einer Vorspeise. Die andere gibt noch einmal so viele." }, { wert: 8, text: "Du hast auch Suppe und Salat mitgezählt. Ein Menü ist erst fertig, wenn du ganz unten bist." }], sonst: "Zähl die Enden ganz unten im Baum.", hilfen: ["Mit Suppe gibt es 3 Menüs: mit Pizza, mit Nudeln, mit Reis.", "Mit Salat gibt es auch 3.", "2 · 3 = 6."] },
  { frage: "Jetzt gehört zu jedem Menü auch noch ein Nachtisch. Es gibt 3 Nachtische. Wie viele Menüs gibt es dann?", einheit: "Menüs", wert: 18, dann: () => bewegung($("k3"), 2300, baum), ok: "Aus jedem der 6 Enden wachsen 3 neue Äste: 6 · 3 = 18. Oder gleich 2 · 3 · 3 = 18. <span class=\"merksatz\">Malregel: Nimmst du aus jeder Gruppe eins und passt alles zusammen, dann nimm die Anzahlen mal.</span>",
    fehler: [{ wert: 9, text: "6 + 3 = 9 stimmt hier nicht. Aus jedem der 6 Enden wachsen 3 neue Äste." }, { wert: 8, text: "Du hast alle Gerichte zusammengezählt. Denk an den Baum: Aus jedem Ende wachsen 3 neue Äste." }, { wert: 6, text: "6 waren es ohne Nachtisch. Jedes dieser Menüs gibt es jetzt mit 3 verschiedenen Nachtischen." }], sonst: "Stell dir den Baum vor. Aus jedem der 6 Enden wachsen 3 neue Äste.", hilfen: ["Bisher sind es 6 Menüs.", "Jedes davon gibt es mit 3 verschiedenen Nachtischen.", "6 · 3 = 18."] }]);

/* ---------- 7 Reihenfolge ---------- */
let ringe = [4, 7];
function schloss(fest = null, unten = "") {
  const add = malen($("r1"), 400), z = fest === null ? ringe : String(fest).padStart(3, "0").split("").map(Number);
  const klein = z.length === 2, X = i => klein ? 402 + i * 140 : 332 + i * 140;
  if (!klein) { add(el("path", { d: "M96 40V330Q96 372 130 372Q160 372 160 336", fill: "none", stroke: "#7a4b2a", "stroke-width": 12, "stroke-linecap": "round" })); add(el("path", { d: "M62 70Q96 20 130 70L104 300H88Z", fill: "#c22a22", stroke: "#6b1512", "stroke-width": 4, "stroke-linejoin": "round" })); add(el("path", { d: "M96 48L92 296M96 48L110 200", stroke: "#6b1512", "stroke-width": 3, fill: "none" })); }
  add(el("path", { d: klein ? "M330 170H270Q214 170 214 201Q214 232 270 232H330" : "M262 170H140Q74 170 74 201Q74 232 140 232H262", fill: "none", stroke: "#7d8791", "stroke-width": 16 }));
  add(kasten(klein ? 322 : 252, 134, klein ? 300 : 440, 134, { rx: 20, fill: "#d9a521", stroke: "#6e500c", "stroke-width": 5 }));
  /* Jeder Ring ragt oben und unten aus dem Schloss. Zu sehen sind auch die Ziffern davor und danach. */
  z.forEach((v, i) => { const x = X(i); add(kasten(x - 48, 118, 96, 166, { rx: 20, fill: "#e9e4d8", stroke: "#24221f", "stroke-width": 4 })); add(kasten(x - 48, 162, 96, 78, { fill: "#fff", stroke: "#24221f", "stroke-width": 3 }));
    for (const [y, n, g, f] of [[142, v + 1, 30, "#8b8578"], [203, v, 68, "#24221f"], [262, v + 9, 30, "#8b8578"]]) { const t = gross([x, y], n % 10); t.style.cssText = `fill:${f};stroke:none;font-size:${g}px`; add(t); }
    if (fest === null) for (const [y, d, w] of [[58, 1, "höher"], [344, -1, "niedriger"]]) { const g = add(el("g")); g.append(kasten(x - 50, y - 46, 100, 92, { rx: 14, fill: PA, stroke: TX, "stroke-width": 3.5 }), el("path", { d: `M${x - 24} ${y + 13 * d}L${x} ${y - 14 * d}L${x + 24} ${y + 13 * d}`, fill: "none", stroke: TX, "stroke-width": 8, "stroke-linecap": "round", "stroke-linejoin": "round" })); tippbar(g, `Ring ${i + 1} ${w}`, () => { ringe[i] = (ringe[i] + d + 10) % 10; fokusHalten($("r1"), () => schloss()); }); } });
  if (unten) add(schrift([472, 330], unten, "t-z"));
}
schloss();
teile($("a-r1"), [
  { frage: "Wie viele Einstellungen hat das kleine Schloss mit 2 Ringen?", dann: () => { ringe = [4, 0, 7]; $("r1").setAttribute("aria-label", "Das Zahlenschloss vom Professor hat drei Ringe. Es hängt an seinem Regenschirm."); schloss(); }, einheit: "Einstellungen", wert: 100, ok: "Zu jeder der 10 Ziffern vorn gehören 10 Ziffern hinten: 10 · 10 = 100. Das sind 00, 01, 02 bis 99.",
    fehler: [{ wert: 20, text: "Du hast 10 + 10 gerechnet. Zu jeder Ziffer vorn passen aber alle 10 Ziffern hinten." }, { wert: 81, text: "Von 0 bis 9 sind es 10 Ziffern, nicht 9. Die 0 zählt mit." }, { wert: 99, text: "Fast. 99 ist die letzte Einstellung. Die 00 zählt aber auch mit." }, { wert: 90, text: "Dieselbe Ziffer darf zweimal vorkommen. 33 geht also auch. Und vorn darf eine 0 stehen." }], sonst: "Wie viele Ziffern sind auf einem Ring? Zu jeder davon passt jede Ziffer vom zweiten Ring.", hilfen: ["Auf jedem Ring sind 10 Ziffern: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9.", "Steht vorn die 0, gibt es hinten 10 Möglichkeiten. Bei der 1 wieder 10, und so weiter.", "10 · 10 = 100."] },
  { frage: "Das Schloss vom Professor hat 3 Ringe. Wie viele Einstellungen hat es?", einheit: "Einstellungen", wert: 1000, dann: () => bewegung($("r1"), 4200, t => schloss(Math.round(999 * weich(t, 300, 3700)), "000 bis 999"), 90), ok: "10 · 10 · 10 = 1000. Das sind alle Einstellungen von 000 bis 999. Braucht der Professor 3 Sekunden für jede, dauert es bis zu 50 Minuten.",
    fehler: [{ wert: 30, text: "Du hast 10 + 10 + 10 gerechnet. Zu jeder der 100 Einstellungen von zwei Ringen kommen aber 10 neue Ziffern." }, { wert: 999, text: "Fast. 999 ist die letzte Einstellung. Die 000 zählt aber auch mit." }, { wert: 720, text: "So wäre es, wenn jede Ziffer nur einmal vorkommen darf. Hier geht aber auch 555." }, { wert: 729, text: "Von 0 bis 9 sind es 10 Ziffern, nicht 9." }, { wert: 27, text: "Von 0 bis 9 sind es 10 Ziffern. Und du musst malnehmen." }, { wert: 110, text: "Zu jeder der 100 Einstellungen passen 10 neue Ziffern. Also mal, nicht plus." }], sonst: "2 Ringe haben 100 Einstellungen. Zu jeder davon passen 10 Ziffern vom dritten Ring.", hilfen: ["2 Ringe: 100 Einstellungen.", "Der dritte Ring hat 10 Ziffern. Jede passt zu jeder der 100 Einstellungen.", "100 · 10 = 1000."] }]);

let steht = []; const PLATZ = i => 105 + i * 170;
function reiheBild() {
  const add = malen($("r2"), 400); mal(4, i => { if (!steht.includes(i)) tippbar(add(kind(PLATZ(i), 158, 148, i)), NAMEN[i][1], () => { if (steht.length > 3) return; steht.push(i); fokusHalten($("r2"), reiheBild); reiheText(); }); });
  mal(4, i => { const x = PLATZ(i); add(kasten(x - 66, 186, 132, 162, { rx: 10, fill: "none", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "9 8" })); if (steht[i] !== undefined) add(kind(x, 340, 144, steht[i])); add(schrift([x, 376], `Platz ${i + 1}`)); });
}
function reiheText() {
  const n = steht.length; $("r2-text").textContent = n < 4 ? `Tipp das Kind für Platz ${n + 1} an.` : `Deine Reihe: ${steht.map(i => NAMEN[i][1]).join(", ")}. Das ist eine von vielen.`;
  $("r2-neu").hidden = n < 4; if (n === 4 && $("a-r2").hidden) reiheFrage();
}
$("r2-neu").onclick = () => { steht = []; reiheBild(); reiheText(); }; reiheBild(); reiheText();
const reihen4 = (() => { const r = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) for (let c = 0; c < 4; c++) if (a !== b && b !== c && a !== c) r.push([a, b, c, 6 - a - b - c]); return r; })();
function alleReihen(t) { const add = malen($("r2"), 400); reihen4.forEach((r, k) => { if (t < 200 + k * 110) return; r.forEach((i, j) => { const e = schrift([44 + Math.floor(k / 6) * 176 + j * 34, 46 + (k % 6) * 60], NAMEN[i][0]); e.style.fill = NAMEN[i][2]; add(e); }); }); }
const reiheFrage = () => teile($("a-r2"), [
  { frage: "Auf Platz 1 stand schon ein Kind. Wie viele Kinder konntest du dann noch für Platz 2 wählen?", einheit: "Kinder", wert: 3, ok: "4 Kinder sind da, eins steht schon auf Platz 1. Für Platz 2 waren noch 3 zur Wahl.", fehler: [{ wert: 4, text: "4 waren es für Platz 1. Ein Kind steht dann schon." }, { wert: 1, text: "Auf Platz 2 kommt 1 Kind. Gefragt ist, wie viele dafür noch zur Wahl standen." }, { wert: 2, text: "2 sind es erst bei Platz 3. Bei Platz 2 steht nur ein Kind schon in der Reihe." }], sonst: "Es sind 4 Kinder. Eins steht schon auf Platz 1.", hilfen: ["Am Anfang sind 4 Kinder da.", "Eins steht schon auf Platz 1: 4 − 1 = 3."] },
  { frage: "Wie viele verschiedene Reihen sind mit den 4 Kindern möglich?", einheit: "Reihen", wert: 24, tol: .01, dann: () => { $("r2-neu").hidden = true; bewegung($("r2"), 3200, alleReihen, 50); },
  ok: "Für Platz 1 hast du 4 Kinder zur Wahl, für Platz 2 noch 3, dann 2, am Ende 1. Zu jeder Wahl gehört jede nächste: 4 · 3 · 2 · 1 = 24.",
  fehler: [{ wert: 10, text: "Du hast 4 + 3 + 2 + 1 gerechnet. Denk an den Baum: Zu jedem Kind auf Platz 1 gehören 3 Kinder für Platz 2. Also mal." }, { wert: 16, text: "4 Kinder und 4 Plätze, das stimmt. Aber wer auf Platz 1 steht, fehlt bei Platz 2. Die Auswahl wird kleiner." }, { wert: 256, text: "So wäre es, wenn ein Kind auf mehreren Plätzen stehen könnte. Nach jedem Platz fehlt aber ein Kind." }, { wert: 12, text: "4 · 3 = 12 sind die ersten zwei Plätze. Für Platz 3 gibt es noch 2 Kinder zur Wahl." }, { wert: 4, text: "So viele Kinder können auf Platz 1 stehen. Danach geht die Wahl weiter." }],
  sonst: "Wie viele Kinder hattest du für Platz 1 zur Wahl? Wie viele für Platz 2? Und dann?", hilfen: ["Platz 1: 4 Kinder zur Wahl. Platz 2: noch 3.", "Die ersten zwei Plätze: 4 · 3 = 12 Möglichkeiten.", "Platz 3: noch 2. Platz 4: noch 1. Also 4 · 3 · 2 · 1 = 24."] }]);

const EIN = "ABCDEFGHIJ", ecke = (i, n, cx, cy, r) => { const w = 2 * Math.PI * i / n - Math.PI / 2; return [cx + r * Math.cos(w), cy + r * Math.sin(w)]; };
const haende = new Set(); let gewaehlt = null;
function handBild(t = null) {
  const add = malen($("r3"), 400), P = i => ecke(i, 5, 360, 205, 158), F = [KL, GR, ZF, "var(--gut)"]; let k = 0;
  if (t === null) for (const h of haende) add(linie(P(+h[0]), P(+h[1]), { stroke: KL, "stroke-width": 7 }));
  else mal(4, i => { let n = 0; for (let j = i + 1; j < 5; j++) { const u = weich(t, 200 + k++ * 330, 300); if (u) { add(linie(P(i), misch(P(i), P(j), u), { stroke: F[i], "stroke-width": 7 })); n++; } } if (n) { const e = add(schrift([24, 60 + i * 52], `${EIN[i]}: ${n} neu`, "", "start")); e.style.fill = F[i]; } });
  mal(5, i => { const [x, y] = P(i), g = add(el("g")); g.append(kreis(x, y, 40, { fill: NAMEN[i][2], stroke: gewaehlt === i && t === null ? TX : PA, "stroke-width": gewaehlt === i && t === null ? 9 : 4 })); const s = gross([x, y + 2], NAMEN[i][0]); s.style.cssText = "fill:#fff;stroke:none"; g.append(s); if (t === null) tippbar(g, "Person " + NAMEN[i][0], () => handTipp(i)); });
}
function handTipp(i) {
  const m = $("r3-text"); if (gewaehlt === null || gewaehlt === i) { gewaehlt = gewaehlt === i ? null : i; m.textContent = gewaehlt === null ? "" : `${EIN[i]} gibt die Hand. Wem?`; }
  else { const a = Math.min(i, gewaehlt), b = Math.max(i, gewaehlt), s = `${a}${b}`; m.textContent = haende.has(s) ? `${EIN[a]} und ${EIN[b]} haben sich schon die Hand gegeben. ${haende.size}-mal bis jetzt.` : (haende.add(s), `${EIN[a]} und ${EIN[b]} geben sich die Hand. ${haende.size}-mal bis jetzt.`); gewaehlt = null; }
  fokusHalten($("r3"), () => handBild());
}
handBild();
teile($("a-r3"), [
  { frage: "Wie oft werden insgesamt Hände geschüttelt?", einheit: "-mal", wert: 10, dann: () => bewegung($("r3"), 3700, handBild, 93), ok: "Jede Linie im Bild ist ein Händeschütteln. Es sind 10.",
    fehler: [{ wert: 20, text: "5 · 4 = 20. Dann zählst du aber jedes Schütteln doppelt: einmal bei A und einmal bei B. Es ist nur ein Mal." }, { wert: 25, text: "Niemand gibt sich selbst die Hand." }, { wert: 5, text: "Dann hätte nicht jeder jedem die Hand gegeben. A allein gibt schon 4 Leuten die Hand." }, { wert: 4, text: "So oft gibt A die Hand. Die anderen geben sich auch untereinander die Hand." }, { wert: 15, text: "Du hast 5 + 4 + 3 + 2 + 1 gerechnet. A gibt aber nur 4 Leuten die Hand, nicht sich selbst." }, { wert: 120, text: "Hier stellt sich niemand in eine Reihe. Gezählt werden Paare." }],
    sonst: "Geh der Reihe nach: A gibt 4 Leuten die Hand. Wem gibt B noch die Hand?", hilfen: ["A gibt B, C, D und E die Hand: 4-mal.", "B hatte A schon. Neu sind C, D, E: 3-mal. Bei C sind es noch 2, bei D noch 1.", "4 + 3 + 2 + 1 = 10."] },
  { frage: "Es geht auch so: Jeder der 5 gibt 4 Leuten die Hand, 5 · 4 = 20. Warum muss man danach durch 2 teilen?", antworten: [
    ["Weil jedes Händeschütteln doppelt gezählt ist", true, "Die Linie zwischen A und B zählt einmal bei A und einmal bei B. Es ist aber nur ein Händeschütteln. Darum 5 · 4 : 2 = 10."],
    ["Weil jeder zwei Hände hat", false, "Jeder nimmt nur eine Hand. Schau auf die Linie zwischen A und B: Bei wem hast du sie mitgezählt?"],
    ["Weil die Hälfte der Leute nicht mitmacht", false, "Alle 5 machen mit. Schau auf die Linie zwischen A und B: Bei wem hast du sie mitgezählt?"]] }]);

/* ---------- 8 Heft, Siegertreppe ---------- */
(() => {
  const add = malen($("m1"), 285); mal(2, i => add(el("path", { d: `M${40 + i * 90} 84Q${40 + i * 90} 30 ${75 + i * 90} 30Q${110 + i * 90} 30 ${110 + i * 90} 84Z`, fill: ["#d6402b", "#2f6fb5"][i], stroke: "#3b2c21", "stroke-width": 3 })));
  mal(5, i => add(kasten(28 + i * 40, 112, 26, 94, { rx: 5, fill: ["#f4c62e", "#8a4fb0", "#2f8a4c", "#ffffff", "#4a5560"][i], stroke: "#3b2c21", "stroke-width": 3 })));
  mal(5, i => add(kasten(282 + i * 33, 90 - i % 2 * 14, 29, 116 + i % 2 * 14, { rx: 3, fill: NAMEN[i][2], stroke: "#3b2c21", "stroke-width": 3 }))); add(linie([268, 210], [462, 210], { stroke: "#7a4b2a", "stroke-width": 9 }));
  const P = i => ecke(i, 4, 598, 118, 82); mal(4, i => { for (let j = i + 1; j < 4; j++) add(linie(P(i), P(j), { stroke: "var(--leise)", "stroke-width": 4 })); }); mal(4, i => { const [x, y] = P(i), t = schrift([x, y + 2], EIN[i]); add(kreis(x, y, 25, { fill: NAMEN[i][2] })); t.style.cssText = "fill:#fff;stroke:none"; add(t); });
  ["1", "2", "3"].forEach((t, i) => add(gross([[128, 364, 598][i], 256], t)));
})();
$("heft-2").innerHTML = heftSchritte([
  ["<strong>Wie viele Kombinationen aus 1 Mütze und 1 Schal gibt es?</strong> Es gibt 2 Mützen und 5 Schals. Aus jeder Gruppe eins, also mal.", "2 · 5 = 10 Kombinationen"],
  ["<strong>Wie viele Reihenfolgen gibt es für 5 Bücher im Regal?</strong> Jedes Buch gibt es nur einmal. Darum wird die Auswahl bei jedem Platz um 1 kleiner.", "5 · 4 · 3 · 2 · 1 = 120 Reihenfolgen"],
  ["<strong>4 Teams spielen, jedes genau einmal gegen jedes andere. Wie viele Spiele sind das?</strong> Jedes Team hat 3 Gegner. A gegen B ist dasselbe Spiel wie B gegen A, also durch 2.", "4 · 3 : 2 = 6 Spiele"]]);
function treppe(zahlen = false) {
  const add = malen($("m2"), 370); [[245, 150, "Silber", "#c9ced3", 5], [360, 110, "Gold", "#f4c62e", 6], [475, 186, "Bronze", "#cf8a4e", 4]].forEach(([x, y, t, f, n]) => { add(kasten(x - 57, y, 114, 220 - y, { fill: f, stroke: "#3b2c21", "stroke-width": 3 })); const e = add(schrift([x, 246], t)); if (t === "Bronze") { e.setAttribute("x", x + 6); } add(gross([x, y - 32], zahlen ? n : "?", "t-z")); });
  if (zahlen) add(schrift([24, 34], "Kinder zur Wahl:", "t-z", "start"));
  mal(6, i => add(kind(70 + i * 116, 366, 96, i)));
}
treppe();
aufgabe($("a-m2"), { frage: "Auf wie viele Arten können die drei Medaillen verteilt werden?", einheit: "Arten", wert: 120, tol: .01, dann: () => treppe(true),
  ok: "Gold: 6 Kinder zur Wahl. Silber: noch 5. Bronze: noch 4. Also 6 · 5 · 4 = 120. Nach drei Plätzen hörst du auf, weil es nur drei Medaillen gibt.",
  fehler: [{ wert: 720, text: "Du hast alle 6 Plätze gezählt. Es gibt aber nur drei Medaillen. Hör nach dem dritten Platz auf." }, { wert: 15, text: "Du hast 6 + 5 + 4 gerechnet. Zu jedem Kind mit Gold gehören aber 5 Kinder für Silber. Also mal." }, { wert: 216, text: "Ein Kind kann nicht Gold und Silber zugleich haben. Die Auswahl wird jedes Mal kleiner." }, { wert: 18, text: "6 Kinder und 3 Medaillen, das stimmt. Aber geh Platz für Platz: Wie viele Kinder können Gold holen? Wie viele danach Silber?" }, { wert: 20, text: "So viele Dreiergruppen gibt es. Hier ist aber auch wichtig, wer Gold, Silber und Bronze bekommt." }, { wert: 6, text: "So viele Kinder können Gold holen. Danach geht es mit Silber weiter." }],
  sonst: "Geh Platz für Platz: Wie viele Kinder können Gold holen? Wie viele dann noch Silber?", hilfen: ["Gold: 6 Kinder zur Wahl.", "Silber: Ein Kind hat schon Gold. Es sind noch 5. Bronze: noch 4.", "6 · 5 · 4 = 120."] });

/* ---------- 9 Üben ---------- */
/* Zeilen aus gleichen Dingen: [Name, Anzahl oder "?"] */
const BUNT = ["#d6402b", "#f4c62e", "#2f6fb5", "#ffffff", "#2f8a4c", "#8a4fb0"]; // jedes Ding in einer Zeile hat eine andere Farbe
const gruppen = (svg, zeilen, unten) => { const add = malen(svg, 70 * zeilen.length + (unten ? 70 : 20)); zeilen.forEach(([t, n], i) => { const y = 46 + i * 70; add(schrift([20, y], t, "", "start")); if (n === "?") add(gross([330, y], "?", "t-z")); else mal(n, k => add(kasten(300 + k * 52, y - 19, 38, 38, { rx: i === 1 ? 19 : 6, fill: BUNT[(k + i * 2) % 6], stroke: "#3b2c21", "stroke-width": 2 }))); }); if (unten) add(schrift([20, 46 + zeilen.length * 70], unten, "t-klein", "start")); };
const leute = (svg, n, plaetze) => { const add = malen(svg, 250); mal(n, i => { const x = 360 + (i - (n - 1) / 2) * 62; add(kreis(x, 46, 26, { fill: NAMEN[i % 8][2] })); const s = schrift([x, 48], EIN[i]); s.style.cssText = "fill:#fff;stroke:none"; add(s); }); const a = Math.min(150, 700 / plaetze.length); plaetze.forEach((t, i) => { const x = 360 + (i - (plaetze.length - 1) / 2) * a; add(kasten(x - 34, 108, 68, 76, { rx: 9, fill: "none", stroke: "var(--leise)", "stroke-width": 3, "stroke-dasharray": "9 8" })); add(schrift([x, 216], t)); }); };
const rundeUm = (svg, n, linien) => { const add = malen(svg, 330), P = i => ecke(i, n, 360, 166, 130); if (linien) mal(n, i => { for (let j = i + 1; j < n; j++) add(linie(P(i), P(j), { stroke: KL, "stroke-width": 3 })); }); mal(n, i => { const [x, y] = P(i); add(kreis(x, y, 26, { fill: NAMEN[i % 8][2] })); const s = schrift([x, y + 2], EIN[i]); s.style.cssText = "fill:#fff;stroke:none"; add(s); }); };
const prod = (n, k) => mal(k, i => n - i).reduce((a, b) => a * b, 1), kette = (n, k, z = "·") => mal(k, i => n - i).join(` ${z} `);
const NIMM = {
  gruppen() {
    let a, b, c; do { a = wuerfel([2, 3, 4, 5, 6]); b = wuerfel([3, 4, 5]); c = wuerfel([2, 3]); } while (a === 4 && b === 3 && c === 2);
    const [t, A, B, C, was] = wuerfel([["Ein Eisbecher besteht aus 1 Eissorte, 1 Soße und 1 Deko.", "Eissorten", "Soßen", "Dekos", "Eisbecher"], ["Ein Outfit besteht aus 1 Hose, 1 Shirt und 1 Mütze.", "Hosen", "Shirts", "Mützen", "Outfits"], ["Ein Fahrrad bekommt 1 Rahmen, 1 Sattel und 1 Klingel.", "Rahmen", "Sättel", "Klingeln", "Fahrräder"]]);
    return { zahl: [a, b, c], bild: s => gruppen(s, [[A, a], [B, b], [C, c]]), label: `${a} ${A}, ${b} ${B}, ${c} ${C}.`, text: `${t} Es gibt ${a} verschiedene ${A}, ${b} verschiedene ${B} und ${c} verschiedene ${C}. Alles passt zusammen.`, teile: [
      { frage: `Nimm erst nur ${A} und ${B}. Wie viele Möglichkeiten gibt es dafür?`, wert: a * b, ok: `${a} · ${b} = ${a * b}.`, fehler: [{ wert: a + b, text: "Du hast plus gerechnet. Aus jeder Gruppe eins heißt: malnehmen." }], sonst: "Aus jeder Gruppe eins: Nimm die beiden Anzahlen mal.", hilfen: ["Aus jeder Gruppe eins heißt: malnehmen.", `${a} · ${b} = ${a * b}.`] },
      { frage: `Wie viele verschiedene ${was} gibt es insgesamt?`, wert: a * b * c, ok: `${a} · ${b} · ${c} = ${a * b * c}.`, fehler: [{ wert: a * b + c, text: `Du hast + ${c} gerechnet. Jede der ${a * b} Möglichkeiten gibt es aber ${c}-mal.` }, { wert: a + b + c, text: "Du hast alles zusammengezählt. Aus jeder Gruppe eins heißt: malnehmen." }, { wert: a * b, text: `Da fehlen noch die ${C}.` }], sonst: `Jede der ${a * b} Möglichkeiten gibt es ${c}-mal.`, hilfen: [`Bisher sind es ${a * b}.`, `Jede davon gibt es ${c}-mal.`, `${a * b} · ${c} = ${a * b * c}.`] }] };
  },
  anteil() {
    const n = wuerfel([20, 25, 50]), k = wuerfel(mal(Math.floor(n * .8) - 2, i => i + 3).filter(k => k * 2 !== n && !(n === 20 && k === 12) && !(n === 20 && k === 5))), p = k * 100 / n;
    const [t, was] = wuerfel([["wirft n-mal auf den Korb und trifft k-mal", "der Treffer"], ["zieht n-mal aus einem Beutel und bekommt k-mal Rot", "von Rot"]]), wer = wuerfel(["Lina", "Emre", "Noah", "Zoe"]);
    return { zahl: [n, k], bild: s => { const r = Math.ceil(n / 10), add = malen(s, r * 58 + 74); treffer(add, 80, 34, n, k, { a: 60, r: 17 }); legende(add, r * 58 + 44, ...(was === "von Rot" ? ["Rot", "andere Farbe"] : [])); }, label: `${n} Kreise, ${k} davon ausgefüllt.`, text: `${wer} ${t.replace("n-mal", n + "-mal").replace("k-mal", k + "-mal")}.`, teile: [
      { frage: "Für die relative Häufigkeit teilst du durch eine Zahl. Welche?", wert: n, ok: `Du teilst durch alle Versuche, also durch ${n}.`, auch: p, fehler: [{ wert: k, text: `${k} steht oben im Bruch. Unten stehen alle Versuche.` }, { wert: n - k, text: "Teile nicht durch die anderen Versuche, sondern durch alle." }], sonst: "Wie viele Versuche waren es insgesamt?", hilfen: ["Du teilst durch alle Versuche.", `Das sind ${n}.`] },
      { frage: `Wie groß ist die relative Häufigkeit ${was} in Prozent?`, einheit: "%", wert: p, auch: k / n, ok: `${br(k, n)} = ${zahl(k / n)} = ${p} %.`, fehler: [{ wert: k, text: `${k} ist die absolute Häufigkeit. Teile sie durch ${n}.` }, { wert: 100 - p, text: "Das ist der Anteil der anderen Versuche." }, { wert: k / (n - k) * 100, tol: 1, text: "Du hast durch die anderen Versuche geteilt. Teile durch alle." }], sonst: `Teile ${k} durch ${n}. Dann rechne in Prozent um.`, hilfen: [`Teile: ${k} : ${n}.`, `${k} : ${n} = ${zahl(k / n)}.`, `${zahl(k / n)} = ${p} %.`] }] };
  },
  rueck() {
    const a = wuerfel([3, 4, 5, 6]), b = wuerfel([3, 4, 5, 6, 7, 8].filter(b => b !== a && !(a === 3 && b === 4))), n = a * b;
    return { zahl: [a, b], bild: s => gruppen(s, [["Hosen", a], ["Shirts", "?"]], `zusammen ${n} Outfits`), label: `${a} Hosen, unbekannte Zahl von Shirts, zusammen ${n} Outfits.`, text: `Diesmal rückwärts: Tim hat ${a} verschiedene Hosen und einige verschiedene Shirts. Jedes Shirt passt zu jeder Hose. Er kann ${n} verschiedene Outfits aus 1 Hose und 1 Shirt anziehen.`, teile: [
      { frage: "Wie viele Shirts hat er?", einheit: "Shirts", wert: b, ok: `${a} · ${b} = ${n}, also ${n} : ${a} = ${b}.`, fehler: [{ wert: n - a, text: "Du hast minus gerechnet. Die Outfits entstehen aber durch Malnehmen." }, { wert: n * a, text: "Mal führt von den Shirts zu den Outfits. Rückwärts teilst du." }], sonst: `${a} mal wie viel ist ${n}?`, hilfen: ["Hosen mal Shirts ergibt die Outfits.", `${a} mal wie viel ist ${n}?`, `${n} : ${a} = ${b}.`] }] };
  },
  reihe() {
    const [n, k] = wuerfel([[6, 6], [7, 7], [5, 3], [7, 3], [8, 3], [7, 2], [9, 2]]), w = prod(n, k), alle = n === k;
    return { zahl: [n, k], bild: s => leute(s, n, mal(k, i => alle ? i + 1 : `Platz ${i + 1}`)), label: `${n} Kinder und ${k} Plätze.`, text: alle ? `${n} Kinder stellen sich in einer Reihe auf. Jedes Kind steht auf genau einem Platz.` : `${n} Kinder laufen um die Wette. Nur ${k === 2 ? "Platz 1 und Platz 2 bekommen" : "Platz 1, Platz 2 und Platz 3 bekommen"} einen Preis. Niemand kommt gleichzeitig an.`, teile: [
      { frage: alle ? "Wie viele verschiedene Reihen sind möglich?" : `Wie viele Möglichkeiten gibt es für die ersten ${k} Plätze?`, wert: w, ok: `${kette(n, k)} = ${w}.`, fehler: [{ wert: mal(k, i => n - i).reduce((a, b) => a + b, 0), text: "Du hast zusammengezählt. Zu jeder Wahl gehört jede nächste. Also mal." }, { wert: n ** k, text: "Nach jedem Platz fehlt ein Kind. Die Auswahl wird jedes Mal um 1 kleiner." }, { wert: n * k, text: "Geh Platz für Platz. Die Auswahl wird jedes Mal um 1 kleiner." }, ...(alle ? [] : [{ wert: prod(n, n), text: `Du hast alle Plätze gezählt. Es geht nur um die ersten ${k}.` }, { wert: w / prod(k, k), text: "Es ist auch wichtig, wer auf welchem Platz ist. Darum teilst du hier nicht." }])], sonst: `Für Platz 1 sind es ${n} Kinder. Wie viele sind es für Platz 2?`, hilfen: [`Platz 1: ${n} Kinder zur Wahl.`, `Platz 2: noch ${n - 1}. Es wird jedes Mal 1 weniger, bis ${k} Plätze besetzt sind.`, `${kette(n, k)} = ${w}.`] }] };
  },
  paare() {
    const n = wuerfel([6, 7, 8, 9, 10]), w = n * (n - 1) / 2, [t, f] = wuerfel([[`${n} Teams spielen ein Turnier. Jedes Team spielt genau einmal gegen jedes andere.`, "Wie viele Spiele sind das?"], [`${n} Leute stoßen mit ihren Gläsern an. Jeder stößt mit jedem anderen genau einmal an.`, "Wie oft klingt es?"]]);
    return { zahl: [n, 0], bild: s => rundeUm(s, n), danach: s => rundeUm(s, n, true), label: `${n} Punkte im Kreis.`, text: t, teile: [
      { frage: f, wert: w, ok: `Jeder hat ${n - 1} andere: ${n} · ${n - 1} = ${n * (n - 1)}. Jedes Paar ist doppelt gezählt, also durch 2: ${w}.`, fehler: [{ wert: n * (n - 1), text: "Jetzt ist jedes Paar doppelt gezählt: A mit B und B mit A." }, { wert: n * n / 2, text: "Niemand ist sein eigener Partner. Jeder hat nur " + (n - 1) + " andere." }, { wert: n * n, text: "Niemand ist sein eigener Partner. Und jedes Paar ist doppelt gezählt." }, { wert: n / 2, text: "So viele Paare gibt es auf einmal. Jeder kommt aber mit jedem zusammen." }], sonst: `Mit wie vielen anderen kommt A zusammen? Rechne das für alle ${n}. Denk an die doppelten.`, hilfen: [`Jeder hat ${n - 1} andere.`, `${n} · ${n - 1} = ${n * (n - 1)}. Jedes Paar ist dabei doppelt gezählt.`, `${n * (n - 1)} : 2 = ${w}.`] }] };
  },
  hoch() {
    const n = wuerfel([20, 25, 50]), f = wuerfel([4, 6, 8, 12]), k = wuerfel([3, 4, 6, 7, 8, 9]), N = n * f, w = k * f, [t, was, q] = wuerfel([[`In einer Fabrik werden ${n} Lampen ausgelost und geprüft. ${k} davon sind kaputt. Insgesamt sind es ${N} Lampen.`, "kaputt", "Der Anteil ist überall gleich. Wie viele Lampen sind dann insgesamt kaputt?"], [`${n} Kinder werden ausgelost und gefragt. ${k} davon haben einen Hund. In der ganzen Schule sind ${N} Kinder.`, "mit Hund", "Der Anteil ist überall gleich. Wie viele Kinder der Schule haben dann einen Hund?"]]);
    return { zahl: [n, k, f], bild: s => hochBild(s, n, k, N, 0, was, was === "kaputt" ? "geprüft" : "gefragt"), danach: s => hochBild(s, n, k, N, w, was, was === "kaputt" ? "geprüft" : "gefragt"), label: `${n} geprüft, ${k} ${was}. ${N} insgesamt, Anzahl ${was} gesucht.`, text: t + " Rechne hoch.", teile: [
      { frage: q, wert: w, ok: `${N} : ${n} = ${f}. Also ${f} · ${k} = ${w}. Das ist eine Schätzung.`, fehler: [{ wert: k, text: `${k} waren es bei ${n}. Insgesamt sind es aber ${N}.` }, { wert: N - w, text: "Das sind die anderen." }, { wert: f, text: `${f} stimmt als Zwischenschritt: So oft passt die Gruppe hinein. Nimm jetzt mal ${k}.` }, { wert: N - n + k, text: "Du hast die Lücke dazugezählt. Der Anteil bleibt gleich, also mal." }], sonst: `Wie oft passt ${n} in ${N}?`, hilfen: [`${N} : ${n} = ${f}. So oft passt die Gruppe hinein.`, `In jeder Gruppe sind ungefähr ${k}.`, `${f} · ${k} = ${w}.`] }] };
  },
  code() {
    const k = wuerfel([3, 4, 5, 6]), r = wuerfel([2, 3]), w = k ** r;
    return { zahl: [k, r], bild: s => { const add = malen(s, 170); mal(r, i => { add(kasten(290 - (r - 2) * 50 + i * 100 - 40, 20, 80, 90, { rx: 10, fill: PA, stroke: TX, "stroke-width": 4 })); add(gross([290 - (r - 2) * 50 + i * 100, 67], "?", "t-z")); }); add(schrift([360, 144], `Ziffern: ${mal(k, i => i + 1).join(", ")}`, "t-gross")); }, label: `${r} leere Felder. Ziffern 1 bis ${k}.`, text: `Eine Geheimzahl hat ${r} Stellen, im Bild die Fragezeichen. Erlaubt sind nur die Ziffern 1 bis ${k}. Dieselbe Ziffer darf mehrmals vorkommen.`, teile: [
      { frage: "Wie viele Geheimzahlen sind möglich?", wert: w, ok: `Bei jeder Stelle hast du wieder alle ${k} Ziffern zur Wahl: ${mal(r, () => k).join(" · ")} = ${w}.`, fehler: [{ wert: k * r, text: `Du hast ${k} · ${r} gerechnet. Zu jeder ersten Ziffer passen aber wieder alle ${k} Ziffern.` }, { wert: prod(k, r), text: "So wäre es, wenn jede Ziffer nur einmal vorkommen darf. Hier darf sie mehrmals." }, { wert: r ** k, text: `Andersherum: Es sind ${r} Stellen, und jede hat ${k} Ziffern zur Wahl.` }], sonst: `Wie viele Ziffern hast du für die erste Stelle zur Wahl? Und für die zweite?`, hilfen: [`Erste Stelle: ${k} Ziffern zur Wahl.`, `Zweite Stelle: wieder ${k}, denn Ziffern dürfen mehrmals vorkommen.`, `${mal(r, () => k).join(" · ")} = ${w}.`] }] };
  },
  denken() {
    if (Math.random() < .5) { const k = wuerfel([4, 5, 6, 7]);
      return { zahl: ["m", k], bild: s => { const add = malen(s, 130), a = 700 / (k + 1); mal(k + 1, i => { const x = 360 + (i - k / 2) * a; add(kreis(x, 65, 40, { fill: PA, stroke: TX, "stroke-width": 4, ...(i === k ? { "stroke-dasharray": "9 7" } : {}) })); add(schrift([x, 67], i === k ? "?" : "K", i === k ? "t-z" : "")); }); }, label: `${k}-mal Kopf, dann ein Fragezeichen.`, text: `Eine faire Münze zeigt Kopf oder Zahl. ${k}-mal hintereinander kam Kopf, im Bild K. Gleich wird sie wieder geworfen.`, teile: [{ frage: "Was stimmt für den nächsten Wurf?", antworten: [["Zahl kommt eher, denn Zahl ist jetzt dran", false, "Die Münze weiß nicht, was vorher kam. Sie hat kein Gedächtnis."], ["Kopf kommt eher, denn Kopf hat gerade eine Serie", false, "Eine Serie ändert die Münze nicht. Sie hat kein Gedächtnis."], ["Kopf und Zahl kommen gleich leicht", true, "Die Münze hat kein Gedächtnis. Serien sind beim Zufall normal."]] }] }; }
    const a = wuerfel([[5, 4], [4, 3], [5, 5]]), b = wuerfel([[200, 140], [300, 180], [400, 260]]);
    return { zahl: ["s", ...a, ...b], bild: s => { const add = malen(s, 130); [["Lea", ...a], ["Tim", ...b]].forEach(([n, w, k], i) => { add(schrift([24, 36 + i * 58], n, "", "start")); add(schrift([130, 36 + i * 58], `${w} Würfe, ${k} Treffer`, i ? "t-gross" : "t-klein", "start")); }); }, label: `Lea: ${a[0]} Würfe, ${a[1]} Treffer. Tim: ${b[0]} Würfe, ${b[1]} Treffer.`, text: `Lea wirft ${a[0]}-mal auf den Korb und trifft ${a[1]}-mal. Tim wirft ${b[0]}-mal und trifft ${b[1]}-mal.`, teile: [{ frage: "Bei wem kannst du genauer sagen, wie gut er oder sie trifft?", antworten: [["Bei Lea, sie hat die höhere Quote", false, `Ihre Quote ist höher. Aber bei nur ${a[0]} Würfen kann das Zufall sein.`], ["Bei Tim, er hat viel öfter geworfen", true, "Bei vielen Versuchen ist die relative Häufigkeit ruhiger. Sie ist dann die bessere Schätzung."], ["Bei beiden gleich genau", false, "Denk an das Bild mit 10 und mit 1000 Würfen. Wo sprangen die Säulen?"]] }] };
  }
};
const PLAN = ["gruppen", "anteil", "rueck", "reihe", "denken", "paare", "hoch", "code"];
let richtig = 0, nr = 0, fig = null;
function gezaehlt(zaehlt, warum) {
  $("ueb-neu").classList.add("haupt"); if (!zaehlt) { $("ueb-stand").textContent = `${warum} Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
  richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
  if (richtig >= 3) { fertigMit($("ueben")); $("ueb-neu").classList.remove("haupt"); }
}
function ueben() {
  const art = PLAN[nr] || wuerfel(PLAN), alt = fig && String(fig.zahl); let a; nr++; do a = NIMM[art](); while (String(a.zahl) === alt);
  fig = a; $("ueb-neu").classList.remove("haupt"); a.bild($("s7")); $("s7").setAttribute("aria-label", a.label); $("ueb-gegeben").textContent = a.text;
  const l = a.teile.map(t => { if (t.antworten) return t; const f = (t.fehler || []).filter((x, i, alle) => Math.abs(x.wert - t.wert) > .02 && !alle.slice(0, i).some(y => Math.abs(y.wert - x.wert) < 1e-6)); return { ...t, fehler: f }; });
  let daneben = 0; if (l[0].antworten) l[0].dann = n => { daneben = n; };
  teile($("a-ueben"), l, { offen: true, ende: z => { a.danach?.($("s7")); gezaehlt(z && !daneben, daneben ? "Diese zählt nicht, weil du geraten haben könntest." : "Diese stand schon in der Hilfe."); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => $("a-ueben").wert; // für tools/pruefen.mjs

/* ---------- 10 Erwisch ihn ---------- */
function fruehstueck(svg) {
  const add = malen(svg, 380), R = "#7a4b2a"; add(kasten(0, 0, 720, 380, { fill: "#fdf3df" })); profDazu(add, 620, 366, 1.35, ["steht", { arm: [60, 100] }], true);
  add(kasten(16, 316, 500, 18, { fill: "#c98f56", stroke: R, "stroke-width": 3 })); for (const x of [40, 490]) add(linie([x, 334], [x, 370], { stroke: R, "stroke-width": 12 }));
  const t = (y, s) => add(schrift([24, y], s, "", "start")); t(56, "4 Sorten Brot"); t(154, "3 Sorten Belag"); t(262, "2 Getränke");
  mal(4, i => add(el("path", { d: `M${280 + i * 70} 78V46Q${270 + i * 70} 22 ${307 + i * 70} 22Q${344 + i * 70} 22 ${334 + i * 70} 46V78Z`, fill: ["#e0ad68", "#a8713a", "#f3dcae", "#6b4524"][i], stroke: "#5b3314", "stroke-width": 4, "stroke-linejoin": "round" })));
  mal(3, i => { add(kasten(284 + i * 84, 132, 56, 48, { rx: 6, fill: ["#c22a22", "#f4c62e", "#6b3f1d"][i], stroke: "#3b2c21", "stroke-width": 3 })); add(kasten(280 + i * 84, 118, 64, 16, { rx: 4, fill: "#fff", stroke: "#3b2c21", "stroke-width": 3 })); });
  mal(2, i => add(el("path", { d: `M${240 + i * 100} 230H${296 + i * 100}L${288 + i * 100} 312H${248 + i * 100}Z`, fill: ["#ffffff", "#f39a2b"][i], stroke: "#3b2c21", "stroke-width": 3 })));
}
fruehstueck($("w1")); fruehstueck($("w2"));
erwisch([["Zu jedem Brot passen 3 Beläge.", "Diese Zeile stimmt. Jeder Belag darf auf jedes Brot."], ["4 · 3 = 12. Es gibt 12 verschiedene belegte Brote.", "Diese Zeile stimmt. Aus jeder Gruppe eins, also mal."], ["Dazu kommen 2 Getränke: 12 + 2 = 14 Frühstücke.", null], ["Am 15. Tag muss ich ein Frühstück wiederholen.", "Das folgt aus seiner Zeile davor. Der erste Fehler steckt weiter oben."]],
  { richtig: { 3: "Jedes der 12 Brote geht mit jedem der 2 Getränke: 12 · 2.", 4: "" }, tipp: "Ein belegtes Brot gibt es mit dem einen Getränk und mit dem anderen. Wo rechnet er das falsch?", ok: "Er hat die Getränke dazugezählt. Jedes belegte Brot gibt es aber mit jedem Getränk." });
aufgabe($("a-w2"), { frage: "Wie viele verschiedene Frühstücke gibt es?", einheit: "Frühstücke", wert: 24, tol: .01, ok: "12 belegte Brote, jedes mit 2 Getränken: 12 · 2 = 24. Oder gleich 4 · 3 · 2 = 24.",
  fehler: [{ wert: 14, text: "Das ist sein falsches Ergebnis. Jedes der 12 Brote gibt es mit jedem der 2 Getränke." }, { wert: 9, text: "Du hast alles zusammengezählt. Aus jeder Gruppe eins heißt: malnehmen." }, { wert: 12, text: "Das sind die belegten Brote. Jetzt kommt noch die Wahl vom Getränk." }], sonst: "12 belegte Brote gibt es. Jedes davon gibt es mit 2 Getränken.", hilfen: ["4 · 3 = 12 belegte Brote.", "Jedes davon gibt es mit dem einen und mit dem anderen Getränk.", "12 · 2 = 24."] });

/* ---------- 11 Ende ---------- */
const FUENF = [1, 5, 2, 2, 4]; bude($("z1"), { wuerfe: FUENF, schirm: "zu", offen: true, gesicht: "verlegen", absetzen: true });
/* Er macht den Schirm auf. Dann kommt eine Sechs, und das Eis fällt auf den Schirm. */
function schluss(t) {
  const an = t > 700, da = t > 1900, { add } = bude($("z1"), { wuerfe: da ? [...FUENF, 6] : FUENF, schirm: an ? "auf" : "zu", offen: !da, absetzen: true, gesicht: t > 2900 ? "erschrocken" : "freundlich" });
  if (!da) return; const u = weich(t, 2200, 600), y = 78 + u * 54; if (t > 2100) { add(el("path", { d: u < 1 ? `M170 ${y - 26}L202 ${y - 26}L186 ${y - 62}Z` : "M194 106L214 122L238 84Z", fill: "#d99a4e", stroke: "#8a5a22", "stroke-width": 3 })); add(el("path", { d: u < 1 ? `M164 ${y - 14}a22 20 0 1 0 44 0a22 20 0 1 0-44 0` : `M150 ${y + 8}Q160 ${y - 30} 186 ${y - 28}Q214 ${y - 30} 222 ${y + 10}Q212 ${y + 24} 204 ${y + 4}Q196 ${y + 30} 184 ${y + 2}Q172 ${y + 22} 166 ${y + 2}Q156 ${y + 18} 150 ${y + 8}Z`, fill: "#ffb3c8", stroke: "#d46a8c", "stroke-width": 3 })); }
}
wahl($("a-z1"), { frage: "Der Professor will trocken bleiben. Was rätst du ihm vor dem nächsten Wurf?", antworten: [
  ["Schirm auf. Fünf Zahlen bringen Wasser, nur eine bringt Eis.", true, "So ist es bei jedem Wurf, egal was vorher kam. Diesmal kam die Sechs doch. Dein Rat war trotzdem gut: Vorher konnte das niemand wissen."],
  ["Schirm zu. Nach fünf Würfen ohne Sechs ist die Sechs dran.", false, "Das dachte er am Anfang auch. Weiß der Würfel, was vorher kam?"],
  ["Schirm auf. Bei diesem Würfel kommt nie eine Sechs.", false, "Den Schirm auf, das ist gut. Aber der Grund stimmt nicht: Der Würfel ist fair. Eine Sechs ist immer möglich."]],
  dann: () => { bewegung($("z1"), 3400, schluss, 93); $("blase-ende").textContent = "Professor Daumen: „Der Schirm war richtig. Nur das Eis wusste das nicht.“"; $("blase-ende").hidden = false; $("ende-merke").hidden = false; } });

/* Rechnungen brechen nicht mitten in der Zeile um */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d) ([+−·:=]) (?=[\d?])/g, "$1\u00a0$2\u00a0").replace(/(\d) (?=%|€)/g, "$1\u00a0").replace(/(\d)-mal/g, "$1\u2011mal"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-g1", { satz: "„Der Würfel merkt sich nichts. Ich schon. Meine Socken sind noch nass.“" });
nachAntwort("a-r3", { seite: "links", satz: "„Ich habe mir auch selbst die Hand gegeben. Das zählt wohl nicht.“" });
nachAntwort("a-w2", { gesicht: "verlegen", satz: "„Dann habe ich zehn Frühstücke verpasst.“" });
starten();

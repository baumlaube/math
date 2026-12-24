"use strict";
/* Lektion Prozent: der Doppelbalken. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend: oben Euro (oder Kinder, GB, m²) orange, unten Prozent blau, das Gesuchte ist ein lila „?“. */
const X0 = 40, BREIT = 640, px = p => X0 + p / 100 * BREIT;
const menge = (n, e = "€") => (Number.isInteger(rund(n, 6)) ? zahl(n) : n.toFixed(e === "€" ? 2 : 1).replace(".", ",")) + (e ? " " + e : "");
const proz = p => zahl(p) + " %";

/* ---------- Der Doppelbalken ----------
   marken: [{ p: Stelle in Prozent, oben, unten }]. fuell: bis dahin farbig. teile: Striche. weg: so viel Prozent fallen rechts weg.
   Die Stellen stimmen im Maßstab. Liegen zwei Zahlen zu eng, rückt nur die Schrift zur Seite, ein Strich zeigt die Stelle. */
function balken(svg, { marken, fuell = 0, teile = 0, name = "Euro", weg = 0, wegText = "", sag }) {
  const O = 92, H = 50, M = O + H, U = M + H; svg.setAttribute("viewBox", "0 0 720 288"); svg.replaceChildren(); const add = e => svg.append(e);
  for (const [y, f] of [[O, "var(--klein)"], [M, "var(--gross)"]]) {
    add(el("rect", { x: X0, y, width: BREIT, height: H, fill: f, "fill-opacity": .08 }));
    if (fuell) add(el("rect", { x: X0, y, width: fuell / 100 * BREIT, height: H, fill: f, "fill-opacity": .42 }));
    if (teile) for (let i = 1; i < teile; i++) add(linie([px(i * 100 / teile), y], [px(i * 100 / teile), y + H], { stroke: f, "stroke-width": teile > 20 ? 1 : 1.5, opacity: teile > 20 ? .5 : .7 }));
  }
  if (weg) for (let x = px(100 - weg); x < px(100) - 4; x += 16) add(linie([x, U], [Math.min(px(100), x + 34), U - Math.min(px(100) - x, 34) / 34 * 2 * H], { stroke: "var(--leise)", "stroke-width": 2, opacity: .7 }));
  for (const [y, f] of [[O, "var(--klein)"], [M, "var(--gross)"]]) add(el("rect", { x: X0, y, width: BREIT, height: H, fill: "none", stroke: f, "stroke-width": 3 }));
  const mitte = weg ? px((100 - weg) / 2) : fuell > 50 ? px(fuell / 2) : px((100 + fuell) / 2);
  add(schrift([mitte, O + H / 2 + 1], name, "sp")); add(schrift([mitte, M + H / 2 + 1], "Prozent", "sp"));
  if (weg && wegText) add(schrift([px(100 - weg / 2), M + H / 2 + 1], wegText, "sp"));
  const m = [...marken].sort((a, b) => a.p - b.p), w = m.map(a => Math.max(String(a.oben || "").length, String(a.unten || "").length, 2) * 19), lx = m.map((a, i) => Math.min(Math.max(px(a.p), w[i] / 2), 712 - w[i] / 2));
  for (let i = 1; i < m.length; i++) lx[i] = Math.max(lx[i], lx[i - 1] + (w[i] + w[i - 1]) / 2 + 24);
  for (let i = m.length - 1, r = 718; i >= 0; i--) { lx[i] = Math.min(lx[i], r - 6 - w[i] / 2); r = lx[i] - w[i] / 2 - 10; }
  m.forEach((a, i) => {
    const x = px(a.p), t = (txt, y, kl) => add(schrift([lx[i], y], txt, txt === "?" ? "fr" : String(txt).endsWith("?") ? "t-z" : kl));
    add(el("path", { d: `M${lx[i]} ${a.oben ? 52 : O}L${x} ${a.oben ? O - 12 : O}V${a.unten ? U + 12 : U}${a.unten ? `L${lx[i]} ${U + 40}` : ""}`.replace(/^M\S+ 92L/, "M"), fill: "none", stroke: "var(--text)", "stroke-width": 3, "stroke-linejoin": "round" }));
    if (a.oben) t(a.oben, 30, "t-klein"); if (a.unten) t(a.unten, U + 62, "t-gross");
  });
  const les = s => s === "?" ? "gesucht" : s || "nicht beschriftet";
  svg.setAttribute("aria-label", sag || `Balken, oben ${name}, unten Prozent. ` + m.map(a => `${les(a.oben)} oben, ${les(a.unten)} unten.`).join(" ") + (weg ? ` Rechts fallen ${weg} Prozent weg.` : ""));
}
const WORTE = (svg, name, p = 40, sag = "Leerer Balken. Oben stehen die Wörter Teil und Ganzes, unten Prozent und 100 %.") => balken(svg, { name, fuell: p, marken: [{ p, oben: "Teil", unten: "Prozent" }, { p: 100, oben: "Ganzes", unten: "100 %" }], sag });
/* Ein Balken aus 100 Stücken, darunter der Rest */
function hundert(svg, bunt, rest) {
  svg.setAttribute("viewBox", "0 0 720 210"); svg.replaceChildren(); const add = e => svg.append(e), y = 80, h = 74;
  add(el("rect", { x: X0, y, width: BREIT, height: h, fill: "var(--gross)", "fill-opacity": .06 })); add(el("rect", { x: X0, y, width: bunt / 100 * BREIT, height: h, fill: "var(--gross)", "fill-opacity": .5 }));
  for (let i = 1; i < 100; i++) add(linie([px(i), y], [px(i), y + h], { stroke: "var(--gross)", "stroke-width": i % 10 ? 1 : 3 }));
  add(el("rect", { x: X0, y, width: BREIT, height: h, fill: "none", stroke: "var(--gross)", "stroke-width": 3 }));
  for (const [a, b, t] of [[0, bunt, proz(bunt)], [bunt, 100, rest]]) {
    add(el("path", { d: `M${px(a) + 3} 70V58H${px(b) - 3}V70`, fill: "none", stroke: "var(--text)", "stroke-width": 3 })); add(schrift([px((a + b) / 2), 30], t, t === "?" ? "fr" : "t-gross"));
  }
  add(schrift([360, 184], "100 %", "t-gross"));
  svg.setAttribute("aria-label", `Balken aus 100 gleichen Stücken. ${bunt} Stücke sind farbig, das sind ${bunt} %. ${rest === "?" ? "Gesucht ist der leere Rest." : `Leer sind ${rest}.`}`);
}

/* ---------- Bausteine nur für diese Lektion ---------- */
/* Wer im ersten Schritt schon das Endergebnis eintippt, bekommt es im zweiten Schritt gleich als richtig bestätigt */
const vorab = (ziel, n) => { ziel.querySelector("input").value = zahl(n); ziel.querySelector("form").requestSubmit(); };
/* Mehrere kleine Fragen nacheinander auf einer Seite. Mit antworten: Auswahl, mit wert: Zahl eintippen. Der Pfeil kommt erst nach der letzten. */
function reihe(ziel, schritte, zaehlen = true) {
  let i = 0;
  const los = () => {
    const s = schritte[i], letzte = i === schritte.length - 1; s.vor?.();
    const frage = (zaehlen ? `<span class="neben">Frage ${i + 1} von ${schritte.length}</span><br>` : "") + (s.text ? `<span class="story">${s.text}</span>` : "") + s.frage;
    const geschafft = () => {
      if (!letzte && s.auch != null && nahe(lies(ziel.querySelector("input").value), s.auch, .006)) { i++; los(); return vorab(ziel, s.auch); }
      s.nach?.(); if (letzte) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "haupt weiter"; b.textContent = s.weiter || "Nächste Frage";
      b.onclick = () => { i++; los(); const f = ziel.querySelector("input, .auswahl button"); f?.focus({ preventScroll: true }); ziel.closest(".seite").querySelector(".rahmen").scrollIntoView({ block: "nearest" }); };
      ziel.querySelector(".antwort").append(b);
    };
    if ("wert" in s) return aufgabe(ziel, { ...s, frage, offen: !letzte, dann: geschafft });
    ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`;
    const box = ziel.firstChild, aus = box.querySelector(".antwort");
    s.antworten.forEach(([t, stimmt, r]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = t;
      b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${r}</p>`;
        if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; geschafft(); if (letzte) geloest(ziel, aus); } inSicht(aus);
      };
      box.querySelector(".auswahl").append(b);
    });
  };
  los();
}
/* Typische Irrwege, für feste Aufgaben und fürs Üben. e = Einheit */
function irrwege(art, { G, W, p, e = "€" }) {
  const wo = e === "€" ? "Euro" : e, soll = { teil: W, prozent: p, ganz: G, rabatt: G - W }[art], alle = {
    teil: [[p, `${p} ist die Prozentzahl. Das sind noch keine ${wo}. Rechne aus, wie viel 1 % sind.`], [G / p, `Du hast durch ${p} geteilt. Für 1 % rechnest du ${zahl(G)} : 100.`], [G - p, `Du hast ${p} abgezogen. ${p} % sind aber nicht ${p} ${wo}.`],
      [G / 100, "So viel ist erst 1 %."], [G - W, "Das ist der Rest. Gefragt ist der Teil."], [G / 10, "So viel sind 10 %."], [G * p, "Du hast malgenommen, aber das Teilen durch 100 fehlt noch."]],
    prozent: [[W, `${W} ist der Teil in ${wo}. Gesucht sind Prozent.`], [G / W, "Du hast Teil und Ganzes vertauscht. Frag: Wie oft passt 1 % in den Teil?"], [G / W * 100, "Du hast Teil und Ganzes vertauscht. Der Teil ist kleiner als das Ganze, also sind es weniger als 100 %."], [100 - p, "So viel Prozent fehlen noch bis zum Ganzen."],
      [G - W, `Das ist der Rest in ${wo}. Gesucht sind Prozent.`], [G / 100, `So viel ${wo} sind 1 %. Wie oft passt das in den Teil?`], [W / 100, `Du hast ${zahl(W)} : 100 gerechnet. 100 % sind aber ${zahl(G)}. Rechne ${zahl(G)} : 100.`], [W / G, "Das ist der Teil geteilt durch das Ganze. Mal 100 sind es Prozent."], [W * G / 100, "Du hast malgenommen. Frag: Wie oft passt 1 % in den Teil?"]],
    ganz: [[W * p / 100, `Du hast den Teil als Ganzes genommen. ${W} sind aber nur ${p} %. Gesucht sind 100 %.`], [W / p, "So viel ist 1 %. Gesucht sind 100 %."], [W * p, `Du hast mal ${p} gerechnet. Für 1 % musst du durch ${p} teilen.`], [W + p, "Prozent und Menge kann man nicht zusammenzählen."], [G - W, "Das ist der Rest, der noch fehlt. Zum Ganzen gehört der Teil auch dazu."],
      [W, `${W} sind nur ${p} %. Gesucht sind 100 %.`], [W * 100, `Du hast mal 100 gerechnet. ${W} sind aber ${p} %, nicht 1 %.`], [W / 100, `Du hast durch 100 geteilt. ${W} sind aber ${p} %, nicht 100 %.`], [100, "100 % ist das Ganze in Prozent. Wie viel ist das in " + wo + "?"], [p, `${p} ist die Prozentzahl.`]],
    rabatt: [[W, "Das ist der Rabatt. So viel fällt weg. Gefragt ist, was du noch bezahlst."], [G - p, `Du hast ${p} € abgezogen. Es sind aber ${p} %, nicht ${p} €.`], [G / p, `Du hast durch ${p} geteilt. Für 1 % rechnest du ${zahl(G)} : 100.`], [100 - p, `So viel Prozent bezahlst du noch. Wie viel Euro sind das?`], [p, `${p} ist die Prozentzahl. Gesucht sind Euro.`], [G + W, "Du hast den Rabatt dazugezählt. Er fällt aber weg."], [G / 100, "So viel ist 1 %."]]
  }[art];
  return alle.filter(([w], i) => Math.abs(w - soll) > .03 && !alle.slice(0, i).some(([v]) => Math.abs(v - w) < .025)).map(([wert, text]) => ({ wert, text, tol: .011 }));
}

/* ---------- Das Zimmer: Der Boden ist selbst ein Balken, ohne Striche, sonst könnte man 90 % abzählen ---------- */
const FARBTON = "#c2452d", YB = 290;
function zimmer(svg, { x = 648, w = 0, bis = 90, nass = true, eimer = null, halten = true, masse = null, trockner = null, spuren = false, sag = "", gesicht = "verlegen" }) {
  svg.classList.add("zimmer"); svg.setAttribute("viewBox", eimer !== null ? "0 -85 720 435" : `0 0 720 ${masse ? 460 : 350}`); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", sag); svg.replaceChildren();
  const add = e => (svg.append(e), e);
  if (masse) add(el("rect", { y: 345, width: 720, height: 120, fill: "#fff" }));
  add(el("rect", { y: -90, width: 720, height: YB + 90, fill: "#f6ecd6" })); add(el("rect", { y: -90, width: X0, height: 435, fill: "#cdb98f" })); add(el("rect", { x: 680, y: -90, width: 40, height: 435, fill: "#cdb98f" }));
  add(el("rect", { x: 56, y: 112, width: 84, height: YB - 112, fill: "#8d6238", stroke: "#5f3f20", "stroke-width": 4 })); add(el("circle", { cx: 126, cy: 206, r: 5, fill: "#f7c600" }));
  add(el("rect", { x: X0, y: YB, width: BREIT, height: 45, fill: "#e6cfa0" }));
  const farbe = add(el("rect", { x: X0, y: YB, width: 0, height: 45, fill: FARBTON })), glanz = add(el("g", { stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round", opacity: .55 }));
  add(el("rect", { x: X0, y: YB, width: BREIT, height: 45, fill: "none", stroke: "#5f3f20", "stroke-width": 3 })); add(el("rect", { y: 335, width: 720, height: 15, fill: "#a58c60" }));
  let tafel = null;
  if (eimer !== null) {
    add(el("rect", { x: 262, y: 8, width: 290, height: 128, rx: 14, fill: "#fff", stroke: "#625d55", "stroke-width": 3 }));
    add(el("path", { d: "M286 36Q328 -4 370 36", fill: "none", stroke: "#7a8290", "stroke-width": 4 }));
    add(el("rect", { x: 284, y: 32, width: 88, height: 95, fill: "#e8ebf0" })); const f = add(el("rect", { x: 284, width: 88, fill: FARBTON })); add(el("path", { d: "M284 32V127H372V32", fill: "none", stroke: "#4c525c", "stroke-width": 5 }));
    const k = add(el("path", { fill: "none", stroke: "#24221f", "stroke-width": 3 })), t = add(schrift([466, 54], "", "t-gross")); add(schrift([466, 100], "verbraucht", "sp"));
    tafel = v => { const y = 32 + v * .95; f.setAttribute("y", y); f.setAttribute("height", 127 - y); k.setAttribute("d", `M380 32H390V${y}H380`); t.textContent = Math.round(v) + " %"; };
    tafel(eimer);
  }
  if (trockner) { add(el("rect", { x: 48, y: 212, width: 118, height: 74, rx: 10, fill: "#3d4a63", stroke: "#1f2838", "stroke-width": 3 })); add(el("rect", { x: 57, y: 222, width: 100, height: 46, rx: 5, fill: "#fff" })); const t = add(schrift([107, 247], trockner, "t-gross")); t.style.stroke = "none"; if (trockner.startsWith("?")) { t.style.fill = "#8a1660"; } }
  if (spuren) for (let i = 0; i < 9; i++) add(el("ellipse", { cx: 250 + i * 46, cy: i % 2 ? 303 : 320, rx: 15, ry: 6, fill: "#7d2313" }));
  const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round" }));
  const EIMER = (a, b) => `<path d="M${a - 13} ${b - 30}Q${a} ${b - 50} ${a + 13} ${b - 30}" fill="none" stroke="#7a8290" stroke-width="3"/><path d="M${a - 14} ${b - 32}H${a + 14}V${b}H${a - 14}Z" fill="#aab2be" stroke="#4c525c" stroke-width="3"/>`;
  p.innerHTML = profBild(halten ? ["steht", { arm: [107, 107], arm2: [-26, 10, .85], hand: "faust", gesicht }] : ["verlegen", { gesicht }]) + (halten ? `<path d="M-52-108L-38-10" stroke="#b98f5c" stroke-width="6"/><path d="M-52-1H-24" stroke="${FARBTON}" stroke-width="12"/>` + EIMER(16, -10) : EIMER(3, 2));
  const stell = (x, w = 0) => { p.style.transform = ort(x, 306, w); }; stell(x, w);
  const streich = b => { farbe.setAttribute("width", b / 100 * BREIT); glanz.replaceChildren(); if (nass) for (let i = 0, x = X0 + 18; x + 34 < px(b); i++, x += [47, 81, 38, 66, 93][i % 5]) glanz.append(linie([x, 303 + i % 3 * 9], [x + 22, 303 + i % 3 * 9])); }; streich(bis);
  if (masse) {
    add(schrift([X0, 382], "Boden", "", "start")); add(schrift([X0, 434], "Prozent", "", "start"));
    for (const [q, lx, o, u] of [[90, 470, "18 m²", masse], [100, 632, "20 m²", "100 %"]]) { add(el("path", { d: `M${px(q)} ${YB}V344L${lx} 362`, fill: "none", stroke: "#24221f", "stroke-width": 3 })); add(schrift([lx, 382], o, "t-klein")); add(schrift([lx, 434], u, u === "?" ? "fr" : "t-gross")); }
  }
  return { p, stell, streich, tafel };
}
/* ---------- Denkblase im Film: erst die Mathefrage, dann sein Denkfehler ---------- */
/* Die Blase ist auch im Dunkelmodus weiß, darum stehen hier feste Farben. bild(g) zeichnet den Inhalt in die Gruppe g */
const denkText = (g, x, y, t, px = 60, f = "#24221f") => { const e = schrift([x, y], t); e.style.cssText = `font-size:${px}px;font-weight:700;fill:${f};stroke:none`; g.append(e); };
const denkBlase = (svg, kasten, bild) => { const g = gedankenblase(e => svg.append(e), kasten); bild(g); return g; };
const denkBlende = (g, von, nach) => g.animate([{ opacity: von }, { opacity: nach }], { duration: von < nach ? 300 : 200, fill: "both" }).finished;
async function denkAblauf(svg, alt, kasten, frage, irrtum) {
  for (const [bild, ms] of [[frage, 2800], [irrtum, 1700]]) { const g = denkBlase(svg, kasten, bild); await denkBlende(g, 0, 1); await warte(ms); if (alt()) return; await denkBlende(g, 1, 0); g.remove(); }
}
/* v: So viel ist gestrichen (0 bis 1) */
const denkBoden = (g, x, y, b, v) => { g.append(el("rect", { x, y, width: b, height: 34, fill: "#e6cfa0" }), el("rect", { x, y, width: b * v, height: 34, fill: FARBTON }), el("rect", { x, y, width: b, height: 34, fill: "none", stroke: "#5f3f20", "stroke-width": 4 })); };
const wieWeit = x => g => { // Mathefrage: Wie viel Prozent vom Boden sind gestrichen?
  denkBoden(g, x + 80, -88, 260, 0); const v = el("linearGradient", { id: "denk-nass" }); v.append(el("stop", { offset: .12, "stop-color": FARBTON }), el("stop", { offset: .88, "stop-color": FARBTON, "stop-opacity": 0 })); // verläuft, damit niemand eine Zahl ablesen kann
  g.append(v, el("rect", { x: x + 82, y: -86, width: 256, height: 30, fill: "url(#denk-nass)" })); denkText(g, x + 182, -128, "?", 78, "#8a1660"); denkText(g, x + 242, -126, "%", 58, "#1259a8"); };
const wieEimer = x => g => { // sein Denkfehler: Der Eimer zeigt, wie weit der Boden ist
  g.append(el("rect", { x: x + 78, y: -160, width: 70, height: 96, fill: "#e8ebf0" }), el("rect", { x: x + 78, y: -122, width: 70, height: 58, fill: FARBTON }), el("path", { d: `M${x + 78} -160V-64H${x + 148}V-160`, fill: "none", stroke: "#4c525c", "stroke-width": 5 }), el("path", { d: `M${x + 80} -158Q${x + 113} -196 ${x + 146} -158`, fill: "none", stroke: "#7a8290", "stroke-width": 4 }));
  denkText(g, x + 190, -112, "=", 64); denkBoden(g, x + 226, -128, 130, .4); };
const Z_LINKS = { x: 20, y: -206, b: 420, h: 190, kopf: [214, 158] };
/* Im Film ist die Wand höher: Platz für die Denkblase */
const hoch = svg => { svg.setAttribute("viewBox", "0 -212 720 562"); svg.append(el("rect", { y: -212, width: 720, height: 130, fill: "#f6ecd6" }), el("rect", { y: -212, width: X0, height: 130, fill: "#cdb98f" }), el("rect", { x: 680, y: -212, width: 40, height: 130, fill: "#cdb98f" })); };
/* Schluss: zwei gleich lange Balken. Oben das Ganze vom Eimer, unten der ganze Boden. u: So weit ist der untere schon gewachsen */
function zweiBalken(svg, u = 1) {
  svg.querySelector(".zwei")?.remove(); const g = el("g", { class: "zwei" }), T = (x, y, t, px, f) => denkText(g, x, y, t, px, f); svg.append(g);
  g.append(el("rect", { x: 14, y: -200, width: 692, height: 186, rx: 14, fill: "#fff", stroke: "#24221f", "stroke-width": 4 }));
  [["Farbe", "verbraucht", .4, "40 %", "#1259a8"], ["Boden", "gestrichen", .9 * u, u < 1 ? "" : "? %", "#8a1660"]].forEach(([a, b, v, t, f], i) => { const y = -152 + i * 88; T(118, y - 17, a, 32); T(118, y + 17, b, 32); g.append(el("rect", { x: 222, y: y - 24, width: 350, height: 48, fill: "#e6cfa0" }), el("rect", { x: 224, y: y - 22, width: 346 * v, height: 44, fill: FARBTON }), el("rect", { x: 222, y: y - 24, width: 350, height: 48, fill: "none", stroke: "#5f3f20", "stroke-width": 4 })); T(638, y, t, i ? 52 : 44, f); });
}
const SAGT = "„Erst 40 Prozent! Hinter mir ist noch viel Platz.“";
async function szeneBoden(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf, sag = t => { blase.textContent = t; blase.hidden = false; }; blase.hidden = true;
  ziel.innerHTML = "<svg></svg>"; const svg = ziel.firstChild, NAME = "Professor Daumen fragt sich: Wie viel Prozent vom Boden sind gestrichen? Er denkt: So viel, wie im Eimer verbraucht ist. Er streicht und geht dabei rückwärts, von der Tür weg. Der Eimer zeigt 40 Prozent. Da stößt er hinten an die Wand. Vor ihm ist der ganze Boden nass. Zwei Balken zeigen: 40 Prozent der Farbe sind verbraucht. Der Balken für den Boden ist viel länger, daneben steht: Wie viel Prozent?", HUCH = "„Huch. Die Wand ist schon da.“";
  if (ruhig) { zimmer(svg, { eimer: 40, sag: NAME }); hoch(svg); zweiBalken(svg); sag(HUCH); return fertig(); }
  const z = zimmer(svg, { x: 180, bis: 16, eimer: 5, sag: NAME, gesicht: "freundlich" }), q = s => svg.querySelector(s);
  const zeit = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  hoch(svg); await warte(700); if (alt()) return;
  await denkAblauf(svg, alt, Z_LINKS, wieWeit(20), wieEimer(20)); if (alt()) return;
  laufen(q, 2400, -1);
  await zeit(2400, u => { const x = 180 + 404 * u; z.stell(x, Math.sin(u * 32) * 2); z.streich((x - 36 - X0) / 6.4); z.tafel(5 + 35 * u); }); if (alt()) return;
  sag(SAGT); await warte(1700); if (alt()) return;
  laufen(q, 520, -1);
  await zeit(560, u => { const x = 584 + 68 * u; z.stell(x); z.streich(Math.min(90, (x - 36 - X0) / 6.4)); }); if (alt()) return;
  blase.hidden = true; profGesicht(z.p, "erschrocken");
  await zeit(900, u => z.stell(652 - 4 * u, -13 * Math.sin(u * 15) * (1 - u))); if (alt()) return; // Rumms an die Wand
  profGesicht(z.p, "verlegen"); sag(HUCH); await warte(500); if (alt()) return; await zeit(1100, u => zweiBalken(svg, Math.min(u, .999))); if (alt()) return; zweiBalken(svg); await warte(1900); if (!alt()) fertig();
}

/* ---------- 1 Der Eimer ---------- */
beimZeigen["eimer-1"] = einmal(filmBuehne($("eimer-1"), szeneBoden));
zimmer($("b1"), { eimer: 40, sag: "Professor Daumen steht rechts in der Ecke, fast der ganze Boden ist gestrichen. Auf dem Bild vom Eimer ist oben ein Stück leer, daneben steht: 40 % verbraucht." });
auswahl($("a-wovon"), { frage: "Was hat er verwechselt?", antworten: [
  ["Er hat am Eimer eine falsche Zahl abgelesen.", false, "Die Zahl stimmt: 40 % der Farbe sind verbraucht. Er hat sie nur falsch benutzt."],
  ["Er dachte, die 40 % gelten für den Boden.", true, "Die 40 % gelten für die Farbe im Eimer. Wie viel Prozent vom Boden nass sind, rechnest du am Ende aus. Dann kommt er aus der Ecke."],
  ["Er dachte, der Eimer ist schon leer.", false, "Er hat richtig gelesen, dass erst 40 % der Farbe weg sind. Dann hat er auf den Platz hinter sich geschlossen."]] });

/* ---------- 2 Prozent ---------- */
hundert($("b2"), 30, "?");
aufgabe($("a-hundert"), { frage: "30 % sind farbig. Wie viel Prozent sind leer?", einheit: "%", wert: 70, dann: () => hundert($("b2"), 30, "70 %"),
  ok: "100 − 30 = 70. Farbig und leer sind zusammen immer 100 %.",
  fehler: [{ wert: 30, text: "30 % sind farbig. Gefragt ist der leere Teil." }, { wert: 7, text: "7 große Abschnitte sind leer. Jeder hat aber 10 kleine Stücke." }, { wert: 100, text: "100 % ist der ganze Balken. Ein Stück davon ist aber farbig." }],
  sonst: "Beide Teile zusammen sind 100 %.", hilfen: ["Der ganze Balken ist 100 %.", "Davon sind 30 % farbig. Der Rest ist leer.", "100 − 30 = 70."] });

/* Gleiche Stücke mit je p Prozent, eins rutscht aus dem anderen. text steht in jedem Stück. */
const stuecke = (svg, t, n, p, text, ms) => anlegen(t, n, 400, ms, (i, wo) => { const x = px(wo * p); svg.append(el("rect", { x, y: 92, width: p / 100 * BREIT, height: 100, fill: "var(--klein)", "fill-opacity": .12, stroke: "var(--text)", "stroke-width": 4 }), schrift([x + p / 200 * BREIT, 118], Number.isInteger(wo) ? text : "", "sp t-klein")); });
const V = (x, y) => ({ fuell: 25, teile: 4, marken: [{ p: 25, oben: x, unten: "25 %" }, { p: 50, oben: "40 €", unten: "50 %" }, { p: 100, oben: "80 €", unten: "100 %" }] });
balken($("b3"), V("?"));
aufgabe($("a-viertel"), { frage: "Ein Kopfhörer kostet 80 €. Die Hälfte vom Preis ist 50 %, das sind 40 €. Wie viel Euro sind 25 %?", einheit: "€", wert: 20, dann: () => bewegung($("b3"), 3200, t => { // Das Stück mit 25 % passt 4-mal in den ganzen Preis
    balken($("b3"), { ...V("20 €"), name: "", sag: "Balken, oben Euro, unten Prozent. Das Stück mit 25 % passt 4-mal hinein, jedes Mal sind es 20 €. 50 % sind 40 €, 100 % sind 80 €." }); stuecke($("b3"), t, 4, 25, "20 €", 900);
  }, 70),
  ok: "25 % ist die Hälfte von 50 %. Also auch die Hälfte von 40 €: 20 €. 25 % ist immer ein Viertel vom Ganzen: 80 : 4 = 20.",
  fehler: [{ wert: 40, text: "40 € sind 50 %. Gefragt sind 25 %." }, { wert: 10, text: "Du hast einmal zu oft halbiert. 25 % ist die Hälfte von 50 %." }, ...irrwege("teil", { G: 80, W: 20, p: 25 })],
  sonst: "Vergleich 25 % mit 50 %.", hilfen: ["50 % sind 40 €.", "25 % ist die Hälfte von 50 %. Also nimm auch von den Euro die Hälfte.", "40 : 2 = 20."] });

const Z = (x, m = []) => ({ fuell: 30, teile: 10, marken: [...m, { p: 30, oben: x, unten: "30 %" }, { p: 100, oben: "70 €", unten: "100 %" }] });
balken($("b4"), Z("?"));
aufgabe($("a-zehn"), { frage: "Ein Pulli kostet 70 €. Der Balken hat 10 gleiche Stücke, jedes ist 10 %. Wie viel Euro sind 30 %?", einheit: "€", wert: 21, dann: () => bewegung($("b4"), 2600, t => { balken($("b4"), Z(t < 2150 ? "?" : "21 €", [{ p: 10, oben: "7 €", unten: "10 %" }])); stuecke($("b4"), t, 3, 10, "7 €", 1000); }, 57),
  ok: "10 % sind 70 € : 10 = 7 €. 30 % sind 3 solche Stücke: 3 · 7 € = 21 €.",
  fehler: irrwege("teil", { G: 70, W: 21, p: 30 }).map(f => f.wert === 7 ? { ...f, text: "7 € sind erst 10 %. Du brauchst 3 solche Stücke." } : f),
  sonst: "Wie viel Euro ist ein Stück? Wie viele Stücke brauchst du?", hilfen: ["Alle 10 Stücke zusammen sind 70 €.", "Ein Stück ist 70 € : 10 = 7 €. Das sind 10 %.", "30 % sind 3 Stücke: 3 · 7 = 21."] });

const E1 = x => ({ marken: [{ p: 1, oben: x, unten: "1 %" }, { p: 100, oben: "400 €", unten: "100 %" }], fuell: 1, teile: 100 });
balken($("b5"), E1("?"));
aufgabe($("a-eins"), { frage: "Ein Tablet kostet 400 €. Wie viel Euro sind 1 % vom Preis?", einheit: "€", wert: 4, dann: () => balken($("b5"), E1("4 €")),
  ok: "100 gleiche Stücke sind zusammen 400 €. Eins davon ist 400 € : 100 = 4 €. Darum rechnest du für 1 % immer: das Ganze durch 100.",
  fehler: [{ wert: 40, text: "40 € sind 10 %. Für 1 % brauchst du eins von 100 Stücken." }, { wert: 1, text: "1 % ist nicht 1 €. Es ist ein Hundertstel vom Preis." }, { wert: 400, text: "400 € ist der ganze Preis, also 100 %." }, { wert: 100, text: "100 € sind ein Viertel vom Preis, also 25 %." }],
  sonst: "Verteil 400 € auf 100 gleiche Stücke.", hilfen: ["Das Ganze sind 400 €. Es hat 100 gleiche Stücke.", "1 % ist eins davon. Also verteilst du 400 € auf 100 Stücke.", "400 : 100 = 4."] });

/* ---------- 3 Was ist gesucht? ---------- */
balken($("g1"), { fuell: 25, marken: [{ p: 25, oben: "Teil: 15 €", unten: "25 %" }, { p: 100, oben: "Ganzes: 60 €", unten: "100 %" }], sag: "Balken: Das Ganze sind 60 Euro, also 100 %. Der Teil sind 15 Euro, also 25 %." });
const GESUCHT = { teil: "der Teil", prozent: "die Prozent", ganz: "das Ganze" };
const FALSCH = {
  teil: { prozent: "Die Prozent stehen schon im Text. Such das %-Zeichen.", ganz: "Das Ganze steht schon im Text. Frag: Prozent wovon?" },
  prozent: { teil: "Der Teil steht schon im Text.", ganz: "Das Ganze steht schon im Text. Frag: Wovon ist es ein Teil?" },
  ganz: { teil: "Der Teil steht schon im Text. Er gehört zu den Prozent.", prozent: "Die Prozent stehen schon im Text. Such das %-Zeichen." }
};
const wasFehlt = (art, text, ok, bild) => ({ text, frage: "Was ist gesucht?", vor: () => WORTE($("g2"), bild.name || "Euro", bild.fuell), nach: () => balken($("g2"), bild), antworten: ["teil", "prozent", "ganz"].map(a => [`Gesucht ${a === "prozent" ? "sind" : "ist"} ${GESUCHT[a]}.`, a === art, a === art ? ok : FALSCH[art][a]]) });
reihe($("a-gesucht"), [
  wasFehlt("teil", "Eine Jacke kostet 90 €. 10 % davon bezahlst du sofort. Wie viel Euro bezahlst du sofort?", "Das Ganze kennst du: 90 €. Die Prozent auch: 10 %. Der Teil fehlt.", { fuell: 10, marken: [{ p: 10, oben: "?", unten: "10 %" }, { p: 100, oben: "90 €", unten: "100 %" }] }),
  wasFehlt("prozent", "In einer Kiste sind 50 Lose. 5 davon gewinnen. Wie viel Prozent der Lose gewinnen?", "Das Ganze sind alle 50 Lose, der Teil sind 5. Die Prozent fehlen.", { name: "Lose", fuell: 10, marken: [{ p: 10, oben: "5", unten: "?" }, { p: 100, oben: "50", unten: "100 %" }] }),
  wasFehlt("ganz", "20 % einer Klasse kommen mit dem Rad. Das sind 6 Kinder. Wie viele Kinder sind in der Klasse?", "6 Kinder sind der Teil, das sind 20 %. Die ganze Klasse fehlt.", { name: "Kinder", fuell: 20, marken: [{ p: 20, oben: "6", unten: "20 %" }, { p: 100, oben: "?", unten: "100 %" }] }),
  wasFehlt("teil", "75 % von einem Film sind vorbei. Der ganze Film dauert 120 Minuten. Wie viele Minuten sind vorbei?", "Das Ganze sind 120 Minuten, dazu kennst du 75 %. Der Teil fehlt.", { name: "Minuten", fuell: 75, marken: [{ p: 75, oben: "?", unten: "75 %" }, { p: 100, oben: "120", unten: "100 %" }] })]);
const GANZ = (oben, name, sag) => () => balken($("g3"), { name, marken: [{ p: 100, oben: "Ganzes: " + oben, unten: "100 %" }], sag });
const wovon = (text, antworten, danach, name) => ({ text, frage: "Was ist hier das Ganze, also 100 %?", vor: GANZ("?", name, "Leerer Balken. Unten rechts steht 100 %, darüber ein Fragezeichen."), nach: GANZ(danach, name, `Balken. 100 % sind: ${danach}.`), antworten });
reihe($("a-ganzes"), [
  wovon("Zum Schulfest kamen 300 Leute. Dort gab es 40 Lose. 10 davon haben gewonnen. Wie viel Prozent der Lose haben gewonnen?", [
    ["300 Leute", false, "300 ist die größte Zahl. Gefragt ist aber nach Prozent der Lose, nicht der Leute."], ["40 Lose", true, "Es geht um Prozent der Lose. Alle Lose zusammen sind das Ganze."], ["10 Lose", false, "10 Lose haben gewonnen. Das ist nur ein Teil von allen Losen."]], "40 Lose", "Lose"),
  wovon("15 Kinder können schon schwimmen. Die ganze Klasse hat 25 Kinder. Wie viel Prozent der Klasse können schwimmen?", [
    ["15 Kinder", false, "15 steht zuerst im Text. Es ist aber nur der Teil der Klasse, der schwimmen kann."], ["25 Kinder", true, "Es geht um Prozent der Klasse. Die ganze Klasse sind 25 Kinder."], ["40 Kinder", false, "Du hast zusammengezählt. Die 15 Kinder gehören aber schon zu den 25."]], "25 Kinder", "Kinder"),
  wovon("Mia hat 20 € gespart. Das sind 50 % von Toms Geld. Wie viel Geld hat Tom?", [
    ["Mias Geld", false, "Mias 20 € sind nur 50 %. Prozent wovon? Das steht direkt hinter „50 % von“."], ["Toms Geld", true, "Da steht: 50 % von Toms Geld. Also ist Toms Geld das Ganze, auch wenn du die Zahl noch nicht kennst."], ["Das Geld von beiden zusammen", false, "Von beiden zusammen ist nicht die Rede. Lies, was direkt hinter „50 % von“ steht."]], "Toms Geld", "Euro")]);

/* ---------- 4 Rechnen ---------- */
const drei = (svg, k, [p, a, b], g, mehr = {}) => balken(svg, { fuell: p, marken: [...(k === null ? [] : [{ p: 1, oben: k, unten: "1 %" }]), { p, oben: a, unten: b }, { p: 100, oben: g, unten: "100 %" }], ...mehr });
drei($("r1"), "4 €", [7, "?", "7 %"], "400 €");
aufgabe($("a-teil"), { frage: "Ein Tablet kostet 400 €. 1 % vom Preis sind 4 €. Wie viel Euro sind 7 % vom Preis?", einheit: "€", wert: 28, dann: () => drei($("r1"), "4 €", [7, "28 €", "7 %"], "400 €"),
  ok: "7 % sind 7-mal so viel wie 1 %: 7 · 4 = 28.", fehler: [{ wert: 11, text: "Du hast 4 + 7 gerechnet. 7 % sind aber 7 Stücke mit je 4 €." }, ...irrwege("teil", { G: 400, W: 28, p: 7 })],
  sonst: "7 % sind 7 kleine Stücke. Jedes ist 4 €.", hilfen: ["1 % sind 4 €.", "7 % sind 7 solche Stücke. Also malnehmen.", "7 · 4 = 28."] });
drei($("r2"), null, [6, "?", "6 %"], "300 €");
$("heft-1").innerHTML = heftSchritte([
  ["Prozent wovon? Vom Preis. Der ganze Preis ist also 100 %.", "100 % sind 300 €"],
  ["Der ganze Preis hat 100 gleiche Stücke. Eins davon ist 1 %. Rechne 300 € : 100.", "1 % sind 300 € : 100 = 3 €"],
  ["Du brauchst 6 solche Stücke. Nimm mal 6.", "6 % sind 3 € · 6 = 18 €"],
  ["Schreib eine Antwort. 18 € ist viel weniger als 300 €. Das passt zu 6 %.", "Ich habe schon 18 €."]]);
drei($("r3"), "6 €", [12, "72 €", "?"], "600 €");
aufgabe($("a-prozent"), { frage: "Ein Fahrrad kostet 600 €. 1 % vom Preis sind 6 €. Ben spart darauf und hat schon 72 €. Wie viel Prozent vom Preis sind das?", einheit: "%", wert: 12, dann: () => drei($("r3"), "6 €", [12, "72 €", "12 %"], "600 €"),
  ok: "Jedes Stück mit 6 € ist 1 %. In 72 € passen 72 : 6 = 12 Stücke. Also sind es 12 %.", fehler: [{ wert: 432, text: "Du hast 72 · 6 gerechnet. Frag: Wie oft passen 6 € in 72 €?" }, { wert: 66, text: "Du hast 72 − 6 gerechnet. Frag: Wie oft passen 6 € in 72 €?" }, ...irrwege("prozent", { G: 600, W: 72, p: 12 })],
  sonst: "Wie oft passen 6 € in 72 €?", hilfen: ["6 € sind 1 %.", "Wie oft passen 6 € in 72 €? So viele Prozent sind es.", "72 : 6 = 12."] });
drei($("r4"), null, [15, "135 €", "?"], "900 €");
$("heft-2").innerHTML = heftSchritte([
  ["Prozent wovon? Vom Preis. Der ganze Preis ist also 100 %.", "100 % sind 900 €"],
  ["Du suchst zuerst 1 %. Rechne 900 € : 100.", "1 % sind 900 € : 100 = 9 €"],
  ["Wie oft passen 9 € in 135 €? Rechne 135 € : 9 €.", "135 € : 9 € = 15"],
  ["9 € passen 15-mal hinein. Jedes Mal ist es 1 %.", "Ich habe schon 15 % vom Preis."]]);
const ES = (a, b) => drei($("r5"), a, [8, "40 €", "8 %"], "Preis: " + b);
reihe($("a-ganz"), [
  { text: "Emma spart auf einen E-Scooter. Sie hat schon 40 €. Das sind 8 % vom Preis. Wie viel kostet der E-Scooter?", frage: "Schritt 1 von 2: Wie viel Euro sind 1 %?", einheit: "€", wert: 5, auch: 500, weiter: "Schritt 2", vor: () => ES("?", "?"), nach: () => ES("5 €", "?"),
    ok: "8 Stücke sind zusammen 40 €. Ein Stück ist 40 € : 8 = 5 €. Hier teilst du durch 8, denn 40 € sind 8 % und nicht 100 %.",
    fehler: [{ wert: .4, text: "Du hast durch 100 geteilt. 40 € sind aber nicht 100 %, sondern 8 %." }, { wert: 320, text: "Du hast malgenommen. 1 % ist aber weniger als 8 %." }, { wert: 32, text: "Du hast 40 − 8 gerechnet. 40 € verteilen sich auf 8 gleiche Stücke." }],
    sonst: "40 € verteilen sich auf 8 gleiche Stücke.", hilfen: ["8 % sind 8 kleine Stücke. Zusammen sind sie 40 €.", "Verteil 40 € auf 8 Stücke.", "40 : 8 = 5."] },
  { text: "Emma hat 40 €. Das sind 8 % vom Preis. 1 % sind 5 €.", frage: "Schritt 2 von 2: Wie viel kostet der E-Scooter?", einheit: "€", wert: 500, vor: () => ES("5 €", "?"), nach: () => ES("5 €", "500 €"),
    ok: "Der ganze Preis ist 100 %, also 100 Stücke mit je 5 €: 100 · 5 = 500.", fehler: irrwege("ganz", { G: 500, W: 40, p: 8 }), sonst: "Der ganze Preis ist 100 %. Wie viele Stücke mit 5 € sind das?", hilfen: ["1 % sind 5 €.", "Der ganze Preis ist 100 %. Das sind 100 solche Stücke.", "100 · 5 = 500."] }], false);
drei($("r6"), null, [4, "28 €", "4 %"], "Preis: ?");
$("heft-3").innerHTML = heftSchritte([
  ["Prozent wovon? Vom Preis. Den kennst du nicht. Fang mit dem an, was du kennst.", "4 % sind 28 €"],
  ["28 € sind 4 Stücke. Du suchst eins davon, also 1 %. Rechne 28 € : 4.", "1 % sind 28 € : 4 = 7 €"],
  ["Das Ganze ist 100 %. Nimm mal 100.", "100 % sind 7 € · 100 = 700 €"],
  ["Prüf nach: 4 % sind viel weniger als 100 %. Also muss der Preis viel mehr sein als 28 €. 700 € passt.", "Der Preis ist 700 €."]]);
const NAMENBILD = () => balken($("n1"), { name: "Kinder", fuell: 25, marken: [{ p: 25, oben: "Prozentwert W", unten: "Prozentsatz p %" }, { p: 100, oben: "Grundwert G", unten: "100 %" }] });
NAMENBILD();
/* Nach jeder Antwort fliegt die Zahl unter ihren Namen, und das Stück vom Balken, das so heißt, blinkt. */
const ZAHLEN = [["20", 12.5, 118, "t-klein", 25, 92], ["80", 92, 118, "t-klein", 100, 92], ["25 %", 12.5, 168, "t-gross", 25, 142]];
const zahlFliegt = n => () => bewegung($("n1"), 2000, t => {
  NAMENBILD(); ZAHLEN.slice(0, n + 1).forEach(([z, p, y, kl, bis, oben], i) => {
    const e = schrift([px(p), y], z, kl); if (i === n) { const r = el("rect", { x: X0, y: oben, width: bis / 100 * BREIT, height: 50, fill: "none", stroke: kl === "t-klein" ? "var(--klein)" : "var(--gross)", "stroke-width": 3 }); $("n1").append(r, e); nameFliegt(e, t, 300, [360, 270], [r]); } else $("n1").append(e);
  });
}, 57);
const NAMEN = ["Grundwert G", "Prozentwert W", "Prozentsatz p %"], heisst = (z, i, ok, f) => ({ text: "Zum Training kommen 20 von 80 Kindern. Das sind 25 %.", frage: `Wie heißt hier ${z}?`, nach: zahlFliegt(["die Zahl 20", "die Zahl 80", "die Angabe 25 %"].indexOf(z)), antworten: NAMEN.map((n, j) => [n, j === i, j === i ? ok : f[j]]) });
reihe($("a-namen"), [
  heisst("die Zahl 20", 1, "20 Kinder kommen. Das ist der Teil von allen, also der Prozentwert W.", ["Der Grundwert ist das Ganze, also alle Kinder.", "", "Der Prozentsatz hat das Zeichen %. 20 sind aber Kinder."]),
  heisst("die Zahl 80", 0, "80 Kinder sind alle, also das Ganze: der Grundwert G.", ["", "Der Prozentwert ist der Teil. 80 sind aber alle Kinder.", "Der Prozentsatz hat das Zeichen %. 80 sind aber Kinder."]),
  heisst("die Angabe 25 %", 2, "25 % ist der Prozentsatz. Für p setzt du 25 ein. Im Schulbuch steht oft: <span style='white-space:nowrap'>W = G : 100 · p.</span> Das ist unser Weg: G : 100 ist 1 %, und dann mal p.", ["Der Grundwert ist das Ganze, also 80 Kinder.", "Der Prozentwert steht nicht in Prozent. Hier sind es 20 Kinder.", ""])]);

/* ---------- 5 Im Alltag ---------- */
const SP = (svg, x) => drei(svg, null, [75, "150 GB", x], "200 GB", { name: "Speicher" });
SP($("w1"), "?");
reihe($("a-speicher"), [
  { frage: "Wie viel Prozent vom Speicher sind belegt? Tipp zuerst die passende Rechnung an.", weiter: "Ausrechnen", antworten: [
    ["200 : 100 = 2, dann 150 : 2", true, "Das Ganze ist der ganze Speicher, 200 GB. Also sind 2 GB genau 1 %. Dann fragst du, wie oft 2 GB in 150 GB passen."],
    ["150 : 100 = 1,5, dann 1,5 · 200", false, "Hier sind Teil und Ganzes vertauscht. 100 % ist der ganze Speicher, nicht der belegte."],
    ["200 − 150", false, "Das sind die freien GB. Gefragt sind Prozent."]] },
  { frage: "1 % sind 2 GB. Belegt sind 150 GB. Wie viel Prozent vom Speicher sind belegt?", einheit: "%", wert: 75, nach: () => SP($("w1"), "75 %"),
    ok: "150 : 2 = 75. Kurz geprüft: 150 GB sind mehr als die Hälfte, also müssen es mehr als 50 % sein.",
    fehler: [{ wert: 300, text: "Du hast mal 2 gerechnet. Frag: Wie oft passen 2 GB in 150 GB?" }, ...irrwege("prozent", { G: 200, W: 150, p: 75, e: "GB" })], sonst: "Wie oft passen 2 GB in 150 GB?", hilfen: ["1 % sind 200 : 100 = 2 GB.", "Wie oft passen 2 GB in 150 GB?", "150 : 2 = 75."] }], false);
const RAB = (svg, G, p, x, y) => balken(svg, { fuell: 100 - p, weg: p, wegText: `− ${p} %`, marken: [{ p: 100 - p, oben: x, unten: y }, { p: 100, oben: menge(G), unten: "100 %" }] });
reihe($("a-rabatt"), [
  { frage: "Schritt 1 von 2: Wie viel Prozent vom alten Preis bezahlst du noch?", einheit: "%", wert: 80, weiter: "Schritt 2", vor: () => RAB($("w2"), 60, 20, "", "?"), nach: () => RAB($("w2"), 60, 20, "", "80 %"),
    ok: "Der alte Preis ist 100 %. 20 % fallen weg: 100 − 20 = 80.",
    fehler: [{ wert: 20, text: "20 % fallen weg. Gefragt ist, was du noch bezahlst." }, { wert: 48, text: "48 € ist schon der neue Preis. Gefragt sind hier zuerst die Prozent." }, { wert: 12, text: "12 € ist der Rabatt in Euro. Gefragt sind Prozent." }, { wert: 40, text: "Du hast 60 − 20 gerechnet. 60 sind aber Euro, 20 sind Prozent. Der alte Preis ist 100 %." }, { wert: 100, text: "100 % ist der alte Preis. Davon fällt noch etwas weg." }],
    sonst: "Der alte Preis ist 100 %. Wie viel bleibt, wenn 20 % wegfallen?", hilfen: ["Der alte Preis ist 100 %.", "Davon fallen 20 % weg.", "100 − 20 = 80."] },
  { frage: "Schritt 2 von 2: Du bezahlst 80 % von 60 €. Wie viel Euro sind das?", einheit: "€", wert: 48, vor: () => RAB($("w2"), 60, 20, "?", "80 %"), nach: () => RAB($("w2"), 60, 20, "48 €", "80 %"),
  ok: "10 % sind 60 € : 10 = 6 €. 80 % sind 8 solche Stücke: 8 · 6 € = 48 €. Oder so: 20 % sind 12 €, und 60 € − 12 € = 48 €.",
  fehler: irrwege("rabatt", { G: 60, W: 12, p: 20 }), sonst: "Wie viel Euro sind 10 %? Wie oft brauchst du das?", hilfen: ["10 % von 60 € sind 60 € : 10 = 6 €.", "80 % sind 8 solche Stücke.", "8 · 6 = 48."] }], false);

/* ---------- 6 Üben ---------- */
/* Geschichten: g = Ganzes, tp/tw = Teil in Prozent/als Menge, ft/fp/fg = Fragen nach Teil, Prozent, Ganzem, r = Teil und Prozent bekannt */
const GESCHICHTEN = [
  { e: "€", name: "Euro", g: G => `Ein Fahrrad kostet ${G} €.`, tp: p => `Lena spart darauf. Sie hat schon ${p} % davon.`, tw: W => `Lena spart darauf. Sie hat schon ${W} €.`, ft: "Wie viel Euro hat sie schon?", fp: "Wie viel Prozent vom Preis sind das?", r: (W, p) => `Lena spart auf ein Fahrrad. Sie hat schon ${W} €. Das sind ${p} % vom Preis.`, fg: "Wie viel Euro kostet das Fahrrad?" },
  { e: "Kinder", name: "Kinder", g: G => `Eine Schule hat ${G} Kinder.`, tp: p => `${p} % davon kommen mit dem Bus.`, tw: W => `${W} Kinder kommen mit dem Bus.`, ft: "Wie viele Kinder kommen mit dem Bus?", fp: "Wie viel Prozent der ganzen Schule sind das?", r: (W, p) => `${W} Kinder einer Schule kommen mit dem Bus. Das sind ${p} % der ganzen Schule.`, fg: "Wie viele Kinder hat die Schule?" },
  { e: "Plätze", name: "Plätze", g: G => `Ein Kino hat ${G} Plätze.`, tp: p => `${p} % davon sind besetzt.`, tw: W => `${W} Plätze sind besetzt.`, ft: "Wie viele Plätze sind besetzt?", fp: "Wie viel Prozent aller Plätze sind das?", r: (W, p) => `In einem Kino sind ${W} Plätze besetzt. Das sind ${p} % aller Plätze.`, fg: "Wie viele Plätze hat das Kino?" }];
const PLAN = ["teil", "ganz", "prozent", "rabatt"];
let richtig = 0, nr = 0, fig = null;
const ganzzahl = n => Math.abs(n - Math.round(n)) < 1e-9;
function ueben() {
  const alt = fig, art = PLAN[nr] || wuerfel(PLAN), gefuehrt = nr < 2, glatt = nr < 4 || Math.random() < .6; nr++;
  let G, p, W, s;
  do {
    s = glatt && art !== "rabatt" ? wuerfel(GESCHICHTEN) : GESCHICHTEN[0];
    G = glatt ? wuerfel(art === "rabatt" ? [100, 200, 300, 400, 500] : [200, 300, 400, 500, 600, 700, 800, 900]) : wuerfel([150, 250, 350, 450, 120, 180, 240]);
    p = art === "rabatt" ? wuerfel([20, 25, 30, 40]) : gefuehrt ? wuerfel([3, 4, 6, 7, 8, 9, 11, 12]) : wuerfel([4, 6, 8, 12, 14, 15, 16, 18, 20, 24, 30, 35, 40, 45, 60, 65, 70, 80, 85]);
    W = rund(G * p / 100, 6);
  } while (!ganzzahl(W) || W === p || G / 100 === p || (alt && alt.art === art && (alt.G === G || alt.p === p)));
  const k = G / 100, e = s.e === "€" ? "€" : "", M = n => menge(n, e), wort = n => menge(n, s.e), l = { teil: W, prozent: p, ganz: G, rabatt: G - W }[art], bleibt = 100 - p; fig = { art, G, W, p, erst: gefuehrt, k };
  const bild = (stand) => { // "eins": 1 % gesucht, "ziel": Gesuchtes als ?, "alles": gelöst
    const z = $("s7"), eins = gefuehrt ? [{ p: 1, oben: stand === "eins" ? "?" : M(k), unten: "1 %" }] : [], f = v => stand === "alles" ? v : stand === "eins" ? "" : "?";
    if (art === "rabatt") return RAB(z, G, p, stand === "alles" ? M(l) : "?", stand === "alles" ? proz(bleibt) : "");
    balken(z, { name: s.name, fuell: p, marken: [...eins, { p, oben: art === "teil" ? f(M(W)) : M(W), unten: art === "prozent" ? f(proz(p)) : proz(p) }, { p: 100, oben: art === "ganz" ? f(M(G)) : M(G), unten: "100 %" }] });
  };
  const text = art === "rabatt" ? `Eine Jacke kostet ${G} €. Heute gibt es ${p} % Rabatt.` : art === "teil" ? `${s.g(G)} ${s.tp(p)}` : art === "prozent" ? (Math.random() < .5 ? `${s.g(G)} ${s.tw(W)}` : e ? `Lena spart auf ein Fahrrad. Sie hat schon ${W} €. Das Fahrrad kostet ${G} €.` : `${s.tw(W)} ${s.name === "Kinder" ? "Die ganze Schule hat" : "Das ganze Kino hat"} ${G} ${s.name}.`) : s.r(W, p);
  const frage = art === "rabatt" ? "Wie viel Euro bezahlst du?" : { teil: s.ft, prozent: s.fp, ganz: s.fg }[art], einheit = art === "prozent" ? "%" : s.e;
  $("ueb-gegeben").textContent = text + (gefuehrt ? " " + frage : ""); $("ueb-neu").classList.remove("haupt");
  const H1 = art === "ganz" ? [`${wort(W)} sind ${p} kleine Stücke, also ${p} %.`, `Verteil sie auf ${p} Stücke.`, `${W} : ${p} = ${zahl(k)}.`] : [`Das Ganze sind ${wort(G)}. Das sind 100 %.`, "1 % ist eins von 100 gleichen Stücken.", `${G} : 100 = ${zahl(k)}.`];
  const einPz = `1 % sind ${art === "ganz" ? `${wort(W)} : ${p}` : `${wort(G)} : 100`} = ${wort(k)}.`;
  const ende = { teil: `${p} % sind ${p} · ${wort(k)} = ${wort(W)}.`, prozent: `${W} : ${menge(k, "")} = ${p}. So oft passt 1 % in den Teil.`, ganz: `100 % sind 100 · ${wort(k)} = ${wort(G)}.`, rabatt: `${bleibt} % sind ${bleibt} · ${wort(k)} = ${wort(l)}.` }[art];
  const anfang = { teil: `Gesucht ist der Teil. Das Ganze sind ${wort(G)}, also 100 %.`, prozent: `Gesucht sind die Prozent. Das Ganze sind ${wort(G)}, also 100 %.`, ganz: `Gesucht ist das Ganze. Der Teil sind ${wort(W)}, das sind ${p} %.`, rabatt: `Der alte Preis ist 100 %. Wenn ${p} % wegfallen, bleiben 100 − ${p} = ${bleibt} %.` }[art];
  const hilfen = gefuehrt ? [art === "ganz" ? "Das Ganze ist 100 %. Das sind 100 Stücke." : `${p} % sind ${p} Stücke.`, ende] : [anfang, einPz, ende];
  const lang = () => { aufgabe($("a-ueben"), { frage: (gefuehrt ? "Schritt 2 von 2: " : "") + frage, einheit, offen: true, wert: l, tol: .004, ok: `${gefuehrt || art === "rabatt" ? "" : einPz + " "}${art === "rabatt" ? anfang.split(". ")[1] + " " : ""}${ende}`, hilfen, fehler: irrwege(art, { G, W, p, e: s.e }),
    sonst: n => art === "teil" && n >= G ? "Der Teil muss hier kleiner sein als das Ganze." : art === "ganz" && n <= W ? "Das Ganze muss hier größer sein als der Teil." : art === "prozent" && n >= 100 ? "Der Teil ist kleiner als das Ganze. Also sind es weniger als 100 %." : art === "rabatt" && n >= G ? "Mit Rabatt muss es billiger sein als vorher." : "Rechne zuerst aus, wie viel 1 % ist.",
    dann: (versuche, stufe) => {
      bild("alles"); $("ueb-wahl").hidden = true;
      if (stufe >= hilfen.length) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
      if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
    } });
    if (!gefuehrt) $("a-ueben").querySelector(".hilfe").addEventListener("click", () => zeigGesucht()); };
  // Ab der dritten Aufgabe sagt das Bild nicht mehr, was gesucht ist. Das tippst du selbst an.
  const chips = $("ueb-wahl").querySelector(".chips"), m = $("ueb-wahl-text"); let klar = gefuehrt || art === "rabatt";
  const zeigGesucht = () => { if (klar) return; klar = true; bild("ziel"); chips.querySelector(`[data-art=${art}]`).classList.add("ja"); m.innerHTML = `<span class="gut">Gesucht ${art === "prozent" ? "sind" : "ist"} ${GESUCHT[art]}.</span> Im Balken steht dort jetzt das Fragezeichen.`; };
  $("ueb-wahl").hidden = klar; m.textContent = "";
  chips.replaceChildren(...[["teil", "Teil"], ["prozent", "Prozent"], ["ganz", "Ganzes"]].map(([a, t]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.dataset.art = a; b.onclick = () => { if (!klar) a === art ? zeigGesucht() : m.textContent = FALSCH[art][a]; }; return b; }));
  if (!gefuehrt) { klar ? bild("ziel") : WORTE($("s7"), s.name, p); return lang(); }
  bild("eins");
  aufgabe($("a-ueben"), { offen: true, auch: l, frage: `Schritt 1 von 2: Wie viel ${s.e === "€" ? "Euro" : s.name} sind 1 %?`.replace(/viel (Kinder|Plätze)/, "viele $1"), einheit: s.e, wert: k, tol: .004, ok: "", hilfen: H1,
    fehler: [{ wert: G / 10, text: "So viel sind 10 %. Gefragt ist 1 %." }, ...(art === "ganz" ? [{ wert: W / 100, text: `Du hast durch 100 geteilt. ${W} sind aber nicht 100 %, sondern ${p} %.` }, { wert: W * p, text: "Du hast malgenommen. 1 % ist aber weniger als der Teil." }] : [{ wert: G / p, text: `Du hast durch ${p} geteilt. ${G} sind aber 100 %. Rechne ${G} : 100.` }])].filter(f => Math.abs(f.wert - k) > .01),
    sonst: art === "ganz" ? `${W} verteilen sich auf ${p} gleiche Stücke.` : `${G} verteilen sich auf 100 gleiche Stücke.`,
    dann: () => { const schon = nahe(lies($("a-ueben").querySelector("input").value), l, .006); fig.erst = false; bild("ziel"); $("ueb-gegeben").innerHTML = `${text} <strong class="gut">Richtig, 1 % sind ${wort(k)}.</strong>`; lang(); if (schon) return vorab($("a-ueben"), l); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("ueb-gegeben").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.erst ? fig.k : { teil: fig.W, prozent: fig.p, ganz: fig.G, rabatt: fig.G - fig.W }[fig.art]; // für tools/pruefen.mjs

/* ---------- 7 Erwisch ihn ---------- */
drei($("e1"), null, [12, "gespart: 60 €", "12 %"], "sein Preis: 60 €"); drei($("e2"), null, [12, "gespart: 60 €", "12 %"], "Preis: ?");
erwisch([["Der ganze Preis ist 100 %.", "Diese Zeile stimmt. Es geht um Prozent vom Preis."], ["12 % sind 60 €.", "Diese Zeile stimmt. So steht es in der Aufgabe."], ["1 % sind 60 € : 100 = 0,60 €.", null], ["100 % sind 0,60 € · 100 = 60 €.", "Falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "12 % sind 60 €. Also ist 1 % so viel: 60 € : 12.", 4: "" }, tipp: "Wie viel Prozent sind die 60 €?", ok: "60 € sind nur 12 %, nicht 100 %. Er hat den Teil wie das Ganze behandelt. Darum kostet das Fahrrad bei ihm nur so viel, wie er schon hat." });
aufgabe($("a-erwisch"), { frage: "Wie viel kostet das Fahrrad wirklich?", einheit: "€", wert: 500, dann: () => drei($("e2"), "5 €", [12, "gespart: 60 €", "12 %"], "500 €"),
  ok: "1 % sind 60 € : 12 = 5 €. 100 % sind 100 · 5 € = 500 €.", fehler: [{ wert: 60, text: "Das ist sein Ergebnis. 60 € sind aber nur 12 % vom Preis." }, ...irrwege("ganz", { G: 500, W: 60, p: 12 })],
  sonst: "Wie viel Euro sind 1 %?", hilfen: ["60 € sind 12 %. Das sind 12 kleine Stücke.", "1 % sind 60 € : 12 = 5 €.", "100 % sind 100 · 5 € = 500 €."] });
zimmer($("k1"), { masse: "?", trockner: "? %", sag: "Professor Daumen steht rechts in der Ecke. Der ganze Boden ist 20 Quadratmeter groß, 18 davon sind gestrichen und nass. An der Tür steht ein Trockner, auf seiner Anzeige steht ein Fragezeichen." });
aufgabe($("a-boden"), { frage: "Wie viel Prozent vom Boden sind nass?", einheit: "%", wert: 90,
  dann: () => zimmer($("k1"), { masse: "90 %", trockner: "90 %", nass: false, sag: "Auf der Anzeige vom Trockner steht 90 %. Der Boden ist jetzt trocken." }),
  ok: "Das Ganze ist der Boden, 20 m². 10 % davon sind 2 m². In 18 m² passen 9 solche Stücke, also 90 %. Der Trockner läuft, der Boden ist trocken.",
  fehler: [{ wert: 40, text: "40 % steht am Eimer. Das sind 40 % von der Farbe. Gefragt ist hier der Boden." }, { wert: 10, text: "10 % sind noch trocken. Gefragt ist, wie viel nass ist." }, { wert: .9, text: "0,9 ist 18 : 20. Mal 100 sind es Prozent." }, ...irrwege("prozent", { G: 20, W: 18, p: 90, e: "m²" })],
  sonst: "Das Ganze ist der Boden: 20 m² sind 100 %.", hilfen: ["Das Ganze ist der Boden: 20 m² sind 100 %.", "10 % sind 20 : 10 = 2 m².", "Wie oft passen 2 m² in 18 m²? 18 : 2 = 9. Also 9 Stücke mit je 10 %, das sind 90 %."] });
{ const s = $("szene-ende").appendChild(el("svg"));
  zimmer(s, { x: 205, nass: false, halten: false, spuren: true, sag: "Der Boden ist trocken. Professor Daumen ist bei der Tür. Ein Fuß steckt im Farbeimer, und quer über den Boden gehen dunkle Farbspuren." });
  $("blase-ende").textContent = "„Ich bin frei! Nur der Eimer klemmt am Fuß.“"; $("blase-ende").hidden = false; }

/* Rechnungen, „12 %“ und „60 €“ brechen nicht mitten in der Zeile um */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/(\d|€|Kinder|Plätze) ([+−·:=]) (?=[\d?])/g, "$1\u00a0$2\u00a0").replace(/([\dp]) (?=€|%|GB|m²)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-prozent", { satz: "„12 % vom Fahrrad. Dafür bekomme ich erst den Sattel.“" });
nachHilfe("a-rabatt", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„Für 60 € wollte ich gleich zwei Fahrräder bestellen.“" });
starten();

"use strict";
/* Lektion Zwei Unbekannte (Gleichungssysteme). Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben durchgehend: x lila, y orange, Zahlen blau. */
const LILA = "var(--z)", ORA = "var(--klein)", BLAU = "var(--gross)", GRUEN = "var(--gut)";
const gross = (p, t, kl = "", anker = "middle", px = 36) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };
const leer = (svg, h, hell) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); svg.classList.toggle("hell", !!hell); return e => (svg.append(e), e); };
const um = t => `<span class="um">| ${t}</span>`, nr = t => `<span class="nr">${t}</span>`;

/* ---------- Dinge zum Kaufen, je etwa 44 breit und 68 hoch, Mitte bei 0|0 ---------- */
const DING = {
  eis: '<path d="M-14 -6L0 34L14 -6Z" fill="#d9a05b" stroke="#7a4b20" stroke-width="2.5"/><path d="M-9 8L4 -6M-4 22L11 2M9 8L-4 -6" stroke="#7a4b20" stroke-width="1.5"/><circle cy="-15" r="17" fill="#f59ab5" stroke="#a83f63" stroke-width="2.5"/>',
  limo: '<path d="M2 -14L12 -36" stroke="#1d6b34" stroke-width="4"/><path d="M-16 -22H16L12 34H-12Z" fill="#ffffffb0" stroke="#5d6470" stroke-width="3"/><path d="M-14.4 -8H14.4L11 31H-11Z" fill="#f59a23"/><circle cx="-4" cy="8" r="2.5" fill="#fff"/><circle cx="5" cy="18" r="2.5" fill="#fff"/>',
  popcorn: '<g fill="#ffe08a" stroke="#a07a10" stroke-width="2"><circle cx="-11" cy="-14" r="8"/><circle cx="11" cy="-14" r="8"/><circle cx="0" cy="-22" r="9"/></g><path d="M-19 -10H19L13 34H-13Z" fill="#fff" stroke="#8c1d18" stroke-width="2.5"/><path d="M-12 -9h6l1 42h-5zM6 -9h6l-3 42h-5z" fill="#d6402b"/>',
  wasser: '<path d="M-5 -34H5V-22Q12 -16 12 -8V34H-12V-8Q-12 -16 -5 -22Z" fill="#bfe3f7" stroke="#1e5f8a" stroke-width="2.5"/><path d="M-6 -36H6" stroke="#1e5f8a" stroke-width="6"/><path d="M-11 0H11V16H-11Z" fill="#2f86bd"/>'
};
const ding = (art, x, y, s = 1) => { const g = el("g", { class: "ding", transform: `translate(${x} ${y}) scale(${s})` }); g.innerHTML = DING[art]; return g; };
const NAME = { eis: "Eis", limo: "Limo", popcorn: "Popcorn", wasser: "Wasser" };

/* ---------- Kassenzettel ----------
   posten: [[Art, Anzahl, fehlend], …]; fehlend = so viele Bildchen rechts bleiben leer (sie sind gerade unterwegs). Gibt die Plätze der Bildchen zurück. */
const ZW = 336, ZZ = 88;
const zettelHoch = n => 60 + n * ZZ + 66;
function zettel(add, x, y, titel, posten, summe, w = ZW) {
  const h = zettelHoch(posten.length), zack = []; for (let i = 0; i <= 12; i++) zack.push(`L${x + w - i * w / 12} ${y + h - (i % 2 ? 10 : 0)}`);
  add(el("path", { d: `M${x} ${y}H${x + w}V${y + h}${zack.join("")}Z`, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3, "stroke-linejoin": "round" }));
  add(gross([x + w / 2, y + 30], titel, "", "middle", 34)); add(linie([x + 18, y + 54], [x + w - 18, y + 54], { stroke: "var(--linie)", "stroke-width": 3 }));
  const plaetze = posten.map(([art, n, fehlt = 0], i) => {
    const Y = y + 60 + (i + .5) * ZZ, d = n > 1 ? Math.min(46, 102 / (n - 1)) : 0; add(gross([x + 20, Y], `${n} ${NAME[art]}`, "", "start", 34));
    return Array.from({ length: n }, (_, k) => { const p = [x + w - 32 - (n - 1 - k) * d, Y]; if (k < n - fehlt) add(ding(art, ...p)); return p; });
  });
  const u = y + 60 + posten.length * ZZ; add(linie([x + 18, u + 2], [x + w - 18, u + 2], { stroke: "var(--text)", "stroke-width": 3 }));
  add(gross([x + 20, u + 32], "zusammen", "", "start", 30)); add(gross([x + w - 20, u + 32], summe, "t-gross", "end", 38));
  return plaetze;
}
const I_EIS = [["eis", 2], ["limo", 1]], II_EIS = [["eis", 1], ["limo", 1]];

/* ---------- Gleichungen untereinander ----------
   zeilen: { n: Name, z: [Glied, Glied, rechts] } oder { n, text } oder { ende: [x, y] } oder { strich: true }. Gibt je Zeile die Textteile zurück. */
const SP = [352, 492, 536, 650], ZH = 76;
const farbe = t => /x/.test(t) ? "t-z" : /y/.test(t) ? "t-klein" : /\d/.test(t) ? "t-gross" : "";
function bunt(p, t, px = 44) { const e = gross(p, "", "", "start", px); e.style.fontWeight = 700; t.split(/(\s+|(?=[()])|(?<=[()]))/).forEach(s => { if (s) e.append(el("tspan", { class: farbe(s) }, s.replace(/ /g, "\u00a0"))); }); return e; }
function system(svg, zeilen, hoehe) {
  const n = zeilen.filter(z => !z.strich).length, add = leer(svg, hoehe || n * ZH + 34); let i = 0;
  return zeilen.map(z => {
    const y = 17 + (i + .5) * ZH; if (z.strich) { const l = linie([20, y - ZH / 2], [700, y - ZH / 2], { stroke: "var(--text)", "stroke-width": 3 }); add(l); return [l]; } i++;
    if (z.ende) { add(el("rect", { x: 200, y: y - 32, width: 480, height: 64, rx: 12, fill: "var(--tipp)" })); return z.ende.map((w, k) => { const e = bunt([k ? 480 : 250, y + 2], `${"xy"[k]} = ${w}`); e.style.stroke = "none"; add(e); return e; }); }
    const kopf = gross([20, y], z.n || "", "", "start", 36); kopf.style.fill = "var(--leise)"; add(kopf);
    if (z.text) { const e = bunt([z.ab || 250, y], z.text, z.px || 44); add(e); return [e]; }
    const t = [z.z[0], z.z[1], "=", z.z[2]].map((s, k) => { const e = gross([SP[k], y], s, farbe(s), k === 2 ? "middle" : "end", 44); e.style.fontWeight = 700; add(e); return e; });
    return [t[0], t[1], t[3], t[2]]; // erst die drei Glieder, dann das Gleichheitszeichen
  });
}
/* Zwei Zeilen a und b verrechnen: Die Glieder in Spalte sp wandern ineinander und heben sich auf, dann fällt das Ergebnis in Zeile r. */
function verrechnen(svg, nach, a, b, sp, r, h) {
  bewegung(svg, 3900, t => {
    const T = system(svg, nach, h), A = T[a][sp], B = T[b][sp], ya = +A.getAttribute("y"), yb = +B.getAttribute("y"), u = weich(t, 500, 900), m = (yb - ya) / 2;
    if (u < 1) { A.setAttribute("transform", `translate(0 ${m * u})`); B.setAttribute("transform", `translate(0 ${-m * u})`); if (u > .7) for (const e of [A, B]) e.setAttribute("opacity", 1 - (u - .7) / .3); }
    else for (const [e, y] of [[A, ya], [B, yb]]) { e.setAttribute("opacity", .35); const q = weich(t, 1400, 400), k = e.getBBox(); svg.append(linie([k.x - 4, y + 12], [k.x - 4 + (k.width + 8) * q, y + 12 - 24 * q], { stroke: "var(--text)", "stroke-width": 4 })); }
    let k = 0; for (const [i, e] of T[r].entries()) { if (!e.textContent) continue; const s = 1900 + (i === 3 ? 0 : 450 * k++); nameFliegt(e, t, s, [+e.getAttribute("x"), i === 3 ? +e.getAttribute("y") : (ya + yb) / 2]); }
    for (let i = r + 1; i < T.length; i++) for (const e of T[i]) if (e.tagName === "text") e.setAttribute("opacity", weich(t, 3300, 400));
  }, 22);
}

/* Neues Endbild: Eine laufende Bewegung hört auf, der Wiederholknopf verschwindet, das Bild bleibt oben sichtbar. */
function fertigBild(svg, f) { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.querySelector(".ecke")?.remove(); r.classList.add("klebt"); f(); }

/* ---------- Mehrere Fragen nacheinander ----------
   Jede Frage bekommt ein eigenes Feld (id-1, id-2, …). Fertige schrumpfen auf eine Zeile. auch: Endergebnis, das man schon früher eintippen darf, es springt zur Frage danach. */
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .06 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
function nacheinander(ziel, liste, { offen = false, dann, weiter } = {}) {
  ziel.replaceChildren(); const n = liste.length; let hilfe = false;
  const fertigBis = (d, i, bis) => { // Fragen i bis bis schrumpfen auf eine Zeile, dann kommt die nächste
    for (let k = i; k <= bis; k++) { liste[k].nach?.(); const p = document.createElement("p"); p.className = "war"; p.innerHTML = `<strong>${k > i ? "" : "Richtig. "}</strong>${liste[k].ok}`; if (k === i) d.replaceChildren(p); else d.append(p); }
    if (bis === n - 1) { weiter?.(n); fertigMit(ziel.closest(".seite")); return dann?.(hilfe); }
    stell(bis + 1); ziel.lastChild.querySelector("input, .auswahl button").focus({ preventScroll: true }); inSicht(ziel.lastChild);
  };
  const stell = i => {
    weiter?.(i); const s = liste[i], d = document.createElement("div"), letzte = i === n - 1, frage = (n > 1 ? `Schritt ${i + 1} von ${n}: ` : "") + s.frage; d.id = `${ziel.id}-${i + 1}`; ziel.append(d);
    if (s.antworten) { // Auswahl: [Text, Rückmeldung], bei der richtigen steht null, ihre Rückmeldung ist ok
      d.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = d.firstChild, aus = box.querySelector(".antwort");
      s.antworten.forEach(([t, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        if (rueck) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${rueck}</p>`; return inSicht(aus); }
        if (!letzte) return fertigBis(d, i, i);
        aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Richtig.</strong> ${s.ok}</p>`; box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (!offen) geloest(ziel, aus); s.nach?.(); dann?.(hilfe); inSicht(aus);
      }; box.querySelector(".auswahl").append(b); });
      return;
    }
    const spaeter = liste.slice(i + 1).findIndex(q => q.wert !== undefined && q.wert === s.auch);
    aufgabe(d, { tol: .004, einheit: "", ...s, frage, auch: spaeter < 0 ? s.wert : s.auch, fehler: sauber(s.fehler, s.wert), offen: !letzte || offen,
      dann: (v, stufe) => {
        const w = lies(d.querySelector("input").value), sprung = spaeter >= 0 && w === s.auch && w !== s.wert; hilfe ||= stufe >= s.hilfen.length;
        if (letzte) { s.nach?.(); return dann?.(hilfe); }
        fertigBis(d, i, sprung ? i + 1 + spaeter : i);
      } });
    if (!s.einheit) d.querySelector("input").setAttribute("aria-label", "Deine Antwort");
  };
  stell(0);
}

/* ---------- Koordinatensystem, wie in der Lektion Geraden ----------
   geraden: [{ m, t, farbe, name: [Text, x, dx, dy] }], stumm: ohne Zahlen, marke: [x, y, Text unten, Text links], nach: eigene Zeichnung obendrauf */
function graf(svg, { xm = 6, ym = 10, zy = 50, xn = "x", yn = "y", geraden = [], stumm = false, marke, nach }) {
  const X0 = 92, T = 66, zx = 566 / xm, Y0 = T + ym * zy, P = (a, b) => [X0 + a * zx, Y0 - b * zy], add = leer(svg, Y0 + 84);
  if (!stumm) { for (let i = 0; i <= xm; i++) add(linie(P(i, 0), P(i, ym), { stroke: "var(--linie)", "stroke-width": 2 })); for (let j = 0; j <= ym; j++) add(linie(P(0, j), P(xm, j), { stroke: "var(--linie)", "stroke-width": 2 })); }
  const a = { stroke: "var(--text)", "stroke-width": 4 }; add(linie(P(0, 0), [692, Y0], a)); add(linie(P(0, 0), [X0, T - 26], a));
  add(el("path", { d: `M704 ${Y0}l-18 -10v20zM${X0} ${T - 38}l-10 18h20z`, fill: "var(--text)" }));
  if (!stumm) { for (let i = 0; i <= xm; i++) add(gross([P(i, 0)[0], Y0 + 26], i, "", "middle", 30)); for (let j = 1; j <= ym; j++) add(gross([X0 - 18, P(0, j)[1] + 2], j, "", "end", 30)); }
  add(gross([X0 + 24, 24], yn, "", "start", 32)); add(gross([708, Y0 + 62], xn, "", "end", 32));
  for (const g of geraden) { const bis = Math.min(xm + .2, (ym + .2 - g.t) / g.m); add(linie(P(0, g.t), P(bis, g.m * bis + g.t), { stroke: g.farbe, "stroke-width": 6 }));
    if (g.name) { const [s, q, dx, dy] = g.name, e = gross([P(q, 0)[0] + dx, P(0, g.m * q + g.t)[1] + dy], s, "", "middle", 36); e.style.fill = g.farbe; e.style.fontWeight = 700; add(e); } }
  if (marke) { const [x, y, tx, ty] = marke, s = { stroke: LILA, "stroke-width": 5, "stroke-dasharray": "3 11" };
    add(linie(P(x, 0), P(x, y), s)); add(linie(P(0, y), P(x, y), { ...s, stroke: ORA })); add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 13, fill: "var(--text)" }));
    if (tx) add(gross([P(x, 0)[0], Y0 + 26], tx, "t-z", "middle", 34)); if (ty) add(gross([X0 - 6, P(0, y)[1]], ty, "t-klein", "end", 30)); }
  nach?.(add, P);
}

/* ---------- Der Eisstand ----------
   Nur auf der letzten Seite. prof: { x, w }, eis: 1 = ganze Kugel, 0 = weg, pfuetze: 0 bis 1, kugel: [x, y] fliegt, limos: auf der Theke, bon: Rückgeld auf dem Kassenzettel */
const BODEN = 440, PF = 1.5;
function kleinerZettel(add, x, y, titel, zeilen, w = 196, s = 1) {
  const h = 46 + zeilen.length * 36, g = el("g", { transform: `translate(${x} ${y}) scale(${s})` }); g.append(el("rect", { width: w, height: h, rx: 4, fill: "#fff", stroke: "#625d55", "stroke-width": 3 }));
  g.append(gross([w / 2, 22], titel, "", "middle", 28)); zeilen.forEach(([a, b], i) => { g.append(gross([12, 58 + i * 36], a, "", "start", 28)); if (b) g.append(gross([w - 12, 58 + i * 36], b, "t-gross", "end", 28)); }); add(g);
}
function eisstand(svg, { prof = {}, eis = 1, pfuetze = 0, kugel, limos = 0, bon }) {
  const add = leer(svg, 480, true), { x = 290, w = 0 } = prof;
  add(el("rect", { width: 720, height: 480, fill: "#cdeafc" })); add(el("circle", { cx: 660, cy: 40, r: 26, fill: "#ffd23f" })); add(el("rect", { y: BODEN - 12, width: 720, height: 140, fill: "#d8c9a8" }));
  // Stand: Pfosten, Theke, Dach
  for (const q of [446, 692]) add(el("rect", { x: q - 5, y: 130, width: 10, height: 306, fill: "#a5793f" }));
  add(el("rect", { x: 440, y: 290, width: 258, height: 148, fill: "#e9f3ee", stroke: "#2c7a5b", "stroke-width": 4 })); add(el("rect", { x: 430, y: 276, width: 278, height: 16, rx: 4, fill: "#2c7a5b" }));
  for (let i = 0; i < 8; i++) add(el("path", { d: `M${424 + i * 36} 150L${440 + i * 32} 86h32L${460 + i * 36} 150q-18 22 -36 0z`, fill: i % 2 ? "#fff" : "#e2557d", stroke: "#a83f63", "stroke-width": 2 }));
  for (let i = 0; i < limos; i++) add(ding("limo", 520 + i * 70, 238, 1.1));
  [["Eis", "2 €"], ["Limo", "3 €"]].forEach(([a, b], i) => { const y = 332 + i * 60; add(gross([462, y], a, "", "start", 36)); add(gross([676, y], b, "t-gross", "end", 36)); });
  if (pfuetze) add(el("ellipse", { cx: x - 84, cy: BODEN + 6, rx: 34 * pfuetze, ry: 8 * pfuetze, fill: "#f59ab5" }));
  const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", class: "prof-figur", transform: `translate(${x} ${BODEN}) rotate(${w}) scale(${PF})` })); p.innerHTML = profBild(["steht", { arm: [107, 107], gesicht: prof.gesicht || (eis > 0 || !kugel ? "freundlich" : "erschrocken") }]); p.querySelector(".arm").lastElementChild.remove();
  const tuete = el("g", { transform: "translate(-53 -118) scale(.85)", "stroke-width": 2.5 }); tuete.innerHTML = '<path d="M-14 -6L0 34L14 -6Z" fill="#d9a05b" stroke="#7a4b20"/><path d="M-9 8L4 -6M-4 22L11 2" stroke="#7a4b20" stroke-width="1.5"/>';
  if (eis > 0) tuete.prepend(el("ellipse", { cy: -6 - 10 * eis, rx: 9 + 9 * eis, ry: 17 * eis, fill: "#f59ab5", stroke: "#a83f63" })); p.querySelector(".arm").append(tuete); const hand = p.querySelectorAll(".arm circle")[0]; p.querySelector(".arm").append(hand);
  if (kugel) add(el("ellipse", { cx: kugel[0], cy: kugel[1], rx: kugel[2] || 22, ry: kugel[3] || 22, fill: "#f59ab5", stroke: "#a83f63", "stroke-width": 3 }));
  if (bon) kleinerZettel(add, 8, 6, "Kassenzettel", [["1 Eis, 2 Limos", ""], ["gegeben", "10 €"], ["zurück", bon]], 300);
}
const verlauf = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const EIS_X = 290 - 53 * PF, EIS_Y = BODEN - 118 * PF;
const fall = (u, von = EIS_Y + 20) => von + (BODEN - von) * u * u;

/* ---------- Film: Der Automat ----------
   Drehbuch: entwurf/drehbuecher/zwei-unbekannte.md. Gezeichnet in 390 × 299 Punkten, unten bleiben rund 40 für die Knöpfe frei.
   Dieselbe Taste gibt immer denselben Zettel: 2 Eis + 1 Limo, 7 €. Die andere: 1 Eis + 1 Limo, 5 €. Einzelpreise kommen nie vor. */
const automatBild = (() => {
  const R = "#3b2c21", D = "#24221f", LI = "#8a1660", E = 252, m0 = 720 / 390;
  Object.assign(PROFFIGUR.GESICHT, (() => { const r = PROFFIGUR.PF.rand, st = PROFFIGUR.strich, br = d => st(d, "#8f8779", 2.6), a = (x, g = 1) => `<ellipse cx="${x}" cy="-116.5" rx="${4.3 * g}" ry="${5 * g}" fill="#fff" stroke="${r}" stroke-width="1.1"/>`;
    return { staunt: a(-9.8, 1.15) + a(4, 1.15) + '<circle cx="-11" cy="-117" r="1.9"/><circle cx="2.8" cy="-117" r="1.9"/>' + br("M-15-129q3.6-4 7-1.6M.4-130.6q4-3.6 8 0") + `<ellipse cx="-3" cy="-96.8" rx="2.6" ry="2.1" fill="#6b1d1d" stroke="${r}" stroke-width="1.1"/>`,
      nachoben: a(-9.8) + a(3.8) + '<circle cx="-10.6" cy="-119.2" r="2"/><circle cx="3" cy="-119.2" r="2"/>' + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + st("M-6-98H1.6", r, 1.7) }; })());
  const G = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, F = (d, fill, a = {}) => el("path", { d, fill, ...a }), Z = (d, st = R, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const K = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), T = (x, y, t, gr, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  const mix = (a, b, u) => a + (b - a) * u, weg = (a, b, u, hoch = 0) => [mix(a[0], b[0], u), mix(a[1], b[1], u) - hoch * Math.sin(Math.PI * u)];
  const limo = (x, y, m) => ding("limo", x, y, m);
  /* rutsch: 0 = Kugel sitzt, 1 = sie hängt seitlich über dem Rand. ohne: nur die Tüte */
  const eis = (x, y, m, { dreh = 0, rutsch = 0, ohne = false } = {}) => { const g = G({ transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})` }, F("M-14-6L0 34L14-6Z", "#d9a05b", { stroke: "#7a4b20", "stroke-width": 2.5 }), Z("M-9 8L4-6M-4 22L11 2M9 8L-4-6", "#7a4b20", 1.5)); if (!ohne) g.append(rutsch ? F("M-16-14a16 15 0 0 1 32 0q1 9-4 8q-1 14-4 14t-3-12q-3 0-4 2q0 8-3 8t-3-10q-4 0-5 4t-4 0q-2-6-2-14z", "#f59ab5", { stroke: "#a83f63", "stroke-width": 2.5, transform: `translate(${7 * rutsch} ${4 * rutsch}) rotate(${24 * rutsch})` }) : el("circle", { cy: -15, r: 17, fill: "#f59ab5", stroke: "#a83f63", "stroke-width": 2.5 })); return g; };
  const ware = (x, y, e, l, m, w = 42) => G({}, ...Array.from({ length: e + l }, (_, i) => { const X = x + (i - (e + l - 1) / 2) * w * m; return i < e ? eis(X, y, m) : limo(X, y, m); }));
  const muenze = (x, y, r = 8) => G({}, el("circle", { cx: x, cy: y, r, fill: "#f0c04a", stroke: "#8a6414", "stroke-width": 1.6 }), T(x, y + .5, "€", r * 1.3, "#6b4a08"));
  /* dreht: −1 bis 1, bei negativen Werten sieht man die leere Rückseite */
  function bon({ x, y, b = 74, e = 2, summe = "7 €", dreht = 1 }) {
    const h = b * .92; let z = ""; for (let i = 1; i <= 10; i++) z += `L${b - i * b / 10} ${h - (i % 2 ? b * .04 : 0)}`;
    const g = G({ transform: `translate(${x + b / 2} ${y}) scale(${Math.max(Math.abs(dreht), .04)} 1) translate(${-b / 2} 0)` }, F(`M0 0H${b}V${h}${z}Z`, dreht < 0 ? "#efeae0" : "#fff", { stroke: "#625d55", "stroke-width": 1.8, "stroke-linejoin": "round" }));
    if (dreht >= 0) g.append(ware(b / 2, h * .32, e, 1, b / 155, 46), Z(`M${b * .08} ${h * .6}H${b * .92}`, D, 2), T(b / 2, h * .79, summe, b * .27, "#1259a8")); return g;
  }
  const KNOPF = [[122, 88], [122, 142]], SCHLITZ = [122, 178], FACH = [70, 204];
  function automat(taste) {
    const g = G({}, K(18, 230, 16, 22, "#37312e"), K(112, 230, 16, 22, "#37312e"), K(8, 14, 130, 222, "#e2557d", { rx: 9, stroke: "#7d2442", "stroke-width": 3 }));
    for (let i = 0; i < 6; i++) g.append(F(`M${4 + i * 23} 18h23v14q-11.5 12-23 0z`, i % 2 ? "#fff" : "#2c7a5b", { stroke: "#7d2442", "stroke-width": 1.5 }));
    g.append(K(36, 50, 74, 6, "#37312e", { rx: 3 }));
    KNOPF.forEach(([x, y], i) => { const an = taste === i + 1; g.append(K(15, y - 23, 118, 47, an ? "#fff3b0" : "#fff", { rx: 8, stroke: an ? "#e8a200" : "#7d2442", "stroke-width": an ? 4.5 : 2.5 }), ware(60, y, i ? 1 : 2, 1, .54, 44), el("circle", { cx: x - 2, cy: y, r: 9, fill: an ? "#e8a200" : "#b3261e", stroke: "#5e120d", "stroke-width": 2 })); });
    g.append(K(108, 169, 24, 18, "#c9ccd4", { rx: 3, stroke: "#7d2442", "stroke-width": 1.5 }), K(118, 172, 4, 12, "#24221f", { rx: 1.5 }), K(18, 190, 86, 38, "#7d2442", { rx: 6 }), K(23, 195, 76, 28, "#4a1226", { rx: 4 })); return g;
  }
  function prof({ x, y = E, gr = 158, hand, hand2, gesicht, dreh = 0 }) {
    const m = gr / 160, o = { ...PROFFIGUR.HALTUNG.steht, gesicht: gesicht || "freundlich" }, arm = (z, sx) => { const r = dreh * Math.PI / 180, p = (z[0] - x) / m, q = (z[1] - y) / m, dx = p * Math.cos(r) + q * Math.sin(r) - sx, dy = -p * Math.sin(r) + q * Math.cos(r) + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI, l = Math.hypot(dx, dy) / 44, k = Math.acos(Math.min(1, l)) * 180 / Math.PI, s = sx < 0 ? 1 : -1; return [w - k * s, w + k * s, Math.max(1, l)]; };
    if (hand) o.arm = arm(hand, -10); if (hand2) o.arm2 = arm(hand2, 12);
    const g = G({ class: "prof-figur", transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
  }
  /* mund: froh, ernst, offen, schleckt. hand: Punkt für die linke Hand, beide: beide Hände dorthin */
  function kind({ x, y = E, gr = 96, hand, beide = false, mund = "froh", zunge = 0 }) {
    const m = gr / 102, l = hand ? [(hand[0] - x) / m, (hand[1] - y) / m] : [-24, -42], r = beide ? l : [24, -42];
    const g = G({ transform: `translate(${x} ${y}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: R, "stroke-width": 1.6 }, Z("M-7 0V-34M7 0V-34", "#2f4870", 9), F("M-14-36Q-14-68 0-70Q14-68 14-36Z", "#e8730c"));
    g.append(el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }), F("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", "#6d431a"));
    if (mund === "schleckt") g.append(Z("M-8-83q2.6-3 5.2 0M2.8-83q2.6-3 5.2 0", R, 1.7), Z("M-9-76Q-3-71 4-75", R, 1.6), F(`M-9-76q-${3 + 4 * zunge}-2-${4 + 5 * zunge} 1q2 4 7 2z`, "#e2557d", { stroke: "#a83f63", "stroke-width": .8 }));
    else g.append(el("circle", { cx: -5, cy: -83, r: 1.7, fill: "#1d1a19", stroke: "none" }), el("circle", { cx: 5, cy: -83, r: 1.7, fill: "#1d1a19", stroke: "none" }), Z({ froh: "M-5-75.5Q0-72 5-75.5", ernst: "M-4-75H5", offen: "M-2-75.5a2.2 2.4 0 1 0 4 0z" }[mund], R, 1.6));
    g.append(Z(`M-11-60L${l}M11-60L${r}`, "#f2c6a0", 7)); return g;
  }
  function blase({ x, y, b, h, kopf, op = 1 }, ...inhalt) { const g = G({ opacity: op }); gedankenblase(e => g.append(G({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...inhalt); return g; }
  const EL = (x, y, m, px, w) => [eis(x, y, m), T(x + 32 * m + px * .2, y, "?", px, LI), limo(x + w, y + 2, m), T(x + w + 32 * m + px * .2, y, "?", px, LI)];
  const BP = [180, E], WAND = i => [146 + i * 80, 5], LIMO = [[262, 242], [287, 242], [312, 242]];
  /* z: was gerade zu sehen ist
     wunsch, frage, nur: Deckkraft der Denkblasen (Kind: ein Eis, Professor: Eis ? Limo ?, Professor: ein Eis ?)
     taste, hand, gesicht · muenzen: 0 bis 1, von: woher sie kommen · kauf: wie oft er schon gekauft hat, neu: 0 bis 1, wie weit der letzte Kauf heraus ist
     pruef: 0 bis 1, er hält den ersten Zettel und dreht ihn um · tropf: Zeit seit dem Tauen in ms · kind: Angaben für kind(), kiste, zwei: 0 bis 1, der Zettel mit 5 € */
  function szene(svg, z) {
    const add0 = leer(svg, 552, true), g = add0(G({ transform: `scale(${m0})` })), add = e => (g.append(e), e), { kauf = 0, neu = 1, tropf = 0, pruef = null, kd = {} } = z;
    add(K(0, 0, 390, 300, "#cdeafc")); add(K(0, 226, 390, 74, "#d8c9a8")); add(automat(z.taste || 0));
    for (let i = 0; i < kauf; i++) { const u = i === kauf - 1 ? neu : 1, ziel = pruef !== null && !i ? [136, 14] : WAND(i), p = weg([36, 50], ziel, weich(u, 0, .8)); if (u > 0) add(bon({ x: p[0], y: p[1], b: pruef !== null && !i ? mix(74, 88, u) : 74, dreht: pruef !== null && !i ? Math.cos(2 * Math.PI * weich(pruef, .3, .6)) : 1 })); }
    if (z.stapel) { for (const i of [2, 1, 0]) add(bon({ x: 292 + i * 7, y: 6 + i * 5 })); add(el("ellipse", { cx: 330, cy: 250, rx: 50, ry: 6, fill: "#f59ab5" })); for (const x of [262, 287, 376]) add(limo(x, 242, .56)); }
    if (z.zwei) { const p = weg([36, 50], [150, 5], weich(z.zwei, 0, .8)); add(bon({ x: p[0], y: p[1], b: 98, e: 1, summe: "5 €" })); }
    const kaufH = Math.min(kauf, 2), PX = z.px || BP[0], h1 = z.hand || (kauf > 2 ? [PX - 54, 178] : null), h2 = kauf ? [PX + 56, 176] : null, m = .6, stange = (hx, hy, i, n) => { const w = (i - (n - 1) / 2) * (n > 3 ? 26 : 32), r = w * Math.PI / 180, q = 46 * m; return [hx + Math.sin(r) * q, hy - 6 - Math.cos(r) * q, w]; };
    if (z.kiste) add(G({}, K(140, 238, 50, 16, "#d9a05b", { rx: 2, stroke: "#5c3f20", "stroke-width": 2 }), Z("M142 246H188", "#5c3f20", 1.5)));
    add(prof({ x: PX, hand: h1, hand2: h2, gesicht: z.gesicht, dreh: z.dreh || 0 }));
    /* Vier Eis in der hinteren Hand, die vom dritten Kauf in der vorderen */
    const n2 = 2 * kaufH, n1 = kauf > 2 ? 2 : 0, alle = [...Array(n2)].map((_, i) => [...stange(h2[0], h2[1], i, n2), kauf < 3 && i >= n2 - 2]).concat([...Array(n1)].map((_, i) => [...stange(h1[0], h1[1], i, n1), true]));
    alle.forEach(([x, y, w, frisch], i) => { const u = frisch ? weich(neu, .15, .85) : 1; if (!u) return; const p = weg(FACH, [x, y], u, 26), rutsch = tropf ? Math.min(1, tropf / 900 + (i % 3) * .12) : 0, ab = i === 3 && tropf > 1100; add(eis(p[0], p[1], m * mix(.5, 1, u), { dreh: w * u, rutsch, ohne: ab }));
      if (ab) { const f = Math.min(1, (tropf - 1100) / 420), q = mix(y - 8, 247, f * f); add(f < 1 ? el("circle", { cx: x + 6, cy: q, r: 10, fill: "#f59ab5", stroke: "#a83f63", "stroke-width": 1.5 }) : el("ellipse", { cx: x + 6, cy: 249, rx: 19, ry: 5.5, fill: "#f59ab5", stroke: "#a83f63", "stroke-width": 1.4 })); }
      if (tropf) for (const k of [0, 1, 2]) { const t = tropf - 150 * i % 400 - k * 330; if (t < 0) continue; const v = (t % 760) / 760, yy = mix(y + 6, 246, v * v); add(F(`M${x + (k - 1) * 7} ${yy - 5}q5.5 8 0 10q-5.5-2 0-10z`, "#f59ab5", { stroke: "#a83f63", "stroke-width": 1.1 })); } });
    if (tropf) for (const [x, r] of [[PX - 54, 24], [PX + 56, 30]]) add(el("ellipse", { cx: x, cy: 250, rx: r * Math.min(1, tropf / 1500), ry: 5 * Math.min(1, tropf / 1500), fill: "#f59ab5", opacity: .9 }));
    for (let i = 0; i < kauf; i++) { const u = i === kauf - 1 ? weich(neu, .15, .85) : 1; if (u) { const p = weg(FACH, LIMO[i], u, 20); add(limo(p[0], p[1], .56 * mix(.7, 1, u))); } }
    if (z.limoKind) { const p = weg(FACH, [150, 226], z.limoKind, 14); add(limo(p[0], p[1], .56)); }
    add(kind({ x: 354, ...kd })); if (z.eisKind) { const p = weg(FACH, z.eisZiel, z.eisKind, 20); add(eis(p[0], p[1], .72)); if (kd.beide) add(el("circle", { cx: z.eisZiel[0], cy: z.eisZiel[1] + 13, r: 4.4, fill: "#f2c6a0", stroke: R, "stroke-width": 1.2 })); }
    if (z.halt) add(muenze(...z.halt, 9));
    if (z.muenzen !== undefined) for (let i = 0; i < z.anzahl; i++) { const u = weich(z.muenzen, i * .6 / z.anzahl, .4); if (u < 1) { const p = weg(z.von, SCHLITZ, u, 12); add(muenze(p[0], p[1], mix(8, 5, u))); } }
    if (z.wunsch) add(blase({ x: 274, y: 4, b: 112, h: 98, kopf: [350, 146], op: z.wunsch }, eis(330, 49, .95)));
    if (z.frage) add(blase({ x: 192, y: 2, b: 194, h: 92, kopf: [200, 122], op: z.frage }, ...EL(232, 50, .8, 38, 80)));
    if (z.nur) add(blase({ x: 234, y: 2, b: 116, h: 78, kopf: [206, 106], op: z.nur }, eis(278, 39, .7), T(312, 41, "?", 38, LI)));
  }
  /* Schlussbild: zwei Zettel, zwei Fragezeichen. Das Kind hat, was es wollte. */
  function schluss(svg, t = 0) {
    const g = leer(svg, 552, true)(G({ transform: `scale(${m0})` })), add = e => g.append(e), z = Math.sin(t / 170) * .5 + .5;
    add(K(0, 0, 390, 300, "#cdeafc")); add(K(0, 226, 390, 74, "#d8c9a8")); add(bon({ x: 8, y: 8, b: 122 })); add(bon({ x: 138, y: 8, b: 122, e: 1, summe: "5 €" }));
    add(blase({ x: 2, y: 122, b: 236, h: 118, kopf: [320, 126] }, ...EL(58, 181, 1, 52, 100)));
    add(prof({ x: 348, gr: 158, gesicht: "nachoben", hand: [328, 152] })); const e = [264, 184]; add(kind({ x: 285, gr: 84, hand: [e[0], e[1] + 12], beide: true, mund: "schleckt", zunge: z })); add(eis(e[0], e[1] - 1 + z, .64)); add(el("circle", { cx: e[0], cy: e[1] + 13, r: 4.4, fill: "#f2c6a0", stroke: R, "stroke-width": 1.2 }));
  }
  return { szene, schluss, KNOPF, SCHLITZ };
})();
const AUTOMATTEXT = "Ein Automat mit zwei Tasten: 2 Eis und 1 Limo, oder 1 Eis und 1 Limo. Ein Kind möchte nur ein Eis und keine Limo. Es schüttelt den Kopf. Professor Daumen fragt sich: Wie viel Euro kostet ein Eis, wie viel eine Limo? Er drückt dreimal dieselbe Taste und bekommt dreimal denselben Zettel: 2 Eis und 1 Limo, zusammen 7 Euro. Was ein Eis kostet, weiß er immer noch nicht. Das Eis in seinen Händen tropft. Das Kind drückt die andere Taste: 1 Eis und 1 Limo, zusammen 5 Euro. Am Schluss hängen beide Zettel nebeneinander. Auf dem ersten ist ein Eis mehr. Der Professor fragt sich weiter, was ein Eis und was eine Limo kostet.";
async function szeneAutomat(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg role="img" aria-label="${AUTOMATTEXT}"></svg>`;
  const svg = ziel.firstChild, { szene, schluss, KNOPF, SCHLITZ } = automatBild; if (ruhig) { schluss(svg); return fertig(); }
  let z = { kd: { hand: [326, 196], beide: true }, halt: [326, 194] }; const V = (ms, f) => verlauf(ms, (u) => szene(svg, { ...z, ...f(u, u * ms) }), alt), auf = u => weich(u, 0, .12) * (1 - weich(u, .93, .07));
  await V(2300, u => ({ wunsch: auf(u) })); if (alt()) return;
  await V(2700, u => ({ frage: auf(u), gesicht: "nachoben" })); if (alt()) return;
  z.kd = { ...z.kd, mund: "ernst" };
  /* Einmal kaufen: Münzen hinein, drücken, Zettel und Ware kommen heraus */
  const RUHE = [150, 190], kaufen = async (nr, ms) => {
    await V(ms * .5, u => ({ kauf: nr - 1, hand: [142, 184], muenzen: u, anzahl: 4, von: [142, 182] })); if (alt()) return;
    await V(ms * .22, u => ({ kauf: nr - 1, hand: [142 + (KNOPF[0][0] - 142) * weich(u, 0, .7), 184 + (KNOPF[0][1] - 184) * weich(u, 0, .7)], dreh: -4 * weich(u, 0, .7), taste: u > .7 ? 1 : 0 })); if (alt()) return;
    await V(ms * .42, u => ({ kauf: nr, neu: u, hand: [KNOPF[0][0] + (RUHE[0] - KNOPF[0][0]) * u, KNOPF[0][1] + (RUHE[1] - KNOPF[0][1]) * u], dreh: -4 * (1 - u), taste: 1, ...(nr === 1 ? { pruef: 0 } : {}), ...(nr === 3 ? { px: 180 + 46 * weich(u, .2, .8), hand: [KNOPF[0][0] + 50 * u, KNOPF[0][1] + 90 * u], gesicht: "staunt" } : {}) }));
  };
  await kaufen(1, 1400); if (alt()) return;
  await V(1700, u => ({ kauf: 1, hand: [150, 98], pruef: u, gesicht: "nachoben", nur: auf(u) })); if (alt()) return;
  await kaufen(2, 1000); if (alt()) return; await V(350, () => ({ kauf: 2 })); if (alt()) return;
  await kaufen(3, 700); if (alt()) return;
  await V(2100, (u, t) => ({ kauf: 3, px: 226, tropf: t + 1, gesicht: "staunt" })); if (alt()) return;
  /* Das Kind geht zur anderen Taste, er tritt mit seinen Zetteln zur Seite */
  z = { px: 330, gesicht: "nachoben", kiste: true, stapel: true };
  await V(650, u => ({ kd: { x: 164, y: 239, hand: [144, 184], mund: "ernst" }, muenzen: u, anzahl: 3, von: [144, 182] })); if (alt()) return;
  await V(500, u => ({ kd: { x: 164, y: 239, hand: [144 - 20 * weich(u, 0, .6), 184 - 42 * weich(u, 0, .6)], mund: "ernst" }, taste: u > .6 ? 2 : 0 })); if (alt()) return;
  await V(1000, u => ({ kd: { x: 164, y: 239, hand: [142, 166], beide: u > .5 }, taste: 2, zwei: u, eisKind: weich(u, .25, .6), eisZiel: [142, 156], limoKind: weich(u, .35, .6) })); if (alt()) return;
  await verlauf(2300, u => schluss(svg, u * 2300), alt); if (!alt()) fertig();
}

/* ---------- 1 Zwei Zettel ---------- */
let preisE = 1, preisL = 1; const paare = [];
function probierZettel() {
  const svg = $("e1"), add = leer(svg, 384, true), s = 2 * preisE + preisL, gut = s === 7;
  add(el("rect", { x: 20, y: 10, width: 680, height: 364, rx: 6, fill: "#fff", stroke: "#625d55", "stroke-width": 3 })); add(gross([360, 48], "Zettel I", "", "middle", 36)); add(linie([44, 86], [676, 86], { stroke: "#d9d2c5", "stroke-width": 3 }));
  [["2 Eis", "eis", 2, preisE, "t-z"], ["1 Limo", "limo", 1, preisL, "t-klein"]].forEach(([t, a, n, p, f], i) => { const y = 136 + i * 84; add(gross([44, y], t, "", "start", 38)); for (let k = 0; k < n; k++) { add(ding(a, 226 + k * 118, y)); const e = gross([252 + k * 118, y + 2], `${p} €`, f, "start", 36); add(e); } add(gross([676, y], `${n * p} €`, f, "end", 40)); });
  add(linie([44, 262], [676, 262], { stroke: "#24221f", "stroke-width": 3 })); add(gross([44, 294], "auf dem Zettel", "", "start", 36)); add(gross([676, 294], "7 €", "t-gross", "end", 40));
  add(gross([44, 342], "mit deinen Preisen", "", "start", 36)); const e = gross([676, 342], `${s} € ${gut ? "✓" : ""}`, "", "end", 40); e.style.fill = gut ? "var(--gut)" : ""; add(e);
  svg.setAttribute("aria-label", `Zettel I: 2 Eis und 1 Limo kosten zusammen 7 Euro. Mit deinen Preisen, ${preisE} Euro für ein Eis und ${preisL} Euro für eine Limo, sind es ${s} Euro.`);
  const m = $("steller-text"), neu = gut && !paare.some(p => p[0] === preisE); if (neu) paare.push([preisE, preisL]);
  if ($("eis-1").classList.contains("geschafft")) return;
  const liste = paare.map(p => `Eis ${p[0]} €, Limo ${p[1]} €`).join(" oder ");
  if (paare.length >= 2) { $("eis-1").classList.add("geschafft"); m.className = "antwort ok nur-stab"; m.innerHTML = `<p><strong>Das sind zwei.</strong> ${liste}. Beides passt zu Zettel I. Ein Zettel allein verrät dir die Preise also nicht.</p>`; geloest(m, m); inSicht(m); return; }
  m.className = "antwort nur-stab " + (gut ? "ok" : paare.length ? "" : "hinweis"); m.innerHTML = gut ? `<p><strong>Passt.</strong> ${liste}. Finde noch eine andere Möglichkeit.</p>` : `<p>${paare.length ? `Gefunden: ${liste}. ` : ""}Mit deinen Preisen kosten die 2 Eis und die Limo ${s} €. Das ist ${s > 7 ? "zu viel" : "zu wenig"}.</p>`;
}
[["Ein Eis kostet", "x", () => preisE, v => { preisE = v; }, 3, "Eis"], ["Eine Limo kostet", "y", () => preisL, v => { preisL = v; }, 6, "Limo"]].forEach(([t, k, lesen, setzen, max, was]) => {
  const d = document.createElement("div"); d.className = "steller"; d.innerHTML = `<span>${t}</span><button type="button" aria-label="${was} 1 Euro billiger">−</button><b class="${k}"></b><button type="button" aria-label="${was} 1 Euro teurer">+</button>`;
  const [a, b] = d.querySelectorAll("button"), z = () => { d.querySelector("b").textContent = lesen() + " €"; a.disabled = lesen() <= 1; b.disabled = lesen() >= max; };
  a.onclick = () => { setzen(lesen() - 1); z(); probierZettel(); }; b.onclick = () => { setzen(lesen() + 1); z(); probierZettel(); }; z(); $("steller").append(d);
});
probierZettel(); beimZeigen["eis-1"] = einmal(filmBuehne($("eis-1"), szeneFilm("zwei-unbekannte-1", AUTOMATTEXT)));

const ZWEI = "Zettel I: 2 Eis und 1 Limo, zusammen 7 Euro. Zettel II: 1 Eis und 1 Limo, zusammen 5 Euro.";
function beide(svg, { ohne = 0, unten = 0, titel = ["Zettel I", "Zettel II"], a = I_EIS, b = II_EIS, sa = "7 €", sb = "5 €" } = {}) {
  const h = zettelHoch(2) + 24, add = leer(svg, h + unten), f = (l, k) => l.map(([art, n]) => [art, n, k ? Math.min(ohne, n) : 0]);
  return { add, h, pa: zettel(add, 14, 10, titel[0], f(a, ohne), sa), pb: zettel(add, 370, 10, titel[1], f(b, ohne), sb) };
}
beide($("e2")); $("e2").setAttribute("aria-label", ZWEI);
auswahl($("a-unterschied"), { frage: "Welcher Unterschied stimmt?", antworten: [
  ["Auf Zettel I ist 1 Limo mehr.", false, "Zähl die Limos: Auf jedem Zettel steht genau 1. Was ist dann verschieden?"],
  ["Auf Zettel I sind 2 Eis mehr.", false, "2 Eis stehen auf Zettel I insgesamt. Auf Zettel II steht aber auch schon ein Eis."],
  ["Auf Zettel I ist 1 Eis mehr.", true, "1 Eis und 1 Limo stehen auf beiden Zetteln. Nur ein Eis bleibt übrig. Genau das ist der Unterschied."]],
  dann: () => bewegung($("e2"), 3300, t => { // Was auf beiden Zetteln steht, wandert zusammen und verschwindet. Ein Eis bleibt übrig und blinkt.
    const { add, pa, pb } = beide($("e2"), { ohne: 1 }), ring = el("circle", { cx: pa[0][0][0], cy: pa[0][0][1], r: 40, fill: "none", stroke: LILA, "stroke-width": 0 });
    ["eis", "limo"].forEach((art, i) => { const A = pa[i].at(-1), B = pb[i].at(-1), u = weich(t, 500 + i * 800, 800), m = misch(A, B, .5); for (const von of [A, B]) { const p = misch(von, m, u), g = ding(art, ...p); if (u > .75) g.setAttribute("opacity", 4 * (1 - u)); if (u < 1) add(g); else { const w = ding(art, ...von); w.setAttribute("opacity", .22); add(w); } } });
    if (t > 2200) { ring.setAttribute("stroke-width", 5); add(ring); blinkt(ring, t, 2250); }
  }, 50) });

function preisBild(e, l) { const { add, h } = beide($("e3"), { unten: 74 }), bl = [["1 Eis = " + e + " €", "t-z", 182], ["1 Limo = " + l + " €", "t-klein", 538]]; for (const [t, f, x] of bl) add(gross([x, h + 34], t, f, "middle", 44)); $("e3").setAttribute("aria-label", `${ZWEI} Ein Eis: ${e} Euro. Eine Limo: ${l} Euro.`); }
preisBild("?", "?");
nacheinander($("a-preise"), [
  { frage: "Was kostet ein Eis?", einheit: "€", wert: 2, ok: "Der Unterschied ist genau ein Eis. Darum ist ein Eis der Unterschied im Preis: 7 − 5 = 2, also 2 €.", nach: () => preisBild(2, "?"),
    fehler: [{ wert: 7 / 3, tol: .05, text: "Du hast 7 durch 3 geteilt. Dann müssten Eis und Limo gleich viel kosten. Das weißt du nicht." }, { wert: 2.5, text: "Du hast 5 durch 2 geteilt. Dann müssten Eis und Limo gleich viel kosten. Das weißt du nicht." }, { wert: 3.5, text: "Du hast 7 durch 2 geteilt. In den 7 € steckt aber auch die Limo." }, { wert: 1, text: "Dann wäre Zettel I nur 1 € teurer als Zettel II. Wie viel teurer ist er wirklich?" }, { wert: 3, text: "Dann wäre Zettel I 3 € teurer als Zettel II. Wie viel teurer ist er wirklich?" }, { wert: 12, text: "Du hast beide Zettel zusammengezählt. Gesucht ist der Unterschied." }],
    sonst: "Um wie viel Euro ist Zettel I teurer als Zettel II? Und was ist dort mehr drauf?", hilfen: ["Auf Zettel I ist genau 1 Eis mehr.", "Also ist Zettel I genau um den Preis von einem Eis teurer.", "7 − 5 = 2."] },
  { frage: "Und was kostet eine Limo?", einheit: "€", wert: 3, ok: "Auf Zettel II steht 1 Eis für 2 € und 1 Limo, zusammen 5 €. Für die Limo bleiben 5 − 2 = 3 €. Zettel I passt auch: 2 + 2 + 3 = 7.", nach: () => preisBild(2, 3),
    fehler: [{ wert: 5, text: "Auf Zettel I stehen zwei Eis zu je 2 €. Du hast nur eines abgezogen." }, { wert: 7, text: "Du hast dazugezählt. Das Eis steckt aber schon in den 5 €." }, { wert: 1, text: "Auf Zettel II steht nur ein Eis. Zieh 2 € nur einmal ab." }, { wert: 2, text: "2 € kostet das Eis. Gesucht ist jetzt die Limo." }],
    sonst: "Nimm Zettel II. Was bleibt von den 5 €, wenn du das Eis abziehst?", hilfen: ["Nimm Zettel II: 1 Eis und 1 Limo kosten 5 €.", "Ein Eis kostet 2 €. Zieh das ab.", "5 − 2 = 3."] }]);

/* ---------- 2 x und y ---------- */
function namenBild(t) { // Die Dinge fliegen vom Zettel in eine Zeile, werden zu Buchstaben, dann rücken x + x zu 2x zusammen
  const { add, h, pa, pb } = beide($("n1"), { unten: 84 }), Y = h + 38;
  if (t === null) return ["x", "y"].forEach((b, i) => add(bunt([i ? 440 : 170, Y], `${b} = ?`, 46)));
  [[24, [["eis", pa[0][0]], ["eis", pa[0][1]], ["limo", pa[1][0]]], "2x + y = 7", "7", 300], [398, [["eis", pb[0][0]], ["limo", pb[1][0]]], "x + y = 5", "5", 700]].forEach(([X, dinge, text, summe, ab]) => {
    const n = dinge.length, ort = i => X + 20 + i * 76, wort = weich(t, ab + 1900, 600), eins = weich(t, ab + 3300, 700), ende = weich(t, ab + 3700, 500), weg = 1 - ende;
    dinge.forEach(([art, von], i) => { const u = weich(t, ab + i * 250, 800), q = misch(von, [ort(i), Y], u); if (u > 0 && wort < 1) { const g = ding(art, ...q, .85); g.setAttribute("opacity", 1 - wort); add(g); }
      if (wort > 0 && weg > 0) { const b = art === "eis" ? "x" : "y", e = gross([n === 3 && i === 1 ? ort(1) - 76 * eins : ort(i), Y], b, farbe(b), "middle", 44); e.style.fontWeight = 700; e.setAttribute("opacity", wort * weg); add(e); } });
    const da = weich(t, ab + 1200, 400); for (let i = 1; i <= n; i++) { const e = gross([ort(i) - 38, Y], i === n ? "=" : "+", "", "middle", 40); e.setAttribute("opacity", da * weg * (n === 3 && i === 1 ? 1 - eins : 1)); add(e); }
    const z = gross([ort(n), Y], summe, "t-gross", "middle", 44); z.style.fontWeight = 700; z.setAttribute("opacity", da * weg); add(z);
    if (ende) { const e = bunt([X + 36, Y], text, 44); e.setAttribute("opacity", ende); add(e); }
  });
}
namenBild(null); $("n1").setAttribute("aria-label", ZWEI + " Darunter: x gesucht, y gesucht.");
auswahl($("a-name"), { frage: "Welcher Satz sagt genau, was x ist?", antworten: [
  ["x ist Eis.", false, "Mit einem Eis kannst du nicht rechnen, nur mit einer Zahl. Welche Zahl suchst du?"],
  ["x ist die Anzahl der Eis.", false, "Die Anzahl kennst du schon, sie steht auf dem Zettel. Gesucht ist eine andere Zahl."],
  ["x ist der Preis von einem Eis in Euro.", true, "Jetzt ist x eine Zahl. 2x ist der Preis von zwei Eis. y ist der Preis von einer Limo in Euro. So wird aus Zettel I: 2x + y = 7. Und aus Zettel II: x + y = 5."]], dann: () => bewegung($("n1"), 5100, namenBild, 50) });

function preisTabelle(letzt, t = null) {
  const zus = t !== null, svg = $("n2"), add = leer(svg, 264 + 80), L = 250, w = 148, zeilen = [["x (Preis Eis)", [1, 2, 3], "t-z"], ["y (Preis Limo)", [5, 3, letzt], "t-klein"], ["x + y", [6, 5, 4], "t-gross"]];
  if (zus && t > 2100) { const r = el("rect", { x: L + w + 6, y: 12, width: w - 12, height: 250, rx: 12, fill: "var(--gutbg)", stroke: GRUEN, "stroke-width": 5 }); add(r); blinkt(r, t, 2200); }
  zeilen.forEach(([n, werte, f], i) => { if (i === 2 && !zus) return; const y = 10 + i * 82; add(el("rect", { x: 10, y: y + 6, width: 700, height: 76, fill: "none", stroke: "var(--leise)", "stroke-width": 3 })); add(gross([28, y + 46], n, f, "start", i < 2 ? 29 : 38));
    werte.forEach((v, j) => { const e = gross([L + (j + .5) * w, y + 46], v + " €", f, "middle", 40); add(e); if (i === 2) nameFliegt(e, t, 200 + j * 450, [L + (j + .5) * w, y - 40]); }); });
  if (zus) { const e = gross([L + 1.5 * w, 296], "passt auch zu II", "", "middle", 34); e.style.fill = GRUEN; e.style.stroke = "none"; if (t > 2300) add(e); } else add(gross([360, 252], "Es gilt: 2x + y = 7", "", "middle", 38));
  svg.setAttribute("aria-label", `Tabelle. x: 1, 2, 3 Euro. y: 5, 3, ${letzt} Euro.` + (zus ? " x + y: 6, 5, 4 Euro. Nur die mittlere Spalte passt auch zu Zettel II." : ""));
}
preisTabelle("?");
aufgabe($("a-tabelle"), { frage: "Angenommen, ein Eis kostet 3 €. Was müsste die Limo dann kosten, damit Gleichung I stimmt?", einheit: "€", wert: 1, dann: () => { preisTabelle(1, 0); bewegung($("n2"), 3300, t => preisTabelle(1, t), 28); },
  ok: "2 · 3 + 1 = 7. Alle drei Preispaare passen zu Gleichung I. 1,50 € und 4 € würden auch passen. Auf Zettel II steht aber <span class=\"nowrap\">x + y = 5</span>. Nur x = 2 und y = 3 passt zu beiden.",
  fehler: [{ wert: 4, text: "Du hast nur ein Eis abgezogen. 2x heißt aber: zwei Eis zu je 3 €." }, { wert: 2, text: "Du hast 5 − 3 gerechnet. 5 € gehört aber zu Zettel II. Hier geht es um Gleichung I." }, { wert: 13, text: "Du hast 6 und 7 zusammengezählt. In den 7 € stecken die zwei Eis aber schon." }, { wert: 6, text: "6 € kosten die zwei Eis. Wie viel bleibt für die Limo?" }],
  sonst: "Setz 3 für x ein. Was fehlt dann noch bis 7?", hilfen: ["2x heißt 2 mal x. Für x setzt du 3 ein: 2 · 3 = 6.", "Zusammen sollen es 7 € sein. Wie viel fehlt?", "7 − 6 = 1."] });

/* ---------- 3 Abziehen ---------- */
/* Die Waage steht die ganze Zeit gerade. t: x + y und 5 Blöcke gehen gleichzeitig weg, der Rest rückt in die Mitte. */
function euroWaage(svg, t = 0) {
  const add = leer(svg, 492), weg = weich(t, 700, 1000), rueck = weich(t, 3100, 600), y = 282, M = [160, 560];
  add(linie([20, 345], [700, 345], { stroke: "var(--leise)", "stroke-width": 3 })); add(el("path", { d: "M352 62L354 332H366L368 62Z", fill: "#7d6a55" })); add(el("rect", { x: 305, y: 330, width: 110, height: 14, rx: 5, fill: "#7d6a55" }));
  add(linie([M[0], 62], [M[1], 62], { stroke: "#7d6a55", "stroke-width": 12 })); add(el("circle", { cx: 360, cy: 62, r: 12, fill: "#d99a00" }));
  for (const x of M) { add(el("path", { d: `M${x - 124} ${y}L${x} 62L${x + 124} ${y}`, fill: "none", stroke: "#a89a86", "stroke-width": 3 })); add(el("path", { d: `M${x - 130} ${y}H${x + 130}L${x + 108} ${y + 13}H${x - 108}Z`, fill: "#d99a00", stroke: "#7a5600", "stroke-width": 2 })); }
  const stueck = (g, da, dx) => { if (da) g.setAttribute("transform", `translate(${dx * rueck} 0)`); else { g.setAttribute("transform", `translate(0 ${-130 * weg})`); g.setAttribute("opacity", 1 - weg); } add(g); };
  ["x", "x", "y"].forEach((s, i) => { const X = M[0] - 102 + i * 70, g = el("g"); g.append(el("rect", { x: X, y: y - 60, width: 64, height: 58, rx: 6, fill: "#fff", stroke: s === "x" ? "#8a1660" : "#b84a00", "stroke-width": 5 })); const e = gross([X + 32, y - 30], s, "", "middle", 42); e.style.cssText += `;fill:${s === "x" ? "#8a1660" : "#b84a00"};stroke:none`; g.append(e); stueck(g, i === 0, 70); });
  for (let i = 0; i < 7; i++) { const X = M[1] - 82 + (i % 4) * 42, Y = y - 34 - Math.floor(i / 4) * 36, da = i < 2, g = el("g"); g.append(el("rect", { x: X, y: Y, width: 38, height: 32, rx: 4, fill: "#3b7fc4", stroke: "#123f70", "stroke-width": 2 })); stueck(g, da, 42); }
  const text = t < 500 ? ["2x + y", "7"] : t < 3700 ? ["2x + y − (x + y)", "7 − 5"] : ["x", "2"];
  text.forEach((s, i) => { const e = bunt([M[i], 386], s, t >= 500 && t < 3700 ? 36 : 44); e.setAttribute("text-anchor", "middle"); add(e); }); add(gross([390, 386], "=", "", "middle", 44));
  add(el("rect", { x: 14, y: 420, width: 692, height: 62, rx: 12, fill: "var(--tipp)" })); add(gross([34, 452], "Zettel II:", "", "start", 38)); const zwei = bunt([250, 452], "x + y = 5", 44); for (const e of [zwei, svg.lastChild]) e.style.stroke = "none"; add(zwei);
  svg.setAttribute("aria-label", t < 500 ? "Waage im Gleichgewicht. Links liegen zwei Kästchen x und ein Kästchen y, rechts 7 Blöcke. Darunter steht Zettel II: x + y = 5." : "Waage im Gleichgewicht. Links liegt noch ein Kästchen x, rechts liegen 2 Blöcke.");
}
euroWaage($("w1"));
aufgabe($("a-waage"), { frage: "Du nimmst links ein x und ein y weg. Wie viel Euro musst du rechts wegnehmen, damit die Waage gerade bleibt?", einheit: "€", wert: 5, dann: () => bewegung($("w1"), 4200, t => euroWaage($("w1"), t)),
  ok: "x + y und 5 sind gleich viel, das sagt Gleichung II. Darum nimmst du auf beiden Seiten der Gleichung gleich viel weg, und die Waage bleibt gerade. Übrig bleibt x = 2.",
  fehler: [{ wert: 2, text: "2 € bleiben am Ende rechts liegen. Gefragt ist, wie viel du wegnimmst." }, { wert: 7, text: "Dann wäre rechts nichts mehr. Links liegt aber noch ein x." }, { wert: 3, text: "3 € ist nur y. Du nimmst links aber x und y weg." }],
  sonst: "Wie viel sind x und y zusammen? Schau auf Gleichung II.", hilfen: ["Rechts muss genauso viel weg wie links.", "Links nimmst du x + y weg. Gleichung II sagt: x + y = 5.", "Also nimmst du rechts 5 € weg."] });

const S1 = [{ n: "I", z: ["2x", "+ y", "7"] }, { n: "II", z: ["x", "+ y", "5"] }, { strich: true }, { n: "I − II", z: ["x", "", "2"] }];
system($("h1"), S1); { const T = $("h1"), add = e => T.append(e); for (const i of [0, 1]) add(linie([410, 17 + (i + .5) * ZH + 14], [496, 17 + (i + .5) * ZH - 14], { stroke: "var(--text)", "stroke-width": 4 })); }
$("heft-1").innerHTML = heftSchritte([
  ["Schreib beide Gleichungen untereinander und gib ihnen Nummern.", `${nr("I")}2x + y = 7<br>${nr("II")}x + y = 5`],
  ["y kommt in beiden genau einmal vor. Darum rechnest du I − II, dann fällt y weg. Du darfst das: x + y und 5 sind gleich viel. Du nimmst also auf beiden Seiten der Gleichung dasselbe weg.", `2x − x + y − y<br>= 7 − 5`],
  ["2x − x ist x, y − y ist 0. Jetzt steht x allein.", "x = 2"],
  ["Setz 2 für x in eine der beiden Gleichungen ein. II ist kürzer. Du darfst das, weil x und 2 dieselbe Zahl sind.", `${nr("II")}2 + y = 5${um("− 2")}`],
  ["Auch y steht jetzt allein.", "y = 3"],
  ["Probe in beiden Gleichungen: Setz x = 2 und y = 3 ein.", `${nr("I")}2 · 2 + 3 = 7 ✓<br>${nr("II")}2 + 3 = 5 ✓`],
  ["Schreib einen Antwortsatz.", `<span style="white-space:normal">Ein Eis kostet 2 €, eine Limo 3 €.</span>`]]);

const rummel = st => [{ n: "I", z: ["4x", "+ y", "14"] }, { n: "II", z: ["2x", "+ y", "8"] }, { strich: true }, { n: st ? "I − II" : "?", z: st > 1 ? ["2x", "", "6"] : ["?", st ? "" : "?", "?"] }, { ende: [st > 1 ? 3 : "?", st > 2 ? 2 : "?"] }];
const alsBild = (id, z) => { system($(id), z); $(id).setAttribute("aria-label", z.filter(q => !q.strich).map(q => q.ende ? `x = ${q.ende[0]}, y = ${q.ende[1]}` : `${q.n}: ${q.text || `${q.z[0]} ${q.z[1]} = ${q.z[2]}`}`).join(". ").replaceAll("?", "gesucht")); };
alsBild("r1", rummel(0));
nacheinander($("a-rummel"), [
  { frage: "Eine der beiden Unbekannten soll wegfallen. Was rechnest du?", ok: "In I und II steht je einmal der Eintritt y. Bei I − II bleibt davon nichts übrig: y − y = 0.", nach: () => alsBild("r1", rummel(1)),
    antworten: [["I + II", "Dann zählst du beide Eintritte zusammen: y + y = 2y. So fällt nichts weg."], ["Gleichung I mal 2", "Dann steht links 8x + 2y. x und y sind immer noch beide da."], ["I − II", null]] },
  { frage: "Rechne I − II und dann weiter, bis x allein steht. Was kostet eine Fahrt?", einheit: "€", wert: 3, ok: "I − II: 4x − 2x = 2x, y fällt weg, 14 − 8 = 6. Also 2x = 6. Beide Seiten durch 2: x = 3. Eine Fahrt kostet 3 €.", nach: () => verrechnen($("r1"), rummel(2), 0, 1, 1, 3),
    fehler: [{ wert: 6, text: "6 € kosten zwei Fahrten: 2x = 6. Es fehlt noch das Teilen." }, { wert: 22, text: "Du hast 14 und 8 zusammengezählt. Dann fällt y nicht weg. Zieh ab." }, { wert: 22 / 6, tol: .05, text: "Du hast beide Gleichungen zusammengezählt. Dann bleiben noch zwei Eintritte übrig. Zieh ab." }, { wert: 3.5, text: "Du hast 14 durch 4 geteilt. In den 14 € steckt aber auch der Eintritt." }, { wert: 4, text: "Du hast 8 durch 2 geteilt. In den 8 € steckt aber auch der Eintritt." }],
    sonst: "Links minus links, rechts minus rechts. Was bleibt?", hilfen: ["Links: 4x − 2x = 2x. y − y = 0, y fällt weg.", "Rechts: 14 − 8 = 6. Also 2x = 6.", "Teile beide Seiten durch 2: x = 3."] },
  { frage: "Wie hoch ist der Eintritt?", einheit: "€", wert: 2, ok: "Setz 3 für x in II ein: 2 · 3 + y = 8, also y = 2. Probe in I: 4 · 3 + 2 = 14 ✓. Probe in II: 2 · 3 + 2 = 8 ✓.", nach: () => fertigBild($("r1"), () => alsBild("r1", rummel(3))),
    fehler: [{ wert: 5, text: "Du hast nur eine Fahrt abgezogen. In II stehen aber zwei: 2x." }, { wert: 11, text: "Du hast nur eine Fahrt abgezogen. In I stehen aber vier: 4x." }, { wert: 6, text: "6 € kosten die zwei Fahrten. Wie viel fehlt bis 8 €?" }, { wert: 14, text: "Du hast 6 dazugezählt. Die Fahrten stecken aber schon in den 8 €." }],
    sonst: "Setz 3 für x in Gleichung II ein.", hilfen: ["Setz 3 für x in II ein: 2 · 3 + y = 8.", "Also 6 + y = 8. Nimm auf beiden Seiten 6 weg.", "8 − 6 = 2."] }]);

const plus = st => [{ n: "I", z: ["2x", "+ y", "11"] }, { n: "II", z: ["x", "− y", "1"] }, { strich: true }, { n: st ? "I + II" : "?", z: st ? ["3x", "+ 0", "12"] : ["?", "?", "?"] }];
alsBild("p1", plus(0));
auswahl($("a-plus"), { frage: "Du willst, dass y wegfällt. Was rechnest du?", antworten: [
  ["I − II", false, "Rechne nach: y − (−y) = y + y = 2y. So fällt y nicht weg, es wird mehr."],
  ["I + II", true, "Erst kommt y dazu, dann geht y wieder weg: y + (−y) = 0. Links bleibt 3x, rechts 11 + 1 = 12. Also x = 4, und mit II: y = 3. Du darfst das, denn x − y und 1 sind gleich viel. Du zählst auf beiden Seiten der Gleichung dasselbe dazu."],
  ["y fällt hier nie weg.", false, "Doch. Einmal steht + y da und einmal − y. Was ergibt y − y?"]], dann: () => { verrechnen($("p1"), plus(1), 0, 1, 1, 3); $("plus-name").hidden = false; } });

const minus = st => [{ n: "I", z: ["2x", "+ 3y", "16"] }, { n: "II", z: ["2x", "− y", "8"] }, { strich: true }, { n: "I − II", z: ["", st ? "4y" : "?", "8"] }];
alsBild("m1", minus(0));
auswahl($("a-minus"), { frage: "Was steht bei I − II an der Stelle vom Fragezeichen?", antworten: [
  ["2y", false, "Du hast 3y − y gerechnet. In II steht aber ein Minus vor dem y. Schau noch einmal auf 3 − (−1)."],
  ["4y", true, "3y − (−y) = 3y + y = 4y, genau wie bei 3 − (−1) = 4. Jetzt gilt 4y = 8, also y = 2."],
  ["−4y", false, "Die 3y aus Gleichung I bleiben plus. Schau noch einmal auf 3 − (−1): Wird es mehr oder weniger als 3?"]], dann: () => { verrechnen($("m1"), minus(1), 0, 1, 0, 3); $("a-minus").querySelector(".antwort p").insertAdjacentHTML("beforeend", "<br><strong>Merke: Beim Abziehen dreht sich jedes Vorzeichen von Gleichung II um.</strong>"); } });

/* ---------- 4 Verdoppeln ---------- */
const KI = [["popcorn", 2], ["wasser", 5]], KII = [["popcorn", 1], ["wasser", 2]];
const kinoBild = o => beide($("d1"), { a: KI, b: KII, sa: "20 €", sb: "9 €", ...o });
kinoBild(); $("d1").setAttribute("aria-label", "Zettel I: 2 Popcorn und 5 Wasser, zusammen 20 Euro. Zettel II: 1 Popcorn und 2 Wasser, zusammen 9 Euro.");
auswahl($("a-verdoppeln"), { frage: "Auf beiden Zetteln soll gleich viel Popcorn stehen. Was darfst du mit Zettel II tun?", antworten: [
  ["Nur das Popcorn verdoppeln: 2 Popcorn und 2 Wasser für 9 €", false, "Dann wäre das zweite Popcorn umsonst. So stimmt der Zettel nicht mehr."],
  ["Von allem 1 mehr: 2 Popcorn, 3 Wasser für 10 €", false, "Ein Popcorn und ein Wasser mehr kosten zusammen sicher nicht genau 1 €. Du kennst die Preise ja noch nicht."],
  ["Alles verdoppeln: 2 Popcorn und 4 Wasser für 18 €", true, "Wer dasselbe zweimal kauft, zahlt doppelt. Der Zettel stimmt weiter. Jetzt stehen auf beiden Zetteln 2 Popcorn. Beim Abziehen fällt das Popcorn weg."]],
  dann: () => bewegung($("d1"), 3200, t => { // Zettel II kommt ein zweites Mal ins Bild und schiebt sich mit dem ersten zu einem doppelten zusammen
    const u = weich(t, 1500, 900), da = weich(t, 300, 700), s = $("d1");
    if (u === 1) { kinoBild({ b: [["popcorn", 2], ["wasser", 4]], sb: "18 €", titel: ["Zettel I", "2 mal Zettel II"] }); const r = el("rect", { x: 370, y: 10, width: ZW, height: zettelHoch(2) - 10, fill: "none", stroke: LILA, "stroke-width": 3 }); if (t < 3200) { s.append(r); blinkt(r, t, 2400 - 100); } }
    else { const { add } = kinoBild(), g = el("g"); zettel(e => (g.append(e), e), 370, 10, "Zettel II", KII, "9 €"); g.setAttribute("transform", `translate(${22 - 22 * u} ${(1 - da) * 330 + 26 * (1 - u)})`); add(g); }
  }, 50) });
const S2 = [{ n: "I", z: ["2x", "+ 5y", "20"] }, { n: "II", z: ["x", "+ 2y", "9"] }, { n: "2 · II", z: ["2x", "+ 4y", "18"] }, { strich: true }, { n: "I − 2 · II", z: ["", "y", "2"] }];
system($("h2"), S2); for (const i of [0, 2]) $("h2").append(linie([294, 17 + (i + .5) * ZH + 14], [358, 17 + (i + .5) * ZH - 14], { stroke: "var(--text)", "stroke-width": 4 }));
$("heft-2").innerHTML = heftSchritte([
  ["Gib den Gleichungen Nummern.", `${nr("I")}2x + 5y = 20<br>${nr("II")}x + 2y = 9`],
  ["In I steht 2x, in II nur x. Nimm darum die ganze Gleichung II mal 2: das x, das 2y und die 9. Du darfst das, weil auf beiden Seiten der Gleichung dasselbe passiert.", `${nr("II")}x + 2y = 9${um("· 2")}<br>${nr("")}2x + 4y = 18`],
  ["Zieh die neue Gleichung von I ab. 2x fällt weg. 5y − 4y ist y, und 20 − 18 ist 2.", "y = 2"],
  ["Setz 2 für y in II ein.", `x + 2 · 2 = 9<br>x + 4 = 9${um("− 4")}`],
  ["Auch x steht allein.", "x = 5"],
  ["Probe in beiden Gleichungen, mit x = 5 und y = 2.", `${nr("I")}2 · 5 + 5 · 2 = 20 ✓<br>${nr("II")}5 + 2 · 2 = 9 ✓`],
  ["Antwortsatz.", `<span style="white-space:normal">Ein Popcorn kostet 5 €, ein Wasser 2 €.</span>`]]);

const dopp = st => [{ n: "I", z: ["3x", "+ 4y", "17"] }, { n: "II", z: ["x", "+ 2y", "7"] }, { n: "2 · II", z: st ? ["2x", "+ 4y", st > 1 ? "14" : "?"] : ["?", "?", "?"] }, { strich: true }, { n: "I − 2 · II", z: st > 2 ? ["x", "", "3"] : ["?", "", "?"] }, { ende: [st > 2 ? 3 : "?", st > 3 ? 2 : "?"] }];
alsBild("d3", dopp(0));
nacheinander($("a-dopp"), [
  { frage: "Nimm Gleichung II mal 2, damit auch dort 4y steht. Wie viele x stehen dann in der neuen Gleichung?", einheit: "x", wert: 2, ok: "Alles wird verdoppelt, auch das x. Links steht jetzt 2x + 4y.", nach: () => alsBild("d3", dopp(1)),
    fehler: [{ wert: 1, text: "In II steht jetzt ein x. Du nimmst aber die ganze Gleichung mal 2, nicht nur das y." }, { wert: 6, text: "Du hast Gleichung I verdoppelt. Gefragt ist Gleichung II." }, { wert: 3, text: "3 x stehen in Gleichung I. Gefragt ist Gleichung II mal 2." }, { wert: 4, text: "4 ist die Zahl vor dem y. Gefragt ist die Zahl vor dem x." }], sonst: "In II steht ein x. Du nimmst alles mal 2.", hilfen: ["In Gleichung II steht x, das ist ein x.", "Ein x mal 2 sind 2 x."] },
  { frage: "Welche Zahl steht dann rechts?", wert: 14, auch: 3, ok: "Auch rechts mal 2: 2 · 7 = 14. Die neue Gleichung heißt 2x + 4y = 14.", nach: () => alsBild("d3", dopp(2)),
    fehler: [{ wert: 7, text: "Du hast nur links verdoppelt. Dann stimmt die Gleichung nicht mehr. Rechts muss dasselbe passieren." }, { wert: 9, text: "Du hast 7 + 2 gerechnet. Verdoppeln heißt mal 2." }, { wert: 34, text: "Du hast Gleichung I verdoppelt. Gefragt ist Gleichung II." }], sonst: "Links wird alles verdoppelt. Tu rechts dasselbe.", hilfen: ["Verdoppeln heißt mal 2. Rechts in II steht 7.", "2 · 7 = 14."] },
  { frage: "Jetzt zieh diese neue Gleichung von I ab. Wie groß ist x?", wert: 3, ok: "3x − 2x = x, 4y fällt weg, 17 − 14 = 3. Also x = 3.", nach: () => verrechnen($("d3"), dopp(3), 0, 2, 1, 4),
    fehler: [{ wert: 31, text: "Du hast zusammengezählt. Dann fällt y nicht weg." }, { wert: 6.2, text: "Du hast zusammengezählt. Dann fällt y nicht weg." }, { wert: 10, text: "Du hast 17 − 7 gerechnet. Zieh die verdoppelte Gleichung ab, rechts steht dort 14." }, { wert: 2, text: "2 ist die andere Zahl. Prüf in II: Welche Zahl ist x, welche y?" }], sonst: "Links minus links, rechts minus rechts.", hilfen: ["Links: 3x − 2x = x, und 4y − 4y = 0.", "Rechts: 17 − 14 = 3."] },
  { frage: "Wie groß ist y?", wert: 2, ok: "Setz 3 für x in II ein: 3 + 2y = 7, also 2y = 4 und y = 2. Probe in I: 3 · 3 + 4 · 2 = 17 ✓. Probe in II: 3 + 2 · 2 = 7 ✓.", nach: () => fertigBild($("d3"), () => alsBild("d3", dopp(4))),
    fehler: [{ wert: 4, text: "2y = 4 stimmt. Es fehlt noch das Teilen." }, { wert: 5, text: "Du hast 3 dazugezählt und dann geteilt. Nimm die 3 auf beiden Seiten weg." }, { wert: 10, text: "Du hast 3 dazugezählt. Nimm sie auf beiden Seiten weg." }, { wert: 1, text: "Du hast noch einmal zu viel geteilt. 2y = 4, also y = 4 : 2." }], sonst: "Setz 3 für x in Gleichung II ein.", hilfen: ["Setz 3 für x in II ein: 3 + 2y = 7.", "Auf beiden Seiten 3 weg: 2y = 4.", "4 : 2 = 2."] }]);

/* ---------- 5 Einsetzen ---------- */
/* Eine Erwachsenenkarte ist doppelt so breit wie eine Kinderkarte. u: Sie teilt sich in zwei Kinderkarten. */
function karten(u = 0, preis = "") {
  const svg = $("t1"), add = leer(svg, 300), W = 122, karte = (x, w, t, f, r) => { add(el("path", { d: `M${x} 40H${x + w}V84a12 12 0 0 0 0 24V152H${x}V108a12 12 0 0 0 0 -24Z`, fill: f, stroke: "#24221f", "stroke-width": 3 })); const e = gross([x + w / 2, preis ? 78 : 96], t, "", "middle", w > 200 ? 34 : 33); e.style.cssText += ";fill:#24221f;stroke:none"; add(e); if (preis) { const p = gross([x + w / 2, 120], preis, "", "middle", 34); p.style.cssText += ";fill:#24221f;stroke:none"; add(p); } };
  for (let i = 0; i < 3; i++) karte(16 + i * (W + 14), W, "Kind", "#bfe5c4");
  const X = 16 + 3 * (W + 14); if (u === 0) karte(X, 2 * W + 14, "Erwachsener", "#ffd28a"); else { karte(X, W, "Kind", "#bfe5c4"); karte(X + W + 14 * u, W, "Kind", "#bfe5c4"); }
  add(el("path", { d: "M16 176v14H690v-14", fill: "none", stroke: "var(--text)", "stroke-width": 4 })); add(gross([353, 224], "zusammen 30 €", "t-gross", "middle", 42)); add(gross([353, 272], u < 1 ? "= ? Kinderkarten" : `= 5 Kinderkarten, jede ${preis || "? €"}`, "", "middle", 36));
  svg.setAttribute("aria-label", u ? `5 Kinderkarten kosten zusammen 30 Euro.${preis ? " Jede kostet 6 Euro." : ""}` : "3 Kinderkarten und 1 Erwachsenenkarte kosten zusammen 30 Euro. Gesucht ist, wie viele Kinderkarten genauso viel kosten.");
}
karten();
nacheinander($("a-karten"), [
  { frage: "Tausch die Erwachsenenkarte gegen Kinderkarten, die zusammen gleich viel kosten. Wie viele Kinderkarten sind es dann insgesamt?", einheit: "Karten", wert: 5, ok: "Für die Erwachsenenkarte bekommst du 2 Kinderkarten. 3 + 2 = 5 Kinderkarten kosten genauso 30 €.", nach: () => bewegung($("t1"), 1900, t => karten(weich(t, 700, 900))),
    fehler: [{ wert: 6, text: "6 € kostet eine Kinderkarte, das kommt gleich. Hier zählst du erst die Karten: 3 Karten und noch 2 dazu." }, { wert: 4, text: "Du hast die Erwachsenenkarte gegen eine einzige Kinderkarte getauscht. Sie kostet aber doppelt so viel." }, { wert: 2, text: "2 Kinderkarten bekommst du für die Erwachsenenkarte. Dazu kommen die 3, die schon da sind." }], sonst: "Wie viele Kinderkarten sind so teuer wie eine Erwachsenenkarte?", hilfen: ["Eine Erwachsenenkarte kostet so viel wie 2 Kinderkarten.", "3 Kinderkarten hast du schon: 3 + 2 = 5."] },
  { frage: "Was kostet eine Kinderkarte?", einheit: "€", wert: 6, ok: "30 : 5 = 6. Eine Erwachsenenkarte kostet doppelt so viel: 12 €. Probe: 3 · 6 + 12 = 30.", nach: () => fertigBild($("t1"), () => karten(1, "6 €")),
    fehler: [{ wert: 7.5, text: "Du hast durch 4 geteilt. Nach dem Tauschen sind es aber 5 Kinderkarten." }, { wert: 10, text: "Du hast durch 3 geteilt. Nach dem Tauschen sind es aber 5 Kinderkarten." }, { wert: 12, text: "12 € kostet eine Erwachsenenkarte. Gesucht ist die Kinderkarte." }, { wert: 25, text: "Du hast abgezogen. Die 30 € verteilen sich aber auf 5 gleiche Karten." }], sonst: "5 gleiche Karten kosten zusammen 30 €.", hilfen: ["5 gleiche Karten kosten 30 €. Verteil das Geld auf die Karten.", "30 : 5 = 6."] }]);

/* Bild fürs Einsetzen: x + b steht im Kasten und gehört an die Stelle von y */
function einsetzBild(id, { I, II, III, ende }) {
  const svg = $(id), T = system(svg, [{ n: "I", text: I }, { n: "II", text: II }, { n: "I in II", text: III, px: III.length > 16 ? 40 : 44, ab: 230 }, ...(ende ? [{ ende }] : [])]);
  svg.setAttribute("aria-label", `I: ${I}. II: ${II}. I in II eingesetzt: ${III}.`.replaceAll("?", "gesucht")); return T;
}
einsetzBild("h3", { I: "y = x + 1", II: "3x + 2y = 17", III: "3x + 2 · (x + 1) = 17" });
$("heft-3").innerHTML = heftSchritte([
  ["Gib den Gleichungen Nummern. Gleichung I sagt schon, was y ist.", `${nr("I")}y = x + 1<br>${nr("II")}3x + 2y = 17`],
  ["y und x + 1 sind dieselbe Zahl. Darum darfst du in II statt y auch x + 1 schreiben. Setz eine Klammer, denn die 2 vor dem y gilt für das x und für die 1.", "3x + 2 · (x + 1) = 17"],
  ["Löse die Klammer auf: 2 · x = 2x und 2 · 1 = 2.", "3x + 2x + 2 = 17"],
  ["Zähl die x zusammen.", `5x + 2 = 17${um("− 2")}`],
  ["Nimm auf beiden Seiten 2 weg.", `5x = 15${um(": 5")}`],
  ["Teile beide Seiten durch 5. x steht allein.", "x = 3"],
  ["Setz 3 für x in I ein. Dort steht y schon allein.", "y = 3 + 1 = 4"],
  ["Probe in beiden Gleichungen, mit x = 3 und y = 4.", `${nr("I")}4 = 3 + 1 ✓<br>${nr("II")}3 · 3 + 2 · 4 = 17 ✓`]]);
const einB = st => einsetzBild("t3", { I: "y = x + 4", II: "2x + 3y = 22", III: st ? "5x + 12 = 22" : "2x + 3 · (?) = 22", ende: [st > 1 ? 2 : "?", st > 2 ? 6 : "?"] });
einB(0);
nacheinander($("a-ein"), [
  { frage: "Setz in II x + 4 für y ein und löse die Klammer auf. Wie viele x stehen dann links insgesamt?", einheit: "x", wert: 5, ok: "2x + 3 · (x + 4) = 2x + 3x + 12. Zusammen 5x + 12. Also 5x + 12 = 22.", nach: () => bewegung($("t3"), 3600, t => { // x + 4 fliegt aus I in die Klammer, danach steht die zusammengefasste Zeile da
      if (t > 2300) return void einB(1)[2][0].setAttribute("opacity", weich(t, 2300, 500));
      const T = einsetzBild("t3", { I: "y = x + 4", II: "2x + 3y = 22", III: "2x + 3 · (x + 4) = 22", ende: ["?", "?"] }), z = T[2][0], von = T[0][0].getStartPositionOfChar(4).x, i = z.textContent.indexOf("(") + 1, neu = bunt([z.getStartPositionOfChar(i).x, +z.getAttribute("y")], "x + 4", 40);
      let n = 0; for (const e of z.children) { if (n >= i && n < i + 5) e.setAttribute("visibility", "hidden"); n += e.textContent.length; } $("t3").append(neu); nameFliegt(neu, t, 200, [von, 17 + ZH / 2]); }, 22),
    fehler: [{ wert: 2, text: "2x stand schon da. Aus 3 · (x + 4) kommen noch 3x dazu." }, { wert: 3, text: "2x + x wären 3x. Vor der Klammer steht aber noch eine 3: Es sind 3 mal x." }, { wert: 6, text: "Du hast 2 mal 3 gerechnet. Zwischen 2x und 3 · (x + 4) steht aber plus." }], sonst: "Schreib auf: 2x + 3 · (x + 4). Löse die Klammer auf.", hilfen: ["2x + 3 · (x + 4): Die 3 gilt für das x und für die 4.", "Das ist 2x + 3x + 12.", "2x + 3x = 5x, also sind es 5 x."] },
  { frage: "Jetzt gilt 5x + 12 = 22. Wie groß ist x?", wert: 2, ok: "Auf beiden Seiten 12 weg: 5x = 10. Beide Seiten durch 5: x = 2.", nach: () => einB(2),
    fehler: [{ wert: 10, text: "5x = 10 stimmt. Es fehlt noch das Teilen." }, { wert: 6.8, text: "Du hast 12 dazugezählt. Nimm sie auf beiden Seiten weg." }, { wert: 4.4, text: "Du hast 22 durch 5 geteilt. Nimm zuerst die 12 weg." }, { wert: 3.6, text: "Du hast 4 statt 12 abgezogen. Die 3 vor der Klammer gilt auch für die 4." }], sonst: "Bring zuerst die 12 weg, auf beiden Seiten.", hilfen: ["Auf beiden Seiten 12 weg: 5x = 10.", "10 : 5 = 2."] },
  { frage: "Wie groß ist y?", wert: 6, ok: "Gleichung I sagt: y = x + 4 = 2 + 4 = 6. Probe in I: 6 = 2 + 4 ✓. Probe in II: 2 · 2 + 3 · 6 = 22 ✓.", nach: () => fertigBild($("t3"), () => einB(3)),
    fehler: [{ wert: -2, text: "Du hast 4 abgezogen. In I steht aber x + 4." }, { wert: 2, text: "2 ist x. Setz es in Gleichung I ein." }, { wert: 18, text: "18 ist 3y. Gesucht ist ein y." }, { wert: 8, text: "Du hast malgenommen. In I steht aber x + 4." }], sonst: "Setz 2 für x in Gleichung I ein.", hilfen: ["Gleichung I sagt: y = x + 4.", "2 + 4 = 6."] }]);

/* ---------- 6 Zwei Geraden ---------- */
const RAD = { xn: "Stunden", yn: "Preis in €", geraden: [{ m: 1, t: 5, farbe: BLAU, name: ["I", .5, -18, -26] }, { m: 2, t: 2, farbe: GRUEN, name: ["II", .5, 22, 26] }] };
const PUNKTE = [["A", 1, 6, 0, -28], ["B", 3, 8, 0, -30], ["C", 2, 6, 30, 16], ["D", 4, 7, 26, 18]];
const punkteBild = n => { graf($("g1"), { ...RAD, nach: (add, P) => PUNKTE.slice(0, n).forEach(([n, x, y, dx, dy]) => { const p = P(x, y); add(el("circle", { cx: p[0], cy: p[1], r: 12, fill: "var(--text)" })); add(gross([p[0] + dx, p[1] + dy], n, "", "middle", 36)); }) });
  $("g1").setAttribute("aria-label", "Koordinatensystem mit zwei Geraden. I: y = x + 5, II: y = 2x + 2. Markiert: " + PUNKTE.slice(0, n).map(p => `${p[0]} (${p[1]}|${p[2]})`).join(", ") + "."); };
punkteBild(1);
nacheinander($("a-punkt"), [
  { frage: "Punkt A ist (1|6). Setz x = 1 und y = 6 in beide Gleichungen ein. Welche stimmt?", ok: "I: 1 + 5 = 6 stimmt. II: 2 · 1 + 2 = 4, nicht 6. A liegt auf Gerade I. Darum stimmt nur Gleichung I.", nach: () => punkteBild(4),
    antworten: [["Beide", "Rechne II nach: 2 · 1 + 2. Kommt 6 heraus?"], ["Nur Gleichung I", null], ["Nur Gleichung II", "Rechne nach: Was ist 1 + 5? Und was ist 2 · 1 + 2?"]] },
  { frage: "Bei welchem Punkt stimmen beide Gleichungen?", ok: "I: 3 + 5 = 8. II: 2 · 3 + 2 = 8. B liegt auf beiden Geraden, darum stimmen beide. So ein Punkt heißt Schnittpunkt. Nach 3 Stunden kosten beide Läden 8 €.",
    antworten: [["Punkt B (3|8)", null], ["Punkt C (2|6)", "II stimmt: 2 · 2 + 2 = 6. Aber I stimmt nicht: 2 + 5 = 7, nicht 6. C liegt nur auf Gerade II."], ["Punkt D (4|7)", "4 + 5 = 9 und 2 · 4 + 2 = 10. Keine der beiden Gleichungen stimmt. D liegt auf keiner der Geraden."]],
    nach: () => bewegung($("g1"), 4000, t => graf($("g1"), { ...RAD, nach: (add, P) => { // Auf jeder Geraden läuft ein Punkt los. Beide kommen im Schnittpunkt an.
    const x = 3 * weich(t, 400, 1900), fertig = x >= 3, c = [[x, x + 5, BLAU], [x, 2 * x + 2, GRUEN]].map(([a, b, f]) => el("circle", { cx: P(a, b)[0], cy: P(a, b)[1], r: 14, fill: f }));
    if (!fertig) return c.forEach(add); const k = el("circle", { cx: P(3, 8)[0], cy: P(3, 8)[1], r: 14, fill: "var(--text)" }), e = gross([P(3, 0)[0] + 24, P(0, 7.35)[1]], "Schnittpunkt", "", "start", 34), z = gross([P(3, 0)[0] + 24, P(0, 6.55)[1]], "(3|8)", "", "start", 34); for (const q of [k, e, z]) add(q); nameFliegt(e, t, 2300, [560, 400], [k]); nameFliegt(z, t, 2300, [560, 440]);
  } }), 93) }]);
graf($("g2"), { ...RAD, marke: [3, 8], nach: (add, P) => add(gross([P(3, 0)[0] + 26, P(0, 7.35)[1]], "(3|8)", "", "start", 36)) });
$("heft-4").innerHTML = heftSchritte([
  ["Gib den Gleichungen Nummern.", `${nr("I")}y = x + 5<br>${nr("II")}y = 2x + 2`],
  ["Im Schnittpunkt ist y bei beiden Geraden dieselbe Zahl. Darum sind dort auch x + 5 und 2x + 2 gleich viel. Du darfst sie gleichsetzen.", `x + 5 = 2x + 2${um("− x")}`],
  ["x soll nur noch auf einer Seite der Gleichung stehen. Darum auf beiden Seiten x weg.", `5 = x + 2${um("− 2")}`],
  ["Auf beiden Seiten 2 weg. x steht allein.", "3 = x"],
  ["Setz 3 für x in I ein.", "y = 3 + 5 = 8"],
  ["Probe in beiden Gleichungen, mit x = 3 und y = 8.", `${nr("I")}3 + 5 = 8 ✓<br>${nr("II")}2 · 3 + 2 = 8 ✓`],
  ["Schreib den Schnittpunkt auf, zuerst x, dann y.", "(3|8)"]]);
const PAR = { geraden: [{ m: 2, t: 4, farbe: BLAU, name: ["I", 2, -34, -6] }, { m: 2, t: 1, farbe: GRUEN, name: ["II", 3.4, 40, 10] }] };
graf($("g3"), PAR); $("g3").setAttribute("aria-label", "Koordinatensystem mit zwei Geraden: y = 2x + 4 und y = 2x + 1.");
auswahl($("a-parallel"), { frage: "Treffen sich die Geraden? Wenn ja, wo?", antworten: [
  ["Ja, weiter oben, außerhalb vom Bild", false, "Vergleich die Steigungen: Beide gehen bei 1 nach rechts genau 2 nach oben. Kommen sie sich dann näher?"],
  ["Nein, nirgends", true, "Beide haben die Steigung 2, also bleibt der Abstand immer 3. Beim Gleichsetzen siehst du es auch: Aus 2x + 4 = 2x + 1 wird 4 = 1, wenn du auf beiden Seiten 2x wegnimmst. Das stimmt nie. Es gibt keine Lösung."],
  ["Ja, bei x = 0", false, "Bei x = 0 ist die eine Gerade bei 4 und die andere bei 1. Dort treffen sie sich nicht."]],
  dann: () => { bewegung($("g3"), 3000, t => graf($("g3"), { ...PAR, nach: (add, P) => { const x = 2.8 * weich(t, 400, 2300), p = P(x, 2 * x + 1), q = P(x, 2 * x + 4); add(linie(p, q, { stroke: LILA, "stroke-width": 7 })); add(gross([p[0] + 16, (p[1] + q[1]) / 2], "3", "t-z", "start", 38)); } }), 93); $("parallel-mehr").hidden = false; } });

/* ---------- 7 Im Alltag ---------- */
function festBild(id, x, y) {
  const add = leer($(id), 356), z = [["Schülerkarte", "2 €", x, "t-z"], ["Erwachsenenkarte", "5 €", y, "t-klein"]];
  add(el("rect", { x: 12, y: 10, width: 696, height: 336, rx: 10, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3 })); add(gross([30, 40], "Karte", "", "start", 32)); add(gross([470, 40], "Preis", "", "end", 32)); add(gross([690, 40], "Anzahl", "", "end", 32)); add(linie([30, 66], [690, 66], { stroke: "var(--linie)", "stroke-width": 3 }));
  z.forEach(([t, p, n, f], i) => { const yy = 104 + i * 62; add(gross([30, yy], t, "", "start", 37)); add(gross([470, yy], p, "t-gross", "end", 38)); add(gross([690, yy], n, f, "end", 42)); });
  add(linie([30, 204], [690, 204], { stroke: "var(--text)", "stroke-width": 3 })); [["alle Karten", "40"], ["Geld in der Kasse", "110 €"]].forEach(([a, b], i) => { add(gross([30, 242 + i * 62], a, "", "start", 37)); add(gross([690, 242 + i * 62], b, "t-gross", "end", 40)); });
  $(id).setAttribute("aria-label", `Schülerkarte 2 Euro, Anzahl ${x}. Erwachsenenkarte 5 Euro, Anzahl ${y}. Alle Karten: 40. Geld in der Kasse: 110 Euro.`);
}
festBild("a1", "x", "y"); festBild("a2", "x = ?", "y = ?");
auswahl($("a-text"), { frage: "Welche zwei Gleichungen passen?", antworten: [
  ["x + y = 110 und 2x + 5y = 40", false, "x + y zählt Karten, nicht Euro. Wie viele Karten sind es?"],
  ["x + y = 40 und 5x + 2y = 110", false, "Die erste stimmt. In der zweiten zahlen die Schüler aber 5 € und die Erwachsenen 2 €. Es ist andersherum."],
  ["x + y = 40 und 2x + 5y = 110", true, "Die erste Gleichung zählt die Karten. Die zweite zählt das Geld: 2 € für jede Schülerkarte und 5 € für jede Erwachsenenkarte."],
  ["x + y = 40 und 7 · (x + y) = 110", false, "Dann würde jede Karte 7 € kosten. Jede Karte hat aber nur einen Preis: 2 € oder 5 €."]] });
$("a-fest").insertAdjacentHTML("beforebegin", `<p class="kern">${nr("I")}<span class="nowrap">x + y = 40</span><br>${nr("II")}<span class="nowrap">2x + 5y = 110</span></p>`);
nacheinander($("a-fest"), [
  { frage: "x soll beim Abziehen wegfallen. Welche Gleichung nimmst du mal 2?", ok: "In II steht 2x, in I nur x. Gleichung I mal 2 heißt: 2x + 2y = 80. Jetzt steht in beiden 2x.",
    antworten: [["Gleichung I", null], ["Gleichung II", "Dann stehen dort 4x, in I aber nur ein x. So fällt x nicht weg."], ["Beide", "Dann stehen in I 2x und in II 4x. Das ist immer noch nicht gleich viel."]] },
  { frage: "Zieh die neue Gleichung 2x + 2y = 80 von II ab. Wie viele Erwachsenenkarten waren es?", einheit: "Karten", wert: 10, ok: "5y − 2y = 3y und 110 − 80 = 30. Also 3y = 30 und y = 10.", nach: () => festBild("a2", "x = ?", 10),
    fehler: [{ wert: 30, text: "30 passt zu 3y = 30, und 30 Schülerkarten sind es auch. Gefragt sind aber die Erwachsenenkarten." }, { wert: 70, text: "Du hast 110 − 40 gerechnet, ohne I vorher zu verdoppeln. Dann bleibt noch x übrig. Zieh die verdoppelte Gleichung ab." }, { wert: 17.5, text: "Du hast 70 durch 4 geteilt. Bei II − I bleibt aber auch ein x übrig. Zieh die verdoppelte Gleichung ab." }, { wert: 23.33, tol: .05, text: "Du hast 40 statt 80 abgezogen." }, { wert: 22, text: "Du hast 110 durch 5 geteilt. In den 110 € steckt aber auch das Geld für die Schülerkarten." }],
    sonst: "Links minus links, rechts minus rechts. Was bleibt?", hilfen: ["Links: 2x fällt weg, 5y − 2y = 3y.", "Rechts: 110 − 80 = 30. Also 3y = 30.", "30 : 3 = 10."] },
  { frage: "Und wie viele Schülerkarten?", einheit: "Karten", wert: 30, ok: "Aus I: 40 − 10 = 30. Probe in I: 30 + 10 = 40 ✓. Probe in II: 2 · 30 + 5 · 10 = 110 ✓.", nach: () => fertigBild($("a2"), () => festBild("a2", 30, 10)),
    fehler: [{ wert: 50, text: "Du hast dazugezählt. Zusammen sind es aber 40 Karten." }, { wert: 100, text: "Du hast 110 − 10 gerechnet. 110 sind aber Euro, 10 sind Karten." }, { wert: 60, text: "60 € haben die Schüler gezahlt. Gefragt ist die Anzahl der Karten." }], sonst: "Zusammen sind es 40 Karten.", hilfen: ["Gleichung I: x + y = 40. Setz 10 für y ein.", "40 − 10 = 30."] }]);

/* ---------- 8 Üben ---------- */
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), mal = (a, s) => (a === 1 ? "" : a) + s, y2 = b => `${b < 0 ? "−" : "+"} ${mal(Math.abs(b), "y")}`;
const lin = (a, b, c) => `${mal(a, "x")} ${y2(b)} = ${c}`, probe = (a, b, x, y, c) => `${a === 1 ? "" : a + " · "}${x} ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b) + " · "}${y} = ${c}`;
const BEIDE = "Gesucht sind zwei Zahlen x und y. Beide Gleichungen gelten für dieselben zwei Zahlen.";
/* Letzter Schritt bei allen Wegen: die gefundene Zahl einsetzen. g = [a, b, c] Gleichung zum Einsetzen, h = die andere, für die Probe. */
function zweite(was, x, y, g, name, h, hname) {
  const [a, b, c] = g, k = was === "y" ? b : a, bek = was === "y" ? a * x : b * y, l = was === "y" ? y : x, da = was === "y" ? x : y, wer = was === "y" ? "x" : "y", K = Math.abs(k), rest = Math.abs(c - bek);
  const ein = was === "y" ? `${a === 1 ? "" : a + " · "}${x} ${y2(b)} = ${c}` : `${mal(a, "x")} ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b) + " · "}${y} = ${c}`;
  return { frage: `Wie groß ist ${was}?`, wert: l, ok: `${da} für ${wer} in ${name} einsetzen: ${ein}, also ${was} = ${l}. Probe in ${name}: ${probe(a, b, x, y, c)} ✓. Probe in ${hname}: ${probe(...h.slice(0, 2), x, y, h[2])} ✓.`,
    fehler: [{ wert: da, text: `${da} ist ${wer}. Setz es in eine der Gleichungen ein.` }, ...(K > 1 ? [{ wert: rest, text: `${mal(K, was)} = ${rest} stimmt. Es fehlt noch das Teilen.` }] : []), { wert: Math.abs(c + bek) / K, text: "Prüf plus und minus beim Umformen. Setz deine Zahl zur Probe ein." }, { wert: -l, text: "Nur das Vorzeichen stimmt nicht. Setz deine Zahl zur Probe ein." }],
    sonst: `Setz ${da} für ${wer} in Gleichung ${name} ein.`, hilfen: [`Setz ${da} für ${wer} in ${name} ein: ${ein}.`, ...(K > 1 || k < 0 ? [`Dann ist ${mal(K, was)} = ${rest}.`] : []), `Also ${was} = ${l}.`] };
}
const S7 = z => fertigBild($("s7"), () => alsBild("s7", z));
const ARTEN = {
  ab(g) { // gleich viele y, abziehen
    const a2 = zf(1, 3), a1 = a2 + zf(2, 3), b = zf(1, 3), x = zf(2, 6), y = zf(1, 6), c1 = a1 * x + b * y, c2 = a2 * x + b * y, d = a1 - a2, r = c1 - c2;
    const bild = st => [{ n: "I", z: [mal(a1, "x"), y2(b), String(c1)] }, { n: "II", z: [mal(a2, "x"), y2(b), String(c2)] }, { strich: true }, { n: st || g ? "I − II" : "?", z: st ? [mal(d, "x"), "", String(r)] : ["?", "", "?"] }, { ende: [st > 1 ? x : "?", st > 2 ? y : "?"] }];
    const s1 = { frage: "Rechne I − II, dann fällt y weg. Welche Zahl steht rechts?", wert: r, auch: x, ok: `${c1} − ${c2} = ${r}, links ${mal(a1, "x")} − ${mal(a2, "x")} = ${mal(d, "x")}. Also ${mal(d, "x")} = ${r}.`, nach: () => verrechnen($("s7"), bild(1), 0, 1, 1, 3), fehler: [{ wert: c1 + c2, text: "Du hast zusammengezählt. „I − II“ heißt: abziehen." }], sonst: "Rechts minus rechts.", hilfen: [`Rechts in I steht ${c1}, rechts in II steht ${c2}.`, `${c1} − ${c2} = ${r}.`] };
    const s2 = { frage: "Wie groß ist x?", wert: x, ok: `${g ? "" : `I − II: ${mal(d, "x")} = ${r}. `}${r} : ${d} = ${x}, also x = ${x}.`, nach: () => g ? S7(bild(2)) : verrechnen($("s7"), bild(2), 0, 1, 1, 3), fehler: [{ wert: r, text: `${mal(d, "x")} = ${r}. Es fehlt noch das Teilen.` }, { wert: r - d, text: `${mal(d, "x")} heißt ${d} mal x. Teile, statt abzuziehen.` }, { wert: (c1 + c2) / (a1 + a2), text: "Du hast zusammengezählt. Dann bleibt y übrig. Zieh ab." }], sonst: `y kommt in beiden Gleichungen gleich oft vor. Was hilft dann?`, hilfen: [...(g ? [] : [`${mal(b, "y")} steht in beiden. Rechne I − II.`, `Links ${mal(a1, "x")} − ${mal(a2, "x")} = ${mal(d, "x")}, rechts ${c1} − ${c2} = ${r}.`]), `Teile beide Seiten durch ${d}.`, `${r} : ${d} = ${x}.`] };
    return { ok: r !== x && x !== y, text: BEIDE, start: () => S7(bild(0)), liste: [...(g ? [s1] : []), s2, { ...zweite("y", x, y, [a2, b, c2], "II", [a1, b, c1], "I"), nach: () => S7(bild(3)) }] };
  },
  rueck() { // x und y bekannt, eine Zahl rechts fehlt
    const x = zf(2, 6), y = zf(1, 5), a1 = zf(1, 3), b1 = zf(1, 3), a2 = zf(2, 5), b2 = zf(2, 3) * (Math.random() < .4 ? -1 : 1), c1 = a1 * x + b1 * y, w = a2 * x + b2 * y, B = Math.abs(b2);
    const bild = q => [{ n: "I", z: [mal(a1, "x"), y2(b1), String(c1)] }, { n: "II", z: [mal(a2, "x"), y2(b2), q] }, { ende: [x, y] }];
    return { ok: w > 0 && x !== y && a2 !== b2, text: `Diesmal kennst du die Lösung schon: x = ${x} und y = ${y}. Dafür fehlt in Gleichung II die Zahl rechts.`, start: () => S7(bild("?")), liste: [{ frage: "Welche Zahl gehört in II an die Stelle vom Fragezeichen?", wert: w, ok: `${a2} · ${x} ${b2 < 0 ? "−" : "+"} ${B} · ${y} = ${a2 * x} ${b2 < 0 ? "−" : "+"} ${B * y} = ${w}.`, nach: () => S7(bild(String(w))),
      fehler: [{ wert: a2 * x - b2 * y, text: `Schau auf das Zeichen vor ${mal(B, "y")}.` }, { wert: a2 * y + b2 * x, text: "Du hast x und y vertauscht." }, { wert: a2 + x + b2 + y, text: `${mal(a2, "x")} heißt ${a2} mal x, nicht plus.` }, { wert: c1, text: "Das ist die Zahl aus Gleichung I. II hat andere Zahlen vor x und y." }, { wert: a2 * x, text: `Das ist nur ${mal(a2, "x")}. Der Teil mit y fehlt noch.` }], sonst: "Setz beide Zahlen in Gleichung II ein.", hilfen: [`Setz ein: ${a2} · ${x} ${b2 < 0 ? "−" : "+"} ${B} · ${y}.`, `Erst mal: ${a2 * x} ${b2 < 0 ? "−" : "+"} ${B * y}.`, `Das ergibt ${w}.`] }] };
  },
  ein(g) { // y = x + b einsetzen
    const b = zf(1, 4), a = zf(1, 4), k = zf(2, 3), x = zf(2, 5), y = x + b, d = a * x + k * y, n = a + k, r = k * b;
    const bild = st => einsetzBild("s7", { I: `y = x + ${b}`, II: `${lin(a, k, d)}`, III: st ? `${n}x + ${r} = ${d}` : `${mal(a, "x")} + ${k} · (?) = ${d}`, ende: [st > 1 ? x : "?", st > 2 ? y : "?"] });
    const s1 = { frage: `Setz in II x + ${b} für y ein und löse die Klammer auf. Wie viele x stehen dann links insgesamt?`, einheit: "x", wert: n, auch: x, ok: `${mal(a, "x")} + ${k} · (x + ${b}) = ${mal(a, "x")} + ${k}x + ${r}. Also ${n}x + ${r} = ${d}.`, nach: () => bild(1), fehler: [{ wert: a + 1, text: `Vor der Klammer steht ${k}. Es sind also ${k} mal x.` }, { wert: a * k, text: "Zwischen den x steht plus, nicht mal." }], sonst: `Schreib auf: ${mal(a, "x")} + ${k} · (x + ${b}).`, hilfen: [`${k} · (x + ${b}) = ${k}x + ${r}.`, `${mal(a, "x")} + ${k}x = ${n}x, also ${n} x.`] };
    const s2 = { frage: "Wie groß ist x?", wert: x, ok: `${g ? "" : `Eingesetzt: ${n}x + ${r} = ${d}. `}Auf beiden Seiten ${r} weg: ${n}x = ${d - r}. Also x = ${x}.`, nach: () => bild(2), fehler: [{ wert: d - r, text: `${n}x = ${d - r}. Es fehlt noch das Teilen.` }, { wert: (d - b) / n, text: `Die ${k} vor der Klammer gilt auch für die ${b}.` }, { wert: (d + r) / n, text: `Nimm ${r} auf beiden Seiten weg, statt dazuzuzählen.` }, { wert: d / n, text: `Du hast ${r} nicht weggenommen.` }, { wert: (d - r) / (a + 1), text: `Die ${k} vor der Klammer gilt auch für das x.` }], sonst: `y und x + ${b} sind dieselbe Zahl. Setz x + ${b} in II ein.`, hilfen: [...(g ? [] : [`Setz ein: ${mal(a, "x")} + ${k} · (x + ${b}) = ${d}.`, `Klammer auflösen und zusammenzählen: ${n}x + ${r} = ${d}.`]), `Auf beiden Seiten ${r} weg: ${n}x = ${d - r}.`, `${d - r} : ${n} = ${x}.`] };
    return { ok: n !== x && r !== n && d - r !== d && a + 1 !== x && a * k !== x, text: BEIDE, start: () => bild(0), liste: [...(g ? [s1] : []), s2, { frage: "Wie groß ist y?", wert: y, ok: `Aus I: y = ${x} + ${b} = ${y}. Probe in I: ${y} = ${x} + ${b} ✓. Probe in II: ${probe(a, k, x, y, d)} ✓.`, nach: () => bild(3), fehler: [{ wert: x - b, text: `In I steht x + ${b}, nicht minus.` }, { wert: x, text: `${x} ist x. Setz es in Gleichung I ein.` }], sonst: `Setz ${x} für x in Gleichung I ein.`, hilfen: [`Gleichung I sagt: y = x + ${b}.`, `${x} + ${b} = ${y}.`] }] };
  },
  dopp() { // II verdoppeln, dann y weg
    const b = zf(1, 3), a2 = zf(1, 2), a1 = 2 * a2 + zf(1, 3), x = zf(2, 6), y = zf(1, 5), c1 = a1 * x + 2 * b * y, c2 = a2 * x + b * y, d = a1 - 2 * a2, r = c1 - 2 * c2;
    const bild = st => [{ n: "I", z: [mal(a1, "x"), y2(2 * b), String(c1)] }, { n: "II", z: [mal(a2, "x"), y2(b), String(c2)] }, { n: "2 · II", z: st ? [mal(2 * a2, "x"), y2(2 * b), String(2 * c2)] : ["?", "?", "?"] }, { strich: true }, { n: "I − 2 · II", z: st > 1 ? [mal(d, "x"), "", String(r)] : ["?", "", "?"] }, { ende: [st > 1 ? x : "?", st > 2 ? y : "?"] }];
    return { ok: x !== y && 2 * c2 !== x, text: BEIDE, start: () => S7(bild(0)), liste: [
      { frage: "Nimm Gleichung II mal 2. Welche Zahl steht dann rechts?", wert: 2 * c2, auch: x, ok: `2 · ${c2} = ${2 * c2}. Also ${lin(2 * a2, 2 * b, 2 * c2)}.`, nach: () => S7(bild(1)), fehler: [{ wert: c2, text: "Rechts musst du auch verdoppeln, sonst stimmt die Gleichung nicht mehr." }, { wert: c2 + 2, text: "Verdoppeln heißt mal 2, nicht plus 2." }, { wert: 2 * c1, text: "Du hast Gleichung I verdoppelt. Gefragt ist II." }], sonst: "Verdopple die rechte Seite von II.", hilfen: [`Rechts in II steht ${c2}.`, `2 · ${c2} = ${2 * c2}.`] },
      { frage: "Zieh die neue Gleichung von I ab. Wie groß ist x?", wert: x, ok: `${mal(d, "x")} = ${c1} − ${2 * c2} = ${r}, also x = ${x}.`, nach: () => verrechnen($("s7"), bild(2), 0, 2, 1, 4), fehler: [...(d > 1 ? [{ wert: r, text: `${mal(d, "x")} = ${r}. Es fehlt noch das Teilen.` }] : []), { wert: (c1 - c2) / d, text: "Zieh die verdoppelte Gleichung ab, nicht II selbst." }, { wert: (c1 + 2 * c2) / (a1 + 2 * a2), text: "Du hast zusammengezählt. Dann fällt y nicht weg." }], sonst: "Links minus links, rechts minus rechts.", hilfen: [`Links: ${mal(a1, "x")} − ${mal(2 * a2, "x")} = ${mal(d, "x")}. y fällt weg.`, `Rechts: ${c1} − ${2 * c2} = ${r}.`, `Also x = ${x}.`] },
      { ...zweite("y", x, y, [a2, b, c2], "II", [a1, 2 * b, c1], "I"), nach: () => S7(bild(3)) }] };
  },
  plus() { // + b y und − b y, addieren
    const b = zf(1, 3), a1 = zf(1, 3), a2 = zf(1, 3), x = zf(3, 7), y = zf(1, 4), c1 = a1 * x + b * y, c2 = a2 * x - b * y, n = a1 + a2, r = c1 + c2;
    const bild = st => [{ n: "I", z: [mal(a1, "x"), y2(b), String(c1)] }, { n: "II", z: [mal(a2, "x"), y2(-b), String(c2)] }, { strich: true }, { n: st ? "I + II" : "?", z: st ? [mal(n, "x"), "", String(r)] : ["?", "", "?"] }, { ende: [st ? x : "?", st > 1 ? y : "?"] }];
    return { ok: c2 > 0 && x !== y, text: BEIDE, start: () => S7(bild(0)), liste: [
      { frage: "Wie groß ist x?", wert: x, ok: `Einmal ${y2(b)}, einmal ${y2(-b)}: Bei I + II fällt y weg. ${mal(n, "x")} = ${r}, also x = ${x}.`, nach: () => verrechnen($("s7"), bild(1), 0, 1, 1, 3), fehler: [{ wert: r, text: `${mal(n, "x")} = ${r}. Es fehlt noch das Teilen.` }, { wert: c1 - c2, text: "Du hast abgezogen. Dann fällt y nicht weg, denn vor den y stehen verschiedene Vorzeichen." }, ...(a1 !== a2 ? [{ wert: (c1 - c2) / Math.abs(a1 - a2), text: "Du hast abgezogen. Dann fällt y nicht weg, denn vor den y stehen verschiedene Vorzeichen." }] : []), { wert: (c1 - c2) / n, text: "Links hast du addiert, rechts abgezogen. Tu auf beiden Seiten dasselbe." }], sonst: `Einmal steht ${y2(b)} da, einmal ${y2(-b)}. Was tust du, damit y wegfällt?`, hilfen: ["Vor den y stehen verschiedene Vorzeichen. Rechne I + II.", `Links: ${mal(a1, "x")} + ${mal(a2, "x")} = ${mal(n, "x")}. Rechts: ${c1} + ${c2} = ${r}.`, `${r} : ${n} = ${x}.`] },
      { ...zweite("y", x, y, [a1, b, c1], "I", [a2, -b, c2], "II"), nach: () => S7(bild(2)) }] };
  },
  minus() { // gleich viele x, in II steht − q y
    const a = zf(1, 4), p = zf(1, 4), q = zf(1, 3), x = zf(3, 7), y = zf(1, 5), c1 = a * x + p * y, c2 = a * x - q * y, n = p + q, r = c1 - c2;
    const bild = st => [{ n: "I", z: [mal(a, "x"), y2(p), String(c1)] }, { n: "II", z: [mal(a, "x"), y2(-q), String(c2)] }, { strich: true }, { n: st ? "I − II" : "?", z: st ? ["", mal(n, "y"), String(r)] : ["?", "?", "?"] }, { ende: [st > 1 ? x : "?", st ? y : "?"] }];
    return { ok: c2 > 0 && x !== y && p !== q, text: BEIDE, start: () => S7(bild(0)), liste: [
      { frage: "Fang mit y an. Wie groß ist y?", wert: y, ok: `I − II: ${mal(p, "y")} − (−${mal(q, "y")}) = ${mal(n, "y")} und ${c1} − ${c2} = ${r}. Also y = ${y}.`, nach: () => verrechnen($("s7"), bild(1), 0, 1, 0, 3), fehler: [{ wert: r / (p - q), text: `Du hast ${mal(p, "y")} − ${mal(q, "y")} gerechnet. In II steht aber ein Minus vor ${mal(q, "y")}. Beim Abziehen wird daraus plus.` }, { wert: r / (q - p), text: "Prüf das Vorzeichen: In II steht ein Minus. Beim Abziehen wird daraus plus." }, { wert: r, text: `${mal(n, "y")} = ${r}. Es fehlt noch das Teilen.` }, { wert: (c1 + c2) / n, text: `Rechts hast du addiert. Bei I − II ziehst du auch rechts ab.` }], sonst: `${mal(a, "x")} steht in beiden Gleichungen. Rechne I − II und achte auf das Minus in II.`, hilfen: [`${mal(a, "x")} steht in beiden. Rechne I − II.`, `${mal(p, "y")} − (−${mal(q, "y")}) = ${mal(p, "y")} + ${mal(q, "y")} = ${mal(n, "y")}. Rechts: ${c1} − ${c2} = ${r}.`, `${r} : ${n} = ${y}.`] },
      { ...zweite("x", x, y, [a, p, c1], "I", [a, -q, c2], "II"), nach: () => S7(bild(2)) }] };
  },
  gleich() { // Schnittpunkt durch Gleichsetzen, im Bild ohne Zahlen
    const m1 = zf(1, 2), m2 = m1 + zf(1, 2), x = zf(2, 5), t2 = zf(1, 4), t1 = t2 + (m2 - m1) * x, y = m1 * x + t1, d = m2 - m1, r = t1 - t2, A = `y = ${mal(m1, "x")} + ${t1}`, B = `y = ${mal(m2, "x")} + ${t2}`, xm = x * 1.6, ym = y * 1.25;
    const bild = st => { graf($("s7"), { xm, ym, zy: 380 / ym, stumm: true, geraden: [{ m: m1, t: t1, farbe: BLAU, name: ["I", x * .3, -6, -30] }, { m: m2, t: t2, farbe: GRUEN, name: ["II", x * .3, 26, 28] }], marke: [x, y, st ? String(x) : "?", st > 1 ? String(y) : "?"] }); $("s7").setAttribute("aria-label", `Zwei Geraden, ${A} und ${B}. Sie schneiden sich. x = ${st ? x : "gesucht"}, y = ${st > 1 ? y : "gesucht"}.`); };
    return { ok: x !== y && r !== x, text: `Wo schneiden sich die zwei Geraden? Rechne es aus.<br><strong class="t3 nowrap">I: ${A}</strong><br><strong class="tb nowrap">II: ${B}</strong>`, start: () => bild(0), liste: [
      { frage: "Wie groß ist x im Schnittpunkt?", wert: x, ok: `${mal(m1, "x")} + ${t1} = ${mal(m2, "x")} + ${t2}. Auf beiden Seiten ${mal(m1, "x")} und ${t2} weg: ${r} = ${mal(d, "x")}, also x = ${x}.`, nach: () => bild(1), fehler: [...(d > 1 ? [{ wert: r, text: `${mal(d, "x")} = ${r}. Es fehlt noch das Teilen.` }] : []), { wert: (t1 + t2) / d, text: "Du hast die Startwerte zusammengezählt. Nimm auf beiden Seiten dasselbe weg." }, { wert: r / (m1 + m2), text: `Du hast die x zusammengezählt. Nimm auf beiden Seiten ${mal(m1, "x")} weg.` }, { wert: y, text: "Das ist y. Gefragt ist zuerst x." }], sonst: "Im Schnittpunkt ist y bei beiden gleich. Setz die rechten Seiten gleich.", hilfen: [`Gleichsetzen: ${mal(m1, "x")} + ${t1} = ${mal(m2, "x")} + ${t2}.`, `Auf beiden Seiten ${mal(m1, "x")} weg: ${t1} = ${mal(d, "x")} + ${t2}.`, `Auf beiden Seiten ${t2} weg: ${r} = ${mal(d, "x")}.`, `Also x = ${x}.`] },
      { frage: "Und wie groß ist y?", wert: y, ok: `In I: y = ${m1 === 1 ? "" : m1 + " · "}${x} + ${t1} = ${y}. Probe in I: ${m1 === 1 ? "" : m1 + " · "}${x} + ${t1} = ${y} ✓. Probe in II: ${m2} · ${x} + ${t2} = ${y} ✓. Schnittpunkt: (${x}|${y}).`, nach: () => bild(2), fehler: [{ wert: x, text: `${x} ist x. Setz es in I oder II ein.` }, { wert: m1 * x, text: `Du hast + ${t1} vergessen.` }, { wert: m2 * x, text: `Du hast + ${t2} vergessen.` }], sonst: `Setz ${x} für x in I ein.`, hilfen: [`Setz ${x} für x in I ein: y = ${m1 === 1 ? "" : m1 + " · "}${x} + ${t1}.`, `Das ergibt ${y}.`] }] };
  }
};
/* Erst gemeinsam, wenn es PLAN gibt. Danach kommt jede Sorte einmal allein (sortenZiel in wiederholen.js). */
const PLAN = ["ab", "ein"], UEBEN = sortenZiel({ dopp: "Erst verdoppeln", ab: "Abziehen", gleich: "Schnittpunkt", ein: "Einsetzen" }), MOEGLICH = ["ab", "rueck", "ein", "dopp", "gleich", "plus", "minus"];
const zufall = s => (s.fehler || []).some(f => Math.abs(f.wert - s.wert) < 1e-6); // ein Denkfehler ergibt zufällig die richtige Zahl: neu auslosen
let zaehler = 0, fig = null;
function ueben() {
  const art = PLAN[zaehler] || UEBEN.naechste() || wuerfel(MOEGLICH.filter(a => a !== fig?.art)), gefuehrt = zaehler < 2, g = gefuehrt; zaehler++; $("ueb-neu").classList.remove("haupt");
  let a; do a = ARTEN[art](g); while (!a.ok || a.liste.some(zufall)); fig = { ...a, art, nr: 0 };
  fertigBild($("s7"), a.start); $("s7").closest(".rahmen").classList.remove("klebt"); $("ueb-gegeben").innerHTML = a.text;
  nacheinander($("a-ueben"), a.liste, { offen: true, weiter: i => { fig.nr = i; }, dann: hilfe => {
    UEBEN.erledigt(art, { gefuehrt });
  } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.liste[fig.nr].wert; // für tools/pruefen.mjs

/* ---------- 9 Erwisch ihn, Ende ---------- */
const falsch = st => [{ n: "I", z: ["3x", "+ 2y", "18"] }, { n: "II", z: ["3x", "− y", "9"] }, ...(st === null ? [] : [{ strich: true }, { n: "I − II", z: ["", st ? "3y" : "?", "9"] }, { ende: [st > 1 ? 4 : "?", st ? 3 : "?"] }])];
alsBild("f1", falsch(null));
erwisch([["Ich rechne I − II. Dann fällt 3x weg.", "Diese Zeile stimmt. 3x steht in beiden Gleichungen, und 3x − 3x = 0."], ["Rechts: 18 − 9 = 9.", "Diese Zeile stimmt. Rechts minus rechts ist 9."], ["Links bleibt bei I − II: y.", null], ["Also ist y = 9.", "y = 9 ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Links bleibt bei I − II: 2y − (−y) = 3y.", 4: "Es ist 3y = 9, also y = 3." }, tipp: "Schau genau auf die Vorzeichen in Gleichung II.", ok: "In Gleichung II steht − y. Beim Abziehen wird daraus plus: 2y − (−y) = 3y. Richtig ist also 3y = 9 und y = 3. Aus II folgt 3x − 3 = 9, also x = 4." });
$("zeilen").querySelectorAll("button")[2].addEventListener("click", () => { if (!$("f1").dataset.fertig) { $("f1").dataset.fertig = 1; verrechnen($("f1"), falsch(2), 0, 1, 0, 3); } });
const E = o => eisstand($("sz"), { limos: 2, bon: "? €", ...o });
E(); $("sz").setAttribute("aria-label", "Professor Daumen steht mit einem Eis vor einem Eisstand. Auf dem Preisschild steht: Eis 2 Euro, Limo 3 Euro. Auf der Theke stehen 2 Limos. Kassenzettel: 1 Eis, 2 Limos, gegeben 10 Euro, zurück: gesucht.");
async function nochEins() {
  const sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = false; }, liegt = { bon: "2 €", eis: 0, pfuetze: 1, kugel: [EIS_X - 4, BODEN - 2, 28, 10] };
  $("ende-titel").textContent = "Geschafft. Zwei Zahlen auf einmal."; $("ende-rest").hidden = false; $("sz").setAttribute("aria-label", "Das Eis von Professor Daumen ist auf den Boden gefallen. Er hat noch 2 Euro Rückgeld.");
  const ende = "„2 € zurück. Genau so viel kostet ein Eis!“";
  if (ruhig) { E(liegt); return sag(ende); }
  E({ bon: "2 €" }); $("sz").closest(".rahmen").classList.add("klebt"); await warte(1500); sag("„Danke! Darauf eine Verbeugung.“"); await warte(900);
  await verlauf(700, u => E({ bon: "2 €", prof: { w: -9 * weich(u, 0, 1) } }));
  await verlauf(480, u => E({ bon: "2 €", eis: 0, prof: { w: -9 }, kugel: [EIS_X - 40 + 36 * u, fall(u, EIS_Y), 24, 22] }));
  await verlauf(600, u => E({ ...liegt, prof: { w: -9 * (1 - u) } })); await warte(700); sag(ende);
}
aufgabe($("a-ende"), { frage: "Wie viel Euro bekommt er zurück?", einheit: "€", wert: 2, ok: "2 + 2 · 3 = 8, und 10 − 8 = 2. Er bekommt 2 € zurück.", dann: nochEins,
  fehler: [{ wert: 8, text: "8 € kostet alles zusammen. Er hat aber mit 10 € bezahlt." }, { wert: 5, text: "Du hast nur eine Limo gerechnet. Er kauft zwei." }, { wert: 3, text: "Du hast die Preise vertauscht: Ein Eis kostet 2 €, eine Limo 3 €." }],
  sonst: "Was kosten 1 Eis und 2 Limos zusammen?", hilfen: ["Ein Eis kostet 2 €. Zwei Limos kosten 2 · 3 = 6 €.", "Zusammen sind das 8 €.", "10 − 8 = 2."] });

/* Gleichungen brechen nicht mitten in der Zeile um */
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=]) (?=[\dxy?(])/g, "\u00a0$1\u00a0").replace(/(\d) (?=€|✓)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachAntwort("a-verdoppeln", { satz: "„Zweimal dasselbe kaufen. Das Popcorn für die Probe esse ich.“" });
nachHilfe("a-karten", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();

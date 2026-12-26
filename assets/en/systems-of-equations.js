/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const LILA = "var(--z)", ORA = "var(--klein)", BLAU = "var(--gross)", GRUEN = "var(--gut)";
const gross = (p, t, kl = "", anker = "middle", px = 36) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };
const leer = (svg, h, hell) => { svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); svg.classList.toggle("hell", !!hell); return e => (svg.append(e), e); };
const um = t => `<span class="um">| ${t}</span>`, nr = t => `<span class="nr">${t}</span>`;
const DING = {
  eis: '<path d="M-14 -6L0 34L14 -6Z" fill="#d9a05b" stroke="#7a4b20" stroke-width="2.5"/><path d="M-9 8L4 -6M-4 22L11 2M9 8L-4 -6" stroke="#7a4b20" stroke-width="1.5"/><circle cy="-15" r="17" fill="#f59ab5" stroke="#a83f63" stroke-width="2.5"/>',
  limo: '<path d="M2 -14L12 -36" stroke="#1d6b34" stroke-width="4"/><path d="M-16 -22H16L12 34H-12Z" fill="#ffffffb0" stroke="#5d6470" stroke-width="3"/><path d="M-14.4 -8H14.4L11 31H-11Z" fill="#f59a23"/><circle cx="-4" cy="8" r="2.5" fill="#fff"/><circle cx="5" cy="18" r="2.5" fill="#fff"/>',
  popcorn: '<g fill="#ffe08a" stroke="#a07a10" stroke-width="2"><circle cx="-11" cy="-14" r="8"/><circle cx="11" cy="-14" r="8"/><circle cx="0" cy="-22" r="9"/></g><path d="M-19 -10H19L13 34H-13Z" fill="#fff" stroke="#8c1d18" stroke-width="2.5"/><path d="M-12 -9h6l1 42h-5zM6 -9h6l-3 42h-5z" fill="#d6402b"/>',
  wasser: '<path d="M-5 -34H5V-22Q12 -16 12 -8V34H-12V-8Q-12 -16 -5 -22Z" fill="#bfe3f7" stroke="#1e5f8a" stroke-width="2.5"/><path d="M-6 -36H6" stroke="#1e5f8a" stroke-width="6"/><path d="M-11 0H11V16H-11Z" fill="#2f86bd"/>'
};
const ding = (art, x, y, s = 1) => { const g = el("g", { class: "ding", transform: `translate(${x} ${y}) scale(${s})` }); g.innerHTML = DING[art]; return g; };
const NAME = { eis: "Cone", limo: "Soda", popcorn: "Popcorn", wasser: "Water" };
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
    return [t[0], t[1], t[3], t[2]];
  });
}
function verrechnen(svg, nach, a, b, sp, r, h) {
  bewegung(svg, 3900, t => {
    const T = system(svg, nach, h), A = T[a][sp], B = T[b][sp], ya = +A.getAttribute("y"), yb = +B.getAttribute("y"), u = weich(t, 500, 900), m = (yb - ya) / 2;
    if (u < 1) { A.setAttribute("transform", `translate(0 ${m * u})`); B.setAttribute("transform", `translate(0 ${-m * u})`); if (u > .7) for (const e of [A, B]) e.setAttribute("opacity", 1 - (u - .7) / .3); }
    else for (const [e, y] of [[A, ya], [B, yb]]) { e.setAttribute("opacity", .35); const q = weich(t, 1400, 400), k = e.getBBox(); svg.append(linie([k.x - 4, y + 12], [k.x - 4 + (k.width + 8) * q, y + 12 - 24 * q], { stroke: "var(--text)", "stroke-width": 4 })); }
    let k = 0; for (const [i, e] of T[r].entries()) { if (!e.textContent) continue; const s = 1900 + (i === 3 ? 0 : 450 * k++); nameFliegt(e, t, s, [+e.getAttribute("x"), i === 3 ? +e.getAttribute("y") : (ya + yb) / 2]); }
    for (let i = r + 1; i < T.length; i++) for (const e of T[i]) if (e.tagName === "text") e.setAttribute("opacity", weich(t, 3300, 400));
  }, 22);
}
function fertigBild(svg, f) { laeufe.set(svg, (laeufe.get(svg) || 0) + 1); const r = svg.closest(".rahmen"); r.querySelector(".ecke")?.remove(); r.classList.add("klebt"); f(); }
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .06 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
function nacheinander(ziel, liste, { offen = false, dann, weiter } = {}) {
  ziel.replaceChildren(); const n = liste.length; let hilfe = false;
  const fertigBis = (d, i, bis) => {
    for (let k = i; k <= bis; k++) { liste[k].nach?.(); const p = document.createElement("p"); p.className = "war"; p.innerHTML = `<strong>${k > i ? "" : "Correct. "}</strong>${liste[k].ok}`; if (k === i) d.replaceChildren(p); else d.append(p); }
    if (bis === n - 1) { weiter?.(n); fertigMit(ziel.closest(".seite")); return dann?.(hilfe); }
    stell(bis + 1); ziel.lastChild.querySelector("input, .auswahl button").focus({ preventScroll: true }); inSicht(ziel.lastChild);
  };
  const stell = i => {
    weiter?.(i); const s = liste[i], d = document.createElement("div"), letzte = i === n - 1, frage = (n > 1 ? `Step ${i + 1} of ${n}: ` : "") + s.frage; d.id = `${ziel.id}-${i + 1}`; ziel.append(d);
    if (s.antworten) {
      d.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="auswahl"></div><div class="antwort" role="status"></div></div>`; const box = d.firstChild, aus = box.querySelector(".antwort");
      s.antworten.forEach(([t, rueck]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = () => {
        if (box.classList.contains("geloest")) return;
        if (rueck) { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${rueck}</p>`; return inSicht(aus); }
        if (!letzte) return fertigBis(d, i, i);
        aus.className = "antwort ok"; aus.innerHTML = `<p><strong>Correct.</strong> ${s.ok}</p>`; box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (!offen) geloest(ziel, aus); s.nach?.(); dann?.(hilfe); inSicht(aus);
      }; box.querySelector(".auswahl").append(b); });
      return;
    }
    const spaeter = liste.slice(i + 1).findIndex(q => q.wert !== undefined && q.wert === s.auch);
    aufgabe(d, { tol: .004, einheit: "", ...s, frage, auch: spaeter < 0 ? s.wert : s.auch, fehler: sauber(s.fehler, s.wert), offen: !letzte || offen,
      dann: (v, stufe) => {
        const w = liesEn(d.querySelector("input").value), sprung = spaeter >= 0 && w === s.auch && w !== s.wert; hilfe ||= stufe >= s.hilfen.length;
        if (letzte) { s.nach?.(); return dann?.(hilfe); }
        fertigBis(d, i, sprung ? i + 1 + spaeter : i);
      } });
    if (!s.einheit) d.querySelector("input").setAttribute("aria-label", "Your answer");
  };
  stell(0);
}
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
const BODEN = 440, PF = 1.5;
function kleinerZettel(add, x, y, titel, zeilen, w = 196, s = 1) {
  const h = 46 + zeilen.length * 36, g = el("g", { transform: `translate(${x} ${y}) scale(${s})` }); g.append(el("rect", { width: w, height: h, rx: 4, fill: "#fff", stroke: "#625d55", "stroke-width": 3 }));
  g.append(gross([w / 2, 22], titel, "", "middle", 28)); zeilen.forEach(([a, b], i) => { g.append(gross([12, 58 + i * 36], a, "", "start", 28)); if (b) g.append(gross([w - 12, 58 + i * 36], b, "t-gross", "end", 28)); }); add(g);
}
function eisstand(svg, { prof = {}, eis = 1, pfuetze = 0, kugel, limos = 0, bon }) {
  const add = leer(svg, 480, true), { x = 290, w = 0 } = prof;
  add(el("rect", { width: 720, height: 480, fill: "#cdeafc" })); add(el("circle", { cx: 660, cy: 40, r: 26, fill: "#ffd23f" })); add(el("rect", { y: BODEN - 12, width: 720, height: 140, fill: "#d8c9a8" }));
  for (const q of [446, 692]) add(el("rect", { x: q - 5, y: 130, width: 10, height: 306, fill: "#a5793f" }));
  add(el("rect", { x: 440, y: 290, width: 258, height: 148, fill: "#e9f3ee", stroke: "#2c7a5b", "stroke-width": 4 })); add(el("rect", { x: 430, y: 276, width: 278, height: 16, rx: 4, fill: "#2c7a5b" }));
  for (let i = 0; i < 8; i++) add(el("path", { d: `M${424 + i * 36} 150L${440 + i * 32} 86h32L${460 + i * 36} 150q-18 22 -36 0z`, fill: i % 2 ? "#fff" : "#e2557d", stroke: "#a83f63", "stroke-width": 2 }));
  for (let i = 0; i < limos; i++) add(ding("limo", 520 + i * 70, 238, 1.1));
  [["Cone", "€2"], ["Soda", "€3"]].forEach(([a, b], i) => { const y = 332 + i * 60; add(gross([462, y], a, "", "start", 36)); add(gross([676, y], b, "t-gross", "end", 36)); });
  if (pfuetze) add(el("ellipse", { cx: x - 84, cy: BODEN + 6, rx: 34 * pfuetze, ry: 8 * pfuetze, fill: "#f59ab5" }));
  const p = add(el("g", { "stroke-linecap": "round", "stroke-linejoin": "round", class: "prof-figur", transform: `translate(${x} ${BODEN}) rotate(${w}) scale(${PF})` })); p.innerHTML = profBild(["steht", { arm: [107, 107], gesicht: prof.gesicht || (eis > 0 || !kugel ? "freundlich" : "erschrocken") }]); p.querySelector(".arm").lastElementChild.remove();
  const tuete = el("g", { transform: "translate(-53 -118) scale(.85)", "stroke-width": 2.5 }); tuete.innerHTML = '<path d="M-14 -6L0 34L14 -6Z" fill="#d9a05b" stroke="#7a4b20"/><path d="M-9 8L4 -6M-4 22L11 2" stroke="#7a4b20" stroke-width="1.5"/>';
  if (eis > 0) tuete.prepend(el("ellipse", { cy: -6 - 10 * eis, rx: 9 + 9 * eis, ry: 17 * eis, fill: "#f59ab5", stroke: "#a83f63" })); p.querySelector(".arm").append(tuete); const hand = p.querySelectorAll(".arm circle")[0]; p.querySelector(".arm").append(hand);
  if (kugel) add(el("ellipse", { cx: kugel[0], cy: kugel[1], rx: kugel[2] || 22, ry: kugel[3] || 22, fill: "#f59ab5", stroke: "#a83f63", "stroke-width": 3 }));
  if (bon) kleinerZettel(add, 8, 6, "Receipt", [["1 cone, 2 sodas", ""], ["gegeben", "€10"], ["change", bon]], 300);
}
const verlauf = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const EIS_X = 290 - 53 * PF, EIS_Y = BODEN - 118 * PF;
const fall = (u, von = EIS_Y + 20) => von + (BODEN - von) * u * u;
const automatBild = (() => {
  const R = "#3b2c21", D = "#24221f", LI = "#8a1660", E = 252, m0 = 720 / 390;
  Object.assign(PROFFIGUR.GESICHT, (() => { const r = PROFFIGUR.PF.rand, st = PROFFIGUR.strich, br = d => st(d, "#8f8779", 2.6), a = (x, g = 1) => `<ellipse cx="${x}" cy="-116.5" rx="${4.3 * g}" ry="${5 * g}" fill="#fff" stroke="${r}" stroke-width="1.1"/>`;
    return { staunt: a(-9.8, 1.15) + a(4, 1.15) + '<circle cx="-11" cy="-117" r="1.9"/><circle cx="2.8" cy="-117" r="1.9"/>' + br("M-15-129q3.6-4 7-1.6M.4-130.6q4-3.6 8 0") + `<ellipse cx="-3" cy="-96.8" rx="2.6" ry="2.1" fill="#6b1d1d" stroke="${r}" stroke-width="1.1"/>`,
      nachoben: a(-9.8) + a(3.8) + '<circle cx="-10.6" cy="-119.2" r="2"/><circle cx="3" cy="-119.2" r="2"/>' + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + st("M-6-98H1.6", r, 1.7) }; })());
  const G = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, F = (d, fill, a = {}) => el("path", { d, fill, ...a }), Z = (d, st = R, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const K = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), T = (x, y, t, gr, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  const mix = (a, b, u) => a + (b - a) * u, weg = (a, b, u, hoch = 0) => [mix(a[0], b[0], u), mix(a[1], b[1], u) - hoch * Math.sin(Math.PI * u)];
  const limo = (x, y, m) => ding("limo", x, y, m);
  const eis = (x, y, m, { dreh = 0, rutsch = 0, ohne = false } = {}) => { const g = G({ transform: `translate(${x} ${y}) rotate(${dreh}) scale(${m})` }, F("M-14-6L0 34L14-6Z", "#d9a05b", { stroke: "#7a4b20", "stroke-width": 2.5 }), Z("M-9 8L4-6M-4 22L11 2M9 8L-4-6", "#7a4b20", 1.5)); if (!ohne) g.append(rutsch ? F("M-16-14a16 15 0 0 1 32 0q1 9-4 8q-1 14-4 14t-3-12q-3 0-4 2q0 8-3 8t-3-10q-4 0-5 4t-4 0q-2-6-2-14z", "#f59ab5", { stroke: "#a83f63", "stroke-width": 2.5, transform: `translate(${7 * rutsch} ${4 * rutsch}) rotate(${24 * rutsch})` }) : el("circle", { cy: -15, r: 17, fill: "#f59ab5", stroke: "#a83f63", "stroke-width": 2.5 })); return g; };
  const ware = (x, y, e, l, m, w = 42) => G({}, ...Array.from({ length: e + l }, (_, i) => { const X = x + (i - (e + l - 1) / 2) * w * m; return i < e ? eis(X, y, m) : limo(X, y, m); }));
  const muenze = (x, y, r = 8) => G({}, el("circle", { cx: x, cy: y, r, fill: "#f0c04a", stroke: "#8a6414", "stroke-width": 1.6 }), T(x, y + .5, "€", r * 1.3, "#6b4a08"));
  function bon({ x, y, b = 74, e = 2, summe = "€7", dreht = 1 }) {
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
  function szene(svg, z) {
    const add0 = leer(svg, 552, true), g = add0(G({ transform: `scale(${m0})` })), add = e => (g.append(e), e), { kauf = 0, neu = 1, tropf = 0, pruef = null, kd = {} } = z;
    add(K(0, 0, 390, 300, "#cdeafc")); add(K(0, 226, 390, 74, "#d8c9a8")); add(automat(z.taste || 0));
    for (let i = 0; i < kauf; i++) { const u = i === kauf - 1 ? neu : 1, ziel = pruef !== null && !i ? [136, 14] : WAND(i), p = weg([36, 50], ziel, weich(u, 0, .8)); if (u > 0) add(bon({ x: p[0], y: p[1], b: pruef !== null && !i ? mix(74, 88, u) : 74, dreht: pruef !== null && !i ? Math.cos(2 * Math.PI * weich(pruef, .3, .6)) : 1 })); }
    if (z.stapel) { for (const i of [2, 1, 0]) add(bon({ x: 292 + i * 7, y: 6 + i * 5 })); add(el("ellipse", { cx: 330, cy: 250, rx: 50, ry: 6, fill: "#f59ab5" })); for (const x of [262, 287, 376]) add(limo(x, 242, .56)); }
    if (z.zwei) { const p = weg([36, 50], [150, 5], weich(z.zwei, 0, .8)); add(bon({ x: p[0], y: p[1], b: 98, e: 1, summe: "€5" })); }
    const kaufH = Math.min(kauf, 2), PX = z.px || BP[0], h1 = z.hand || (kauf > 2 ? [PX - 54, 178] : null), h2 = kauf ? [PX + 56, 176] : null, m = .6, stange = (hx, hy, i, n) => { const w = (i - (n - 1) / 2) * (n > 3 ? 26 : 32), r = w * Math.PI / 180, q = 46 * m; return [hx + Math.sin(r) * q, hy - 6 - Math.cos(r) * q, w]; };
    if (z.kiste) add(G({}, K(140, 238, 50, 16, "#d9a05b", { rx: 2, stroke: "#5c3f20", "stroke-width": 2 }), Z("M142 246H188", "#5c3f20", 1.5)));
    add(prof({ x: PX, hand: h1, hand2: h2, gesicht: z.gesicht, dreh: z.dreh || 0 }));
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
  function schluss(svg, t = 0) {
    const g = leer(svg, 552, true)(G({ transform: `scale(${m0})` })), add = e => g.append(e), z = Math.sin(t / 170) * .5 + .5;
    add(K(0, 0, 390, 300, "#cdeafc")); add(K(0, 226, 390, 74, "#d8c9a8")); add(bon({ x: 8, y: 8, b: 122 })); add(bon({ x: 138, y: 8, b: 122, e: 1, summe: "€5" }));
    add(blase({ x: 2, y: 122, b: 236, h: 118, kopf: [320, 126] }, ...EL(58, 181, 1, 52, 100)));
    add(prof({ x: 348, gr: 158, gesicht: "nachoben", hand: [328, 152] })); const e = [264, 184]; add(kind({ x: 285, gr: 84, hand: [e[0], e[1] + 12], beide: true, mund: "schleckt", zunge: z })); add(eis(e[0], e[1] - 1 + z, .64)); add(el("circle", { cx: e[0], cy: e[1] + 13, r: 4.4, fill: "#f2c6a0", stroke: R, "stroke-width": 1.2 }));
  }
  return { szene, schluss, KNOPF, SCHLITZ };
})();
const AUTOMATTEXT = "A machine with two buttons: 2 cones and 1 soda, or 1 cone and 1 soda. A kid wants just one cone and no soda. The kid shakes his head. Professor Thumb wonders: How many euros does a cone cost, and how many does a soda cost? He presses the same button three times and gets the same receipt three times: 2 cones and 1 soda, 7 euros in all. He still doesn’t know what one cone costs. The ice cream in his hands is dripping. The kid presses the other button: 1 cone and 1 soda, 5 euros in all. At the end, both receipts hang side by side. The first one has one more cone. The professor is still wondering what a cone costs and what a soda costs.";
async function szeneAutomat(ziel, blase, fertig = () => {}) {
  const lauf = ++filmLauf, alt = () => lauf !== filmLauf; blase.hidden = true; ziel.innerHTML = `<svg role="img" aria-label="${AUTOMATTEXT}"></svg>`;
  const svg = ziel.firstChild, { szene, schluss, KNOPF, SCHLITZ } = automatBild; if (ruhig) { schluss(svg); return fertig(); }
  let z = { kd: { hand: [326, 196], beide: true }, halt: [326, 194] }; const V = (ms, f) => verlauf(ms, (u) => szene(svg, { ...z, ...f(u, u * ms) }), alt), auf = u => weich(u, 0, .12) * (1 - weich(u, .93, .07));
  await V(2300, u => ({ wunsch: auf(u) })); if (alt()) return;
  await V(2700, u => ({ frage: auf(u), gesicht: "nachoben" })); if (alt()) return;
  z.kd = { ...z.kd, mund: "ernst" };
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
  z = { px: 330, gesicht: "nachoben", kiste: true, stapel: true };
  await V(650, u => ({ kd: { x: 164, y: 239, hand: [144, 184], mund: "ernst" }, muenzen: u, anzahl: 3, von: [144, 182] })); if (alt()) return;
  await V(500, u => ({ kd: { x: 164, y: 239, hand: [144 - 20 * weich(u, 0, .6), 184 - 42 * weich(u, 0, .6)], mund: "ernst" }, taste: u > .6 ? 2 : 0 })); if (alt()) return;
  await V(1000, u => ({ kd: { x: 164, y: 239, hand: [142, 166], beide: u > .5 }, taste: 2, zwei: u, eisKind: weich(u, .25, .6), eisZiel: [142, 156], limoKind: weich(u, .35, .6) })); if (alt()) return;
  await verlauf(2300, u => schluss(svg, u * 2300), alt); if (!alt()) fertig();
}
let preisE = 1, preisL = 1; const paare = [];
function probierZettel() {
  const svg = $("e1"), add = leer(svg, 384, true), s = 2 * preisE + preisL, gut = s === 7;
  add(el("rect", { x: 20, y: 10, width: 680, height: 364, rx: 6, fill: "#fff", stroke: "#625d55", "stroke-width": 3 })); add(gross([360, 48], "Receipt I", "", "middle", 36)); add(linie([44, 86], [676, 86], { stroke: "#d9d2c5", "stroke-width": 3 }));
  [["2 cones", "eis", 2, preisE, "t-z"], ["1 soda", "limo", 1, preisL, "t-klein"]].forEach(([t, a, n, p, f], i) => { const y = 136 + i * 84; add(gross([44, y], t, "", "start", 38)); for (let k = 0; k < n; k++) { add(ding(a, 226 + k * 118, y)); const e = gross([252 + k * 118, y + 2], `€${p}`, f, "start", 36); add(e); } add(gross([676, y], `€${n * p}`, f, "end", 40)); });
  add(linie([44, 262], [676, 262], { stroke: "#24221f", "stroke-width": 3 })); add(gross([44, 294], "on the receipt", "", "start", 36)); add(gross([676, 294], "€7", "t-gross", "end", 40));
  add(gross([44, 342], "with your prices", "", "start", 36)); const e = gross([676, 342], `€${s} ${gut ? "✓" : ""}`, "", "end", 40); e.style.fill = gut ? "var(--gut)" : ""; add(e);
  svg.setAttribute("aria-label", `Receipt I: 2 cones and 1 soda cost 7 euros together. With your prices, ${preisE} euros for a cone and ${preisL} euros for a soda, it comes to ${s} euros.`);
  const m = $("steller-text"), neu = gut && !paare.some(p => p[0] === preisE); if (neu) paare.push([preisE, preisL]);
  if ($("eis-1").classList.contains("geschafft")) return;
  const liste = paare.map(p => `cone €${p[0]}, soda €${p[1]}`).join(" or ");
  if (paare.length >= 2) { $("eis-1").classList.add("geschafft"); m.className = "antwort ok nur-stab"; m.innerHTML = `<p><strong>That makes two.</strong> ${liste}. Both fit Receipt I. So one receipt alone doesn’t tell you the prices.</p>`; geloest(m, m); inSicht(m); return; }
  m.className = "antwort nur-stab " + (gut ? "ok" : paare.length ? "" : "hinweis"); m.innerHTML = gut ? `<p><strong>That works.</strong> ${liste}. Now find another possibility.</p>` : `<p>${paare.length ? `Found: ${liste}. ` : ""}With your prices, the 2 cones and the soda cost €${s}. That is ${s > 7 ? "too much" : "too little"}.</p>`;
}
[["A cone costs", "x", () => preisE, v => { preisE = v; }, 3, "Cone"], ["A soda costs", "y", () => preisL, v => { preisL = v; }, 6, "Soda"]].forEach(([t, k, lesen, setzen, max, was]) => {
  const d = document.createElement("div"); d.className = "steller"; d.innerHTML = `<span>${t}</span><button type="button" aria-label="${was} 1 Euro billiger">−</button><b class="${k}"></b><button type="button" aria-label="${was} 1 Euro teurer">+</button>`;
  const [a, b] = d.querySelectorAll("button"), z = () => { d.querySelector("b").textContent = "€" + lesen(); a.disabled = lesen() <= 1; b.disabled = lesen() >= max; };
  a.onclick = () => { setzen(lesen() - 1); z(); probierZettel(); }; b.onclick = () => { setzen(lesen() + 1); z(); probierZettel(); }; z(); $("steller").append(d);
});
probierZettel(); beimZeigen["eis-1"] = einmal(filmBuehne($("eis-1"), szeneFilm("zwei-unbekannte-1", AUTOMATTEXT)));
const ZWEI = "Receipt I: 2 cones and 1 soda, 7 euros in all. Receipt II: 1 cone and 1 soda, 5 euros in all.";
function beide(svg, { ohne = 0, unten = 0, titel = ["Receipt I", "Receipt II"], a = I_EIS, b = II_EIS, sa = "€7", sb = "€5" } = {}) {
  const h = zettelHoch(2) + 24, add = leer(svg, h + unten), f = (l, k) => l.map(([art, n]) => [art, n, k ? Math.min(ohne, n) : 0]);
  return { add, h, pa: zettel(add, 14, 10, titel[0], f(a, ohne), sa), pb: zettel(add, 370, 10, titel[1], f(b, ohne), sb) };
}
beide($("e2")); $("e2").setAttribute("aria-label", ZWEI);
auswahl($("a-unterschied"), { frage: "Which difference is right?", antworten: [
  ["Receipt I has 1 more soda.", false, "Count the sodas: Each receipt has exactly 1. So what is different?"],
  ["Receipt I has 2 more cones.", false, "Receipt I has 2 cones in all. But Receipt II already has one cone, too."],
  ["Receipt I has 1 more cone.", true, "1 cone and 1 soda are on both receipts. Only one cone is left over. That is the difference."]],
  dann: () => bewegung($("e2"), 3300, t => {
    const { add, pa, pb } = beide($("e2"), { ohne: 1 }), ring = el("circle", { cx: pa[0][0][0], cy: pa[0][0][1], r: 40, fill: "none", stroke: LILA, "stroke-width": 0 });
    ["eis", "limo"].forEach((art, i) => { const A = pa[i].at(-1), B = pb[i].at(-1), u = weich(t, 500 + i * 800, 800), m = misch(A, B, .5); for (const von of [A, B]) { const p = misch(von, m, u), g = ding(art, ...p); if (u > .75) g.setAttribute("opacity", 4 * (1 - u)); if (u < 1) add(g); else { const w = ding(art, ...von); w.setAttribute("opacity", .22); add(w); } } });
    if (t > 2200) { ring.setAttribute("stroke-width", 5); add(ring); blinkt(ring, t, 2250); }
  }, 50) });
function preisBild(e, l) { const { add, h } = beide($("e3"), { unten: 74 }), bl = [["1 cone = " + e + " €", "t-z", 182], ["1 soda = " + l + " €", "t-klein", 538]]; for (const [t, f, x] of bl) add(gross([x, h + 34], t, f, "middle", 44)); $("e3").setAttribute("aria-label", `${ZWEI} One cone: ${e} euros. One soda: ${l} euros.`); }
preisBild("?", "?");
nacheinander($("a-preise"), [
  { frage: "What does a cone cost?", einheit: "€", wert: 2, ok: "The difference is exactly one cone. So one cone equals the difference in price: 7 − 5 = 2, so €2.", nach: () => preisBild(2, "?"),
    fehler: [{ wert: 7 / 3, tol: .05, text: "You divided 7 by 3. That would mean a cone and a soda cost the same. You don’t know that." }, { wert: 2.5, text: "You divided 5 by 2. That would mean a cone and a soda cost the same. You don’t know that." }, { wert: 3.5, text: "You divided 7 by 2. But the soda is part of the €7, too." }, { wert: 1, text: "Then Receipt I would be only €1 more than Receipt II. How much more is it really?" }, { wert: 3, text: "Then Receipt I would be €3 more than Receipt II. How much more is it really?" }, { wert: 12, text: "You added the two receipts. We want the difference." }],
    sonst: "How many euros more is Receipt I than Receipt II? And what extra item is on it?", hilfen: ["Receipt I has exactly 1 more cone.", "So Receipt I costs more by exactly the price of one cone.", "7 − 5 = 2."] },
  { frage: "And what does a soda cost?", einheit: "€", wert: 3, ok: "Receipt II has 1 cone for €2 and 1 soda, €5 in all. That leaves 5 − 2 = €3 for the soda. Receipt I works, too: 2 + 2 + 3 = 7.", nach: () => preisBild(2, 3),
    fehler: [{ wert: 5, text: "Receipt I has two cones at €2 each. You took away only one." }, { wert: 7, text: "You added. But the cone is already part of the €5." }, { wert: 1, text: "Receipt II has only one cone. Take away €2 just once." }, { wert: 2, text: "€2 is the price of the cone. Now we want the soda." }],
    sonst: "Use Receipt II. What is left of the €5 when you take away the cone?", hilfen: ["Use Receipt II: 1 cone and 1 soda cost €5.", "A cone costs €2. Subtract that.", "5 − 2 = 3."] }]);
function namenBild(t) {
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
namenBild(null); $("n1").setAttribute("aria-label", ZWEI + " Below it: find x, find y.");
auswahl($("a-name"), { frage: "Which sentence says exactly what x is?", antworten: [
  ["x is ice cream.", false, "You can’t calculate with an ice cream cone, only with a number. Which number are you looking for?"],
  ["x is the number of cones.", false, "You already know how many there are. It’s on the receipt. We want a different number."],
  ["x is the price of one cone in euros.", true, "Now x is a number. 2x is the price of two cones. y is the price of one soda in euros. So Receipt I becomes 2x + y = 7. And Receipt II becomes x + y = 5."]], dann: () => bewegung($("n1"), 5100, namenBild, 50) });
function preisTabelle(letzt, t = null) {
  const zus = t !== null, svg = $("n2"), add = leer(svg, 264 + 80), L = 250, w = 148, zeilen = [["x (cone price)", [1, 2, 3], "t-z"], ["y (soda price)", [5, 3, letzt], "t-klein"], ["x + y", [6, 5, 4], "t-gross"]];
  if (zus && t > 2100) { const r = el("rect", { x: L + w + 6, y: 12, width: w - 12, height: 250, rx: 12, fill: "var(--gutbg)", stroke: GRUEN, "stroke-width": 5 }); add(r); blinkt(r, t, 2200); }
  zeilen.forEach(([n, werte, f], i) => { if (i === 2 && !zus) return; const y = 10 + i * 82; add(el("rect", { x: 10, y: y + 6, width: 700, height: 76, fill: "none", stroke: "var(--leise)", "stroke-width": 3 })); add(gross([28, y + 46], n, f, "start", i < 2 ? 29 : 38));
    werte.forEach((v, j) => { const e = gross([L + (j + .5) * w, y + 46], "€" + v, f, "middle", 40); add(e); if (i === 2) nameFliegt(e, t, 200 + j * 450, [L + (j + .5) * w, y - 40]); }); });
  if (zus) { const e = gross([L + 1.5 * w, 296], "fits II, too", "", "middle", 34); e.style.fill = GRUEN; e.style.stroke = "none"; if (t > 2300) add(e); } else add(gross([360, 252], "This must be true: 2x + y = 7", "", "middle", 38));
  svg.setAttribute("aria-label", `Table. x: 1, 2, 3 euros. y: 5, 3, ${letzt} euros.` + (zus ? " x + y: 6, 5, 4 euros. Only the middle column also fits Receipt II." : ""));
}
preisTabelle("?");
aufgabe($("a-tabelle"), { frage: "Suppose a cone costs €3. What would the soda have to cost to make Equation I true?", einheit: "€", wert: 1, dann: () => { preisTabelle(1, 0); bewegung($("n2"), 3300, t => preisTabelle(1, t), 28); },
  ok: "2 · 3 + 1 = 7. All three price pairs fit Equation I. €1.50 and €4 would fit, too. But Receipt II says <span class=\"nowrap\">x + y = 5</span>. Only x = 2 and y = 3 fit both.",
  fehler: [{ wert: 4, text: "You took away only one cone. But 2x means two cones at €3 each." }, { wert: 2, text: "You worked out 5 − 3. But the €5 goes with Receipt II. This is about Equation I." }, { wert: 13, text: "You added 6 and 7. But the two cones are already part of the €7." }, { wert: 6, text: "€6 is for the two cones. How much is left for the soda?" }],
  sonst: "Put in 3 for x. Then how much is still missing to reach 7?", hilfen: ["2x means 2 times x. Put in 3 for x: 2 · 3 = 6.", "The total should be €7. How much is missing?", "7 − 6 = 1."] });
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
  add(el("rect", { x: 14, y: 420, width: 692, height: 62, rx: 12, fill: "var(--tipp)" })); add(gross([34, 452], "Receipt II:", "", "start", 38)); const zwei = bunt([250, 452], "x + y = 5", 44); for (const e of [zwei, svg.lastChild]) e.style.stroke = "none"; add(zwei);
  svg.setAttribute("aria-label", t < 500 ? "A balanced scale. On the left are two x boxes and one y box, on the right are 7 blocks. Below it is Receipt II: x + y = 5." : "A balanced scale. One x box is still on the left, and 2 blocks are on the right.");
}
euroWaage($("w1"));
aufgabe($("a-waage"), { frage: "You take one x and one y off the left side. How many euros do you have to take off the right side to keep the scale level?", einheit: "€", wert: 5, dann: () => bewegung($("w1"), 4200, t => euroWaage($("w1"), t)),
  ok: "x + y and 5 are the same amount. That’s what Equation II says. So you take the same amount off both sides of the equation, and the scale stays level. What’s left is x = 2.",
  fehler: [{ wert: 2, text: "€2 is what stays on the right in the end. The question asks how much you take away." }, { wert: 7, text: "Then there would be nothing left on the right. But there is still an x on the left." }, { wert: 3, text: "€3 is only y. But you take away x and y on the left." }],
  sonst: "How much are x and y together? Look at Equation II.", hilfen: ["You have to take exactly as much off the right as off the left.", "On the left, you take away x + y. Equation II says: x + y = 5.", "So you take €5 off the right side."] });
const S1 = [{ n: "I", z: ["2x", "+ y", "7"] }, { n: "II", z: ["x", "+ y", "5"] }, { strich: true }, { n: "I − II", z: ["x", "", "2"] }];
system($("h1"), S1); { const T = $("h1"), add = e => T.append(e); for (const i of [0, 1]) add(linie([410, 17 + (i + .5) * ZH + 14], [496, 17 + (i + .5) * ZH - 14], { stroke: "var(--text)", "stroke-width": 4 })); }
$("heft-1").innerHTML = heftSchritte([
  ["Write the two equations one below the other and number them.", `${nr("I")}2x + y = 7<br>${nr("II")}x + y = 5`],
  ["y shows up exactly once in both. So you work out I − II, and y drops out. You are allowed to do that: x + y and 5 are the same amount. So you take the same thing away from both sides of the equation.", `2x − x + y − y<br>= 7 − 5`],
  ["2x − x is x, and y − y is 0. Now x is alone.", "x = 2"],
  ["Put 2 in for x in one of the two equations. II is shorter. You can do this because x and 2 are the same number.", `${nr("II")}2 + y = 5${um("− 2")}`],
  ["Now y is alone, too.", "y = 3"],
  ["Check in both equations: Put in x = 2 and y = 3.", `${nr("I")}2 · 2 + 3 = 7 ✓<br>${nr("II")}2 + 3 = 5 ✓`],
  ["Write your answer as a sentence.", `<span style="white-space:normal">A cone costs €2, and a soda costs €3.</span>`]]);
const rummel = st => [{ n: "I", z: ["4x", "+ y", "14"] }, { n: "II", z: ["2x", "+ y", "8"] }, { strich: true }, { n: st ? "I − II" : "?", z: st > 1 ? ["2x", "", "6"] : ["?", st ? "" : "?", "?"] }, { ende: [st > 1 ? 3 : "?", st > 2 ? 2 : "?"] }];
const alsBild = (id, z) => { system($(id), z); $(id).setAttribute("aria-label", z.filter(q => !q.strich).map(q => q.ende ? `x = ${q.ende[0]}, y = ${q.ende[1]}` : `${q.n}: ${q.text || `${q.z[0]} ${q.z[1]} = ${q.z[2]}`}`).join(". ").replaceAll("?", "unknown")); };
alsBild("r1", rummel(0));
nacheinander($("a-rummel"), [
  { frage: "One of the two unknowns should drop out. What do you work out?", ok: "I and II each have the entrance fee y once. With I − II, nothing is left of it: y − y = 0.", nach: () => alsBild("r1", rummel(1)),
    antworten: [["I + II", "Then you add the two entrance fees: y + y = 2y. That doesn’t get rid of anything."], ["Equation I times 2", "Then the left side is 8x + 2y. x and y are both still there."], ["I − II", null]] },
  { frage: "Work out I − II and keep going until x is alone. What does one ride cost?", einheit: "€", wert: 3, ok: "I − II: 4x − 2x = 2x, y drops out, 14 − 8 = 6. So 2x = 6. Divide both sides by 2: x = 3. One ride costs €3.", nach: () => verrechnen($("r1"), rummel(2), 0, 1, 1, 3),
    fehler: [{ wert: 6, text: "€6 is the price of two rides: 2x = 6. You still need to divide." }, { wert: 22, text: "You added 14 and 8. Then y doesn’t drop out. Subtract." }, { wert: 22 / 6, tol: .05, text: "You added the two equations. Then two entrance fees are left. Subtract." }, { wert: 3.5, text: "You divided 14 by 4. But the €14 also includes the entrance fee." }, { wert: 4, text: "You divided 8 by 2. But the €8 also includes the entrance fee." }],
    sonst: "Left side minus left side, right side minus right side. What is left?", hilfen: ["Left side: 4x − 2x = 2x. y − y = 0, so y drops out.", "Right side: 14 − 8 = 6. So 2x = 6.", "Divide both sides by 2: x = 3."] },
  { frage: "How much is the entrance fee?", einheit: "€", wert: 2, ok: "Put 3 in for x in II: 2 · 3 + y = 8, so y = 2. Check in I: 4 · 3 + 2 = 14 ✓. Check in II: 2 · 3 + 2 = 8 ✓.", nach: () => fertigBild($("r1"), () => alsBild("r1", rummel(3))),
    fehler: [{ wert: 5, text: "You took away only one ride. But II has two: 2x." }, { wert: 11, text: "You took away only one ride. But I has four: 4x." }, { wert: 6, text: "€6 is the price of the two rides. How much is missing to reach €8?" }, { wert: 14, text: "You added 6. But the rides are already part of the €8." }],
    sonst: "Put 3 in for x in Equation II.", hilfen: ["Put 3 in for x in II: 2 · 3 + y = 8.", "So 6 + y = 8. Subtract 6 from both sides.", "8 − 6 = 2."] }]);
const plus = st => [{ n: "I", z: ["2x", "+ y", "11"] }, { n: "II", z: ["x", "− y", "1"] }, { strich: true }, { n: st ? "I + II" : "?", z: st ? ["3x", "+ 0", "12"] : ["?", "?", "?"] }];
alsBild("p1", plus(0));
auswahl($("a-plus"), { frage: "You want y to drop out. What do you work out?", antworten: [
  ["I − II", false, "Check it: y − (−y) = y + y = 2y. That way y doesn’t drop out. It gets bigger."],
  ["I + II", true, "First y is added, then y is taken away again: y + (−y) = 0. That leaves 3x on the left, and 11 + 1 = 12 on the right. So x = 4, and from II, y = 3. You can do this because x − y and 1 are the same amount. You add the same thing to both sides of the equation."],
  ["y never drops out here.", false, "It does. One equation has + y and the other has − y. What is y − y?"]], dann: () => { verrechnen($("p1"), plus(1), 0, 1, 1, 3); $("plus-name").hidden = false; } });
const minus = st => [{ n: "I", z: ["2x", "+ 3y", "16"] }, { n: "II", z: ["2x", "− y", "8"] }, { strich: true }, { n: "I − II", z: ["", st ? "4y" : "?", "8"] }];
alsBild("m1", minus(0));
auswahl($("a-minus"), { frage: "What goes in place of the question mark in I − II?", antworten: [
  ["2y", false, "You worked out 3y − y. But II has a minus sign in front of the y. Look at 3 − (−1) again."],
  ["4y", true, "3y − (−y) = 3y + y = 4y, just like 3 − (−1) = 4. Now 4y = 8, so y = 2."],
  ["−4y", false, "The 3y from Equation I stays positive. Look at 3 − (−1) again: Is the result more or less than 3?"]], dann: () => { verrechnen($("m1"), minus(1), 0, 1, 0, 3); $("a-minus").querySelector(".antwort p").insertAdjacentHTML("beforeend", "<br><strong>Remember: When you subtract, every sign in Equation II flips.</strong>"); } });
const KI = [["popcorn", 2], ["wasser", 5]], KII = [["popcorn", 1], ["wasser", 2]];
const kinoBild = o => beide($("d1"), { a: KI, b: KII, sa: "€20", sb: "€9", ...o });
kinoBild(); $("d1").setAttribute("aria-label", "Receipt I: 2 popcorns and 5 waters, 20 euros in all. Receipt II: 1 popcorn and 2 waters, 9 euros in all.");
auswahl($("a-verdoppeln"), { frage: "You want the same amount of popcorn on both receipts. What can you do with Receipt II?", antworten: [
  ["Double only the popcorn: 2 popcorns and 2 waters for €9", false, "Then the second popcorn would be free. The receipt would not be right anymore."],
  ["1 more of everything: 2 popcorns, 3 waters for €10", false, "One more popcorn and one more water surely don’t cost exactly €1 together. You don’t know the prices yet."],
  ["Double everything: 2 popcorns and 4 waters for €18", true, "If you buy the same thing twice, you pay twice as much. The receipt is still right. Now both receipts have 2 popcorns. When you subtract, the popcorn drops out."]],
  dann: () => bewegung($("d1"), 3200, t => {
    const u = weich(t, 1500, 900), da = weich(t, 300, 700), s = $("d1");
    if (u === 1) { kinoBild({ b: [["popcorn", 2], ["wasser", 4]], sb: "€18", titel: ["Receipt I", "2 times Receipt II"] }); const r = el("rect", { x: 370, y: 10, width: ZW, height: zettelHoch(2) - 10, fill: "none", stroke: LILA, "stroke-width": 3 }); if (t < 3200) { s.append(r); blinkt(r, t, 2400 - 100); } }
    else { const { add } = kinoBild(), g = el("g"); zettel(e => (g.append(e), e), 370, 10, "Receipt II", KII, "€9"); g.setAttribute("transform", `translate(${22 - 22 * u} ${(1 - da) * 330 + 26 * (1 - u)})`); add(g); }
  }, 50) });
const S2 = [{ n: "I", z: ["2x", "+ 5y", "20"] }, { n: "II", z: ["x", "+ 2y", "9"] }, { n: "2 · II", z: ["2x", "+ 4y", "18"] }, { strich: true }, { n: "I − 2 · II", z: ["", "y", "2"] }];
system($("h2"), S2); for (const i of [0, 2]) $("h2").append(linie([294, 17 + (i + .5) * ZH + 14], [358, 17 + (i + .5) * ZH - 14], { stroke: "var(--text)", "stroke-width": 4 }));
$("heft-2").innerHTML = heftSchritte([
  ["Number the equations.", `${nr("I")}2x + 5y = 20<br>${nr("II")}x + 2y = 9`],
  ["I has 2x, but II has only x. So multiply all of Equation II by 2: the x, the 2y, and the 9. You can do this because the same thing happens to both sides of the equation.", `${nr("II")}x + 2y = 9${um("· 2")}<br>${nr("")}2x + 4y = 18`],
  ["Subtract the new equation from I. 2x drops out. 5y − 4y is y, and 20 − 18 is 2.", "y = 2"],
  ["Put 2 in for y in II.", `x + 2 · 2 = 9<br>x + 4 = 9${um("− 4")}`],
  ["Now x is alone, too.", "x = 5"],
  ["Check in both equations, with x = 5 and y = 2.", `${nr("I")}2 · 5 + 5 · 2 = 20 ✓<br>${nr("II")}5 + 2 · 2 = 9 ✓`],
  ["Answer sentence.", `<span style="white-space:normal">A popcorn costs €5, and a water costs €2.</span>`]]);
const dopp = st => [{ n: "I", z: ["3x", "+ 4y", "17"] }, { n: "II", z: ["x", "+ 2y", "7"] }, { n: "2 · II", z: st ? ["2x", "+ 4y", st > 1 ? "14" : "?"] : ["?", "?", "?"] }, { strich: true }, { n: "I − 2 · II", z: st > 2 ? ["x", "", "3"] : ["?", "", "?"] }, { ende: [st > 2 ? 3 : "?", st > 3 ? 2 : "?"] }];
alsBild("d3", dopp(0));
nacheinander($("a-dopp"), [
  { frage: "Multiply Equation II by 2 so that it has 4y, too. How many x’s are in the new equation?", einheit: "x", wert: 2, ok: "Everything gets doubled, including the x. Now the left side is 2x + 4y.", nach: () => alsBild("d3", dopp(1)),
    fehler: [{ wert: 1, text: "II has one x right now. But you multiply the whole equation by 2, not just the y." }, { wert: 6, text: "You doubled Equation I. The question asks about Equation II." }, { wert: 3, text: "There are 3 x’s in Equation I. The question asks about Equation II times 2." }, { wert: 4, text: "4 is the number in front of y. The question asks for the number in front of x." }], sonst: "II has one x. You multiply everything by 2.", hilfen: ["Equation II has x, which is one x.", "One x times 2 is 2 x’s."] },
  { frage: "What number is on the right side then?", wert: 14, auch: 3, ok: "Multiply the right side by 2 as well: 2 · 7 = 14. The new equation is 2x + 4y = 14.", nach: () => alsBild("d3", dopp(2)),
    fehler: [{ wert: 7, text: "You doubled only the left side. Then the equation isn’t true anymore. You have to do the same on the right." }, { wert: 9, text: "You worked out 7 + 2. Doubling means times 2." }, { wert: 34, text: "You doubled Equation I. The question asks about Equation II." }], sonst: "Everything on the left gets doubled. Do the same on the right.", hilfen: ["Doubling means times 2. The right side of II is 7.", "2 · 7 = 14."] },
  { frage: "Now subtract this new equation from I. What is x?", wert: 3, ok: "3x − 2x = x, 4y drops out, 17 − 14 = 3. So x = 3.", nach: () => verrechnen($("d3"), dopp(3), 0, 2, 1, 4),
    fehler: [{ wert: 31, text: "You added. Then y doesn’t drop out." }, { wert: 6.2, text: "You added. Then y doesn’t drop out." }, { wert: 10, text: "You worked out 17 − 7. Subtract the doubled equation. Its right side is 14." }, { wert: 2, text: "2 is the other number. Check in II: Which number is x, and which is y?" }], sonst: "Left side minus left side, right side minus right side.", hilfen: ["Left side: 3x − 2x = x, and 4y − 4y = 0.", "Right side: 17 − 14 = 3."] },
  { frage: "What is y?", wert: 2, ok: "Put 3 in for x in II: 3 + 2y = 7, so 2y = 4 and y = 2. Check in I: 3 · 3 + 4 · 2 = 17 ✓. Check in II: 3 + 2 · 2 = 7 ✓.", nach: () => fertigBild($("d3"), () => alsBild("d3", dopp(4))),
    fehler: [{ wert: 4, text: "2y = 4 is right. You still need to divide." }, { wert: 5, text: "You added 3 and then divided. Subtract 3 from both sides instead." }, { wert: 10, text: "You added 3. Subtract it from both sides." }, { wert: 1, text: "You divided one time too many. 2y = 4, so y = 4 ÷ 2." }], sonst: "Put 3 in for x in Equation II.", hilfen: ["Put 3 in for x in II: 3 + 2y = 7.", "Subtract 3 from both sides: 2y = 4.", "4 ÷ 2 = 2."] }]);
function karten(u = 0, preis = "") {
  const svg = $("t1"), add = leer(svg, 300), W = 122, karte = (x, w, t, f, r) => { add(el("path", { d: `M${x} 40H${x + w}V84a12 12 0 0 0 0 24V152H${x}V108a12 12 0 0 0 0 -24Z`, fill: f, stroke: "#24221f", "stroke-width": 3 })); const e = gross([x + w / 2, preis ? 78 : 96], t, "", "middle", w > 200 ? 34 : 33); e.style.cssText += ";fill:#24221f;stroke:none"; add(e); if (preis) { const p = gross([x + w / 2, 120], preis, "", "middle", 34); p.style.cssText += ";fill:#24221f;stroke:none"; add(p); } };
  for (let i = 0; i < 3; i++) karte(16 + i * (W + 14), W, "Child", "#bfe5c4");
  const X = 16 + 3 * (W + 14); if (u === 0) karte(X, 2 * W + 14, "Adult", "#ffd28a"); else { karte(X, W, "Child", "#bfe5c4"); karte(X + W + 14 * u, W, "Child", "#bfe5c4"); }
  add(el("path", { d: "M16 176v14H690v-14", fill: "none", stroke: "var(--text)", "stroke-width": 4 })); add(gross([353, 224], "€30 total", "t-gross", "middle", 42)); add(gross([353, 272], u < 1 ? "= ? child tickets" : `= 5 child tickets, ${preis || "€?"} each`, "", "middle", 36));
  svg.setAttribute("aria-label", u ? `5 child tickets cost 30 euros together.${preis ? " Each one costs 6 euros." : ""}` : "3 child tickets and 1 adult ticket cost 30 euros together. We want to know how many child tickets cost the same.");
}
karten();
nacheinander($("a-karten"), [
  { frage: "Trade the adult ticket for child tickets that cost the same altogether. How many child tickets do you have in all then?", einheit: "tickets", wert: 5, ok: "For the adult ticket, you get 2 child tickets. 3 + 2 = 5 child tickets also cost €30.", nach: () => bewegung($("t1"), 1900, t => karten(weich(t, 700, 900))),
    fehler: [{ wert: 6, text: "€6 is the price of a child ticket, which comes next. First count the tickets: 3 tickets plus 2 more." }, { wert: 4, text: "You traded the adult ticket for just one child ticket. But it costs twice as much." }, { wert: 2, text: "You get 2 child tickets for the adult ticket. Add the 3 that are already there." }], sonst: "How many child tickets cost as much as one adult ticket?", hilfen: ["An adult ticket costs as much as 2 child tickets.", "You already have 3 child tickets: 3 + 2 = 5."] },
  { frage: "What does a child ticket cost?", einheit: "€", wert: 6, ok: "30 ÷ 5 = 6. An adult ticket costs twice as much: €12. Check: 3 · 6 + 12 = 30.", nach: () => fertigBild($("t1"), () => karten(1, "€6")),
    fehler: [{ wert: 7.5, text: "You divided by 4. But after trading, there are 5 child tickets." }, { wert: 10, text: "You divided by 3. But after trading, there are 5 child tickets." }, { wert: 12, text: "€12 is the price of an adult ticket. We want the child ticket." }, { wert: 25, text: "You subtracted. But the €30 is split among 5 tickets that all cost the same." }], sonst: "5 identical tickets cost €30 together.", hilfen: ["5 identical tickets cost €30. Split the money among the tickets.", "30 ÷ 5 = 6."] }]);
function einsetzBild(id, { I, II, III, ende }) {
  const svg = $(id), T = system(svg, [{ n: "I", text: I }, { n: "II", text: II }, { n: "I into II", text: III, px: III.length > 16 ? 40 : 44, ab: 230 }, ...(ende ? [{ ende }] : [])]);
  svg.setAttribute("aria-label", `I: ${I}. II: ${II}. I substituted into II: ${III}.`.replaceAll("?", "unknown")); return T;
}
einsetzBild("h3", { I: "y = x + 1", II: "3x + 2y = 17", III: "3x + 2 · (x + 1) = 17" });
$("heft-3").innerHTML = heftSchritte([
  ["Number the equations. Equation I already tells you what y is.", `${nr("I")}y = x + 1<br>${nr("II")}3x + 2y = 17`],
  ["y and x + 1 are the same number. So you can write x + 1 in place of y in II. Use parentheses, because the 2 in front of the y applies to both the x and the 1.", "3x + 2 · (x + 1) = 17"],
  ["Distribute: 2 · x = 2x and 2 · 1 = 2.", "3x + 2x + 2 = 17"],
  ["Combine the x terms.", `5x + 2 = 17${um("− 2")}`],
  ["Subtract 2 from both sides.", `5x = 15${um("÷ 5")}`],
  ["Divide both sides by 5. x is alone.", "x = 3"],
  ["Put 3 in for x in I. There, y is already alone.", "y = 3 + 1 = 4"],
  ["Check in both equations, with x = 3 and y = 4.", `${nr("I")}4 = 3 + 1 ✓<br>${nr("II")}3 · 3 + 2 · 4 = 17 ✓`]]);
const einB = st => einsetzBild("t3", { I: "y = x + 4", II: "2x + 3y = 22", III: st ? "5x + 12 = 22" : "2x + 3 · (?) = 22", ende: [st > 1 ? 2 : "?", st > 2 ? 6 : "?"] });
einB(0);
nacheinander($("a-ein"), [
  { frage: "Substitute x + 4 for y in II and distribute. How many x’s are on the left side in all?", einheit: "x", wert: 5, ok: "2x + 3 · (x + 4) = 2x + 3x + 12. That’s 5x + 12. So 5x + 12 = 22.", nach: () => bewegung($("t3"), 3600, t => {
      if (t > 2300) return void einB(1)[2][0].setAttribute("opacity", weich(t, 2300, 500));
      const T = einsetzBild("t3", { I: "y = x + 4", II: "2x + 3y = 22", III: "2x + 3 · (x + 4) = 22", ende: ["?", "?"] }), z = T[2][0], von = T[0][0].getStartPositionOfChar(4).x, i = z.textContent.indexOf("(") + 1, neu = bunt([z.getStartPositionOfChar(i).x, +z.getAttribute("y")], "x + 4", 40);
      let n = 0; for (const e of z.children) { if (n >= i && n < i + 5) e.setAttribute("visibility", "hidden"); n += e.textContent.length; } $("t3").append(neu); nameFliegt(neu, t, 200, [von, 17 + ZH / 2]); }, 22),
    fehler: [{ wert: 2, text: "2x was already there. 3 · (x + 4) adds 3x more." }, { wert: 3, text: "2x + x would be 3x. But there is also a 3 in front of the parentheses: That’s 3 times x." }, { wert: 6, text: "You worked out 2 times 3. But there is a plus sign between 2x and 3 · (x + 4)." }], sonst: "Write down: 2x + 3 · (x + 4). Then distribute.", hilfen: ["2x + 3 · (x + 4): The 3 applies to both the x and the 4.", "That is 2x + 3x + 12.", "2x + 3x = 5x, so there are 5 x’s."] },
  { frage: "Now 5x + 12 = 22. What is x?", wert: 2, ok: "Subtract 12 from both sides: 5x = 10. Divide both sides by 5: x = 2.", nach: () => einB(2),
    fehler: [{ wert: 10, text: "5x = 10 is right. You still need to divide." }, { wert: 6.8, text: "You added 12. Subtract it from both sides." }, { wert: 4.4, text: "You divided 22 by 5. Subtract the 12 first." }, { wert: 3.6, text: "You subtracted 4 instead of 12. The 3 in front of the parentheses applies to the 4, too." }], sonst: "First subtract the 12 from both sides.", hilfen: ["Subtract 12 from both sides: 5x = 10.", "10 ÷ 5 = 2."] },
  { frage: "What is y?", wert: 6, ok: "Equation I says: y = x + 4 = 2 + 4 = 6. Check in I: 6 = 2 + 4 ✓. Check in II: 2 · 2 + 3 · 6 = 22 ✓.", nach: () => fertigBild($("t3"), () => einB(3)),
    fehler: [{ wert: -2, text: "You subtracted 4. But I says x + 4." }, { wert: 2, text: "2 is x. Put it into Equation I." }, { wert: 18, text: "18 is 3y. We want just one y." }, { wert: 8, text: "You multiplied. But I says x + 4." }], sonst: "Put 2 in for x in Equation I.", hilfen: ["Equation I says: y = x + 4.", "2 + 4 = 6."] }]);
const RAD = { xn: "hours", yn: "Price in €", geraden: [{ m: 1, t: 5, farbe: BLAU, name: ["I", .5, -18, -26] }, { m: 2, t: 2, farbe: GRUEN, name: ["II", .5, 22, 26] }] };
const PUNKTE = [["A", 1, 6, 0, -28], ["B", 3, 8, 0, -30], ["C", 2, 6, 30, 16], ["D", 4, 7, 26, 18]];
const punkteBild = n => { graf($("g1"), { ...RAD, nach: (add, P) => PUNKTE.slice(0, n).forEach(([n, x, y, dx, dy]) => { const p = P(x, y); add(el("circle", { cx: p[0], cy: p[1], r: 12, fill: "var(--text)" })); add(gross([p[0] + dx, p[1] + dy], n, "", "middle", 36)); }) });
  $("g1").setAttribute("aria-label", "Coordinate plane with two lines. I: y = x + 5, II: y = 2x + 2. Marked: " + PUNKTE.slice(0, n).map(p => `${p[0]} (${p[1]}|${p[2]})`).join(", ") + "."); };
punkteBild(1);
nacheinander($("a-punkt"), [
  { frage: "Point A is (1, 6). Put x = 1 and y = 6 into both equations. Which one is true?", ok: "I: 1 + 5 = 6 is true. II: 2 · 1 + 2 = 4, not 6. A is on line I. So only Equation I is true.", nach: () => punkteBild(4),
    antworten: [["Both", "Check II again: 2 · 1 + 2. Do you get 6?"], ["Only Equation I", null], ["Only Equation II", "Check it: What is 1 + 5? And what is 2 · 1 + 2?"]] },
  { frage: "At which point are both equations true?", ok: "I: 3 + 5 = 8. II: 2 · 3 + 2 = 8. B is on both lines, so both are true. A point like this is called the point of intersection. After 3 hours, both shops charge €8.",
    antworten: [["Point B (3, 8)", null], ["Point C (2, 6)", "II is true: 2 · 2 + 2 = 6. But I is not: 2 + 5 = 7, not 6. C is only on line II."], ["Point D (4, 7)", "4 + 5 = 9 and 2 · 4 + 2 = 10. Neither equation is true. D is on neither line."]],
    nach: () => bewegung($("g1"), 4000, t => graf($("g1"), { ...RAD, nach: (add, P) => {
    const x = 3 * weich(t, 400, 1900), fertig = x >= 3, c = [[x, x + 5, BLAU], [x, 2 * x + 2, GRUEN]].map(([a, b, f]) => el("circle", { cx: P(a, b)[0], cy: P(a, b)[1], r: 14, fill: f }));
    if (!fertig) return c.forEach(add); const k = el("circle", { cx: P(3, 8)[0], cy: P(3, 8)[1], r: 14, fill: "var(--text)" }), e = gross([P(3, 0)[0] + 24, P(0, 7.35)[1]], "Intersection", "", "start", 34), z = gross([P(3, 0)[0] + 24, P(0, 6.55)[1]], "(3, 8)", "", "start", 34); for (const q of [k, e, z]) add(q); nameFliegt(e, t, 2300, [560, 400], [k]); nameFliegt(z, t, 2300, [560, 440]);
  } }), 93) }]);
graf($("g2"), { ...RAD, marke: [3, 8], nach: (add, P) => add(gross([P(3, 0)[0] + 26, P(0, 7.35)[1]], "(3, 8)", "", "start", 36)) });
$("heft-4").innerHTML = heftSchritte([
  ["Number the equations.", `${nr("I")}y = x + 5<br>${nr("II")}y = 2x + 2`],
  ["At the point of intersection, y is the same number on both lines. So x + 5 and 2x + 2 are equal there, too. You can set them equal.", `x + 5 = 2x + 2${um("− x")}`],
  ["x should be on only one side of the equation. So subtract x from both sides.", `5 = x + 2${um("− 2")}`],
  ["Subtract 2 from both sides. x is alone.", "3 = x"],
  ["Put 3 in for x in I.", "y = 3 + 5 = 8"],
  ["Check in both equations, with x = 3 and y = 8.", `${nr("I")}3 + 5 = 8 ✓<br>${nr("II")}2 · 3 + 2 = 8 ✓`],
  ["Write down the point of intersection, first x, then y.", "(3, 8)"]]);
const PAR = { geraden: [{ m: 2, t: 4, farbe: BLAU, name: ["I", 2, -34, -6] }, { m: 2, t: 1, farbe: GRUEN, name: ["II", 3.4, 40, 10] }] };
graf($("g3"), PAR); $("g3").setAttribute("aria-label", "Coordinate plane with two lines: y = 2x + 4 and y = 2x + 1.");
auswahl($("a-parallel"), { frage: "Do the lines ever meet? If so, where?", antworten: [
  ["Yes, farther up, outside the picture", false, "Compare the slopes: For every 1 to the right, both go up exactly 2. Do they ever get closer?"],
  ["No, nowhere", true, "Both have slope 2, so the gap between them always stays 3. You also see it when you set them equal: If you subtract 2x from both sides, 2x + 4 = 2x + 1 becomes 4 = 1. That is never true. There is no solution."],
  ["Yes, at x = 0", false, "At x = 0, one line is at 4 and the other is at 1. They don’t meet there."]],
  dann: () => { bewegung($("g3"), 3000, t => graf($("g3"), { ...PAR, nach: (add, P) => { const x = 2.8 * weich(t, 400, 2300), p = P(x, 2 * x + 1), q = P(x, 2 * x + 4); add(linie(p, q, { stroke: LILA, "stroke-width": 7 })); add(gross([p[0] + 16, (p[1] + q[1]) / 2], "3", "t-z", "start", 38)); } }), 93); $("parallel-mehr").hidden = false; } });
function festBild(id, x, y) {
  const add = leer($(id), 356), z = [["Student ticket", "€2", x, "t-z"], ["Adult ticket", "€5", y, "t-klein"]];
  add(el("rect", { x: 12, y: 10, width: 696, height: 336, rx: 10, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 3 })); add(gross([30, 40], "Ticket", "", "start", 32)); add(gross([470, 40], "Price", "", "end", 32)); add(gross([690, 40], "How many", "", "end", 32)); add(linie([30, 66], [690, 66], { stroke: "var(--linie)", "stroke-width": 3 }));
  z.forEach(([t, p, n, f], i) => { const yy = 104 + i * 62; add(gross([30, yy], t, "", "start", 37)); add(gross([470, yy], p, "t-gross", "end", 38)); add(gross([690, yy], n, f, "end", 42)); });
  add(linie([30, 204], [690, 204], { stroke: "var(--text)", "stroke-width": 3 })); [["all tickets", "40"], ["Money in cash box", "€110"]].forEach(([a, b], i) => { add(gross([30, 242 + i * 62], a, "", "start", 37)); add(gross([690, 242 + i * 62], b, "t-gross", "end", 40)); });
  $(id).setAttribute("aria-label", `Student ticket 2 euros, number ${x}. Adult ticket 5 euros, number ${y}. All tickets: 40. Money in the cash box: 110 euros.`);
}
festBild("a1", "x", "y"); festBild("a2", "x = ?", "y = ?");
auswahl($("a-text"), { frage: "Which two equations fit?", antworten: [
  ["x + y = 110 and 2x + 5y = 40", false, "x + y counts tickets, not euros. How many tickets are there?"],
  ["x + y = 40 and 5x + 2y = 110", false, "The first one is right. But in the second one, students pay €5 and adults pay €2. It’s the other way around."],
  ["x + y = 40 and 2x + 5y = 110", true, "The first equation counts the tickets. The second counts the money: €2 for each student ticket and €5 for each adult ticket."],
  ["x + y = 40 and 7 · (x + y) = 110", false, "Then every ticket would cost €7. But each ticket has only one price: €2 or €5."]] });
$("a-fest").insertAdjacentHTML("beforebegin", `<p class="kern">${nr("I")}<span class="nowrap">x + y = 40</span><br>${nr("II")}<span class="nowrap">2x + 5y = 110</span></p>`);
nacheinander($("a-fest"), [
  { frage: "You want x to drop out when you subtract. Which equation do you multiply by 2?", ok: "II has 2x, but I has only x. Equation I times 2 gives: 2x + 2y = 80. Now both have 2x.",
    antworten: [["Equation I", null], ["Equation II", "Then it has 4x, but I has only one x. That doesn’t get rid of x."], ["Both", "Then I has 2x and II has 4x. That’s still not the same amount."]] },
  { frage: "Subtract the new equation 2x + 2y = 80 from II. How many adult tickets were sold?", einheit: "tickets", wert: 10, ok: "5y − 2y = 3y and 110 − 80 = 30. So 3y = 30 and y = 10.", nach: () => festBild("a2", "x = ?", 10),
    fehler: [{ wert: 30, text: "30 fits 3y = 30, and 30 is also the number of student tickets. But the question asks for the adult tickets." }, { wert: 70, text: "You worked out 110 − 40 without doubling I first. Then there is still an x left. Subtract the doubled equation." }, { wert: 17.5, text: "You divided 70 by 4. But with II − I, there is still an x left. Subtract the doubled equation." }, { wert: 23.33, tol: .05, text: "You subtracted 40 instead of 80." }, { wert: 22, text: "You divided 110 by 5. But the €110 also includes the money for the student tickets." }],
    sonst: "Left side minus left side, right side minus right side. What is left?", hilfen: ["Left side: 2x drops out, and 5y − 2y = 3y.", "Right side: 110 − 80 = 30. So 3y = 30.", "30 ÷ 3 = 10."] },
  { frage: "And how many student tickets?", einheit: "tickets", wert: 30, ok: "From I: 40 − 10 = 30. Check in I: 30 + 10 = 40 ✓. Check in II: 2 · 30 + 5 · 10 = 110 ✓.", nach: () => fertigBild($("a2"), () => festBild("a2", 30, 10)),
    fehler: [{ wert: 50, text: "You added. But there are 40 tickets in all." }, { wert: 100, text: "You worked out 110 − 10. But 110 is euros, and 10 is tickets." }, { wert: 60, text: "€60 is what the students paid. The question asks for the number of tickets." }], sonst: "There are 40 tickets in all.", hilfen: ["Equation I: x + y = 40. Put in 10 for y.", "40 − 10 = 30."] }]);
const zf = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), mal = (a, s) => (a === 1 ? "" : a) + s, y2 = b => `${b < 0 ? "−" : "+"} ${mal(Math.abs(b), "y")}`;
const lin = (a, b, c) => `${mal(a, "x")} ${y2(b)} = ${c}`, probe = (a, b, x, y, c) => `${a === 1 ? "" : a + " · "}${x} ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b) + " · "}${y} = ${c}`;
const BEIDE = "We want two numbers, x and y. Both equations are true for the same two numbers.";
function zweite(was, x, y, g, name, h, hname) {
  const [a, b, c] = g, k = was === "y" ? b : a, bek = was === "y" ? a * x : b * y, l = was === "y" ? y : x, da = was === "y" ? x : y, wer = was === "y" ? "x" : "y", K = Math.abs(k), rest = Math.abs(c - bek);
  const ein = was === "y" ? `${a === 1 ? "" : a + " · "}${x} ${y2(b)} = ${c}` : `${mal(a, "x")} ${b < 0 ? "−" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b) + " · "}${y} = ${c}`;
  return { frage: `What is ${was}?`, wert: l, ok: `Substitute ${da} for ${wer} in ${name}: ${ein}, so ${was} = ${l}. Check in ${name}: ${probe(a, b, x, y, c)} ✓. Check in ${hname}: ${probe(...h.slice(0, 2), x, y, h[2])} ✓.`,
    fehler: [{ wert: da, text: `${da} is ${wer}. Put it into one of the equations.` }, ...(K > 1 ? [{ wert: rest, text: `${mal(K, was)} = ${rest} is right. You still need to divide.` }] : []), { wert: Math.abs(c + bek) / K, text: "Check your plus and minus signs as you solve. Put your number back in to check." }, { wert: -l, text: "Only the sign is wrong. Put your number back in to check." }],
    sonst: `Put ${da} in for ${wer} in Equation ${name}.`, hilfen: [`Put ${da} in for ${wer} in ${name}: ${ein}.`, ...(K > 1 || k < 0 ? [`Then ${mal(K, was)} = ${rest}.`] : []), `So ${was} = ${l}.`] };
}
const S7 = z => fertigBild($("s7"), () => alsBild("s7", z));
const ARTEN = {
  ab(g) {
    const a2 = zf(1, 3), a1 = a2 + zf(2, 3), b = zf(1, 3), x = zf(2, 6), y = zf(1, 6), c1 = a1 * x + b * y, c2 = a2 * x + b * y, d = a1 - a2, r = c1 - c2;
    const bild = st => [{ n: "I", z: [mal(a1, "x"), y2(b), String(c1)] }, { n: "II", z: [mal(a2, "x"), y2(b), String(c2)] }, { strich: true }, { n: st || g ? "I − II" : "?", z: st ? [mal(d, "x"), "", String(r)] : ["?", "", "?"] }, { ende: [st > 1 ? x : "?", st > 2 ? y : "?"] }];
    const s1 = { frage: "Work out I − II, and y drops out. What number is on the right side?", wert: r, auch: x, ok: `${c1} − ${c2} = ${r}, and on the left ${mal(a1, "x")} − ${mal(a2, "x")} = ${mal(d, "x")}. So ${mal(d, "x")} = ${r}.`, nach: () => verrechnen($("s7"), bild(1), 0, 1, 1, 3), fehler: [{ wert: c1 + c2, text: "You added. “I − II” means subtract." }], sonst: "Right side minus right side.", hilfen: [`The right side of I is ${c1}, and the right side of II is ${c2}.`, `${c1} − ${c2} = ${r}.`] };
    const s2 = { frage: "What is x?", wert: x, ok: `${g ? "" : `I − II: ${mal(d, "x")} = ${r}. `}${r} ÷ ${d} = ${x}, so x = ${x}.`, nach: () => g ? S7(bild(2)) : verrechnen($("s7"), bild(2), 0, 1, 1, 3), fehler: [{ wert: r, text: `${mal(d, "x")} = ${r}. You still need to divide.` }, { wert: r - d, text: `${mal(d, "x")} means ${d} times x. Divide instead of subtracting.` }, { wert: (c1 + c2) / (a1 + a2), text: "You added. Then y is left over. Subtract." }], sonst: `y shows up the same number of times in both equations. What helps then?`, hilfen: [...(g ? [] : [`Both have ${mal(b, "y")}. Work out I − II.`, `Left side: ${mal(a1, "x")} − ${mal(a2, "x")} = ${mal(d, "x")}. Right side: ${c1} − ${c2} = ${r}.`]), `Divide both sides by ${d}.`, `${r} ÷ ${d} = ${x}.`] };
    return { ok: r !== x && x !== y, text: BEIDE, start: () => S7(bild(0)), liste: [...(g ? [s1] : []), s2, { ...zweite("y", x, y, [a2, b, c2], "II", [a1, b, c1], "I"), nach: () => S7(bild(3)) }] };
  },
  rueck() {
    const x = zf(2, 6), y = zf(1, 5), a1 = zf(1, 3), b1 = zf(1, 3), a2 = zf(2, 5), b2 = zf(2, 3) * (Math.random() < .4 ? -1 : 1), c1 = a1 * x + b1 * y, w = a2 * x + b2 * y, B = Math.abs(b2);
    const bild = q => [{ n: "I", z: [mal(a1, "x"), y2(b1), String(c1)] }, { n: "II", z: [mal(a2, "x"), y2(b2), q] }, { ende: [x, y] }];
    return { ok: w > 0 && x !== y && a2 !== b2, text: `This time you already know the solution: x = ${x} and y = ${y}. But the number on the right side of Equation II is missing.`, start: () => S7(bild("?")), liste: [{ frage: "Which number goes in place of the question mark in II?", wert: w, ok: `${a2} · ${x} ${b2 < 0 ? "−" : "+"} ${B} · ${y} = ${a2 * x} ${b2 < 0 ? "−" : "+"} ${B * y} = ${w}.`, nach: () => S7(bild(String(w))),
      fehler: [{ wert: a2 * x - b2 * y, text: `Look at the sign in front of ${mal(B, "y")}.` }, { wert: a2 * y + b2 * x, text: "You swapped x and y." }, { wert: a2 + x + b2 + y, text: `${mal(a2, "x")} means ${a2} times x, not plus.` }, { wert: c1, text: "That’s the number from Equation I. II has different numbers in front of x and y." }, { wert: a2 * x, text: `That’s only ${mal(a2, "x")}. The part with y is still missing.` }], sonst: "Put both numbers into Equation II.", hilfen: [`Substitute: ${a2} · ${x} ${b2 < 0 ? "−" : "+"} ${B} · ${y}.`, `First: ${a2 * x} ${b2 < 0 ? "−" : "+"} ${B * y}.`, `That gives ${w}.`] }] };
  },
  ein(g) {
    const b = zf(1, 4), a = zf(1, 4), k = zf(2, 3), x = zf(2, 5), y = x + b, d = a * x + k * y, n = a + k, r = k * b;
    const bild = st => einsetzBild("s7", { I: `y = x + ${b}`, II: `${lin(a, k, d)}`, III: st ? `${n}x + ${r} = ${d}` : `${mal(a, "x")} + ${k} · (?) = ${d}`, ende: [st > 1 ? x : "?", st > 2 ? y : "?"] });
    const s1 = { frage: `Substitute x + ${b} for y in II and distribute. How many x’s are on the left side in all?`, einheit: "x", wert: n, auch: x, ok: `${mal(a, "x")} + ${k} · (x + ${b}) = ${mal(a, "x")} + ${k}x + ${r}. So ${n}x + ${r} = ${d}.`, nach: () => bild(1), fehler: [{ wert: a + 1, text: `There is a ${k} in front of the parentheses. So that’s ${k} times x.` }, { wert: a * k, text: "There is a plus sign between the x terms, not a times sign." }], sonst: `Write down: ${mal(a, "x")} + ${k} · (x + ${b}).`, hilfen: [`${k} · (x + ${b}) = ${k}x + ${r}.`, `${mal(a, "x")} + ${k}x = ${n}x, so ${n} x’s.`] };
    const s2 = { frage: "What is x?", wert: x, ok: `${g ? "" : `After substituting: ${n}x + ${r} = ${d}. `}Subtract ${r} from both sides: ${n}x = ${d - r}. So x = ${x}.`, nach: () => bild(2), fehler: [{ wert: d - r, text: `${n}x = ${d - r}. You still need to divide.` }, { wert: (d - b) / n, text: `The ${k} in front of the parentheses applies to the ${b}, too.` }, { wert: (d + r) / n, text: `Subtract ${r} from both sides instead of adding it.` }, { wert: d / n, text: `You didn’t subtract ${r}.` }, { wert: (d - r) / (a + 1), text: `The ${k} in front of the parentheses applies to the x, too.` }], sonst: `y and x + ${b} are the same number. Substitute x + ${b} into II.`, hilfen: [...(g ? [] : [`Substitute: ${mal(a, "x")} + ${k} · (x + ${b}) = ${d}.`, `Distribute and combine like terms: ${n}x + ${r} = ${d}.`]), `Subtract ${r} from both sides: ${n}x = ${d - r}.`, `${d - r} ÷ ${n} = ${x}.`] };
    return { ok: n !== x && r !== n && d - r !== d && a + 1 !== x && a * k !== x, text: BEIDE, start: () => bild(0), liste: [...(g ? [s1] : []), s2, { frage: "What is y?", wert: y, ok: `From I: y = ${x} + ${b} = ${y}. Check in I: ${y} = ${x} + ${b} ✓. Check in II: ${probe(a, k, x, y, d)} ✓.`, nach: () => bild(3), fehler: [{ wert: x - b, text: `I says x + ${b}, not minus.` }, { wert: x, text: `${x} is x. Put it into Equation I.` }], sonst: `Put ${x} in for x in Equation I.`, hilfen: [`Equation I says: y = x + ${b}.`, `${x} + ${b} = ${y}.`] }] };
  },
  dopp() {
    const b = zf(1, 3), a2 = zf(1, 2), a1 = 2 * a2 + zf(1, 3), x = zf(2, 6), y = zf(1, 5), c1 = a1 * x + 2 * b * y, c2 = a2 * x + b * y, d = a1 - 2 * a2, r = c1 - 2 * c2;
    const bild = st => [{ n: "I", z: [mal(a1, "x"), y2(2 * b), String(c1)] }, { n: "II", z: [mal(a2, "x"), y2(b), String(c2)] }, { n: "2 · II", z: st ? [mal(2 * a2, "x"), y2(2 * b), String(2 * c2)] : ["?", "?", "?"] }, { strich: true }, { n: "I − 2 · II", z: st > 1 ? [mal(d, "x"), "", String(r)] : ["?", "", "?"] }, { ende: [st > 1 ? x : "?", st > 2 ? y : "?"] }];
    return { ok: x !== y && 2 * c2 !== x, text: BEIDE, start: () => S7(bild(0)), liste: [
      { frage: "Multiply Equation II by 2. What number is on the right side then?", wert: 2 * c2, auch: x, ok: `2 · ${c2} = ${2 * c2}. So ${lin(2 * a2, 2 * b, 2 * c2)}.`, nach: () => S7(bild(1)), fehler: [{ wert: c2, text: "You have to double the right side, too, or the equation isn’t true anymore." }, { wert: c2 + 2, text: "Doubling means times 2, not plus 2." }, { wert: 2 * c1, text: "You doubled Equation I. The question asks about II." }], sonst: "Double the right side of II.", hilfen: [`The right side of II is ${c2}.`, `2 · ${c2} = ${2 * c2}.`] },
      { frage: "Subtract the new equation from I. What is x?", wert: x, ok: `${mal(d, "x")} = ${c1} − ${2 * c2} = ${r}, so x = ${x}.`, nach: () => verrechnen($("s7"), bild(2), 0, 2, 1, 4), fehler: [...(d > 1 ? [{ wert: r, text: `${mal(d, "x")} = ${r}. You still need to divide.` }] : []), { wert: (c1 - c2) / d, text: "Subtract the doubled equation, not II itself." }, { wert: (c1 + 2 * c2) / (a1 + 2 * a2), text: "You added. Then y doesn’t drop out." }], sonst: "Left side minus left side, right side minus right side.", hilfen: [`Left side: ${mal(a1, "x")} − ${mal(2 * a2, "x")} = ${mal(d, "x")}. y drops out.`, `Right side: ${c1} − ${2 * c2} = ${r}.`, `So x = ${x}.`] },
      { ...zweite("y", x, y, [a2, b, c2], "II", [a1, 2 * b, c1], "I"), nach: () => S7(bild(3)) }] };
  },
  plus() {
    const b = zf(1, 3), a1 = zf(1, 3), a2 = zf(1, 3), x = zf(3, 7), y = zf(1, 4), c1 = a1 * x + b * y, c2 = a2 * x - b * y, n = a1 + a2, r = c1 + c2;
    const bild = st => [{ n: "I", z: [mal(a1, "x"), y2(b), String(c1)] }, { n: "II", z: [mal(a2, "x"), y2(-b), String(c2)] }, { strich: true }, { n: st ? "I + II" : "?", z: st ? [mal(n, "x"), "", String(r)] : ["?", "", "?"] }, { ende: [st ? x : "?", st > 1 ? y : "?"] }];
    return { ok: c2 > 0 && x !== y, text: BEIDE, start: () => S7(bild(0)), liste: [
      { frage: "What is x?", wert: x, ok: `One has ${y2(b)}, the other ${y2(-b)}: With I + II, y drops out. ${mal(n, "x")} = ${r}, so x = ${x}.`, nach: () => verrechnen($("s7"), bild(1), 0, 1, 1, 3), fehler: [{ wert: r, text: `${mal(n, "x")} = ${r}. You still need to divide.` }, { wert: c1 - c2, text: "You subtracted. Then y doesn’t drop out, because the signs in front of the y terms are different." }, ...(a1 !== a2 ? [{ wert: (c1 - c2) / Math.abs(a1 - a2), text: "You subtracted. Then y doesn’t drop out, because the signs in front of the y terms are different." }] : []), { wert: (c1 - c2) / n, text: "You added on the left and subtracted on the right. Do the same thing on both sides." }], sonst: `One equation has ${y2(b)}, the other ${y2(-b)}. What do you do to make y drop out?`, hilfen: ["The signs in front of the y terms are different. Work out I + II.", `Left side: ${mal(a1, "x")} + ${mal(a2, "x")} = ${mal(n, "x")}. Right side: ${c1} + ${c2} = ${r}.`, `${r} ÷ ${n} = ${x}.`] },
      { ...zweite("y", x, y, [a1, b, c1], "I", [a2, -b, c2], "II"), nach: () => S7(bild(2)) }] };
  },
  minus() {
    const a = zf(1, 4), p = zf(1, 4), q = zf(1, 3), x = zf(3, 7), y = zf(1, 5), c1 = a * x + p * y, c2 = a * x - q * y, n = p + q, r = c1 - c2;
    const bild = st => [{ n: "I", z: [mal(a, "x"), y2(p), String(c1)] }, { n: "II", z: [mal(a, "x"), y2(-q), String(c2)] }, { strich: true }, { n: st ? "I − II" : "?", z: st ? ["", mal(n, "y"), String(r)] : ["?", "?", "?"] }, { ende: [st > 1 ? x : "?", st ? y : "?"] }];
    return { ok: c2 > 0 && x !== y && p !== q, text: BEIDE, start: () => S7(bild(0)), liste: [
      { frage: "Start with y. What is y?", wert: y, ok: `I − II: ${mal(p, "y")} − (−${mal(q, "y")}) = ${mal(n, "y")} and ${c1} − ${c2} = ${r}. So y = ${y}.`, nach: () => verrechnen($("s7"), bild(1), 0, 1, 0, 3), fehler: [{ wert: r / (p - q), text: `You worked out ${mal(p, "y")} − ${mal(q, "y")}. But II has a minus sign in front of ${mal(q, "y")}. When you subtract, it becomes a plus.` }, { wert: r / (q - p), text: "Check the sign: II has a minus. When you subtract, it becomes a plus." }, { wert: r, text: `${mal(n, "y")} = ${r}. You still need to divide.` }, { wert: (c1 + c2) / n, text: `You added on the right side. With I − II, you subtract on the right, too.` }], sonst: `Both equations have ${mal(a, "x")}. Work out I − II and watch for the minus in II.`, hilfen: [`Both have ${mal(a, "x")}. Work out I − II.`, `${mal(p, "y")} − (−${mal(q, "y")}) = ${mal(p, "y")} + ${mal(q, "y")} = ${mal(n, "y")}. Right side: ${c1} − ${c2} = ${r}.`, `${r} ÷ ${n} = ${y}.`] },
      { ...zweite("x", x, y, [a, p, c1], "I", [a, -q, c2], "II"), nach: () => S7(bild(2)) }] };
  },
  gleich() {
    const m1 = zf(1, 2), m2 = m1 + zf(1, 2), x = zf(2, 5), t2 = zf(1, 4), t1 = t2 + (m2 - m1) * x, y = m1 * x + t1, d = m2 - m1, r = t1 - t2, A = `y = ${mal(m1, "x")} + ${t1}`, B = `y = ${mal(m2, "x")} + ${t2}`, xm = x * 1.6, ym = y * 1.25;
    const bild = st => { graf($("s7"), { xm, ym, zy: 380 / ym, stumm: true, geraden: [{ m: m1, t: t1, farbe: BLAU, name: ["I", x * .3, -6, -30] }, { m: m2, t: t2, farbe: GRUEN, name: ["II", x * .3, 26, 28] }], marke: [x, y, st ? String(x) : "?", st > 1 ? String(y) : "?"] }); $("s7").setAttribute("aria-label", `Two lines, ${A} and ${B}. They cross. x = ${st ? x : "unknown"}, y = ${st > 1 ? y : "unknown"}.`); };
    return { ok: x !== y && r !== x, text: `Where do the two lines cross? Work it out.<br><strong class="t3 nowrap">I: ${A}</strong><br><strong class="tb nowrap">II: ${B}</strong>`, start: () => bild(0), liste: [
      { frage: "What is x at the point of intersection?", wert: x, ok: `${mal(m1, "x")} + ${t1} = ${mal(m2, "x")} + ${t2}. Subtract ${mal(m1, "x")} and ${t2} from both sides: ${r} = ${mal(d, "x")}, so x = ${x}.`, nach: () => bild(1), fehler: [...(d > 1 ? [{ wert: r, text: `${mal(d, "x")} = ${r}. You still need to divide.` }] : []), { wert: (t1 + t2) / d, text: "You added the starting values. Subtract the same thing from both sides." }, { wert: r / (m1 + m2), text: `You added the x terms. Subtract ${mal(m1, "x")} from both sides.` }, { wert: y, text: "That’s y. The question asks for x first." }], sonst: "At the point of intersection, y is the same for both. Set the right sides equal.", hilfen: [`Set them equal: ${mal(m1, "x")} + ${t1} = ${mal(m2, "x")} + ${t2}.`, `Subtract ${mal(m1, "x")} from both sides: ${t1} = ${mal(d, "x")} + ${t2}.`, `Subtract ${t2} from both sides: ${r} = ${mal(d, "x")}.`, `So x = ${x}.`] },
      { frage: "And what is y?", wert: y, ok: `In I: y = ${m1 === 1 ? "" : m1 + " · "}${x} + ${t1} = ${y}. Check in I: ${m1 === 1 ? "" : m1 + " · "}${x} + ${t1} = ${y} ✓. Check in II: ${m2} · ${x} + ${t2} = ${y} ✓. Intersection: (${x}, ${y}).`, nach: () => bild(2), fehler: [{ wert: x, text: `${x} is x. Put it into I or II.` }, { wert: m1 * x, text: `You forgot the + ${t1}.` }, { wert: m2 * x, text: `You forgot the + ${t2}.` }], sonst: `Put ${x} in for x in I.`, hilfen: [`Put ${x} in for x in I: y = ${m1 === 1 ? "" : m1 + " · "}${x} + ${t1}.`, `That gives ${y}.`] }] };
  }
};
const PLAN = ["ab", "ein"], UEBEN = sortenZiel({ dopp: "Double first", ab: "Subtract", gleich: "Intersection", ein: "Substitution" }), MOEGLICH = ["ab", "rueck", "ein", "dopp", "gleich", "plus", "minus"];
const zufall = s => (s.fehler || []).some(f => Math.abs(f.wert - s.wert) < 1e-6);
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
window.pruefLoesung = () => fig.liste[fig.nr].wert;
const falsch = st => [{ n: "I", z: ["3x", "+ 2y", "18"] }, { n: "II", z: ["3x", "− y", "9"] }, ...(st === null ? [] : [{ strich: true }, { n: "I − II", z: ["", st ? "3y" : "?", "9"] }, { ende: [st > 1 ? 4 : "?", st ? 3 : "?"] }])];
alsBild("f1", falsch(null));
erwisch([["I work out I − II. Then 3x drops out.", "This line is right. Both equations have 3x, and 3x − 3x = 0."], ["Right side: 18 − 9 = 9.", "This line is right. Right side minus right side is 9."], ["On the left, I − II leaves: y.", null], ["So y = 9.", "y = 9 is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 3: "On the left, I − II leaves: 2y − (−y) = 3y.", 4: "So 3y = 9, and y = 3." }, tipp: "Look closely at the signs in Equation II.", ok: "Equation II has − y. When you subtract, it becomes a plus: 2y − (−y) = 3y. So the right work is 3y = 9 and y = 3. From II, 3x − 3 = 9, so x = 4." });
$("zeilen").querySelectorAll("button")[2].addEventListener("click", () => { if (!$("f1").dataset.fertig) { $("f1").dataset.fertig = 1; verrechnen($("f1"), falsch(2), 0, 1, 0, 3); } });
const E = o => eisstand($("sz"), { limos: 2, bon: "€?", ...o });
E(); $("sz").setAttribute("aria-label", "Professor Thumb is holding an ice cream cone at an ice cream stand. The price sign says: cone 2 euros, soda 3 euros. There are 2 sodas on the counter. Receipt: 1 cone, 2 sodas, paid 10 euros, change: unknown.");
async function nochEins() {
  const sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = false; }, liegt = { bon: "€2", eis: 0, pfuetze: 1, kugel: [EIS_X - 4, BODEN - 2, 28, 10] };
  $("ende-titel").textContent = "You did it. Two numbers at once."; $("ende-rest").hidden = false; $("sz").setAttribute("aria-label", "Professor Thumb’s ice cream has fallen on the ground. He still has 2 euros of change.");
  const ende = "“€2 back. That’s exactly what a cone costs!”";
  if (ruhig) { E(liegt); return sag(ende); }
  E({ bon: "€2" }); $("sz").closest(".rahmen").classList.add("klebt"); await warte(1500); sag("“Thank you! That deserves a bow.”"); await warte(900);
  await verlauf(700, u => E({ bon: "€2", prof: { w: -9 * weich(u, 0, 1) } }));
  await verlauf(480, u => E({ bon: "€2", eis: 0, prof: { w: -9 }, kugel: [EIS_X - 40 + 36 * u, fall(u, EIS_Y), 24, 22] }));
  await verlauf(600, u => E({ ...liegt, prof: { w: -9 * (1 - u) } })); await warte(700); sag(ende);
}
aufgabe($("a-ende"), { frage: "How many euros does he get back?", einheit: "€", wert: 2, ok: "2 + 2 · 3 = 8, and 10 − 8 = 2. He gets €2 back.", dann: nochEins,
  fehler: [{ wert: 8, text: "€8 is what everything costs together. But he paid with €10." }, { wert: 5, text: "You counted only one soda. He buys two." }, { wert: 3, text: "You swapped the prices: A cone costs €2, and a soda costs €3." }],
  sonst: "What do 1 cone and 2 sodas cost together?", hilfen: ["A cone costs €2. Two sodas cost 2 · 3 = €6.", "That’s €8 together.", "10 − 8 = 2."] });
const fest = wo => { const w = document.createTreeWalker(wo, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const n = t.data.replace(/ ([+−·:=]) (?=[\dxy?(])/g, "\u00a0$1\u00a0").replace(/(\d) (?=€|✓)/g, "$1\u00a0"); if (n !== t.data) t.data = n; } };
new MutationObserver(l => l.forEach(m => m.target.closest?.("svg") || fest(m.target))).observe(document.querySelector("main"), { childList: true, subtree: true });
fest(document.querySelector("main"));
nachAntwort("a-verdoppeln", { satz: "“Buying the same thing twice. I’ll eat the popcorn for the check.”" });
nachHilfe("a-karten", { seite: "links" });
nachAntwort("zeilen-text", { gesicht: "verlegen" });
starten();

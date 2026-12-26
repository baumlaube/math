/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const OR = "var(--klein)", LI = "var(--z)", BL = "var(--gross)", GR = "var(--gut)", TX = "var(--text)", LE = "var(--leise)";
const spiel = (svg, ms, bild) => bewegung(svg, ms, bild, 93);
const leeren = (svg, h, b = 720) => { svg.setAttribute("viewBox", `0 0 ${b} ${Math.round(h)}`); svg.replaceChildren(); return e => (svg.append(e), e); };
const rechteck = (x, y, b, h, attr = {}) => el("rect", { x, y, width: b, height: h, ...attr });
const gross = (e, px = 44) => { e.style.fontSize = px + "px"; return e; };
const nw = t => `<span class="nowrap">${t}</span>`, mi = n => zahl(n);
const kasten = (v, dran) => `<span class="luecke${dran ? " dran" : ""}">${v || "&nbsp;"}</span>`;
const pm = n => n > 0 ? ` + ${zahl(n)}` : n < 0 ? ` − ${zahl(-n)}` : "";
const glied = b => b ? `${b > 0 ? " + " : " − "}${Math.abs(b) === 1 ? "" : zahl(Math.abs(b))}x` : "";
const vor = a => a === 1 ? "" : a === -1 ? "−" : `${zahl(a)} · `;
const lang = (b, c, a = 1) => `y = ${a === 1 ? "" : a === -1 ? "−" : zahl(a)}x²${glied(b)}${pm(c)}`;
const form = (a, d, e) => `y = ${vor(a)}(x${pm(-d)})²${pm(e)}`;
const S = (d, e) => `V(${mi(d)}, ${mi(e)})`;
const fest = t => String(t).replace(/\(([^()<>]{1,14})\)/g, m => m.replace(/ /g, "\u00a0")).replace(/ · /g, "\u00a0·\u00a0").replace(/ ([=+−:]) (?=[\d(x−y])/g, " $1\u00a0").replace(/(\d) (?=(?:m|m²|cm|s)\b)/g, "$1\u00a0");
function felder(ziel, { frage, felder: fs, nach = "", zeilen = false, ok, hilfen, dann, offen = false }) {
  ziel.hidden = false;
  const ein = (f, i) => `<input type="text" inputmode="decimal" autocomplete="off" data-i="${i}" aria-label="${f.name || "Deine Antwort"}${f.einheit ? " in " + f.einheit : ""}">`;
  ziel.innerHTML = `<div class="aufgabe"><p>${fest(frage)}</p><form class="eingabe"><span class="paar${zeilen ? " zeilen" : ""}">${fs.map((f, i) => zeilen ? `<label><span>${f.vor}</span><span class="nowrap">${ein(f, i)} ${f.einheit || ""}</span></label>` : `${f.vor || ""}${ein(f, i)}${f.einheit ? ` ${f.einheit}` : ""}`).join("")}${nach}</span> <button type="button" class="minus" aria-label="Add or remove a minus sign">−</button><button class="haupt">${symbol("check")}Check</button><button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button></form><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), da = fs.map(() => false), feld = i => box.querySelector(`input[data-i="${i}"]`);
  let versuche = 0, stufe = 0, zu = false, zuletzt = 0;
  const zeig = (html, art) => { aus.className = "antwort " + art; aus.innerHTML = fest(html); inSicht(aus); }, hilfeText = () => hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, hilfen.length); if (stufe === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  h.onclick = () => { mehr(); zeig(hilfeText(), "hinweis"); };
  box.querySelectorAll("input").forEach(e => { e.onfocus = () => { zuletzt = +e.dataset.i; }; });
  const m = box.querySelector(".minus"); m.onpointerdown = e => e.preventDefault();
  m.onclick = () => { if (zu) return; const f = feld(zuletzt) || box.querySelector("input"); f.value = /^\s*[−–-]/.test(f.value) ? f.value.replace(/^\s*[−–-]\s*/, "") : "−" + f.value; f.focus({ preventScroll: true }); f.setSelectionRange(f.value.length, f.value.length); };
  box.querySelector("form").onsubmit = e => {
    e.preventDefault(); if (zu) return;
    if (fs.length === 2 && !da[0] && !da[1] && !feld(1).value.trim()) { const t = feld(0).value.replace(/[vV()]/g, "").split(/[|;,]/); if (t.length === 2 && t[1]) { feld(0).value = t[0]; feld(1).value = t[1]; } }
    const voll = fs.map((f, i) => i).filter(i => !da[i] && feld(i).value.trim());
    if (!voll.length || voll.some(i => isNaN(liesEn(feld(i).value)))) return zeig(`<p>Please type ${fs.length > 1 && !da.some(Boolean) ? "a number in each box" : "a number"}, no words.</p>`, "hinweis");
    let falsch = null, gut = [];
    for (const i of voll) { const n = liesEn(feld(i).value); if (nahe(n, fs[i].wert, .006)) { da[i] = true; gut.push(i); const b = document.createElement("b"); b.className = "fest"; b.textContent = mi(fs[i].wert); feld(i).replaceWith(b); } else falsch ??= [i, n]; }
    if (da.every(Boolean)) {
      zu = true; box.classList.add("geloest"); m.hidden = h.hidden = box.querySelector(".haupt").hidden = true;
      zeig(`<p><strong>Correct.</strong> ${ok}</p>`, "ok"); if (!offen) geloest(ziel, aus); dann && dann(versuche, stufe); return;
    }
    const lob = gut.length ? `<strong>${mi(fs[gut[0]].wert)} is correct.</strong> ` : "";
    if (!falsch) { const i = da.indexOf(false); zeig(`<p>${lob}Now fill in the other box.</p>`, "hinweis"); feld(i).focus({ preventScroll: true }); return; }
    versuche++; const [i, n] = falsch, f = naechsterFehler(fs[i].fehler || [], n, .02);
    let t = `<p>${lob}${f ? f.text : typeof fs[i].sonst === "function" ? fs[i].sonst(n) : fs[i].sonst}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Let’s go through it together:</strong></p>" + hilfeText(); }
    zeig(t, "hinweis"); feld(i).focus({ preventScroll: true }); feld(i).select();
  };
}
function wahl(ziel, { frage, antworten, hilfen = [], dann, offen = false }) {
  ziel.hidden = false;
  ziel.innerHTML = `<div class="aufgabe"><p>${fest(frage)}</p><div class="auswahl"></div>${hilfen.length ? `<button type="button" class="hilfe wahl-hilfe">${symbol("lightbulb")}<span>Help me</span></button>` : ""}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"); let n = 0;
  if (h) h.onclick = () => { n++; aus.className = "antwort hinweis"; aus.innerHTML = fest(hilfen.slice(0, n).map(t => `<p>${t}</p>`).join("")); if (n === hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; inSicht(aus); };
  for (const [t, stimmt, rueck] of antworten) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = fest(`<p>${stimmt ? "<strong>Correct.</strong> " : ""}${rueck}</p>`); inSicht(aus);
      if (stimmt) { box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; if (h) h.hidden = true; if (!offen) geloest(ziel, aus); dann && dann(); }
    };
    box.querySelector(".auswahl").append(b);
  }
}
function kette(ziel, schritte, zeile = () => {}, danach = null) {
  const los = (i, schon) => {
    zeile(i); const s = schritte[i], letzter = i + 1 === schritte.length, o = { ...s, offen: !letzter || !!danach, frage: `${schon ? `<span class="schon"><strong>Correct.</strong> ${schon}</span>` : ""}Step ${i + 1} of ${schritte.length + (danach ? 1 : 0)}: ${s.frage}`,
      dann: (...a) => { s.dann?.(...a); if (letzter) { zeile(i + 1); return danach?.(); } los(i + 1, s.ok || s.antworten.find(q => q[1])[2]); ziel.querySelector("input")?.focus({ preventScroll: true }); inSicht(ziel.firstChild); } };
    s.antworten ? wahl(ziel, o) : felder(ziel, o);
  };
  los(0);
}
const einFeld = ({ wert, fehler, sonst, einheit, vor, ...o }) => ({ ...o, felder: [{ wert, fehler, sonst, einheit, vor }] });
const punktFeld = ({ d, e, fd = [], fe = [], sd, se, ...o }) => ({ ...o, nach: ")", felder: [{ vor: "V(", wert: d, fehler: fd, sonst: sd, name: "V, first number" }, { vor: ",", wert: e, fehler: fe, sonst: se, name: "V, second number" }] });
function koord(svg, o) {
  const [x0, x1] = o.x, [y0, y1] = o.y, li = x0 < 0 ? 30 : 76, re = 66, un = y0 < 0 ? 26 : 58, ux = Math.min((720 - li - re) / (x1 - x0), o.ux || 62), uy = o.uy || ux;
  const X0 = li + (720 - li - re - ux * (x1 - x0)) / 2 - x0 * ux, Y0 = 58 + y1 * uy, P = (a, b) => [X0 + a * ux, Y0 - b * uy], add = leeren(svg, 58 + (y1 - y0) * uy + un), gi = { stroke: "var(--linie)", "stroke-width": 2 }, sx = o.sx || 1, sy = o.sy || 1;
  for (let i = x0; i <= x1; i++) add(linie(P(i, y0), P(i, y1), gi));
  for (let j = Math.ceil(y0 / sy) * sy; j <= y1; j += o.gitter || sy) add(linie(P(x0, j), P(x1, j), gi));
  const a = { stroke: TX, "stroke-width": 4 }, xe = P(x1, 0)[0], ye = P(0, y1)[1];
  add(linie(P(x0, 0), [xe + 24, Y0], a)); add(linie(P(0, y0), [X0, ye - 20], a)); add(el("path", { d: `M${xe + 36} ${Y0}l-18 -10v20zM${X0} ${ye - 32}l-10 18h20z`, fill: TX }));
  add(schrift([xe + 44, Y0 + 32], o.xn || "x")); add(schrift([X0 + 20, 24], o.yn || "y", "", "start"));
  if (o.achse && o.achse[1] > 0) add(linie(P(o.achse[0], y1), P(o.achse[0], y1 + (y0 - y1) * o.achse[1]), { stroke: GR, "stroke-width": 5, "stroke-dasharray": "14 12" }));
  for (const k of o.kurven || []) {
    const { a: w = 1, d = 0, e = 0 } = k, r = Math.sqrt(Math.max(0, ((w > 0 ? y1 + .3 * sy : y0 - .3 * sy) - e) / w)), l = Math.max(x0 - .3, d - r, k.von ?? -99), z = Math.min(x1 + .3, d + r, k.bis ?? 99), q = [];
    if (z > l) { for (let i = 0; i <= 90; i++) { const x = l + (z - l) * i / 90; q.push(P(x, w * (x - d) ** 2 + e)); }
      add(el("polyline", { points: punkte(q), fill: "none", stroke: k.farbe || BL, "stroke-width": k.breite || 7, "stroke-linecap": "round", "stroke-linejoin": "round", ...(k.strich ? { "stroke-dasharray": "2 16" } : {}) })); }
  }
  const zahlAn = (p, t, anker) => add(schrift(p, t, "", anker)).style.strokeWidth = "10px";
  for (let i = x0; i <= x1; i++) if (i && i % sx === 0) zahlAn([P(i, 0)[0], Y0 + (o.oben ? -26 : 30)], mi(i));
  for (let j = Math.ceil(y0 / sy) * sy; j <= y1; j += sy) if (j && j !== o.ohne && !(uy < 80 && j === (o.oben ? 1 : -1))) zahlAn([X0 + (o.rechts ? 14 : -(o.weg || 14)), P(0, j)[1] + 2], mi(j), o.rechts ? "start" : "end");
  if (ux >= (o.rechts ? 46 : 72) || x0 === 0) zahlAn([X0 + (o.rechts ? 14 : -14), Y0 + (o.oben ? -26 : 30)], "0", o.rechts ? "start" : "end");
  if (o.deckel && o.deckel[4] > 0) { const [a0, a1, b0, b1, u, fx] = o.deckel, A = P(a0, b1), B = P(a1, b0), g = add(el("g", { opacity: u })); g.append(rechteck(A[0], A[1], B[0] - A[0], B[1] - A[1], { rx: 14, fill: "var(--tipp)", stroke: LE, "stroke-width": 4 }), gross(schrift([P(fx, 0)[0], (A[1] + B[1]) / 2 + 2], "?", "t-z"), 54)); }
  for (const [x, y, t, f = TX, dx = 20, dy = 26] of o.punkte || []) { const q = P(x, y); add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: f })); if (t) { const e = schrift([q[0] + dx, q[1] + dy], t, "", dx < 0 ? "end" : dx ? "start" : "middle"); e.style.fill = f; add(e); } }
  o.nach?.(add, P); svg._P = P; return { add, P };
}
function strecke(add, A, B, farbe, u = 1) {
  if (u <= .03) return; const C = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], w = Math.atan2(B[1] - A[1], B[0] - A[0]) * 180 / Math.PI;
  add(linie(A, C, { stroke: farbe, "stroke-width": 7 })); add(el("path", { d: "M2 0l-20 -12v24z", fill: farbe, transform: `translate(${C[0]} ${C[1]}) rotate(${w})` }));
}
function scheitelName(add, svg, P, a, d, e, t, ab, seite = 0) {
  const q = P(d, e), p = add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: TX })), s = add(schrift([q[0] + seite, q[1] + (a > 0 ? 38 : -34)], "")), v = svg.viewBox.baseVal;
  for (const [x, f] of [["V(", TX], [mi(d), LI], [", ", TX], [mi(e), OR], [")", TX]]) { const n = el("tspan", {}, x); n.style.fill = f; s.append(n); }
  nameFliegt(s, t, ab, [v.width / 2, v.height / 2], [p]);
}
const wandern = (svg, o, a, d, e, ab = 0) => spiel(svg, 4600 + ab, z => { const t = z - ab, u = weich(t, 400, 1200), v = weich(t, 1800, 1200);
  koord(svg, { ...o, kurven: [{ a, farbe: LE, strich: true, breite: 6 }, { a, d: d * u, e: e * v }], nach: (add, P) => { strecke(add, P(0, 0), P(d, 0), LI, u); strecke(add, P(d, 0), P(d, e), OR, v); if (v === 1) scheitelName(add, svg, P, a, d, e, t, 3000); else { const q = P(d * u, e * v); add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: TX })); } } }); });
const aufdecken = (svg, o, { a, d, e, w, h, wt, seite = 0 }) => spiel(svg, 4800, t => koord(svg, { ...o, deckel: [...o.deckel.slice(0, 4), 1 - weich(t, 300, 800)], achse: [d, weich(t, 2400, 700)], nach: (add, P) => { const u = weich(t, 1300, 900);
  for (const s of [-1, 1]) { strecke(add, P(d + s * w, h), P(d + s * .06, h), LI, u); if (u === 1 && wt) add(schrift([P(d + s * w / 2, h)[0], P(d, h)[1] + (a > 0 ? -28 : 32)], wt, "t-z")); }
  if (t > 3000) scheitelName(add, svg, P, a, d, e, t, 3100, seite); o.nach?.(add, P); } }));
const FARBE = { A: OR, E: LI, R: BL }, feld = (add, x, y, b, h, art, op = .22) => add(rechteck(x, y, b, h, { fill: FARBE[art], "fill-opacity": op, stroke: FARBE[art], "stroke-width": 3 }));
function mass(add, p, q, t) {
  const w = p[1] === q[1], s = { stroke: LE, "stroke-width": 3 }; add(linie(p, q, s)); for (const r of [p, q]) add(w ? linie([r[0], r[1] - 8], [r[0], r[1] + 8], s) : linie([r[0] - 8, r[1]], [r[0] + 8, r[1]], s));
  return add(w ? schrift([(p[0] + q[0]) / 2, p[1] + 30], t) : schrift([p[0] - 14, (p[1] + q[1]) / 2], t, "", "end"));
}
function ganz(add, { x, y, Q, B, h, streifen = h + "x", ecke = "?", px = 38 }) {
  const m = (a, b, t, k) => t && add(gross(schrift([a, b], t, k), px));
  feld(add, x, y + B, Q, Q, "A"); feld(add, x + Q, y + B, B, Q, "R"); feld(add, x, y, Q, B, "R"); add(rechteck(x + Q, y, B, B, { fill: "none", stroke: LI, "stroke-width": 4, "stroke-dasharray": "8 7" }));
  m(x + Q / 2, y + B + Q / 2, "x²", "t-klein"); m(x + Q + B / 2, y + B + Q / 2, streifen, "t-gross"); m(x + Q / 2, y + B / 2, streifen, "t-gross"); m(x + Q + B / 2, y + B / 2, ecke, "t-z");
  const u = y + B + Q + 16; mass(add, [x, u], [x + Q, u], "x"); mass(add, [x + Q, u], [x + Q + B, u], h); mass(add, [x - 16, y + B], [x - 16, y + B + Q], "x"); mass(add, [x - 16, y], [x - 16, y + B], h);
  return { ex: x + Q, ey: y, B };
}
const PX = 40, T1 = 2000, T2 = 3500, T3 = 6600;
function sechs(svg, t) {
  const add = leeren(svg, 384), g = ganz(add, { x: 74, y: 16, Q: 176, B: 3 * PX, h: "3", ecke: t < 250 ? "?" : "" }), hx = 470, hy = 50, k = (x, y, attr) => add(rechteck(x + 2, y + 2, PX - 4, PX - 4, attr));
  let n = 0;
  for (let i = 0; i < 9; i++) { const u = weich(t, 300 + i * 130, 500); if (!u) continue; if (u === 1) n++; k(g.ex + i % 3 * PX + (1 - u) * 120, g.ey + Math.floor(i / 3) * PX - (1 - u) * 90, { fill: LI, "fill-opacity": .35, stroke: LI, "stroke-width": 3, opacity: u }); }
  if (n) add(gross(schrift([g.ex + 60, g.ey + 60], n, "t-z")));
  const v = weich(t, 2300, 900), rest = [], alle = 5;
  for (let i = 0; i < 9; i++) if (v) {
    const voll = i < alle ? weich(t, 3700 + i * 320, 550) : 0; k(misch([g.ex], [hx], v)[0] + i % 3 * PX, misch([g.ey], [hy], v)[0] + Math.floor(i / 3) * PX, { fill: "var(--papier)", "fill-opacity": .6, stroke: LI, "stroke-width": 4, "stroke-dasharray": "7 6" });
    rest.push(voll);
  }
  for (let i = 0; i < alle; i++) { const u = rest[i] || 0, p = misch([450 + i * 46, 262], [hx + i % 3 * PX, hy + Math.floor(i / 3) * PX], u); k(p[0], p[1], { fill: TX, "fill-opacity": .3, stroke: TX, "stroke-width": 3 }); }
  if (!rest[0]) add(gross(schrift([562, 336], "+ 5"), 40));
  if (v === 1) { const s = add(gross(schrift([hx + 134, hy + 60], t < 5600 ? "− 9" : "− 4", "t-z", "start"), 44)); if (t >= 5600) s.setAttribute("opacity", weich(t, 5600, 400)); }
  if (t >= 5900) { const s = add(gross(schrift([hx + 86, 214], "5 here, 9 needed"), 30)); s.setAttribute("opacity", weich(t, 5900, 400)); }
}
const stueck = (svg, von, bis) => spiel(svg, bis - von, t => sechs(svg, von + t));
const MG = 190, GX = x => 72 + x * MG, GY = y => 516 - y * MG, wasser = x => -x * x + 2 * x + 1, LANDE = 1 + Math.sqrt(2), WA = "#2f86c4";
const imBild = (p, t, farbe = "#24221f", px, anker = "middle") => { const e = schrift(p, t, "", anker); e.style.fill = farbe; e.style.stroke = "#fff"; if (px) e.style.fontSize = px + "px"; return e; };
function garten(svg, { spur = 0, prof = null, hoch = 0, kipp = 0, trifft = null, t = 0, nass = false, marken = false, zettel = true, pfuetze = null, nach, wie = trifft ? "erschrickt" : nass ? "verlegen" : "steht" } = {}) {
  svg.classList.add("hell"); const add = leeren(svg, 600);
  add(rechteck(0, 0, 720, 600, { fill: "#cdeafc" })); add(rechteck(0, GY(0), 720, 90, { fill: "#8cc36c" }));
  for (const [x, y] of [[250, 548], [515, 540], [690, 556]]) add(el("path", { d: `M${x} ${y}l-7 -13M${x} ${y}v-16M${x} ${y}l7 -13`, stroke: "#5f9444", "stroke-width": 3, "stroke-linecap": "round" }));
  if (pfuetze !== null) add(el("ellipse", { cx: GX(pfuetze), cy: GY(0) + 12, rx: 74, ry: 11, fill: WA, opacity: .6 }));
  if (prof !== null && profAn) { const p = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${GX(prof)} ${GY(hoch) + 4}) rotate(${kipp}) scale(2.14)` })); p.innerHTML = profBild(wie);
    if (nass) p.insertAdjacentHTML("beforeend", `<g fill="${WA}">${[[-24, -84], [20, -100], [-16, -44], [22, -40], [-50, -84], [4, -66]].map(([x, y], i) => { const f = (t / 700 + i * .37) % 1; return `<path d="M${x} ${y + f * 26}q-4 7 0 9q4 -2 0 -9z" opacity="${1 - f * .7}"/>`; }).join("")}</g>`); }
  if (spur > 0) { const q = []; for (let i = 0; i <= 60; i++) { const x = spur * i / 60; q.push([GX(x), GY(wasser(x))]); } const s = { points: punkte(q), fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }; add(el("polyline", { ...s, stroke: WA, "stroke-width": 13 })); add(el("polyline", { ...s, stroke: "#bfe4fb", "stroke-width": 4, "stroke-dasharray": "22 16", "stroke-dashoffset": -t / 6 })); }
  if (trifft) for (let i = 0; i < 11; i++) { const f = (t / 520 + i * .29) % 1, w = (i * 47 % 170 + 5) * Math.PI / 180, r = 22 + 74 * f; add(el("circle", { cx: GX(trifft[0]) + Math.cos(w) * r * (i % 2 ? 1 : .8), cy: GY(trifft[1]) - Math.sin(w) * r + 80 * f * f, r: 7 - 3 * f, fill: WA, opacity: 1 - .8 * f })); }
  add(el("path", { d: `M0 ${GY(0) + 26}H${GX(0) - 30}Q${GX(0) - 12} ${GY(0) + 24} ${GX(0) - 14} ${GY(.5)}V${GY(.93)}`, fill: "none", stroke: "#2f7d46", "stroke-width": 13, "stroke-linecap": "round" }));
  add(linie([GX(0) + 2, GY(0) + 4], [GX(0) - 6, GY(.86)], { stroke: "#6b4a2c", "stroke-width": 11 })); add(linie([GX(-.09), GY(.8)], [GX(0) - 2, GY(1) + 3], { stroke: "#d6402b", "stroke-width": 22 })); 
  const w = { stroke: "#24221f", "stroke-width": 4 }; if (!marken) { add(linie([GX(0), 556], [GX(3.2), 556], w)); for (const x of [0, 2]) { add(linie([GX(x), 546], [GX(x), 566], w)); add(imBild([GX(x) + (x ? 0 : 0), 584], x ? "2 m" : "0", undefined, 30)); } }
  if (marken) for (const [n, x] of [["A", .5], ["B", 1], ["C", 1.5]]) { add(el("path", { d: `M${GX(x)} ${GY(0) + 8}l-15 24h30z`, fill: "#8a1660" })); add(imBild([GX(x), GY(0) + 56], n, "#8a1660", 46)); }
  if (zettel) { add(rechteck(14, 14, 336, 62, { fill: "#fff", stroke: "#24221f", "stroke-width": 3 })); add(imBild([182, 47], "y = −x² + 2x + 1", undefined, 38)); }
  nach?.(add);
}
const verlauf = (ms, f, alt = () => false) => new Promise(g => { if (ruhig) { f(1, 0); return g(); } const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u, t); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const fotokind = (() => {
  const R = "#3b2c21", D = "#24221f", LI = "#8a1660", mix = (a, b, u) => a + (b - a) * u;
  const G = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, F = (d, fill, a = {}) => el("path", { d, fill, ...a }), Z = (d, st = R, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const K = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), C = (cx, cy, r, fill, a = {}) => el("circle", { cx, cy, r, fill, ...a }), T = (x, y, t, gr, f = D, an = "middle") => { const e = el("text", { x, y, "text-anchor": an, "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  function kind({ x, y, gr = 104, blick = [0, 0], mund = "ernst", hand, hand2, schritt = 0, vor = -1 }) {
    const m = gr / 102, p = (z, w) => z ? [(z[0] - x) / m, (z[1] - y) / m] : w, g = G({ transform: `translate(${x} ${y}) scale(${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: R, "stroke-width": 1.6 });
    g.append(Z(`M-6-34L${-7 - schritt} 0M6-34L${7 + schritt} 0`, "#2f4870", 9), Z(`M${-7 - schritt}-2h${6 * vor}M${7 + schritt}-2h${6 * vor}`, "#37312e", 7), F("M-14-36Q-14-68 0-70Q14-68 14-36Z", HEMD), C(0, -84, 15, "#f2c6a0"), F("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", HAAR));
    for (const q of [-5.6, 5.6]) g.append(C(q, -83, 4.3, "#fff", { "stroke-width": 1 }), C(q + blick[0] * 2.2, -83 + blick[1] * 2.2, 2, "#1d1a19", { stroke: "none" }));
    g.append(Z({ froh: "M-5-75.5Q0-71 5-75.5", ernst: "M-4-75H5", offen: "M-2-75.5a2.2 2.4 0 1 0 4 0z" }[mund], R, 1.6), Z(`M-11-60L${p(hand, [-24, -42])}M11-60L${p(hand2, [24, -42])}`, "#f2c6a0", 7)); return g;
  }
  const HEMD = "#e8730c", HAAR = "#6b4320";
  const kamera = (x, y, m) => G({ transform: `translate(${x} ${y}) scale(${m})` }, K(-13, -9, 26, 18, "#37424f", { rx: 3, stroke: "#15171c", "stroke-width": 1.8 }), K(-6, -13, 10, 5, "#37424f", { stroke: "#15171c", "stroke-width": 1.4 }), C(0, 0, 6.5, "#8fc7ea", { stroke: "#15171c", "stroke-width": 2 }));
  return (x, y, gr, { auge = 0, blick = [-1, -.2], mund = "froh" } = {}) => { const m = gr / 104, kx = x - mix(34, 19, auge) * m, ky = y - mix(62, 83, auge) * m; return G({}, kind({ x, y, gr, blick, mund, hand: [kx - 7 * m, ky + 7 * m], hand2: [kx + 9 * m, ky + 8 * m] }), kamera(kx, ky, 1.05 * m)); };
})();
const FOTOTEXT = "A kid wants to take a picture of Professor Thumb under an arc of water. A note says y = −x² + 2x + 1. He takes the 2 from + 2x, measures 2 meters from the hose and stands there. The water hits him in the face. With an umbrella, it hits him underneath. When he holds the umbrella sideways, the jet pushes him away, the umbrella flies off, and the kid takes the picture. The photo shows only the arc, his leg and a corner of the umbrella. The question is still open: How far from the hose is the spot where the water is highest?";
const L1 = o => garten($("l1"), { spur: LANDE, prof: 2.98, nass: true, marken: true, ...o }); L1();
beimZeigen["strahl-1"] = einmal(filmBuehne($("strahl-1"), szeneFilm("scheitel-1", FOTOTEXT)));
auswahl($("a-film"), { frage: "Above which spot is the water highest: A, B or C?", antworten: [
  ["A", false, "Above A the water is still rising. It goes higher after that."],
  ["B", true, "The highest point is above B. The jet starts at the hose 1 m high. Where the professor stood, it is 1 m high again. B is exactly in the middle between them."],
  ["C", false, "Above C the water is already falling again."]],
  dann: () => { const f = $("strahl-1").querySelector(".ecke"); f.className = "film-ecke"; $("film-noch").hidden = true; bewegung($("l1"), 3600, t => { const o = Math.min(1, Math.max(0, (t - 2200) / 300)); L1({ t, nach: add => {
    const u = weich(t, 300, 800), v = weich(t, 1300, 900); add(linie([GX(1), GY(2)], [GX(1), GY(2 - 2 * u)], { stroke: "#1d6b34", "stroke-width": 6, "stroke-dasharray": "14 12" }));
    for (const x of [0, 2]) { const q = add(el("circle", { cx: GX(x), cy: GY(1), r: 12, fill: "#8a1660" })); blinkt(q, t, 1000); strecke(add, [GX(x), GY(1)], [GX(1 + (x - 1) * .04), GY(1)], "#8a1660", v); }
    if (o) for (const x of [.5, 1.5]) add(imBild([GX(x), GY(1) + 34], "same", "#8a1660", 32)).setAttribute("opacity", o); } }); }, 72); } });
const M1 = { x: [0, 8], y: [0, 7], ux: 66, kurven: [{ d: 5, e: 2 }], punkte: [[3, 6, "A", TX, -20, 0], [7, 6, "B", TX, 20, 0]], deckel: [.3, 7.1, .3, 5.4, 1, 1.5] };
koord($("m1"), M1);
felder($("a-mitte"), einFeld({ frage: "At which x is the vertex?", vor: "x =", wert: 5, dann: () => aufdecken($("m1"), M1, { a: 1, d: 5, e: 2, w: 2, h: 6, wt: "2" }),
  ok: "A parabola is symmetric. The vertex is exactly in the middle between two points at the same height. The distance from A to B is 4, half of that is 2, and 3 + 2 = 5. The green line is the axis of symmetry.",
  fehler: [{ wert: 2, text: "It is 2 from A to the middle. But A is not at 0, it is at 3." }, { wert: 4, text: "4 is the distance from A to B. We want the position on the x-axis." }, { wert: 10, text: "You added 3 and 7. For the middle, you need half of that." }, { wert: 6, text: "6 is the height of A and B. The question is how far to the right the vertex is." }, { wert: 3, text: "A is at 3. The parabola is still 6 high there." }, { wert: 7, text: "B is at 7. The parabola is already 6 high again there." }],
  sonst: "The parabola looks the same to the left and right of the vertex. How far is it from A to B?", hilfen: ["A is at x = 3 and B is at x = 7. Both are at the same height.", "The vertex is exactly in the middle. The distance from A to B is 4, so it is 2 to the middle.", "3 + 2 = 5."] }));
function tabelle(svg, ys, t = -1) {
  const add = leeren(svg, 336), L = 74, w = 91; const xs = [-6, -5, -4, -3, -2, -1, 0];
  add(rechteck(6, 16, 708, 66, { fill: "var(--tipp)", stroke: LE, "stroke-width": 3 })); add(rechteck(6, 82, 708, 66, { fill: "none", stroke: LE, "stroke-width": 3 })); add(gross(schrift([40, 49], "x"), 38)); add(gross(schrift([40, 115], "y"), 38));
  xs.forEach((x, i) => { const m = L + (i + .5) * w; add(linie([L + i * w, 16], [L + i * w, 148], { stroke: LE, "stroke-width": 3 })); add(gross(schrift([m, 50], mi(x)), 38)); add(gross(schrift([m, 116], typeof ys[i] === "number" ? mi(ys[i]) : ys[i], ys[i] === "…" ? "" : "t-gross"), 38)); });
  if (t >= 0) { [[0, 6, 120, 1100], [1, 5, 70, 300]].forEach(([a, b, h, ab]) => { const u = weich(t, ab, 700), m = L + 3.5 * w; if (u) for (const i of [a, b]) { const x = L + (i + .5) * w; add(el("path", { d: `M${x} 156Q${x} ${156 + h} ${x + (m - x) * u} ${156 + h * u}`, fill: "none", stroke: LI, "stroke-width": 5 })); } });
    const f = add(rechteck(L + 3 * w + 4, 20, w - 8, 124, { fill: "none", stroke: GR, "stroke-width": 7, opacity: weich(t, 1900, 300) })); blinkt(f, t, 2200); }
}
const TAB = [5, 0, "…", "…", "…", 0, 5]; tabelle($("m2"), TAB);
const KM = { x: [-7, 1], y: [-5, 6], ux: 58, rechts: true, oben: true };
kette($("a-tab"), [
  einFeld({ frage: "At which x is the vertex?", vor: "x =", wert: -3, dann: () => spiel($("m2"), 3200, t => tabelle($("m2"), TAB, t)), ok: "The same y means the same height: 0 and 0, 5 and 5. In the middle between them is −3.",
    fehler: [{ wert: 3, text: "All the x in the table are less than 0. A minus sign is missing. The key for it is next to the box." }, { wert: 0, text: "At x = 0, y = 5. At x = −1, y is already smaller." }, { wert: -4, text: "Almost. Count: from −5 to −4 is 1 step, from −4 to −1 is 3." }, { wert: -2, text: "Almost. Count: from −5 to −2 is 3 steps, from −2 to −1 only 1." }, { wert: -6, text: "You added −5 and −1. For the middle, you need half of that." }],
    sonst: "Look for two equal numbers in the bottom row. Those points are at the same height.", hilfen: ["At x = −5 and at x = −1, y = 0. The two points are at the same height.", "The vertex is in the middle between −5 and −1.", "From −5 to −1 is 4 steps. Half of that is 2: −5 + 2 = −3."] }),
  einFeld({ frage: `What is y there? Put x = −3 into ${nw("y = x² + 6x + 5")}.`, vor: "y =", wert: -4,
    dann: () => spiel($("m2"), 4800, t => { const n = Math.min(7, Math.floor((t - 200) / 220)), P7 = [[-6, 5], [-5, 0], [-4, -3], [-3, -4], [-2, -3], [-1, 0], [0, 5]]; koord($("m2"), { ...KM, kurven: t > 1900 ? [{ d: -3, e: -4, bis: -5.6 + 5.6 * weich(t, 1900, 1100) + .3 }] : [], punkte: P7.slice(0, Math.max(0, n)), nach: (add, P) => { if (t > 3000) scheitelName(add, $("m2"), P, 1, -3, -4, t, 3100); } }); }),
    ok: `(−3)² + 6 · (−3) + 5 = 9 − 18 + 5 = −4. The vertex is ${nw("V(−3, −4)")}. That was a lot of work. You can also do it without a table.`,
    fehler: [{ wert: 32, text: "You worked out 9 + 18 + 5. But 6 · (−3) is −18." }, { wert: -22, text: "(−3)² is +9, because a negative times a negative is positive." }, { wert: 4, text: "The number is right, but not the sign: 9 − 18 is less than 0." }, { wert: -9, text: "9 − 18 = −9 is right. You still need + 5." }, { wert: -3, text: "−3 is the x-value. Put it into the equation." }],
    sonst: "Work it out piece by piece: first (−3)², then 6 · (−3), then + 5.", hilfen: ["(−3)² = (−3) · (−3) = 9.", "6 · (−3) = −18.", "9 − 18 + 5 = −4."] })]);
sechs($("e1"), 0);
felder($("a-ecke"), einFeld({ frage: "How many small squares fit in the purple corner?", wert: 9, dann: () => stueck($("e1"), 0, T1), ok: `3 · 3 = 9. With the corner it becomes a whole square. Each side is x + 3 long: ${nw("x² + 6x + 9 = (x + 3)².")}`,
  fehler: [{ wert: 6, text: "You worked out 3 + 3 or 3 · 2. The corner is 3 wide and 3 high." }, { wert: 3, text: "3 fit in one row. How many rows are there?" }, { wert: 5, text: "There are 5 next to it. More fit in the corner." }, { wert: 4, text: "4 are still missing once you put the 5 in. But the question is about the whole corner." }, { wert: 36, text: "You worked out 6 · 6. But the corner is only as wide as one strip." }],
  sonst: "The corner is as wide as one strip and just as high.", hilfen: ["Each strip is 3 wide. So the corner is 3 wide and 3 high.", "That is 3 rows of 3 squares each: 3 · 3 = 9."] }));
sechs($("e2"), T1);
kette($("a-weg"), [
  { frage: "We add the 9. What do we still have to do so that y stays the same?", dann: () => stueck($("e2"), T1, T2), hilfen: ["To check, put in x = 0. Before, y = 0 + 0 + 5 = 5.", "With the 9, y = 0 + 0 + 9 + 5 = 14, which is 9 too big."], antworten: [
    ["Subtract the 9 right away.", true, "+ 9 and − 9 add up to 0. So nothing changes, and the square is still full. The nine dashed squares get subtracted."],
    ["Nothing, the square is full now.", false, "To check, put in x = 0. Before, y = 5. With the 9, y = 9 + 5 = 14. That is not the same parabola anymore."],
    ["Drop the 5.", false, "To check, put in x = 0. Before, y = 5. Without the 5 and with the 9, y = 9."]] },
  einFeld({ frage: "After the square there is still − 9 + 5. What is that together?", wert: -4, dann: () => stueck($("e2"), T2, T3), ok: `Subtract 9 and add 5: 4 are left to be taken away. So ${nw("y = (x + 3)² − 4.")}`,
    fehler: [{ wert: 4, text: "More gets subtracted than added. The result is less than 0." }, { wert: -14, text: "You subtracted both 9 and 5. But the 5 gets added." }, { wert: 14, text: "There is a minus sign in front of the 9." }, { wert: -5, text: "Count on the number line: start at −9, then go 5 to the right." }],
    sonst: "Start at −9, then add 5.", hilfen: ["Of the nine squares being subtracted, the five loose squares make up for five.", "9 − 5 = 4. Four are still missing, so −4."] })],
  i => { $("z-ecke").innerHTML = ["y = x² + 6x + 5", `y = <span class="t1">x²</span> + <span class="t3">6x</span> <span class="t2">+ 9 − 9</span> + 5`, "y = (x + 3)² − 4"][i]; });
const K3 = { x: [-6, 6], y: [-5, 2], ux: 52, oben: true }, E3 = (o = {}) => koord($("e3"), { ...K3, kurven: [{ d: -3, e: -4 }, { d: 3, e: -4, farbe: LE }], nach: (add, P) => { add(gross(schrift(P(-3, -2), "A", "t-gross"), 46)); const b = add(gross(schrift(P(3, -2), "B"), 46)); b.style.fill = LE; }, ...o });
E3();
kette($("a-seite"), [
  { frage: "Which parabola goes with the equation, A or B?", hilfen: ["At the vertex the parentheses equal 0, so x + 3 = 0.", "Put it in: for x = 3, 3 + 3 = 6. For x = −3, −3 + 3 = 0."], antworten: [
    ["A, on the left", true, "Put in x = −3: (−3 + 3)² − 4 = 0 − 4 = −4. Here the parentheses equal 0."], ["B, on the right", false, "To check, put in x = 3: (3 + 3)² − 4 = 36 − 4 = 32. The vertex of B is not that high. When do the parentheses equal 0?"]] },
  punktFeld({ frage: `Write down the vertex of ${nw("y = (x + 3)² − 4")}.`, d: -3, e: -4, dann: () => wandern($("e3"), K3, 1, -3, -4), ok: `${nw("V(−3, −4)")}, just like with the table. It says + 3 inside the parentheses, but the vertex is at −3. The sign after the parentheses stays.`,
    fd: [{ wert: 3, text: "It says + 3 inside the parentheses. But they are 0 for x = −3, because −3 + 3 = 0." }, { wert: -4, text: "−4 is the height. The first number tells how far left or right the vertex is." }], sd: "For which x is x + 3 = 0? That number goes first.", fe: [{ wert: 4, text: "The vertex is below the x-axis. Which sign goes in front of the 4?" }, { wert: -3, text: "−3 is the x-value. The height goes second." }], se: "At the vertex the parentheses equal 0. What is left over?",
    hilfen: ["First number: for x = −3 the parentheses equal 0.", "Second number: 0² − 4 = −4. So V(−3, −4)."] })]);
function fuenf(svg, t) {
  const add = leeren(svg, 384), g = ganz(add, { x: 74, y: 16, Q: 176, B: 3 * PX, h: "3", ecke: "" }), k = (x, y, attr) => add(rechteck(x + 2, y + 2, PX - 4, PX - 4, attr)), art = o => ({ fill: TX, "fill-opacity": .3, stroke: TX, "stroke-width": 3, ...o });
  for (let i = 0; i < 9; i++) k(g.ex + i % 3 * PX, g.ey + Math.floor(i / 3) * PX, { fill: LI, "fill-opacity": .12, stroke: LI, "stroke-width": 3, "stroke-dasharray": "7 6" });
  for (let i = 0; i < 5; i++) { const u = weich(t, 600 + i * 450, 700), p = misch([432 + i * 46, 262], [g.ex + i % 3 * PX, g.ey + Math.floor(i / 3) * PX], u); k(p[0], p[1], art()); }
  if (t < 600) add(gross(schrift([545, 336], "+ 5"), 40));
  for (const [y, w, ab, kl, px] of [[60, "9 needed", 0, "t-z", 34], [110, "5 here", 3100, "", 34], [172, "4 missing: − 4", 3700, "t-z", 34]]) if (t >= ab) add(gross(schrift([530, y], w, kl), px)).setAttribute("opacity", ab ? weich(t, ab, 400) : 1);
}
fuenf($("r1"), 4200); beimZeigen["regel-1"] = einmal(() => spiel($("r1"), 4200, t => fuenf($("r1"), t)));
{ const add = leeren($("h1"), 384); ganz(add, { x: 90, y: 16, Q: 170, B: 126, h: "4", ecke: "16" }); add(gross(schrift([520, 230], "+ 10"))); $("h1").querySelectorAll("rect")[3].setAttribute("fill", LI); $("h1").querySelectorAll("rect")[3].setAttribute("fill-opacity", .22); }
$("heft-1").innerHTML = heftSchritte([["Copy the equation.", "y = x² + 8x + 10"], ["Find the corner: take half of the number in front of x, then square it.", '8 ÷ 2 = 4 &nbsp; <span class="t2">4² = 16</span>'], ["Add the corner and then subtract it right away. That way y stays the same.", 'y = x² + 8x <span class="t2">+ 16 − 16</span> + 10'], ["The first three terms together make a square.", "y = (x + 4)² − 16 + 10"], ["Combine the rest.", "y = (x + 4)² − 6"], ["Read off the vertex. The parentheses are 0 for x = −4.", 'V(<span class="t2">−4</span>, <span class="t1">−6</span>)']]);
function zehn(t) {
  const add = leeren($("s1"), 392), g = ganz(add, { x: 80, y: 16, Q: 168, B: 136, h: t < -1 ? "?" : "5", streifen: t < -1 ? "" : "5x", ecke: t < -1 || t >= 1200 ? "" : "?" }), u = weich(t, 300, 900), v = weich(t, 1500, 800);
  if (u) { const p = misch([540, 40], [g.ex, g.ey], u); const r = add(rechteck(...p, 136, 136, { fill: LI, "fill-opacity": .3, stroke: LI, "stroke-width": 3 })); add(gross(schrift([p[0] + 68, p[1] + 68], "25", "t-z"))); blinkt(r, t, 1200); }
  if (v && t < 3300) { const p = misch([g.ex + 68, g.ey + 68], [560, 190], v); add(gross(schrift(p, "− 25", "t-z"))); }
  if (t < 3300) add(gross(schrift([560, 250], "+ 28"))); else { const s = add(gross(schrift([560, 220], "+ 3", "t-klein"), 52)); s.setAttribute("opacity", weich(t, 3300, 400)); }
}
zehn(-2);
kette($("a-s1"), [
  einFeld({ frage: "How wide is one strip?", wert: 5, dann: () => zehn(-1), ok: "Half of 10 is 5. Each strip is 5 wide and x long, so its area is 5x.",
    fehler: [{ wert: 10, text: "10x is the area of both strips together. How wide is one?" }, { wert: 20, text: "You doubled. There are two equal strips, so take half of 10." }, { wert: 25, text: "25 is the corner, you will need that soon. First we want the width of one strip." }, { wert: 28, text: "The 28 is not part of the strips." }], sonst: "Both strips together have area 10x. How much does one have?", hilfen: ["Both strips together are 10x. They are the same size.", "Take half: 10 ÷ 2 = 5. One strip is 5 wide."] }),
  einFeld({ frage: "Which number goes in the corner?", wert: 25, dann: () => spiel($("s1"), 2500, zehn), ok: "5 · 5 = 25. The 25 gets added and then subtracted right away.",
    fehler: [{ wert: 5, text: "5 is the width of one strip. The corner is 5 wide and 5 high." }, { wert: 100, text: "You worked out 10². But one strip is only half as wide." }, { wert: 10, text: "10x is the area of both strips together. How wide is one?" }, { wert: 20, text: "You doubled. One strip is 5 wide, and so is the corner. Work out 5 · 5." }, { wert: -25, text: "The corner gets added first. Type it without a minus sign." }, { wert: 28, text: "The 28 is already there. A different number goes in the corner." }],
    sonst: "The corner is as wide as one strip and just as high.", hilfen: ["One strip is 5 wide.", "The corner is 5 wide and 5 high: 5 · 5 = 25."] }),
  einFeld({ frage: "Combine the rest: − 25 + 28. What do you get?", wert: 3, dann: () => spiel($("s1"), 1300, t => zehn(2500 + t)), ok: `${nw("y = (x + 5)² + 3")}`,
    fehler: [{ wert: -3, text: "28 gets added and only 25 goes away. Something is left over." }, { wert: 53, text: "There is a minus sign in front of the 25." }, { wert: -53, text: "There is a plus sign in front of the 28." }, { wert: 28, text: "You added the corner but forgot to subtract it." }], sonst: "Start at −25, then add 28.", hilfen: ["− 25 + 28 is the same as 28 − 25.", "28 − 25 = 3."] }),
  punktFeld({ frage: `Write down the vertex of ${nw("y = (x + 5)² + 3")}.`, d: -5, e: 3, dann: () => wandern($("s1"), { x: [-8, 2], y: [0, 7], ux: 60, rechts: true }, 1, -5, 3), ok: `${nw("V(−5, 3)")}. The parentheses are 0 for x = −5.`,
    fd: [{ wert: 5, text: "Put in x = 5: 5 + 5 = 10. But the parentheses have to be 0." }, { wert: 3, text: "3 is the height. It goes second." }], sd: "For which x is x + 5 = 0?", fe: [{ wert: -3, text: "The sign after the parentheses stays as it is." }, { wert: 28, text: "25 still comes off the 28. The equation ends in + 3." }], se: "Look at the number after the parentheses.", hilfen: ["First number: x + 5 = 0 for x = −5.", "Second number: + 3 stays 3. So V(−5, 3)."] })],
  i => { $("z-s1").innerHTML = ["y = x² + 10x + 28", `y = x² + 10x + ${kasten("", true)} − ${kasten("")} + 28`, `y = (x + 5)² − 25 + 28`, "y = (x + 5)² + 3", "y = (x + 5)² + 3"][i]; });
function massAussen(add, p, q, t) {
  const e = mass(add, p, q, t), w = p[1] === q[1]; e.setAttribute(w ? "y" : "x", w ? p[1] - 24 : p[0] + 14); if (!w) e.setAttribute("text-anchor", "start");
}
function weniger(t) {
  const x = 150, S = 270, B = 90, K = S - B, vor = t < 0, y = vor ? 60 : 158, add = leeren($("s2"), y + S + (vor ? 62 : 128)), u1 = vor ? 0 : weich(t, 500, 1000), u2 = vor ? 0 : weich(t, 2100, 1000), u3 = vor ? 0 : weich(t, 4400, 1100), dx = 115 * u1, dy = 102 * u2, m = (a, b, w, kl, px, anker) => add(gross(schrift([a, b], w, kl, anker), px));
  mass(add, [x, y + S + 16], [x + K, y + S + 16], "x − 7"); mass(add, [x + K, y + S + 16], [x + S, y + S + 16], "7"); mass(add, [x - 16, y + B], [x - 16, y + S], "x − 7"); mass(add, [x - 16, y], [x - 16, y + B], "7");
  if (u1) add(rechteck(x, y, S, S, { fill: "none", stroke: OR, "stroke-width": 3, "stroke-dasharray": "9 8" }));
  const kern = feld(add, x, y + B, K, K, "A"); m(x + K / 2, y + B + K / 2, "(x − 7)²", "t-klein", 36); blinkt(kern, t, 5600);
  if (u1 && !u2) add(rechteck(x, y, K, B, { fill: BL, "fill-opacity": .12 }));
  if (u2 === 1 && u3 < 1) { add(rechteck(x + K, y, B, B, { fill: "none", stroke: LI, "stroke-width": 5, "stroke-dasharray": "8 7" })); if (u3 < .6) m(x + K + B / 2, y + B / 2, "− 49", "t-z", 28); }
  const streifen = (a, b, w, h, ex, ey) => { add(rechteck(a, b, w, h, { fill: "var(--papier)" })); add(rechteck(a, b, w, h, { fill: BL, "fill-opacity": .3 })); add(rechteck(ex, ey, B, B, { fill: "var(--papier)" })); feld(add, ex, ey, B, B, "E", .4); add(rechteck(a, b, w, h, { fill: "none", stroke: BL, "stroke-width": 5 })); };
  streifen(x, y - dy, S, B, x + K, y - dy); streifen(x + K + dx, y, B, S, x + K + dx, y);
  if (!u1) { massAussen(add, [x, y - 16], [x + S, y - 16], "x"); massAussen(add, [x + S + 18, y], [x + S + 18, y + S], "x"); m(x + K + B / 2, y + B / 2, vor ? "?" : "49", "t-z", vor ? 44 : 30); }
  else {
    if (u1 === 1) { massAussen(add, [x + S + dx + 16, y], [x + S + dx + 16, y + S], "x"); m(x + K + dx + B / 2, y + S + 30, "− 7x", "t-gross", 34); }
    if (u2 === 1) { massAussen(add, [x, y - dy - 14], [x + S, y - dy - 14], "x"); m(x + S + 16, y - dy + B / 2, "− 7x", "t-gross", 34, "start"); }
    m(x + K + dx + B / 2, y + B / 2, "49", "t-z", 30); if (u2) m(x + K + B / 2, y - dy + B / 2, "49", "t-z", 30);
  }
  if (u3) { const q = misch([590, y + S - B], [x + K, y], u3); add(rechteck(...q, B, B, { fill: "var(--papier)" })); feld(add, ...q, B, B, "E", .5); m(q[0] + B / 2, q[1] + B / 2, "+ 49", "t-z", 28); }
  if (!vor) { const o = m(360, y + S + 98, "", "", 36); o.setAttribute("xml:space", "preserve"); [["x² ", "t-klein", 0], ["− 7x ", "t-gross", 1500], ["− 7x ", "t-gross", 3100], ["+ 49 ", "t-z", 5500], ["= (x − 7)²", "t-klein", 5800]].forEach(([w, f, ab]) => { const n = el("tspan", { class: f }, w); if (t < ab) n.setAttribute("visibility", "hidden"); o.append(n); }); }
}
weniger(-1);
kette($("a-s2"), [
  einFeld({ frage: "How big is the purple corner?", wert: 49, dann: () => mitTipp($("s2"), [[1600, weniger, "Take away the second strip"], [1400, t => weniger(1900 + t), "Put one corner back"], [2400, t => weniger(4200 + t)]], 93), ok: `7 · 7 = 49. Here, too, the corner gets added: ${nw("x² − 14x + 49 = (x − 7)².")} Then subtract it right away.`,
    fehler: [{ wert: -49, text: "A negative times a negative is positive: (−7) · (−7) = 49. The corner gets added." }, { wert: 7, text: "7 is the width. The corner is 7 wide and 7 high." }, { wert: 196, text: "You worked out 14². Take half of 14 first." }, { wert: 14, text: "You worked out 7 · 2. But squared means 7 · 7." }, { wert: 28, text: "28 is the distance around the corner. The question is about the area." }], sonst: "Take half of the number in front of x. Then square it.", hilfen: ["14 ÷ 2 = 7. Each strip is 7 wide.", "The corner is 7 wide and 7 high: 7 · 7 = 49."] }),
  einFeld({ frage: "Combine the rest: − 49 + 46. What do you get?", wert: -3, ok: nw("y = (x − 7)² − 3"), fehler: [{ wert: 3, text: "49 goes away, but only 46 gets added. The result is less than 0." }, { wert: 95, text: "There is a minus sign in front of the 49." }, { wert: -95, text: "There is a plus sign in front of the 46." }], sonst: "Start at −49, then add 46.", hilfen: ["49 − 46 = 3.", "More goes away than gets added, so −3."] }),
  punktFeld({ frage: `Write down the vertex of ${nw("y = (x − 7)² − 3")}.`, d: 7, e: -3, dann: () => wandern($("s2"), { x: [-1, 10], y: [-4, 4], ux: 56, oben: true }, 1, 7, -3), ok: `${nw("V(7, −3)")}. The parentheses are 0 for x = 7.`,
    fd: [{ wert: -7, text: "Put in x = −7: −7 − 7 = −14. But the parentheses have to be 0." }, { wert: -3, text: "−3 is the height. It goes second." }], sd: "For which x is x − 7 = 0?", fe: [{ wert: 3, text: "The sign after the parentheses stays as it is." }], se: "Look at the number after the parentheses.", hilfen: ["First number: x − 7 = 0 for x = 7.", "Second number: − 3 stays −3. So V(7, −3)."] })],
  i => { $("z-s2").innerHTML = [`y = x² − 14x + ${kasten("", true)} − ${kasten("")} + 46`, "y = (x − 7)² − 49 + 46", "y = (x − 7)² − 3", "y = (x − 7)² − 3"][i]; });
function zwei(t) {
  const add = leeren($("z1"), 330); [62, 366].forEach((x, i) => { const g = ganz(add, { x, y: 12, Q: 122, B: 84, h: "3", ecke: t < 1100 + i * 700 ? "?" : "", px: 34 }), u = weich(t, 300 + i * 700, 800); if (!u) return; const p = misch([330, 200], [g.ex, g.ey], u), r = add(rechteck(...p, 84, 84, { fill: LI, "fill-opacity": .35, stroke: LI, "stroke-width": 3 })); add(gross(schrift([p[0] + 42, p[1] + 42], "9", "t-z"))); blinkt(r, t, 1100 + i * 700); });
  add(gross(schrift([662, 180], "+ 5"), 40));
  if (t > 2100) add(gross(schrift([345, 306], "2 · 9 = 18", "t-z"), 40)).setAttribute("opacity", weich(t, 2100, 400));
}
zwei(0);
kette($("a-zwei"), [
  einFeld({ frage: "9 fits in each corner. How much gets added in total?", wert: 18, dann: () => spiel($("z1"), 2700, zwei), ok: "The corner is there twice: 2 · 9 = 18. So we also have to subtract 18, not just 9.",
    fehler: [{ wert: 9, text: "9 is one corner. But the picture is there twice." }, { wert: 81, text: "You worked out 9 · 9. There are two corners of 9 each." }, { wert: 11, text: "You worked out 9 + 2. The corner is there twice, so times 2." }, { wert: 23, text: "The 5 is not part of the corners." }], sonst: "How many corners are there, and how big is each one?", hilfen: ["There are two corners, and each has an area of 9.", "2 · 9 = 18."] }),
  einFeld({ frage: "Combine the rest: − 18 + 5. What do you get?", wert: -13, ok: `${nw("y = 2 · (x + 3)² − 13.")} The vertex is ${nw("V(−3, −13).")} The 2 in front of the parentheses no longer changes it.`,
    fehler: [{ wert: 13, text: "More gets subtracted than added. The result is less than 0." }, { wert: -23, text: "There is a plus sign in front of the 5." }, { wert: 23, text: "There is a minus sign in front of the 18." }, { wert: -4, text: "You subtracted only one corner, so 9. But 18 was added." }], sonst: "Start at −18, then add 5.", hilfen: ["18 − 5 = 13.", "More goes away than gets added, so −13."] })],
  i => { $("z-zwei").innerHTML = ["y = 2 · (x² + 6x) + 5", "y = 2 · (x + 3)² − 18 + 5", "y = 2 · (x + 3)² − 13"][i]; });
koord($("h2"), { x: [-1, 7], y: [-6, 4], ux: 58, oben: true, kurven: [{ a: 3, d: 3, e: -5 }], nach: (add, P) => { strecke(add, P(0, 0), P(3, 0), LI); strecke(add, P(3, 0), P(3, -5), OR); scheitelName(add, $("h2"), P, 1, 3, -5, 1e6, 0); } });
$("heft-2").innerHTML = heftSchritte([["Copy the equation.", "y = 3x² − 18x + 22"], ["Factor 3 out of the terms with x. To do that, divide by 3: 18 ÷ 3 = 6. The 22 stays outside.", "y = 3 · (x² − 6x) + 22"], ["Find the corner inside the parentheses. Take half of 6, which is 3, then square it: 3² = 9. Add it and then subtract it right away.", 'y = 3 · (x² − 6x <span class="t2">+ 9 − 9</span>) + 22'], ["Make the square. The − 9 comes out of the parentheses. There is a factor of 3 in front of the parentheses, so it becomes − 27.", 'y = 3 · (x − 3)² <span class="t2">− 27</span> + 22'], ["Combine the rest.", "y = 3 · (x − 3)² − 5"], ["Read off the vertex.", 'V(<span class="t2">3</span>, <span class="t1">−5</span>)']]);
const SORT = [["y = x² − 6x + 2", 1, "x² − 6x + 2"], ["y = −x² + 8x − 3", -1, "−x² + 8x − 3"], ["y = −2 · (x + 1)² + 4", -1, "−2 · (x + 1)² + 4"], ["y = 5x² − 7", 1, "5x² − 7"]];
function offen(t) {
  const add = leeren($("o1"), 392), k = (x, s) => { const q = [], y0 = s > 0 ? 226 : 66; for (let i = -40; i <= 40; i++) q.push([x + i * 3, y0 - s * (i / 40) ** 2 * 170]); add(el("polyline", { points: punkte(q), fill: "none", stroke: BL, "stroke-width": 8, "stroke-linecap": "round" })); return add(el("circle", { cx: x, cy: y0, r: 13, fill: LI })); };
  const a = k(180, 1), b = k(540, -1); add(schrift([180, 256], t > 200 ? "lowest point" : "?", "t-z")); add(schrift([540, 34], t > 200 ? "highest point" : "?", "t-z")); blinkt(a, t, 300); blinkt(b, t, 300);
  if (t > 0) [[0, 180, 312], [3, 180, 362], [1, 540, 312], [2, 540, 362]].forEach(([i, x, y], n) => { const s = add(gross(schrift([x, y], SORT[i][2], "t-gross"), i === 2 ? 31 : 34)); nameFliegt(s, t, 1200 + n * 600, [360, 150]); });
}
const minusBild = (da, t = -1) => koord($("o1"), { x: [-3, 3], y: [-5, 5], ux: 62, kurven: [{ farbe: LE, strich: true, breite: 6 }, ...(t > 200 ? [{ a: -1, von: -2.4, bis: -2.4 + 4.8 * weich(t, 200, 1400) }] : [])],
  punkte: [[2, 4, "", LE], [1, 1, "", LE], [0, 0, "", LE], [-1, 1, "", LE], [-2, 4, "", LE], ...da.map(x => [x, -x * x, "", LI])], nach: (add, P) => { add(schrift([P(2.45, 0)[0], P(0, 3.2)[1]], "y = x²", "", "start")).style.fill = LE; if (t > 1600) add(schrift([P(2.3, 0)[0], P(0, -3.3)[1]], "y = −x²", "t-gross", "start")); } });
minusBild([1]);
const quad = (x, r) => ({ frage: `What is y = −x² for ${nw(`x = ${mi(x)}?`)}`, vor: "y =", wert: -4, sonst: "First work out x times x. Then put the minus sign in front.", hilfen: [`Square first: ${r} = 4.`, "Then put the minus sign in front: −4."],
  fehler: [{ wert: 4, text: x > 0 ? "2 · 2 = 4 is right. Now the minus sign in front of the square is missing." : "(−2) · (−2) = 4 is right. But there is still a minus sign in front of the square." }, { wert: 0, text: "Squared means: the number times itself." }] });
kette($("a-hoch"), [
  einFeld({ ...quad(2, "2 · 2"), dann: () => minusBild([1, 2]), ok: "−(2 · 2) = −4. For y = x² it is +4. Here the point is 4 below the x-axis." }),
  einFeld({ ...quad(-2, "(−2) · (−2)"), dann: () => spiel($("o1"), 2200, t => minusBild([-2, -1, 0, 1, 2], t)), ok: "−((−2) · (−2)) = −4. All points of y = −x² are reflected below the x-axis." }),
  { frage: "Look at the blue curve y = −x². What is its vertex at (0, 0)?", hilfen: ["No point of the blue curve is higher than the x-axis."], antworten: [["the highest point", true, "The minus sign in front of x² makes the parabola open down. Then the vertex is the highest point."], ["the lowest point", false, "That is true for the dotted curve y = x². The blue one goes down from the vertex."]] }],
  () => {}, () => { $("sorten-kasten").hidden = false; laeufe.set($("o1"), (laeufe.get($("o1")) || 0) + 1); });
(() => {
  const aus = $("t-sorten"); let gut = 0;
  SORT.forEach(([g, s]) => { const z = document.createElement("div"); z.innerHTML = `<b>${g}</b>`;
    for (const [t, w] of [["highest point", -1], ["lowest point", 1]]) { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.setAttribute("aria-label", `${g}: ${t}`); z.append(b);
      b.onclick = () => { if (z.dataset.gut) return; const ja = w === s; b.className = ja ? "ja" : "nein"; const mal = g.startsWith("y = x²") ? "There is nothing in front of x², which means 1." : g.startsWith("y = 5") ? "There is a 5 in front of x²." : g.startsWith("y = −2") ? "There is a −2 in front of the square." : "There is a minus sign in front of x², which means −1.";
        aus.className = "antwort " + (ja ? "ok" : "hinweis"); aus.innerHTML = `<p>${ja ? "<strong>Correct.</strong> " : ""}${mal} ${ja ? s > 0 ? "The parabola opens up." : "The parabola opens down." : "So does the parabola open up or down? The other numbers don’t matter for this."}</p>`;
        if (ja) { z.dataset.gut = 1; gut++; }
        if (gut === 4) { aus.innerHTML = `<p><strong>Correct.</strong> Only a, the number in front of the square, matters:<br>a greater than 0: opens up, <strong>lowest</strong> point.<br>a less than 0: opens down, <strong>highest</strong> point.</p>`; aus.closest(".aufgabe").classList.add("geloest"); geloest(aus, aus); bewegung($("o1"), 4200, offen, 50); }
        inSicht(aus); }; }
    $("sorten").append(z); });
})();
const N1 = { x: [-1, 5], y: [-1, 6], ux: 66, kurven: [{ a: -1, d: 2, e: 5 }], punkte: [[0, 1], [4, 1]], deckel: [.55, 4.9, 2.3, 5.9, 1, 4.2] };
koord($("n1"), N1);
kette($("a-minus"), [
  { frage: `Factor out −1: What does ${nw("−x² + 4x")} turn into?`, hilfen: ["Check it: multiply the parentheses back out. The minus sign in front flips every sign inside the parentheses.", "+4x has to become −4x inside the parentheses, because a negative times a negative is positive."], antworten: [
    ["−(x² + 4x)", false, "Check: −1 times + 4x gives − 4x. But the equation says + 4x."], ["(x² − 4x)", false, "The minus sign in front of the parentheses is missing. That would give x² − 4x."], ["−(x² − 4x)", true, "Check: −1 times x² gives −x², and −1 times − 4x gives + 4x. It works."]] },
  { frage: `The corner inside the parentheses is 4: ${nw("−(x² − 4x + 4 − 4) + 1.")} The − 4 comes out of the parentheses. What does it become?`, hilfen: ["There is a minus sign in front of the parentheses. It applies to the − 4, too.", "−(−4) = + 4."], antworten: [
    ["+ 4", true, `A negative times a negative is positive: ${nw("y = −(x − 2)² + 4 + 1.")}`], ["− 4", false, "There is a minus sign in front of the parentheses. It applies to everything inside, including the − 4."], ["It disappears.", false, "Then we would have added the corner and never taken it away again. y would change."]] },
  punktFeld({ frage: "Combine the rest. Where is the highest point?", d: 2, e: 5, dann: () => aufdecken($("n1"), N1, { a: -1, d: 2, e: 5, w: 2, h: 1, wt: "2" }), ok: `${nw("y = −(x − 2)² + 5,")} so ${nw("V(2, 5).")} Check with the middle: at x = 0 and at x = 4, y = 1. In the middle is 2.`,
    fd: [{ wert: -2, text: "Put in x = −2: −2 − 2 = −4. But the parentheses have to be 0." }, { wert: 4, text: "At x = 4, y is 1 again. Do you see it in the picture? For which x is x − 2 = 0?" }, { wert: 5, text: "5 is the height. It goes second." }], sd: "For which x is x − 2 = 0?", fe: [{ wert: -3, text: "What comes out of the parentheses is + 4, not − 4." }, { wert: 1, text: "1 is y at x = 0. The + 4 from the parentheses is still missing." }, { wert: 4, text: "4 + 1 has not been added up yet." }, { wert: -5, text: "It ends in + 4 + 1." }], se: "Work out 4 + 1.", hilfen: ["First number: x − 2 = 0 for x = 2.", "Second number: 4 + 1 = 5. So V(2, 5)."] })],
  i => { $("z-minus").innerHTML = ["y = −x² + 4x + 1", "y = −(x² − 4x + 4 − 4) + 1", "y = −(x − 2)² + 4 + 1", "y = −(x − 2)² + 5"][i]; });
const K1 = { x: [-3, 5], y: [-4, 4], ux: 62, oben: true, weg: 32, kurven: [{ a: 2, d: 1, e: -3 }] }, kreis = (P, r = 20) => el("circle", { cx: P(0, -1)[0], cy: P(0, -1)[1], r, fill: "none", stroke: LI, "stroke-width": 6 });
koord($("k1"), { ...K1, nach: (add, P) => { scheitelName(add, $("k1"), P, 1, 1, -3, 1e6, 0); add(kreis(P)); } });
kette($("a-rueck"), [
  einFeld({ frage: `Now multiply every term inside the parentheses by 2: ${nw("2 · (x² − 2x + 1) − 3.")} Which number is then in front of x? Include the sign.`, wert: -4, ok: "2 · (−2x) = −4x.", fehler: [{ wert: 4, text: "There is a minus sign in front of the 2x inside the parentheses." }, { wert: -2, text: "Inside the parentheses it says −2x. You multiply that by 2." }, { wert: 2, text: "The 2 is in front of x². The question is about the number in front of x." }], sonst: "Work out 2 · (−2x).", hilfen: ["Inside the parentheses it says − 2x.", "2 · (−2x) = −4x. The number is −4."] }),
  einFeld({ frage: "Which number is at the very end, without x?", wert: -1, ok: `2 · 1 − 3 = −1. So ${nw("y = 2x² − 4x − 1.")} At x = 0, y = −1. That is exactly where the parabola crosses the y-axis.`, dann: () => spiel($("k1"), 3000, t => koord($("k1"), { ...K1, ohne: t > 500 ? -1 : null, nach: (add, P) => { scheitelName(add, $("k1"), P, 1, 1, -3, 1e6, 0); const q = P(0, -1), r = add(kreis(P)); blinkt(r, t, 1700); add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: LI })); const s = add(gross(schrift([q[0] - 32, q[1] + 2], "−1", "t-z", "end"), 44)); nameFliegt(s, t, 500, [360, 30], []); } })),
    fehler: [{ wert: -2, text: "You worked out 1 − 3. The 1 is inside the parentheses, so it gets multiplied by 2 as well." }, { wert: -3, text: "−3 is the height of the vertex. You still need the 2 · 1 from the parentheses." }, { wert: 5, text: "After the parentheses it says − 3, not + 3." }, { wert: 1, text: "Work out 2 · 1 − 3 again. The result is less than 0." }, { wert: -4, text: "It is not 2 · (1 − 3). The − 3 comes after the parentheses, so it does not get multiplied by 2." }],
    sonst: "Work out 2 · 1 and then − 3.", hilfen: ["From the parentheses you get 2 · 1 = 2.", "After that comes − 3: 2 − 3 = −1."] })],
  i => { $("z-rueck").innerHTML = ["y = 2 · (x − 1)² − 3", `y = 2x² − 4x ${kasten("", true)}`, "y = 2x² − 4x − 1"][i]; });
function klapp(svg, o, { a = 1, d, e, u = 0, alt = u > 0, marken = [], nach }) {
  let k = 1 - 2 * u; if (Math.abs(k) < .03) k = .03;
  koord(svg, { ...o, kurven: [...(alt ? [{ a, d, e, farbe: LE, strich: true, breite: 6 }] : []), { a: a * k, d, e: e * k }], nach: (add, P) => { add(linie(P(o.x[0], 0), P(o.x[1], 0), { stroke: LI, "stroke-width": 9, opacity: .55 })); for (const [x, y, t, ax = 20, ay = 26, strich] of marken) { const q = P(x, y); if (strich) add(linie(P(x, 0), q, { stroke: LI, "stroke-width": 5, "stroke-dasharray": "10 9" })), add(linie(P(x, 0), P(x, -y), { stroke: LI, "stroke-width": 5, "stroke-dasharray": "10 9" })); add(el("circle", { cx: q[0], cy: q[1], r: 11, fill: TX })); if (t) add(schrift([q[0] + ax, q[1] + ay], t, "", ax < 0 ? "end" : ax ? "start" : "middle")); } nach?.(add, P); } });
}
const KP1 = { x: [-1, 6], y: [-4, 4], ux: 58, oben: true, weg: 32 }, MP = [4, 1, "P(4, 1)", 24, -4], MS = [2, -3, "V(2, −3)", 0, 38], MP2 = [4, -1, "P′(4, −1)", 24, 12, true], MS2 = [2, 3, "V′(2, 3)", 0, -36, true];
const kp1 = (marken, u = 0) => klapp($("kp1"), KP1, { d: 2, e: -3, marken, u }); kp1([MP, MS]);
kette($("a-kipp1"), [
  { frage: "Where does P(4, 1) land?", nach: ")", felder: [{ vor: "P′(", wert: 4, name: "P prime, first number", fehler: [{ wert: -4, text: "That would be true with the y-axis as the mirror. Here the point only goes down, not to the left." }, { wert: 1, text: "1 is the height. The first number tells how far to the right the point is." }], sonst: "The point lands directly across. It does not move left or right." }, { vor: ",", wert: -1, name: "P prime, second number", fehler: [{ wert: 1, text: "That is the height of P. P′ is on the other side of the x-axis." }, { wert: 4, text: "4 is the x-value. The height goes second." }, { wert: -4, text: "P is 1 above the x-axis. So P′ is only 1 below it." }], sonst: "P is 1 above the x-axis. P′ is just as far below it." }], dann: () => kp1([MP, MS, MP2]), ok: `P′(4, −1). x stays the same, only y gets the opposite sign.`, hilfen: ["Go straight down from P. So x stays 4.", "P is 1 above the x-axis, P′ is 1 below it: P′(4, −1)."] },
  { frage: "Where does the vertex V(2, −3) land? The new point is called V′.", nach: ")", felder: [{ vor: "V′(", wert: 2, name: "V prime, first number", fehler: [{ wert: -2, text: "It does not move to the left. The point lands directly across." }, { wert: 3, text: "3 is the height. The first number tells how far to the right the point is." }], sonst: "x stays the same when you reflect over the x-axis." }, { vor: ",", wert: 3, name: "V prime, second number", fehler: [{ wert: -3, text: "That is the height of V. V′ is on the other side of the x-axis." }, { wert: 0, text: "The mirror is at 0. The point goes just as far beyond it." }], sonst: "V is 3 below the x-axis. V′ is just as far above it." }],
    dann: () => spiel($("kp1"), 3000, t => { const u = weich(t, 500, 1700); kp1(u === 1 ? [MP2.slice(0, 5), MS2.slice(0, 5)] : [], u); }), ok: "V′(2, 3). The whole parabola flips with it. Before, it opened up, and now it opens down.", hilfen: ["x stays the same: 2.", "V is 3 below the x-axis, V′ is 3 above it: V′(2, 3)."] },
  { frage: `The parabola was ${nw("y = (x − 2)² − 3.")} What is its equation after the reflection?`, hilfen: ["The new vertex is V′(2, 3), and the parabola opens down.", "Opening down means: there is a minus sign in front of the parentheses."], antworten: [
    ["y = (x − 2)² + 3", false, "The vertex is right. But this parabola opens up. Which sign is missing in front of the parentheses?"],
    ["y = −(x − 2)² − 3", false, "Opening down is right. But the vertex would still be at (2, −3)."],
    ["y = −(x + 2)² + 3", false, "Here the vertex would be at x = −2. But x has not changed."],
    ["y = −(x − 2)² + 3", true, "Both signs outside the parentheses flip: the one in front of the parentheses and the one of the 3. Everything inside stays the same."]] }]);
const KP2 = { x: [-1, 7], y: [-5, 5], ux: 52, oben: true, weg: 32 }, kp2 = (u = 0, marken = []) => klapp($("kp2"), KP2, { d: 3, e: -4, u, marken }); kp2();
kette($("a-kipp2"), [
  einFeld({ frage: "Multiply out the parentheses. Which number is then in front of x? Include the sign.", wert: 6, ok: "−1 times − 6x gives + 6x.", fehler: [{ wert: -6, text: "There is a minus sign in front of the parentheses. A negative times a negative is positive." }, { wert: -5, text: "That is the number at the very end. The question is about the number in front of x." }, { wert: -1, text: "That is the number in front of x². The question is about the number in front of x." }], sonst: "The minus sign in front of the parentheses flips every sign inside.", hilfen: ["Inside the parentheses it says − 6x.", "−(−6x) = + 6x. The number is 6."] }),
  einFeld({ frage: "Which number is at the very end? Include the sign.", wert: -5, dann: () => spiel($("kp2"), 2600, t => kp2(weich(t, 400, 1700))), ok: `+ 5 becomes − 5. So ${nw("y = −x² + 6x − 5.")} <strong>To reflect over the x-axis, flip every sign on the right side.</strong>`, fehler: [{ wert: 5, text: "The minus sign in front of the parentheses applies to everything inside, including the 5." }, { wert: 6, text: "That is the number in front of x. The question is about the number at the very end." }], sonst: "The minus sign in front of the parentheses applies to the last number, too.", hilfen: ["Inside the parentheses it says + 5.", "−(+5) = −5."] }),
  { frage: "Which points of the parabola are still in the same place after the reflection?", dann: () => kp2(1, [[1, 0, ""], [5, 0, ""]]), hilfen: ["Look at the picture: where do the old and the new parabola meet?", "They meet at (1, 0) and (5, 0). There y = 0."], antworten: [
    ["Only the vertex", false, "The vertex was at (3, −4) and is now at (3, 4)."],
    ["The points on the x-axis", true, "They are on the mirror. There y = 0, and −0 is still 0. Here they are (1, 0) and (5, 0)."],
    ["None at all", false, "Look at the mirror, the x-axis. That is where both parabolas meet."]] }],
  i => { $("z-kipp").innerHTML = ["Reflected: y = −(x² − 6x + 5)", `y = −x² + 6x ${kasten("", true)}`, "y = −x² + 6x − 5", "y = −x² + 6x − 5"][i]; });
const BALL = '<circle r="24" fill="#fff" stroke="#24221f" stroke-width="3.5"/><path d="M-24 0Q0-10 24 0M-12-21Q-14 0 8 23M12-21Q-2-4-20 14" fill="none" stroke="#1259a8" stroke-width="3.5"/>';
const B1 = { x: [0, 3], y: [0, 8], ux: 128, uy: 62, xn: "s", yn: "m", kurven: [{ a: -5, d: 1, e: 7, von: 0, bis: 1 + Math.sqrt(1.4) }], punkte: [[0, 2], [2, 2]], deckel: [.17, 2.9, 3.6, 7.6, 1, 2.4] };
const ballBild = (h, o = {}) => koord($("b1"), { ...B1, ...o, nach: (add, P) => { const q = P(0, h), x = 34; add(linie([8, P(0, 0)[1]], [x + 34, P(0, 0)[1]], { stroke: TX, "stroke-width": 4 })); add(linie([38, P(0, 0)[1] - 8], [38, P(0, 8.5)[1]], { stroke: LE, "stroke-width": 3, "stroke-dasharray": "2 12" })); add(el("g", { transform: `translate(38 ${q[1]})` })).innerHTML = BALL; o.nach?.(add, P); } });
ballBild(2);
kette($("a-ball"), [
  { frage: "We want the highest point. First factor out −5. What does −5x² + 10x turn into?", hilfen: ["Divide both terms by −5.", "10 ÷ (−5) = −2. So inside the parentheses it says − 2x."], antworten: [
    ["−5 · (x² + 10x)", false, "Check: −5 · 10x would be −50x. You have to divide the 10 by −5, too."], ["−5 · (x² + 2x)", false, "Check: −5 · 2x is −10x. But the equation says + 10x."], ["−5 · (x² − 2x)", true, "Check: −5 · (−2x) = + 10x. It works."]] },
  einFeld({ frage: `The corner is 1: ${nw("−5 · (x² − 2x + 1 − 1) + 2.")} The − 1 comes out of the parentheses. Which number does it become?`, wert: 5, ok: `−5 · (−1) = + 5. So ${nw("y = −5 · (x − 1)² + 5 + 2.")}`, fehler: [{ wert: -1, text: "There is a factor of −5 in front of the parentheses. It applies to the − 1, too." }, { wert: -5, text: "A negative times a negative is positive." }, { wert: 1, text: "There is a factor of −5 in front of the parentheses, not just a minus sign." }, { wert: 7, text: "7 is already the result with the + 2. First we want to know what the − 1 becomes." }], sonst: "Work out −5 · (−1).", hilfen: ["There is a −5 in front of the parentheses. The − 1 gets multiplied by it.", "−5 · (−1) = 5."] }),
  { frage: "When is the ball at the very top, and how high is it then?", zeilen: true, felder: [
    { vor: "Time x", name: "Time", einheit: "s", wert: 1, fehler: [{ wert: -1, text: "Time starts at 0. For which x is x − 1 = 0?" }, { wert: 2, text: "After 2 s the ball is 2 m high again. Do you see it in the picture? It is at the top before that." }, { wert: 7, text: "7 is the height. It goes in the other box." }], sonst: "For which x is x − 1 = 0?" },
    { vor: "Height y", name: "Height", einheit: "m", wert: 7, fehler: [{ wert: 5, text: "To the 5 m you still need to add the 2 m the ball starts at." }, { wert: 3, text: "It is + 5, because −5 · (−1) = 5." }, { wert: -3, text: "What comes out of the parentheses is + 5, not − 5." }, { wert: 2, text: "It starts from a height of 2 m. At the top the ball is higher." }], sonst: "Work out 5 + 2." }],
    dann: () => spiel($("b1"), 5200, t => { const s = Math.min(1 + Math.sqrt(1.4), Math.max(0, (t - 1200) / 1000)); ballBild(-5 * (s - 1) ** 2 + 7, { deckel: [...B1.deckel.slice(0, 4), 1 - weich(t, 200, 700)], nach: (add, P) => { const q = P(s, -5 * (s - 1) ** 2 + 7); add(el("circle", { cx: q[0], cy: q[1], r: 14, fill: OR })); if (t > 3500) scheitelName(add, $("b1"), P, -1, 1, 7, t, 3600); } }); }),
    ok: "After 1 second it is at the very top, 7 m high. Air resistance is not included.", hilfen: ["The parentheses are 0 for x = 1.", "Then 5 + 2 = 7 is left."] }],
  i => { $("z-ball").innerHTML = ["y = −5x² + 10x + 2", "y = −5 · (x² − 2x) + 2", "y = −5 · (x − 1)² + 5 + 2", "y = −5 · (x − 1)² + 7"][i]; });
const HUHN = `<path d="M-6-3v-12M6-3v-12" stroke="#d98a12" stroke-width="4"/><path d="M22-34q16-12 14-20q-16 2-22 12z" fill="#e9e2d2" stroke="#8b8272" stroke-width="2"/><ellipse cx="4" cy="-26" rx="22" ry="15" fill="#fff" stroke="#8b8272" stroke-width="2"/><circle cx="-17" cy="-42" r="10" fill="#fff" stroke="#8b8272" stroke-width="2"/><path d="M-24-52q3-8 7-1q4-7 7 2z" fill="#d6402b"/><path d="M-27-43l-10 4l10 3z" fill="#e8930c"/><circle cx="-20" cy="-44" r="2" fill="#222"/>`;
function zaunbild(add, { hoch, cx, cy, m, links, unten, mitte: text, huehner = true }) {
  const b = (10 - hoch) * m, h = hoch * m, x = cx - b / 2, y = cy - h / 2; add(rechteck(x, y, b, h, { fill: "#a9d58c", stroke: "#6b4a2c", "stroke-width": 6 }));
  for (let i = 0; i <= 10 - hoch + .01; i++) for (const q of [y, y + h]) add(el("circle", { cx: x + i * m, cy: q, r: 5, fill: "#6b4a2c" })); for (let i = 1; i < hoch - .01; i++) for (const q of [x, x + b]) add(el("circle", { cx: q, cy: y + i * m, r: 5, fill: "#6b4a2c" }));
  if (huehner) for (const [u, s] of [[.27, 1], [.73, -1]]) add(el("g", { transform: `translate(${x + b * u} ${cy + 26}) scale(${s} 1)`, "stroke-linecap": "round", "stroke-linejoin": "round" })).innerHTML = HUHN;
  if (links) add(imBild([x - 18, cy], links, "#8a1660", 42, "end")); if (unten) add(imBild([cx, y + h + 34], unten, "#24221f", 42)); if (text) add(imBild([cx, y - 34], text, "#24221f", 38));
}
function zaun1(t) {
  const svg = $("w1"); svg.classList.add("hell"); const add = leeren(svg, 390); add(rechteck(0, 0, 720, 390, { fill: "#dcefd0" }));
  const u = weich(t, 1500, 1600), h = 3 + (t < 0 ? 0 : u); zaunbild(add, { hoch: h, cx: 390, cy: 195, m: 58, links: t < 0 ? "x" : t < 1300 ? "3 m" : u === 1 ? "4 m" : "", unten: t < 0 ? "?" : t < 1300 ? "10 − 3 = 7 m" : u === 1 ? "10 − 4 = 6 m" : "" });
}
zaun1(-1);
wahl($("a-seiten"), { frage: "How long is the bottom side (question mark)?", dann: () => spiel($("w1"), 3300, zaun1), hilfen: ["The rectangle has four sides, 20 m in total. The left and bottom sides together are half of that, so 10 m.", "Of the 10 m, the left side takes x. That leaves 10 − x for the bottom."], antworten: [
  ["20 − x", false, "20 m is the length of all four sides together. The left and bottom sides together are only half of that."], ["20 − 2x", false, "That is the length of the top and bottom sides together. The question is only about the bottom one."], ["10 − x", true, "The left and bottom sides together are 10 m long, half of the fence. For example, if x is 3 m, then 7 m is left for the bottom. The area is then x · (10 − x)."]] });
const W2 = { x: [0, 10], y: [0, 30], ux: 57, uy: 14, sy: 5, xn: "x", yn: "y", kurven: [{ a: -1, d: 5, e: 25, von: 0, bis: 10 }], deckel: [2.2, 9.9, 17.2, 29, 1, 8.7] };
koord($("w2"), W2);
felder($("a-zaun"), { frage: "How long should side x be so that the area is as large as possible? And how large is it then?", zeilen: true, felder: [
  { vor: "Side x", name: "Side x", einheit: "m", wert: 5, fehler: [{ wert: 10, text: "At x = 10, the other side is 10 − 10 = 0. Then there is no area at all." }, { wert: -5, text: "A side can’t be −5 m long. For which x is x − 5 = 0?" }, { wert: 25, text: "25 is the area. It goes in the other box." }], sonst: "Factor out the minus sign and find the corner. Or use the middle between x = 0 and x = 10." },
  { vor: "Area y", name: "Area", einheit: "m²", wert: 25, fehler: [{ wert: -25, text: "There is a minus sign in front of the parentheses. − 25 becomes + 25 outside." }, { wert: 5, text: "5 m is the side. How large is the area if the other side is also 5 m long?" }, { wert: 100, text: "One side is not 10 m long. The two sides together are 10 m." }, { wert: 20, text: "20 m is the fence around the outside. The question is about the area inside." }], sonst: "Put your x into y = −x² + 10x." }],
  hilfen: [`Factor out the minus sign: ${nw("y = −(x² − 10x).")}`, `The corner is 5² = 25: ${nw("y = −(x² − 10x + 25 − 25).")}`, `− 25 becomes + 25 outside: ${nw("y = −(x − 5)² + 25.")} So x = 5 and y = 25.`],
  ok: "The vertex is V(5, 25). Both sides are then 5 m long: the rectangle with the largest area here is a square, 25 m² in area.",
  dann: () => spiel($("w2"), 5700, t => { const x = 1 + 4 * weich(t, 1000, 2800); koord($("w2"), { ...W2, deckel: [...W2.deckel.slice(0, 4), 1 - weich(t, 200, 700)], nach: (add, P) => { const q = P(x, 10 * x - x * x); zaunbild(add, { hoch: x, cx: P(5, 0)[0], cy: P(0, 9)[1], m: 23, huehner: false }); add(el("circle", { cx: q[0], cy: q[1], r: 13, fill: OR })); if (t > 3900) scheitelName(add, $("w2"), P, -1, 5, 25, t, 4000); } }); }) });
const PLAN = ["plus", "minus", "rueck", "faktor", "spiegel", "mitte", "ball", "faktor"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), ohne0 = (a, b) => { let n; do n = zwischen(a, b); while (!n); return n; };
let richtig = 0, nr = 0, fig = null;
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .01 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
function karte(svg, zeilen) { const add = leeren(svg, 40 + zeilen.length * 74); add(rechteck(20, 10, 680, 20 + zeilen.length * 74, { rx: 16, fill: "var(--papier)", stroke: LE, "stroke-width": 4 })); zeilen.forEach(([t, k = ""], i) => add(gross(schrift([360, 58 + i * 74], t, k), Math.min(50, 1150 / t.length)))); }
const sicht = (a, d, e) => ({ x: [Math.min(-1, d - 3), Math.max(1, d + 3)], y: a > 0 ? [Math.min(-1, e - 1), Math.max(1, e + 5)] : [Math.min(-1, e - 5), Math.max(1, e + 1)], ux: 58, rechts: d < 0, oben: e < 0 });
function ueben() {
  const alt = fig?.art, art = PLAN[nr] || wuerfel([...new Set(PLAN)].filter(a => a !== alt)), leicht = nr < 1, svg = $("s7"), r = svg.closest(".rahmen"); nr++;
  $("ueb-neu").classList.remove("haupt"); laeufe.set(svg, (laeufe.get(svg) || 0) + 1); r.classList.remove("klebt"); r.querySelector(".ecke")?.remove();
  let schritte, geg, titel, a = 1, d, e, vorher = "";
  const S2 = (von, a, d, e, danach, G = form(a, d, e)) => [
    { frage: `Which number goes first in ${nw("V( ?, ? )")}?`, wert: d, ok: `The parentheses are 0 for ${nw(`x = ${mi(d)}.`)}`, fehler: [{ wert: -d, text: `Put in ${mi(-d)} for x. Then the parentheses are not 0.` }, { wert: e, text: "That is the second number. The first one is the x that makes the parentheses 0." }], sonst: "The first number is the x that makes the parentheses 0.", hilfen: [`For which x is ${nw(`x${pm(-d)} = 0?`)}`, `For ${nw(`x = ${mi(d)}.`)}`], nach: () => von(1) },
    { frage: `Which number goes second in ${nw("V( ?, ? )")}? Combine the rest.`, wert: e, ok: `${nw(G)}, so ${nw(S(d, e) + ".")}`, ...danach }];
  if (art === "plus" || art === "minus") {
    let h, c; do { h = leicht ? 3 : zwischen(3, 7); e = leicht ? zwischen(1, 5) : ohne0(-6, 6); d = art === "plus" ? -h : h; c = h * h + e; } while (Math.abs(e) === h); const n = -2 * d, q = h * h;
    vorher = lang(n, c); const v = i => karte(svg, [[vorher], [i ? `y = (x${pm(-d)})² − ${q}${pm(c)}` : `y = x²${glied(n)} + ? − ?${pm(c)}`, "t-z"]]); v(0); titel = `The equation ${vorher}. We want the vertex.`; geg = "Find the vertex V of this parabola.";
    schritte = [{ frage: "Which number goes in the corner? It gets added and then subtracted right away.", wert: q, ok: `Half of ${2 * h} is ${h}, and ${h}² = ${q}.`, nach: () => v(1), fehler: [{ wert: h, text: `${h} is half. Now square it.` }, { wert: 4 * q, text: `You worked out ${2 * h}². Take half first.` }, { wert: -q, text: "The corner gets added first. Type it without a minus sign." }, { wert: 2 * h, text: `Take half of ${2 * h}, then square it.` }, { wert: c, text: "That number is already there. Look at the number in front of x." }], sonst: "Take half of the number in front of x, then square it.", hilfen: [`There is ${2 * h} in front of x. Half of that is ${h}.`, `${h}² = ${h} · ${h} = ${q}.`] },
      ...S2(() => {}, 1, d, e, { fehler: [{ wert: c, text: `You added the ${q} but forgot to subtract it.` }, { wert: -e, text: `Work it out again: −${q}${pm(c)}.` }, { wert: q + c, text: `There is a minus sign in front of the ${q}.` }], sonst: `Work out −${q}${pm(c)}.`, hilfen: [`After the parentheses comes −${q}${pm(c)}.`, `Together that is ${mi(e)}.`], nach: () => wandern(svg, sicht(1, d, e), 1, d, e) })];
  } else if (art === "faktor") {
    let c; do { a = wuerfel([2, 3, -1, -2]); d = ohne0(-3, 3); e = ohne0(-6, 6); c = a * d * d + e; } while (!c || Math.abs(d) === Math.abs(e)); const b = -2 * a * d, k = -2 * d, q = d * d, weg = -a * q; vorher = lang(b, c, a); const vo = a === -1 ? "−" : `${mi(a)} · `;
    const v = i => karte(svg, [[vorher], [[`y = ${vo}(x² ? x)${pm(c)}`, `y = ${vo}(x²${glied(k)} + ${q} − ${q})${pm(c)}`, `y = ${vo}(x${pm(-d)})² ?${pm(c)}`, `y = ${vo}(x${pm(-d)})²${pm(weg)}${pm(c)}`][i], "t-z"]]); v(0); titel = `The equation ${vorher}. We want the vertex.`; geg = "There is a number in front of x². First factor it out of the terms with x.";
    schritte = [{ frage: `Factor out ${mi(a)}. Which number is in front of x inside the parentheses? Include the sign.`, wert: k, ok: `${mi(b)} ÷ ${a < 0 ? `(${mi(a)})` : a} = ${mi(k)}.`, nach: () => v(2), fehler: [{ wert: -k, text: "Watch the sign. Check it: multiply the parentheses back out." }, { wert: b, text: `Divide ${mi(b)} by ${mi(a)}, too.` }, ...(a === -1 ? [] : [{ wert: a * b, text: "When you factor out, you divide. You multiplied." }])], sonst: `Divide the number in front of x by ${mi(a)}.`, hilfen: [`There is ${mi(b)} in front of x. Divide by ${mi(a)}.`, `${mi(b)} ÷ ${a < 0 ? `(${mi(a)})` : a} = ${mi(k)}.`] },
      { frage: `Inside the parentheses it now says ${nw(`x²${glied(k)} + ${q} − ${q}.`)} The − ${q} comes out of the parentheses. Which number does it become? Include the sign.`, wert: weg, ok: `Times ${mi(a)}: ${mi(a)} · (−${q}) = ${mi(weg)}.`, nach: () => v(3), fehler: [{ wert: -q, text: `There is a factor of ${mi(a)} in front of the parentheses. It applies to the − ${q}, too.` }, { wert: -weg, text: "Watch the sign." }, { wert: e, text: "That is already the final number at the end. First we want to know what the corner becomes." }], sonst: `Work out ${mi(a)} · (−${q}).`, hilfen: [`There is a factor of ${mi(a)} in front of the parentheses.`, `${mi(a)} · (−${q}) = ${mi(weg)}.`] },
      ...S2(() => {}, a, d, e, { fehler: [{ wert: c - q, text: `The corner gets multiplied by ${mi(a)} before it comes out.` }, { wert: c, text: "The number that comes out of the parentheses is still missing." }, { wert: -e, text: "Watch the sign." }], sonst: `Work out ${mi(weg)}${pm(c)}.`, hilfen: [`After the parentheses comes ${nw(`${pm(weg).trim()}${pm(c)}.`)}`, `Together that is ${mi(e)}.`], nach: () => wandern(svg, sicht(a, d, e), a, d, e) })];
  } else if (art === "rueck") {
    do { d = ohne0(-4, 4); e = ohne0(-5, 5); } while (Math.abs(d) === Math.abs(e) || !(d * d + e) || (Math.abs(d) === 2)); const b = -2 * d, c = d * d + e; koord(svg, { ...sicht(1, d, e), kurven: [{ d, e }], nach: (add, P) => scheitelName(add, svg, P, 1, d, e, 1e6, 0) }); titel = `A shifted parent parabola with vertex ${S(d, e)}.`; geg = `Backwards: the vertex is ${S(d, e)}, and the number in front of x² is 1. We want the equation without parentheses, ${nw("y = x² … x …")}`;
    schritte = [{ frage: `The vertex form is ${nw(form(1, d, e) + ".")} Multiply out the parentheses. Which number is then in front of x? Include the sign.`, wert: b, ok: nw(`(x${pm(-d)})² = x²${glied(b)} + ${d * d}.`), fehler: [{ wert: -b, text: `Inside the parentheses it says ${pm(-d).trim()}. The middle term has this sign, too.` }, { wert: -d, text: "There are two strips. Multiply the number inside the parentheses by 2." }, { wert: d * d, text: "That is the corner. It comes without x." }], sonst: "Multiply the number inside the parentheses by 2.", hilfen: [`Inside the parentheses it says ${pm(-d).trim()}. There are two equal strips.`, `2 · ${-d < 0 ? `(${mi(-d)})` : -d} = ${mi(b)}.`] },
      { frage: "Which number is at the very end, without x?", wert: c, ok: `${nw(lang(b, c) + ".")} At x = 0 the parabola crosses the y-axis at ${mi(c)}.`, fehler: [{ wert: d * d, text: `${d * d} is the corner. Then add the ${pm(e).trim()} after the parentheses.` }, { wert: e, text: `There is still the ${d * d} from the parentheses to add.` }, { wert: d * d - e, text: `After the parentheses it says ${pm(e).trim()}.` }, { wert: -d * d + e, text: "A square is never less than 0. The corner gets added." }], sonst: "Combine the corner and the number after the parentheses.", hilfen: [`The corner is ${Math.abs(d)}² = ${d * d}.`, `${d * d}${pm(e)} = ${mi(c)}.`] }];
  } else if (art === "spiegel") {
    let b, c; do { d = ohne0(-4, 4); e = ohne0(-5, 5); b = -2 * d; c = d * d + e; } while (!c || Math.abs(d) === Math.abs(e) || Math.abs(b) === Math.abs(c)); const w = Math.random() < .5 ? 1 : -1; b *= w; c *= w; const s = { ...sicht(w, d, w * e), y: [-Math.abs(e) - 3, Math.abs(e) + 3], ux: Math.abs(e) < 4 ? 58 : 44, rechts: d < 0, oben: false }; vorher = lang(b, c, w);
    const v = i => karte(svg, [[vorher], ["reflected over the x-axis:"], [`y = ${w > 0 ? "−" : ""}x²${i ? glied(-b) : " ? x"} ?`, "t-z"]]); v(0); titel = `The equation ${vorher}. The parabola is reflected over the x-axis.`; geg = "The parabola is reflected over the x-axis. We want the new equation.";
    schritte = [{ frage: "Which number is in front of x after the reflection? Include the sign.", wert: -b, ok: `${mi(b)} becomes ${mi(-b)}. Every y gets the opposite sign, so every sign on the right flips.`, nach: () => v(1), fehler: [{ wert: b, text: "The sign flips. That goes for every term on the right side." }, { wert: -c, text: "That is the number at the very end. The question is about the number in front of x." }], sonst: "Flip the sign in front of the number. The number itself stays the same.", hilfen: [`Put the right side in parentheses with a minus sign in front. Inside the parentheses, ${mi(b)} is in front of x.`, `${mi(b)} becomes ${mi(-b)}.`] },
      { frage: "Which number is at the very end? Include the sign.", wert: -c, ok: `${nw(lang(-b, -c, -w) + ".")} The vertex moves from ${nw(S(d, w * e))} to ${nw(S(d, -w * e) + ".")}`, fehler: [{ wert: c, text: "The last number gets the opposite sign, too." }, { wert: -b, text: "That is the number in front of x. The question is about the last number." }], sonst: "Flip the sign of the last number, too.", hilfen: [`At the very end it says ${mi(c)}.`, `${mi(c)} becomes ${mi(-c)}.`], nach: () => spiel(svg, 2600, t => klapp(svg, s, { a: w, d, e: w * e, u: weich(t, 400, 1700), alt: true })) }];
  } else if (art === "mitte") {
    const w = zwischen(1, 3); a = w < 3 ? 1 : 2 / 3; const ho = Math.round(a * w * w); do { d = ohne0(-4, 4); } while (d - w === 0 || d + w === 0 || d === w); const h = ho + 1, e0 = h - ho; const p = d - w, q = d + w;
    const o = { x: [Math.min(-1, p - 1), Math.max(1, q + 1)], y: [0, h + 1], ux: 58, rechts: d < 0, kurven: [{ a, d, e: e0 }], punkte: [[p, h], [q, h]], deckel: [p + .25, q + .85, .15, h - .35, 1, q + .3] }; koord(svg, o); titel = `A parabola, hidden at the bottom. It has the same height at x = ${mi(p)} and x = ${mi(q)}.`; geg = `At x = ${mi(p)} and at x = ${mi(q)} the parabola has the same height. The bottom is hidden.`;
    schritte = [{ frage: "At which x is the vertex?", wert: d, ok: `The middle between ${mi(p)} and ${mi(q)} is ${mi(d)}.`, fehler: [{ wert: p + q, text: "You added the two x-values. Take half of that." }, ...(2 * w === d ? [] : [{ wert: 2 * w, text: "That is how far apart the points are. We want the position in the middle." }]), { wert: w, text: `That is the distance from ${mi(p)} to the middle. Go that far to the right from ${mi(p)}.` }, { wert: -d, text: "Watch the sign: is the middle to the left or right of the y-axis?" }], sonst: "The vertex is exactly in the middle between the two points.", hilfen: [`From ${mi(p)} to ${mi(q)} is ${2 * w}. So it is ${w} to the middle.`, `${mi(p)} + ${w} = ${mi(d)}.`], nach: () => aufdecken(svg, o, { a, d, e: e0, w, h }) }];
  } else {
    const k = zwischen(1, 2), c = zwischen(1, 3), m = 5 * k * k; e = m + c; d = k; vorher = lang(10 * k, c, -5);
    const v = i => karte(svg, [[vorher], [[`y = −5 · (x²${glied(-2 * k)} + ${k * k} − ${k * k}) + ${c}`, `y = −5 · (x − ${k})² + ${m} + ${c}`][i], "t-z"], ["x: time in seconds"], ["y: height in meters"]]); v(0); titel = `The height of a ball: ${vorher}.`; geg = `A machine shoots a ball straight up. It starts at a height of ${c} m. The corner is already inside the parentheses.`;
    schritte = [{ frage: `The − ${k * k} comes out of the parentheses. Which number does it become?`, wert: m, ok: `−5 · (−${k * k}) = + ${m}.`, nach: () => v(1), fehler: [{ wert: -m, text: "A negative times a negative is positive." }, { wert: -k * k, text: "There is a factor of −5 in front of the parentheses. That applies here, too." }, { wert: k * k, text: "There is a factor of −5 in front of the parentheses, not just a minus sign." }], sonst: `Work out −5 · (−${k * k}).`, hilfen: ["There is a factor of −5 in front of the parentheses.", `−5 · (−${k * k}) = ${m}.`] },
      { frage: "After how many seconds is the ball at the very top?", einheit: "s", wert: k, ok: `The parentheses are 0 for x = ${k}.`, fehler: [{ wert: -k, text: "For which x are the parentheses 0? Time starts at 0." }, { wert: 2 * k, text: `Then it is ${c} m high again, like at the start. It is at the top halfway through that time.` }, { wert: e, text: "That is the height. First we want the time." }], sonst: "For which x are the parentheses 0?", hilfen: [`x − ${k} = 0 for x = ${k}.`] },
      { frage: "How high is the ball then?", einheit: "m", wert: e, ok: `${m} + ${c} = ${e}. At the top it is ${e} m high.`, fehler: [{ wert: m, text: `The ball already starts at a height of ${c} m. That still has to be added.` }, { wert: m - c, text: "The two numbers get added together." }, { wert: k, text: "That is the time." }], sonst: `Work out ${m} + ${c}.`, hilfen: [`After the parentheses comes + ${m} + ${c}.`, `${m} + ${c} = ${e}.`],
        nach: () => { const o = { x: [0, 2 * k + 1], y: [0, k > 1 ? 25 : 10], ux: k > 1 ? 110 : 160, uy: k > 1 ? 19 : 46, sy: 5, xn: "s", yn: "m" }; spiel(svg, 3900, t => koord(svg, { ...o, kurven: [{ a: -5, d: k, e, von: 0, bis: Math.max(.01, (k + Math.sqrt(e / 5)) * Math.min(1, Math.max(0, (t - 200) / 2000))) }], nach: (add, P) => { if (t > 2200) scheitelName(add, svg, P, -1, k, e, t, 2200); } })); } }];
  }
  fig = { art, nr: 0, hilfe: false, loes: schritte.map(s => s.wert) }; svg.setAttribute("aria-label", titel); $("ueb-gegeben").innerHTML = geg;
  const los = (i, schon) => { const s = schritte[i], letzter = i + 1 === schritte.length; fig.nr = i;
    felder($("a-ueben"), { offen: true, frage: `${schon ? `<span class="schon"><strong>Correct.</strong> ${schon}</span>` : ""}${schritte.length > 1 ? `Step ${i + 1} of ${schritte.length}: ` : ""}${s.frage}`, felder: [{ wert: s.wert, einheit: s.einheit, fehler: sauber(s.fehler, s.wert), sonst: s.sonst }], ok: s.ok, hilfen: s.hilfen, dann: (_, stufe) => {
      s.nach?.(); fig.hilfe ||= stufe >= s.hilfen.length; if (!letzter) { los(i + 1, s.ok); $("a-ueben").querySelector("input").focus({ preventScroll: true }); inSicht($("a-ueben").firstChild); return; }
      if (fig.hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
      richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`; if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt"); } }); };
  los(0);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(ueben);
window.pruefLoesung = () => fig.loes[fig.nr];
const F1 = { x: [-2, 4], y: [0, 9], ux: 56 };
koord($("f1"), { ...F1, kurven: [{ a: 3, d: 1, e: 4, farbe: LE }], punkte: [[1, 4, "V(1, 4)", LE, 0, 34]], nach: (add, P) => add(schrift([P(2.4, 0)[0], P(0, 5.5)[1]], "✗ wrong", "t-falsch", "start")) });
erwisch([["y = 3x² − 6x + 5", "This line is right. He just copied the equation."], ["y = 3 · (x² − 2x) + 5", "This line is right. Check: 3 · (−2x) = −6x."], ["y = 3 · (x² − 2x + 1 − 1) + 5", "This line is right. The corner is 1² = 1, and it gets added and then subtracted right away."], ["y = 3 · (x − 1)² − 1 + 5", null], ["y = 3 · (x − 1)² + 4, so V(1, 4)", "The answer is wrong, yes. But there is a mistake in an earlier line."]],
  { richtig: { 4: "y = 3 · (x − 1)² − 3 + 5", 5: "" }, tipp: "There is a factor of 3 in front of the parentheses. What happens to the − 1 when it comes out of the parentheses?", ok: "The − 1 was inside the parentheses, and there is a factor of 3 in front of them. He forgot that." });
koord($("f2"), { ...F1, kurven: [{ a: 3, d: 1, e: 4, farbe: LE }], punkte: [[1, 4, "V(1, 4)", LE, 0, 34]], nach: (add, P) => { for (const [a, b] of [[[-.6, 8.4], [2.9, 2.6]], [[-.6, 2.6], [2.9, 8.4]]]) add(linie(P(...a), P(...b), { stroke: LI, "stroke-width": 9 })); add(schrift([P(3, 0)[0], P(0, 5.5)[1]], "wrong", "t-z", "start")); } });
felder($("a-erwisch"), punktFeld({ frage: "Now keep going correctly from here. Where is the vertex?", d: 1, e: 2,
  dann: () => spiel($("f2"), 3400, t => { const e = 4 - 2 * weich(t, 400, 1300); koord($("f2"), { ...F1, kurven: [{ a: 3, d: 1, e: 4, farbe: LE, strich: true, breite: 6 }, { a: 3, d: 1, e }], nach: (add, P) => { if (t > 1700) scheitelName(add, $("f2"), P, 1, 1, 2, t, 1700); else add(el("circle", { cx: P(1, e)[0], cy: P(1, e)[1], r: 11, fill: TX })); } }); }),
  ok: `− 1 becomes 3 · (−1) = −3: ${nw("y = 3 · (x − 1)² − 3 + 5,")} so ${nw("V(1, 2).")} Check with x = 1: 3 · 1 − 6 · 1 + 5 = 2.`,
  fd: [{ wert: -1, text: "Put in x = −1: −1 − 1 = −2. But the parentheses have to be 0." }, { wert: 2, text: "2 is the height. It goes second." }], sd: "The square is (x − 1)². For which x is x − 1 = 0?", fe: [{ wert: 4, text: "That is what the professor did: − 1 + 5. But the − 1 still gets multiplied by 3." }, { wert: 8, text: "What comes out of the parentheses is − 3, not + 3." }, { wert: -3, text: "− 3 is right. You still need + 5." }, { wert: 5, text: "The − 1 from the parentheses must not disappear." }], se: "Work out 3 · (−1) and then + 5.",
  hilfen: ["First number: the parentheses (x − 1)² are 0 for x = 1.", "The − 1 comes out of the parentheses and gets multiplied by 3: −3.", "Second number: −3 + 5 = 2. So V(1, 2)."] }));
const SZ = ({ kind = 0, auge = 0, blitz = false, nach, ...o }) => garten($("sz"), { zettel: false, ...o, nach: add => { nach?.(add); if (kind) add(fotokind(790 - 142 * kind, 536, 262, { auge, mund: auge ? "ernst" : "froh" })); if (blitz) add(rechteck(0, 0, 720, 600, { fill: "#fff", opacity: .7 })); } });
SZ({ prof: 2.95, nach: add => { add(imBild([GX(1), GY(1.35)], "?", "#8a1660", 90)); const x = GX(2.08), m = { stroke: "#24221f", "stroke-width": 4 }; add(linie([x, GY(0)], [x, GY(1.8)], m)); for (const y of [0, 1.8]) add(linie([x - 12, GY(y)], [x + 12, GY(y)], m)); add(imBild([x - 16, GY(.7)], "1.80 m", undefined, 36, "end")); } });
const massE = (add, u) => { if (u <= 0) return; const x = GX(1.62), s = { stroke: "#8a1660", "stroke-width": 5 }; add(linie([x, GY(0)], [x, GY(2 * u)], s)); if (u === 1) { add(linie([GX(1), GY(2)], [x + 12, GY(2)], { stroke: "#8a1660", "stroke-width": 4, "stroke-dasharray": "8 10" })); add(imBild([x + 16, GY(.62)], "2 m", "#8a1660", 38, "start")); } };
let endLauf = 0;
async function trocken() {
  const n = ++endLauf, alt = () => n !== endLauf || !$("sz").getBoundingClientRect().height, sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = !t; }, r = $("sz").closest(".rahmen"), letztes = "“I didn’t figure in the jumping.”";
  $("ende-titel").textContent = "Dry. Almost."; $("ende-rest").hidden = false; r.classList.add("klebt"); $("sz").setAttribute("aria-label", "The professor stands 1 meter from the hose, right under the highest point of the water jet. He jumps for joy and bumps his head into the jet. The kid with the camera is on the right.");
  if (!ruhig && !r.querySelector(".ecke")) { r.classList.add("mit-ecke"); r.insertAdjacentHTML("beforeend", `<div class="ecke" style="left:.3rem;right:auto"><button type="button" class="rund" aria-label="Noch mal ansehen" title="Noch mal ansehen">${symbol("arrow-clockwise")}</button></div>`); r.querySelector(".ecke button").onclick = trocken; }
  if (ruhig) { SZ({ prof: 1, spur: LANDE, nass: true, pfuetze: 1, kind: 1, nach: add => massE(add, 1) }); return sag(letztes); }
  sag(""); SZ({ prof: 2.95 }); await warte(800); if (alt()) return;
  await verlauf(2200, (u, t) => SZ({ prof: 2.95 - 1.95 * u, kipp: 2.5 * Math.sin(t / 90), wie: ["steht", { schritt: t / 90 }] }), alt); if (alt()) return;
  await verlauf(1100, (u, t) => SZ({ prof: 1, spur: LANDE * u, t, kind: weich(u, .1, .9) }), alt); if (alt()) return;
  await verlauf(1500, (u, t) => SZ({ prof: 1, spur: LANDE, t, kind: 1, auge: weich(u, .6, .4), nach: add => massE(add, Math.min(1, u * 1.6)) }), alt); if (alt()) return;
  sag("“I’m dry!”"); await verlauf(1500, (u, t) => SZ({ prof: 1, spur: LANDE, t, wie: "stolz", kind: 1, auge: 1, blitz: u > .55 && u < .64, nach: add => massE(add, 1) }), alt); if (alt()) return;
  await verlauf(700, (u, t) => { const h = .34 * 4 * u * (1 - u), im = h > .17; SZ({ prof: 1, hoch: h, spur: im ? .96 : LANDE, trifft: im ? [1, 2] : null, nass: u > .5, t, kind: 1 }); }, alt); if (alt()) return;
  sag(letztes); await verlauf(3000, (u, t) => SZ({ prof: 1, spur: LANDE, t, nass: true, pfuetze: 1, kind: 1 }), alt);
}
felder($("a-ende"), { frage: "Where does he have to stand, and how high is the water there?", zeilen: true, felder: [
  { vor: "Distance x", name: "Distance from the hose", einheit: "m", wert: 1, fehler: [{ wert: 2, text: "At 2 m is where he stood at first. There the water hits him. You still have to take half of the 2 in 2x." }, { wert: -1, text: "Put in x = −1: −1 − 1 = −2. But the parentheses have to be 0." }], sonst: "Factor out the minus sign and find the corner. For which x are the parentheses 0?" },
  { vor: "Height y", name: "Height", einheit: "m", wert: 2, fehler: [{ wert: 0, text: "There is a minus sign in front of the parentheses. − 1 becomes + 1 outside." }, { wert: 1, text: "The water comes out of the hose at a height of 1 m. You still need the + 1 from the parentheses." }, { wert: 1.8, text: "1.80 m is how tall the professor is. The question is how high the water is." }], sonst: "Combine the rest after the parentheses." }],
  hilfen: [`Factor out the minus sign: ${nw("y = −(x² − 2x) + 1.")}`, `The corner is 1: ${nw("y = −(x² − 2x + 1 − 1) + 1.")}`, `− 1 becomes + 1 outside: ${nw("y = −(x − 1)² + 1 + 1 = −(x − 1)² + 2.")} So x = 1 and y = 2.`],
  ok: `${nw("y = −(x − 1)² + 2,")} so V(1, 2). 1 m from the hose the water is 2 m high. The professor is 1.80 m tall and fits under it. There is 20 cm to spare.`, dann: trocken });
nachAntwort("a-film", { satz: "“It was highest at B. It was wettest where I was.”" });
nachHilfe("a-ecke", { seite: "links" });
nachAntwort("a-erwisch", { gesicht: "verlegen" });
starten();

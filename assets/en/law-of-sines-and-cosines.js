/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const FARBE = { a: "var(--klein)", b: "var(--z)", c: "var(--gross)" }, TON = { a: "t-klein", b: "t-z", c: "t-gross" }, KL = { a: "t1", b: "t2", c: "t3" };
const FEST = { a: "#b84a00", b: "#8a1660", c: "#1259a8", rot: "#c2261a", text: "#24221f" };
const RAD = Math.PI / 180, sin = w => Math.sin(w * RAD), cos = w => Math.cos(w * RAD), asin = x => Math.asin(x) / RAD, acos = x => Math.acos(x) / RAD;
const NAME = { a: "A", b: "B", c: "C" }, ALLE = ["a", "b", "c"], andere = (...x) => ALLE.filter(k => !x.includes(k));
function loes(s0, w0) {
  const s = { ...s0 }, w = { ...w0 };
  for (let n = 0; n < 5; n++) for (const x of ALLE) {
    const [y, z] = andere(x);
    if (!w[x] && w[y] && w[z]) w[x] = 180 - w[y] - w[z];
    if (!w[x] && s.a && s.b && s.c) w[x] = acos((s[y] ** 2 + s[z] ** 2 - s[x] ** 2) / (2 * s[y] * s[z]));
    if (!s[x] && s[y] && s[z] && w[x]) s[x] = Math.sqrt(s[y] ** 2 + s[z] ** 2 - 2 * s[y] * s[z] * cos(w[x]));
    for (const q of [y, z]) { if (!s[x] && w[x] && s[q] && w[q]) s[x] = s[q] * sin(w[x]) / sin(w[q]); if (!w[x] && s[x] && s[q] && w[q]) w[x] = asin(s[x] * sin(w[q]) / s[q]); }
  }
  return { s, w };
}
const genau = (x, st = 0) => { const r = rund(x, st); return { wert: (r + x) / 2, tol: Math.abs(r - x) / 2 + .006, auch: r }; };
const bunt = (p, t, f, anker) => { const e = schrift(p, t, "", anker); e.style.fill = f; e.style.stroke = "#fff"; return e; };
const rechteck = (add, x, y, b, h, f, mehr = {}) => add(el("rect", { x, y, width: b, height: h, fill: f, ...mehr }));
const leer = (id, h, b = 720) => { const s = $(id); s.setAttribute("viewBox", `0 0 ${b} ${h}`); s.replaceChildren(); return e => (s.append(e), e); };
const einheit = (P, Q) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l]; };
const mitte = (P, Q, u = .5) => [P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u];
const breit = t => String(t).length * 17 + 4;
function bogen(add, P, A, B, { r = 50, text = "", farbe = "var(--text)", k = "", hell = false, weit = 0 } = {}) {
  const a = einheit(P, A), b = einheit(P, B), s = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0, d = `M${P[0] + a[0] * r} ${P[1] + a[1] * r}A${r} ${r} 0 0 ${s} ${P[0] + b[0] * r} ${P[1] + b[1] * r}`;
  add(el("path", { d: d + `L${P[0]} ${P[1]}Z`, fill: farbe, "fill-opacity": .22 })); add(el("path", { d, fill: "none", stroke: farbe, "stroke-width": 4, "data-w": k }));
  if (!text) return;
  let m = [a[0] + b[0], a[1] + b[1]]; const l = Math.hypot(...m); m = m.map(v => v / l);
  const halb = Math.sin(Math.acos(Math.min(1, a[0] * m[0] + a[1] * m[1]))), eng = Math.max(...[a, b].map(u => (breit(text) / 2 * Math.abs(u[1]) + 15 * Math.abs(u[0]) + 9) / halb)), w = weit || Math.max(r * .62 + 8, eng);
  const p = [P[0] + m[0] * w, P[1] + m[1] * w]; add(hell ? bunt(p, text, farbe) : schrift(p, text, "")).style.fill = farbe;
}
function rechtsZeichen(add, R, P, Q, farbe = "var(--text)", r = 24) {
  const a = einheit(R, P).map(v => v * r), b = einheit(R, Q).map(v => v * r);
  add(el("path", { d: `M${R[0] + a[0]} ${R[1] + a[1]}L${R[0] + a[0] + b[0]} ${R[1] + a[1] + b[1]}L${R[0] + b[0]} ${R[1] + b[1]}`, fill: "none", stroke: farbe, "stroke-width": 3 })); add(el("circle", { cx: R[0] + (a[0] + b[0]) / 2, cy: R[1] + (a[1] + b[1]) / 2, r: 3, fill: farbe }));
}
function figur(id, d, { seiten = {}, winkel = {}, ecken = {}, farbig = ALLE, hoehe = 380, dreh = 0, spiegel = false, max = 999, bogenAn = ALLE, fuell = .07, frei = 0, weg = 12, dazu = null } = {}) {
  const g = dreh * RAD, um = ([x, y]) => { if (spiegel) x = -x; return [x * Math.cos(g) - y * Math.sin(g), x * Math.sin(g) + y * Math.cos(g)]; };
  const roh = { a: um([0, 0]), b: um([d.s.c, 0]), c: um([d.s.b * cos(d.w.a), -d.s.b * sin(d.w.a)]) }, S = [0, 1].map(i => (roh.a[i] + roh.b[i] + roh.c[i]) / 3);
  const marken = [], punkt = { x: 5, y: 5 };
  for (const k of ALLE) {
    const [p, q] = andere(k).map(n => roh[n]), M = mitte(p, q), u = einheit(p, q); let n = [-u[1], u[0]]; if ((M[0] - S[0]) * n[0] + (M[1] - S[1]) * n[1] < 0) n = n.map(v => -v);
    if (seiten[k]) { const b = breit(seiten[k]) / 2, a = weg + b * Math.abs(n[0]) + 15 * Math.abs(n[1]); marken.push({ p: M, v: n.map(v => v * a), b, t: seiten[k], k }); }
    const e = einheit(S, roh[k]); marken.push({ p: roh[k], v: ecken[k] ? e.map(v => v * 30) : [0, 0], b: ecken[k] ? 14 : 5, t: ecken[k], ecke: k });
  }
  const kasten = m => { const x = marken.map(q => q.p[0] * m + q.v[0]), y = marken.map(q => q.p[1] * m + q.v[1]); return [Math.min(...x.map((v, i) => v - marken[i].b)), Math.max(...x.map((v, i) => v + marken[i].b)), Math.min(...y) - 17, Math.max(...y) + 17]; };
  let lo = .1, hi = max; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2, k = kasten(m); k[1] - k[0] < 700 - frei && k[3] - k[2] < hoehe - 16 ? lo = m : hi = m; }
  const m = lo, k = kasten(m), vx = 360 - (k[0] + k[1]) / 2, vy = hoehe / 2 - (k[2] + k[3]) / 2, nach = p => [p[0] * m + vx, p[1] * m + vy], P = { a: nach(roh.a), b: nach(roh.b), c: nach(roh.c), m };
  const add = leer(id, hoehe), ton = n => farbig.includes(n) ? FARBE[n] : "var(--text)";
  add(el("polygon", { points: punkte([P.a, P.b, P.c]), fill: "var(--gross)", opacity: fuell }));
  if (dazu) dazu(add, P, m);
  const lang = Object.fromEntries(ALLE.map(n => [n, d.s[n] * m]));
  for (const n of ALLE) { const [y, z] = andere(n); add(linie(P[y], P[z], { stroke: ton(n), "stroke-width": 6, "data-s": n })); }
  for (const n of ALLE) if (bogenAn.includes(n)) { const [y, z] = andere(n); bogen(add, P[n], P[y], P[z], { r: Math.min(52, .3 * Math.min(lang[y], lang[z])), text: winkel[n] || "", farbe: ton(n), k: n }); }
  for (const q of marken) if (q.t) { const e = add(schrift([q.p[0] * m + vx + q.v[0], q.p[1] * m + vy + q.v[1]], q.t)); if (q.k) { e.style.fill = ton(q.k); e.dataset.t = q.k; } }
  return P;
}
const fliegt = (id, zeichne, wert, ding, { von = [360, 40], links = null } = {}) => bewegung($(id), 1900, t => { zeichne(); nameFliegt([...$(id).querySelectorAll("text")].filter(e => e.textContent === wert).pop(), t, 100, von, ding ? [...$(id).querySelectorAll(ding)] : []); }, links);
const gleiten = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
function waehle(ziel, { frage, antworten, dann, klasse = "auswahl", hilfe = "" }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="${klasse}"></div>${hilfe ? `<button type="button" class="hilfe">${symbol("lightbulb")}<span>Help me</span></button>` : ""}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), hm = box.querySelector(".hilfe"); if (hm) hm.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${hilfe}</p>`; hm.hidden = true; inSicht(aus); };
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.innerHTML = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Correct.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { hm?.remove(); box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; dann(aus); }
    };
    box.querySelector("." + klasse).append(b);
  });
}
function zweiSchritte(id, eins, zwei) {
  const z = $(id); aufgabe(z, { ...eins, frage: "Step 1 of 2: " + eins.frage, auch: zwei.auch ?? zwei.wert, offen: true, dann: () => {
    const n = liesEn(z.querySelector("input").value);
    if (!nahe(n, eins.wert, eins.tol ?? .05)) { const aus = z.querySelector(".antwort"); aus.innerHTML = `<p><strong>Correct.</strong> That is already the final answer. ${zwei.ok}</p>`; geloest(z, aus); zwei.dann(); return; }
    eins.dann?.(); aufgabe($(id + "-b"), { ...zwei, frage: "Step 2 of 2: " + zwei.frage }); inSicht($(id + "-b"));
  } });
}
const DEG = "Your calculator is in RAD mode. Set it to degrees, DEG or D. Check: sin 30° = 0.5.";
const sauber = (liste, wert, tol, st) => liste.filter(f => isFinite(f.wert) && f.wert > -1e4).map(f => ({ tol: st === undefined ? .06 : st, ...f })).filter(f => Math.abs(f.wert - wert) > f.tol + tol);
const irrSeiteSin = (y, X, Y, nx, ny) => sauber([
  { wert: y * sin(Y) / sin(X), text: `You swapped the two angles. ${NAME[nx]} goes with ${nx}, so sin ${zahl(X)}° is what you multiply by and sin ${zahl(Y)}° is what you divide by.` },
  { wert: y * X / Y, text: "You calculated with the angles themselves. Take the sine of each angle." },
  { wert: y * sin(X), text: `${zahl(y)} · sin ${zahl(X)}° only works in a right triangle. Here you also have to divide by sin ${zahl(Y)}°.` },
  { wert: y / sin(Y), text: `That is only ${ny} ÷ sin ${NAME[ny]}. Now multiply it by sin ${zahl(X)}°.` },
  { wert: Math.abs(y * Math.sin(X) / Math.sin(Y)), text: DEG }], y * sin(X) / sin(Y), .06);
const irrWinkelSin = (y, x, X, ny, nx) => { const v = y * sin(X) / x, g = asin(v); return sauber([
  { wert: v, tol: .006, text: `That is only sin ${NAME[ny]}. To get the angle from it, use sin⁻¹.` },
  { wert: asin(y / x), text: `You only divided ${zahl(y)} ÷ ${zahl(x)}. That works only if there is a right angle across from ${zahl(x)}. Here it is ${zahl(X)}°, so you still need sin ${zahl(X)}°.` },
  { wert: X * y / x, text: "You calculated with the angle itself. Take the sine of the angle." },
  { wert: 180 - g, text: `This angle would have the same sine. But it is across from the shorter side, so it must be smaller than ${zahl(X)}°.` },
  { wert: 180 - X - g, text: "That is the third angle of the triangle. Which one do you want?" },
  { wert: g * RAD, tol: .012, text: DEG }], g, .55, .55); };
const irrSeiteCos = (y, z, X, nx = "a") => { const p = y * y + z * z, k = 2 * y * z, x = Math.sqrt(p - k * cos(X)); return sauber([
  { wert: x * x, tol: .6, text: `That is only ${nx}². For ${nx} you still need the square root.` },
  { wert: Math.sqrt(p), text: `That is the Pythagorean theorem without the correction. It only works at 90°. Here it is ${zahl(X)}°, so also subtract 2 · ${zahl(y)} · ${zahl(z)} · cos ${zahl(X)}°.` },
  { wert: Math.abs((p - k) * cos(X)), text: `You calculated ${zahl(p)} − ${zahl(k)} first. But the cosine belongs only to ${zahl(k)}. First calculate ${zahl(k)} · cos ${zahl(X)}°.` },
  { wert: Math.sqrt(Math.abs((p - k) * cos(X))), text: `You calculated ${zahl(p)} − ${zahl(k)} first. But the cosine belongs only to ${zahl(k)}. First calculate ${zahl(k)} · cos ${zahl(X)}°.` },
  { wert: Math.sqrt(p - k * cos(X) / 2), text: `Did you forget the 2? The correction is 2 · ${zahl(y)} · ${zahl(z)} · cos ${zahl(X)}°.` },
  { wert: Math.sqrt(p + k * cos(X)), text: X > 90 ? `cos ${zahl(X)}° is negative. Subtracting a negative number means adding: the side has to get longer than at 90°.` : "You added the correction. The law has a minus sign there." },
  { wert: Math.sqrt(Math.max(p - k * sin(X), 0)), text: "You used the sine. The law of cosines has cos." },
  { wert: Math.sqrt(p - k * Math.cos(X)), text: DEG }], x, .06); };
const irrWinkelCos = (x, y, z, nx) => { const v = (y * y + z * z - x * x) / (2 * y * z), g = acos(v), q = "That is a different angle of the triangle. On the left side of the law of cosines you need the side across from the angle you want: "; return sauber([
  { wert: v, tol: .006, text: `That is only cos ${nx}. To get the angle from it, use cos⁻¹.` },
  { wert: -v, tol: .006, text: "The sign is wrong there. First subtract on both sides of the equation, then divide by the negative number." },
  { wert: 180 - g, text: "A minus sign got lost there. Watch the sign before you press cos⁻¹." },
  { wert: acos((x * x + z * z - y * y) / (2 * x * z)), text: q + zahl(x) + "." }, { wert: acos((x * x + y * y - z * z) / (2 * x * y)), text: q + zahl(x) + "." },
  { wert: 90 - g > 0 ? 90 - g : g - 90, text: "Did you press sin⁻¹? Here you need cos⁻¹." },
  { wert: g * RAD, tol: .012, text: DEG }], g, .55, .55); };
const T0 = "#24221f";
const setz = (add, innen, x, y, s, w = 0, spiegel = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${s * spiegel} ${s})`, "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = innen; return g; };
const pfosten = (add, p) => { add(el("circle", { cx: p[0], cy: p[1], r: 11, fill: "#7a4b2a", stroke: "#fff", "stroke-width": 3 })); };
const maul = (() => {
  const RAND = "#3b2c21", D = T0, LILA = "#8a1660", ROT = "#c22a22", LANG = Math.sqrt(34);
  const gruppe = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, flaeche = (d, fill, a = {}) => el("path", { d, fill, ...a }), zug = (d, st = RAND, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const kasten = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), schrift2 = (x, y, t, gr = 16, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
{ const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; PROFFIGUR.GESICHT.augenhoch = a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7); }
function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
  const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
  const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
  if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
}
const gebueckt = ({ beuge = 70, nick = 0, ...p }) => professor({ ...p, dreh: -beuge, um: [0, -46], mehr: { bein1: [beuge + 12, beuge - 10, beuge], bein2: [beuge - 12, beuge - 2, beuge], hals: `rotate(${beuge - 14 - nick} 0 -92)`, ...(p.mehr || {}) } });
function badeente({ x, y, m = 1, spiegel = false, blick = [-.4, 0], lid = .35, dreh = 0, spur = false }) {
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh})`, stroke: "#6b4a08", "stroke-width": 1.8, "stroke-linejoin": "round", "stroke-linecap": "round" });
  g.append(flaeche("M-24-14Q-28 5-8 6H12Q30 4 30-24Q20-14 8-18Q-8-24-24-14Z", "#f7c600"), flaeche("M-2-10Q10-16 19-10Q14 0 4-1Q-2-3-2-10Z", "#e8ae00"), el("circle", { cx: -13, cy: -29, r: 15.5, fill: "#f7c600" }), zug("M-14-44q-3-7 3-9M-11-44q3-5 8-4", "#6b4a08", 2));
  g.append(flaeche("M-26-27Q-40-30-42-24Q-36-22-28-22Q-36-20-37-17Q-28-15-23-21Z", "#e8730c"));
  for (const ex of [-20, -9]) { g.append(el("ellipse", { cx: ex, cy: -34, rx: 5, ry: 6, fill: "#fff" }), el("circle", { cx: ex + blick[0] * 2.4, cy: -34 + blick[1] * 3, r: 2.3, fill: "#1d1a19", stroke: "none" })); if (lid) g.append(flaeche(`M${ex - 5.4} -34Q${ex - 5} -40.6 ${ex} -40.6Q${ex + 5} -40.6 ${ex + 5.4} -34V${-40 + 12 * lid}H${ex - 5.4}Z`.replace(/V.*Z/, `L${ex + 5.4} ${-40.4 + 11 * lid}H${ex - 5.4}Z`), "#e8ae00", { "stroke-width": 1.2 })); }
  if (spur) g.append(zug("M36 2h12M38 7h18", "#fff", 2)); return g;
}
Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779", a = x => `<ellipse cx="${x}" cy="-115.6" rx="6.2" ry="7.6" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="${x + 2.9}" cy="-111.8" r="2.3" fill="#1d1a19"/>`;
  return { fragend: a(-10.2) + a(4.6) + s("M-17-121.6l8.6-1.4M0-126.4q5.4-4.6 10.6-1", G, 3) + `<path d="M-9.6-99.6Q-1-95.6 9.6-104.4Q9-92.4-.6-91.6Q-7.6-92-9.6-99.6Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-8.4-96.6Q-.6-93.8 8.4-99", R, .9) + s("M10.6-105.6l1.4 2.6", R, 1.4),
    schaum: `<ellipse cx="-9.8" cy="-116" rx="4.8" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="-9.8" cy="-114.6" r="2" fill="#1d1a19"/><ellipse cx="4" cy="-116" rx="4.8" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="4" cy="-114.6" r="2" fill="#1d1a19"/>` + s("M-15-116.6h10M-1.2-116.6h10.4", R, 2) + s("M-8-97.6H4.6", R, 1.9) }; })());
const KIEFER = 25;
function maulpunkte({ x, y, u, w }) { const r = v => v * Math.PI / 180, U = [x - 5 * u * Math.cos(r(KIEFER)), y + 5 * u * Math.sin(r(KIEFER))], O = [x - 3 * u * Math.cos(r(w - KIEFER)), y - 3 * u * Math.sin(r(w - KIEFER))]; return { K: [x, y], U, O, a: Math.hypot(U[0] - O[0], U[1] - O[1]) / u }; }
function nilpferd({ x, y, u = 30, w = 90, blick = [-.5, .3], lid = .3, froh = false }, ...innen) {
  const m = u / 30, G = "#9d90ae", D = "#857798", S = "#3a3046", Z = "#fffbe9", RS = "#e58c9b", R = { stroke: S, "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round" }, P = maulpunkte({ x, y, u, w }), T = r => `translate(${x} ${y}) scale(${m}) rotate(${r})`;
  const g = gruppe({});
  const leib = el("g", { transform: T(0) }); leib.append(flaeche("M60 90V176H96V90ZM186 90V176H222V90Z", D, R), flaeche("M-4-20Q30-72 110-74Q250-76 256 40Q256 132 150 136H70Q14 132-6 84Q-18 40-4-20Z", G, R), flaeche("M22 100V178H60V108ZM140 110V178H178V108Z", G, R)); for (const X of [26, 38, 50, 144, 156, 168]) leib.append(zug(`M${X} 177v-6`, S, 2)); g.append(leib);
  const q = v => [v[0] * .9 + x * .1, v[1] * .9 + y * .1]; if (w > 30) g.append(flaeche(`M${q(P.U)}Q${x - 26 * m} ${y - 8 * m} ${q(P.O)}L${x + 12 * m} ${y - 6 * m}L${x + 6 * m} ${y + 16 * m}Z`, "#a8455c", R));
  const oben = el("g", { transform: T(w - KIEFER) }), unten = el("g", { transform: T(-KIEFER) }), zahnU = (X, h, b) => flaeche(`M${X - b} 6V${-h + b}Q${X - b} ${-h} ${X} ${-h}Q${X + b} ${-h} ${X + b} ${-h + b}V6Z`, Z, { ...R, "stroke-width": 2 }), zahnO = (X, h, b) => flaeche(`M${X - b} -6V${h - b}Q${X - b} ${h} ${X} ${h}Q${X + b} ${h} ${X + b} ${h - b}V-6Z`, Z, { ...R, "stroke-width": 2 });
  oben.append(zahnO(-72, 13, 6), zahnO(-54, 9, 5), zahnO(-39, 9, 5), flaeche("M22 14L2 1H-86Q-108-4-108-28Q-106-56-76-58Q-54-58-44-44Q-26-62 4-60Q46-54 50 6Z", G, R), zug("M2 1H-86", RS, 5), el("ellipse", { cx: -84, cy: -44, rx: 4.5, ry: 7, fill: S, transform: "rotate(-30 -84 -44)" }), el("ellipse", { cx: -98, cy: -28, rx: 4, ry: 6.5, fill: S, transform: "rotate(-20 -98 -28)" }));
  const kopf = el("g", { transform: T(w - KIEFER) }); kopf.append(flaeche("M24-48Q22-78 38-76Q50-66 38-40Z", G, R), flaeche("M29-55Q29-70 37-69Q43-62 36-50Z", RS, { opacity: .8 }));
  const a = el("g", { transform: `translate(-15 -59) rotate(${KIEFER - w})` }); a.append(el("circle", { r: 15, fill: G, ...R })); if (froh) a.append(zug("M-9 2Q0-9 9 2", S, 3)); else a.append(el("circle", { r: 9.5, fill: "#fff", stroke: S, "stroke-width": 1.8 }), el("circle", { cx: blick[0] * 5, cy: blick[1] * 5, r: 4, fill: "#1d1a19" }), flaeche(`M-9.8 0Q-9.8 -10 0 -10Q9.8 -10 9.8 0L9.8 ${-9.6 + 19 * lid}H-9.8Z`, D, { stroke: S, "stroke-width": 1.6 })); kopf.append(a);
  unten.append(zahnU(-131, 17, 7), zahnU(-112, 10, 5), flaeche("M-4 6V-2H-136Q-158-4-160 16Q-160 48-124 52Q-60 60 8 62Q36 50 26 14Z", G, R), zug("M-2-1H-138", RS, 6), flaeche("M-6-3Q-30-15-62-11Q-92-9-98-3Z", "#f2a5b1", { ...R, "stroke-width": 2 }));
  const im = gruppe({}, ...innen); if (w > 60) g.append(oben, im, unten); else g.append(im, unten, oben); g.append(el("circle", { cx: x + 33 * m, cy: y + 11 * m, r: 29 * m, fill: G }), kopf); return g;
}
function mauldreieck({ x, y, u, w, winkel, zahlen = true }) {
  const P = maulpunkte({ x, y, u, w }), g = gruppe({}), r = u * .95, l = (A, B) => [linie(A, B, { stroke: "#fff", "stroke-width": 7 }), linie(A, B, { stroke: "#24221f", "stroke-width": 4 })]; g.append(...l(P.K, P.U), ...l(P.K, P.O));
  if (winkel) { const e = (A, q) => [x + (A[0] - x) * q / Math.hypot(A[0] - x, A[1] - y), y + (A[1] - y) * q / Math.hypot(A[0] - x, A[1] - y)], a = e(P.U, r), b = e(P.O, r), d = `M${a}A${r} ${r} 0 0 1 ${b}`; g.append(zug(d, "#fff", 7), zug(d, "#c22a22", 4)); if (winkel === "rechts") { const p = [x + (a[0] + b[0] - 2 * x) * .4, y + (a[1] + b[1] - 2 * y) * .4]; g.append(el("circle", { cx: p[0], cy: p[1], r: u * .13, fill: "#c22a22" })); } }
  const t = (X, Y, s) => [kasten(X - 27, Y - 12, 54, 24, "#fff", { rx: 5, stroke: "#24221f", "stroke-width": 1.8 }), schrift2(X, Y + .5, s, 17)]; if (zahlen) g.append(...t((x + P.U[0]) / 2 + u * .5, (y + P.U[1]) / 2 + u * .95, "5 dm"), ...t(...(q => [x + (P.O[0] - x) * .74 + q[0], y + (P.O[1] - y) * .74 + q[1]])([(y - P.O[1]) / 3 * .98 + 6, (P.O[0] - x) / 3 * .98]), "3 dm")); return g;
}
const holzstab = (A, B, text, d = 9, ab = [0, 0]) => gruppe({}, linie(A, B, { stroke: "#5c3a18", "stroke-width": d }), linie(A, B, { stroke: "#d6a163", "stroke-width": d - 3.6 }), ...(text ? [kasten((A[0] + B[0]) / 2 + ab[0] - 34, (A[1] + B[1]) / 2 + ab[1] - 12, 68, 24, "#fff7e6", { rx: 5, stroke: "#5c3a18", "stroke-width": 2 }), schrift2((A[0] + B[0]) / 2 + ab[0], (A[1] + B[1]) / 2 + ab[1] + .5, text, 17)] : []));
const zahnbuerste = (x, y, w = 0, m = 1) => gruppe({ transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` }, zug("M0 16V-34", "#1259a8", 6), kasten(-4, -58, 8, 26, "#1259a8", { rx: 3 }), flaeche("M-4-57H-15V-34H-4Z", "#fff", { stroke: "#24221f", "stroke-width": 1.6 }), zug("M-4-49H-14M-4-42H-14", "#8fc7e8", 1.6));
const schaum = (...p) => gruppe({}, ...p.map(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: "#fff", stroke: "#8fb9cf", "stroke-width": 1.5 })), ...p.map(([x, y, r]) => el("circle", { cx: x - r * .3, cy: y - r * .3, r: r * .25, fill: "#d3ecf7" })));
function zahnarzt({ kopf, u, beuge = 40, ...p }) { const gr = 7 * u, m = gr / 160, r = beuge * Math.PI / 180, hx = kopf[0] - 74 * m * Math.sin(r), hy = kopf[1] + 74 * m * Math.cos(r); return gebueckt({ x: hx, y: hy + 46 * m, gr, beuge, spiegel: true, ...p }); }
const theke6 = (y, h = 260 - y) => gruppe({}, kasten(-4, y, 398, h + 4, "#f4f8fa", { stroke: "#5d7685", "stroke-width": 2.5 }), kasten(-4, y, 398, 7, "#b8cfd8", { stroke: "#5d7685", "stroke-width": 1.5 }));
const gradschild = (x, y, t = "90°") => gruppe({}, kasten(x - 21, y - 12, 42, 24, "#fff", { rx: 5, stroke: "#c22a22", "stroke-width": 2 }), schrift2(x, y + .5, t, 17, "#c22a22"));
  const mix = (a, b, u) => a + (b - a) * u, mix2 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)], entlang = (A, B, l) => mix2(A, B, l / Math.hypot(B[0] - A[0], B[1] - A[1]));
  const innen = (N, q) => { const r = (N.w / 2 - KIEFER) * Math.PI / 180; return [N.x - q * N.u * Math.cos(r), N.y - q * N.u * Math.sin(r)]; };
  const schildchen = (x, y, t = "5.8 dm") => gruppe({}, kasten(x - 34, y - 12, 68, 24, "#fff7e6", { rx: 5, stroke: "#5c3a18", "stroke-width": 2 }), schrift2(x, y + .5, t, 17));
  const praxis = () => { const g = gruppe({}, kasten(0, 0, 390, 300, "#dcf1ee")); for (let i = 1; i < 10; i++) g.append(linie([i * 40, 0], [i * 40, 214], { stroke: "#c4e2de", "stroke-width": 1.5 })); for (let i = 1; i < 6; i++) g.append(linie([0, i * 40], [390, i * 40], { stroke: "#c4e2de", "stroke-width": 1.5 })); g.append(kasten(0, 214, 390, 90, "#b8cfd8")); return g; };
  const endchen = (N, o = {}) => badeente({ x: N.x + 2.5 * N.u, y: N.y - 2.1 * N.u, m: N.u * .021, blick: [-.8, .7], lid: .25, ...o });
  const arzt = o => { const g = zahnarzt(o); g.classList.add("prof-da"); return g; }, lager = {};
  function buehne(svg, hoch = 552) { svg.setAttribute("viewBox", `0 0 720 ${hoch}`); const g = gruppe({ transform: `scale(${720 / 390})` }), add = e => (g.append(e), e); svg.replaceChildren(g); add(svg.wand ||= praxis()); return add; }
  return {
    LANG,
    probe(svg, w) {
      const add = buehne(svg, 430), N = { x: 252, y: 140, u: 30, w }, p = maulpunkte(N), a = p.a, E = entlang(p.U, p.O, LANG * 30); add(nilpferd({ ...N, blick: [-.8, .5] })); add(endchen(N, { x: 352, y: 72 })); add(theke6(214, 30)); add(mauldreieck({ ...N, winkel: w === 90 ? "rechts" : "bogen" })); if (a > LANG + .02) { add(linie(E, p.O, { stroke: "#fff", "stroke-width": 7 })); add(linie(E, p.O, { stroke: FEST.rot, "stroke-width": 4.5, "stroke-dasharray": "2 6" })); } add(holzstab(p.U, E, null, 9)); add(schildchen((p.U[0] + E[0]) / 2 - 44, (p.U[1] + E[1]) / 2 - 20)); add(gradschild(N.x + 32, N.y + 18, w + "°"));
    },
    aufgabe(svg, t) {
      const add = buehne(svg, 390), N = { x: 262, y: 124, u: 29, w: 120 }, p = maulpunkte(N); add(nilpferd({ ...N, blick: [-.8, .5] })); add(endchen(N, { x: 360, y: 58 })); add(theke6(195, 30)); add(mauldreieck({ ...N, winkel: "bogen" })); add(linie(p.U, p.O, { stroke: "#fff", "stroke-width": 7 })); add(linie(p.U, p.O, { stroke: FEST.a, "stroke-width": 4.5, "stroke-dasharray": "8 6", "data-s": "a" })); add(gradschild(N.x + 32, N.y + 18, "120°")); add(schrift2(128, 82, t, 22, FEST.a));
    },
    heil(svg, t, mitProf = true) {
      const add = buehne(svg, 390), N = { x: 286, y: 128, u: 27, w: 120 }, p = maulpunkte(N), k = innen(N, 1.75), e = weich(t, 0, 400), v = [-50 * (1 - e), 0], w = weich(t, 700, 600), K = mix2([k[0] - 110, k[1] + 14], k, w), b = w === 1 && t < 4400 ? Math.sin(t / 65) * 6 : 0, H = mix2([K[0] + 36, K[1] + 46], [k[0] + 14, k[1] + 48], w), s = weich(t, 1400, 1500);
      add(nilpferd({ ...N, froh: t > 1300, blick: [-.8, .5] }, ...(mitProf ? [arzt({ kopf: K, u: 27, beuge: mix(8, 38, w), gesicht: "stolz", greift: [H[0] + b, H[1] - b * .5] }), zahnbuerste(H[0] + 2 + b, H[1] - b * .5, 62, .7), schaum(...[[48, 36, 7], [38, 43, 7], [57, 44, 5], [28, 33, 5]].map(([x, y, r]) => [k[0] + x, k[1] + y, r * s + .1]))] : []), holzstab([p.U[0] + v[0], p.U[1]], [p.O[0] + v[0], p.O[1]], null, 9))); add(endchen(N, { x: 366, y: 62 })); add(theke6(195, 30)); add(schildchen(mix(p.U[0], p.O[0], .3) - 44 + v[0], mix(p.U[1], p.O[1], .3) - 8, "7 dm"));
    }
  };
})();
const FILMTEXT = "Professor Thumb draws a right angle into a hippo’s open mouth and saws a stick 5.8 decimeters long. The stick fits. While he brushes, the mouth opens farther and the stick falls out. Now it is 120 degrees. The mouth closes gently, with the toothbrush still waving out. After that his head is covered in foam. The last picture shows: jaws of 5 decimeters and 3 decimeters with 120 degrees between them. The stick is too short, and the length he needs is marked with a question mark.";
function schlussbild(ziel, blase, fertig = () => {}) { filmLauf++; blase.hidden = true; ziel.innerHTML = `<img class="film3d" src="../assets/filme/en/sinussatz-1-ende.jpg" width="780" height="520" alt="${FILMTEXT}">`; fertig(); }
$("ecke").oninput = () => {
  const w = +$("ecke").value, t = $("ecke-text"), ja = w === 90; maul.probe($("b1"), w);
  $("ecke").setAttribute("aria-valuetext", w + " degrees"); t.classList.toggle("gut", ja);
  t.textContent = ja ? "That fits. The stick is only long enough when the mouth is at 90°. So the Pythagorean theorem only works with a right angle. But the mouth opens farther, up to 120°." : w > 90 ? `${w}°: The stick is too short.` : `${w}°: The stick is too long.`;
};
$("ecke").onchange = () => { if (+$("ecke").value === 90) fertigMit($("stab-1")); };
$("ecke").oninput();
beimZeigen["stab-1"] = einmal(filmBuehne($("stab-1"), szeneFilm("sinussatz-1", FILMTEXT, schlussbild)));
const D2 = loes({ c: 10 }, { a: 50, b: 60 }), b2 = (n, t) => {
  let P; const o = { farbig: [], winkel: { a: "50°", b: "60°", c: "70°" }, hoehe: 390 }; P = figur("b2", D2, o); if (n === undefined) return;
  const k = ALLE[n], u = Math.min(t / 350, 1);
  const [y, z] = andere(k), e = einheit(P[k], P[y]), f = einheit(P[k], P[z]); let q = [-e[1], e[0]]; if (q[0] * f[0] + q[1] * f[1] < 0) q = q.map(v => -v);
  const r = 150, V = P[k], g = el("g", { opacity: u }); g.append(el("polygon", { points: punkte([V, [V[0] + e[0] * r, V[1] + e[1] * r], [V[0] + q[0] * r, V[1] + q[1] * r]]), fill: "#d6382b", "fill-opacity": .28, stroke: "#d6382b", "stroke-width": 4, "stroke-linejoin": "round" })); $("b2").append(g); rechtsZeichen(x => (g.append(x), x), V, P[y], [V[0] + q[0], V[1] + q[1]], "#d6382b", 30);
};
b2();
auswahl($("a-b2"), { frage: "Which side is the hypotenuse?", antworten: [
  ["The left side", false, "Across from the left side is 60°. The hypotenuse is across from 90°. First look for the right angle."],
  ["The right side", false, "Across from the right side is 50°. The hypotenuse is across from 90°. First look for the right angle."],
  ["The bottom side", false, "The bottom side is the longest, but across from it is only 70°. It is only called the hypotenuse if that angle is 90°."],
  ["None", true, "The hypotenuse is across from the right angle. Here the angles are 50°, 60° and 70°, and there is no right angle. So the Pythagorean theorem and sine = opposite ÷ hypotenuse do not work here. You are about to get two new laws."]], dann: () => mitTipp($("b2"), [0, 1, 2].map(n => [400, t => b2(n, t), n < 2 ? "Move to the next corner" : ""])) });
{
  const D = loes({ c: 10 }, { a: 48, b: 66 }), REIHE = ["a", "c", "b"]; let i = 0, da = [];
  const bild = (t = 9e3, neu = null) => {
    const P = figur("p1", D, { hoehe: 400, farbig: da, winkel: NAME, seiten: { ...Object.fromEntries(ALLE.map(k => [k, da.includes(k) ? k : " "])) } });
    $("p1").querySelectorAll("[data-w]").forEach(e => { const k = e.dataset.w; e.setAttribute("stroke", FARBE[k]); e.previousSibling.setAttribute("fill", FARBE[k]); const x = e.nextSibling; if (x?.tagName === "text") x.style.fill = FARBE[k]; });
    if (neu) { const e = $("p1").querySelector(`text[data-t="${neu}"]`); nameFliegt(e, t, 0, P[neu], [...$("p1").querySelectorAll(`[data-s="${neu}"],[data-w="${neu}"]`)]); }
    if (i < 3) for (const k of ALLE) { const [y, z] = andere(k), e = linie(P[y], P[z], { class: "tippbar", "stroke-width": 54, tabindex: 0, role: "button", "aria-label": `Side between angles ${{ a: "A", b: "B", c: "C" }[y]} and ${{ a: "A", b: "B", c: "C" }[z]}` }); e.dataset.tipp = k; e.onclick = () => tipp(k); e.onkeydown = v => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); tipp(k); } }; $("p1").append(e); }
  };
  const auftrag = () => { $("p1-auftrag").innerHTML = i < 3 ? `Tap the side across from <span class="${KL[REIHE[i]]}">${NAME[REIHE[i]]}</span>.` : "A side and the angle across from it are called a pair."; };
  const tipp = k => {
    const m = $("p1-text"), soll = REIHE[i];
    if (k !== soll) { m.className = "antwort hinweis"; m.textContent = `This side starts at angle ${NAME[soll]}. You want the side that does not touch ${NAME[soll]}.`; return inSicht(m); }
    da.push(k); i++; auftrag(); m.className = "antwort ok";
    m.innerHTML = i < 3 ? `<p><strong>Correct.</strong> This side is called ${k}. ${k} and ${NAME[k]} belong together.</p>` : "<p><strong>Correct.</strong> a and A, b and B, c and C. Each pair has its own color in the picture. This is how triangles are usually labeled.</p>";
    if (i === 3) { geloest($("p1-auftrag"), m); bewegung($("p1"), 5400, t => { const n = Math.min(Math.floor(t / 1800), 2), alle = da; da = ALLE.slice(0, n + 1); bild(t - n * 1800, ALLE[n]); da = alle; }); } else { const lauf = i; if (ruhig) bild(); else { const t0 = performance.now(); bild(0, k); requestAnimationFrame(function s(t) { if (lauf !== i) return; bild(Math.min(t - t0, 1700), t - t0 < 1700 ? k : null); if (t - t0 < 1700) requestAnimationFrame(s); }); } }
    inSicht(m);
  };
  auftrag(); bild();
}
function mitHoehe(id, d, { seiten, winkel, h = "", zug = 0, hell = [0, 0], hoehe = 390, breite = 560, sx = 0, aussen = false }) {
  const add = leer(id, hoehe), m = Math.min(breite / d.s.c, (hoehe - 110) / (d.s.b * sin(d.w.a))), H = d.s.b * sin(d.w.a) * m, f = d.s.b * cos(d.w.a) * m, x0 = 360 + sx - d.s.c * m / 2, y = hoehe - 58, z = zug, A = [x0 - z, y], F1 = [x0 + f - z, y], C1 = [F1[0], y - H], F2 = [x0 + f + z, y], C2 = [F2[0], y - H], B = [x0 + d.s.c * m + z, y], strich = { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 8", "data-h": 1 };
  add(el("polygon", { points: punkte([A, F1, C1]), fill: FARBE.b, "fill-opacity": .07 + .25 * hell[0] })); add(el("polygon", { points: punkte([F2, B, C2]), fill: FARBE.a, "fill-opacity": .07 + .25 * hell[1] }));
  rechtsZeichen(add, F1, A, C1); rechtsZeichen(add, F2, B, C2); add(linie(A, F1, { stroke: "var(--text)", "stroke-width": 5 })); add(linie(F2, B, { stroke: "var(--text)", "stroke-width": 5 }));
  add(linie(F1, C1, strich)); if (z) add(linie(F2, C2, strich));
  const fa = FARBE.a, fb = FARBE.b;
  add(linie(A, C1, { stroke: fb, "stroke-width": 6, "data-s": "b" })); add(linie(C2, B, { stroke: fa, "stroke-width": 6, "data-s": "a" }));
  bogen(add, A, F1, C1, { r: 56, text: aussen ? "" : winkel.a, farbe: fa, k: "a" }); bogen(add, B, F2, C2, { r: 56, text: aussen ? "" : winkel.b, farbe: fb, k: "b" }); if (aussen) { add(schrift([A[0] + 46, y + 34], winkel.a)).style.fill = fa; add(schrift([B[0] - 34, y + 34], winkel.b)).style.fill = fb; }
  const mb = mitte(A, C1), ma = mitte(C2, B); add(schrift([mb[0] - 14, mb[1] - 24], seiten.b, "", "end")).style.fill = fb; add(schrift([ma[0] + 16, ma[1] - 20], seiten.a, "", "start")).style.fill = fa;
  if (seiten.c) add(schrift([360, y + 34], seiten.c)); if (h) { add(schrift([F1[0] - 12, y - H * .4], h, "", "end")); if (z) add(schrift([F2[0] + 12, y - H * .4], h, "", "start")); }
}
const DH = loes({ b: 10 }, { a: 30, b: 50 }), h1 = (h, a, mehr = {}) => mitHoehe("h1", DH, { seiten: { b: "b = 10 cm", a }, winkel: { a: "A = 30°", b: "B = 50°" }, aussen: true, h, breite: 500, sx: -60, ...mehr });
h1("h = ?", "a = ?");
zweiSchritte("a-hoehe", { frage: "How long is h in the left triangle?", einheit: "cm", wert: 5, ok: "sin 30° = h ÷ 10, so h = 10 · sin 30° = 5 cm.",
  dann: () => bewegung($("h1"), 1900, t => { h1("h = 5 cm", "a = ?", { hell: [weich(t, 0, 500), 0] }); nameFliegt([...$("h1").querySelectorAll("text")].find(e => e.textContent === "h = 5 cm"), t, 100, [120, 60], [...$("h1").querySelectorAll("[data-h]")]); }),
  fehler: [{ wert: 10 * cos(30), text: "You used the cosine. h is across from the 30°, so the sine fits." }, { wert: 10 / sin(30), text: "You divided. From sin 30° = h ÷ 10 you get h = 10 · sin 30°." }, { wert: 10 * Math.abs(Math.sin(30)), text: DEG }, { wert: 10 * sin(50), text: "The 50° belongs to the right triangle. Use the 30° on the left." }],
  sonst: "Look only at the left triangle. It has a right angle, and 10 cm is its hypotenuse.", hilfen: ["On the left, b = 10 cm is the hypotenuse. h is across from the 30°.", "sin 30° = h ÷ 10, so h = 10 · sin 30°.", "sin 30° = 0.5. So h = 5 cm."] },
{ frage: "How long is a? Now look at the right triangle. Round to one decimal place.", einheit: "cm", ...genau(DH.s.a, 1), ok: "sin 50° = 5 ÷ a, so a = 5 ÷ sin 50° ≈ 6.5 cm. The height h is the same in both small triangles. It takes you from one side to the other.",
  dann: () => bewegung($("h1"), 4900, t => h1("h = 5 cm", "a ≈ 6.5 cm", { hell: [1, weich(t, 0, 500)], ...(() => { const u = weich(t, 700, 700) * (1 - weich(t, 4100, 700)); return { zug: 34 * u, h: u > .02 ? "h" : "h = 5 cm" }; })() })),
  fehler: [{ wert: 5 * sin(50), text: "You multiplied. a is the hypotenuse and is on the bottom: sin 50° = 5 ÷ a. So divide." }, { wert: 5 / cos(50), text: "You used the cosine. h is across from the 50°, so the sine fits." }, { wert: 5 / Math.abs(Math.sin(50)), text: DEG }, { wert: 10, text: "10 cm is b, the other side." }],
  sonst: "In the right triangle, a is the hypotenuse. h = 5 cm is across from the 50°.", hilfen: ["On the right, a is the hypotenuse. h = 5 cm is across from the 50°.", "sin 50° = 5 ÷ a, so a = 5 ÷ sin 50°.", "5 ÷ 0.766… = 6.52…, which rounds to 6.5."] });
const DS = loes({ c: 10 }, { a: 50, b: 64 });
const satz1 = () => bewegung($("s1"), 11800, t => { const u = weich(t, 6300, 1000) * (1 - weich(t, 10400, 1000)), l = t < 3200 ? weich(t, 200, 400) : 1 - weich(t, 3200, 300), r = t < 6200 ? weich(t, 3300, 400) : 1 - weich(t, 10800, 400);
  mitHoehe("s1", DS, { seiten: { a: "a", b: "b", c: "c" }, winkel: { a: "A", b: "B" }, h: "h", zug: 44 * u, hell: [Math.max(l, t > 6200 ? r : 0), r], hoehe: 430 }); for (const e of $("s1").querySelectorAll("[data-h]")) blinkt(e, t, 7500); });
beimZeigen["satz-1"] = () => { satz1(); $("satz-1").querySelector(".rahmen").classList.remove("klebt"); $("satz-1").querySelector(".ecke")?.remove(); }; $("s1-nochmal").onclick = beimZeigen["satz-1"];
const A = '<span class="t1">A</span>', BE = '<span class="t2">B</span>', sa = '<span class="t1">a</span>', sb = '<span class="t2">b</span>';
$("heft-s1").innerHTML = heftSchritte([
  ["In the left triangle, h is across from A. b is the hypotenuse.", `h = ${sb} · sin ${A}`],
  ["In the right triangle, h is across from B. a is the hypotenuse.", `h = ${sa} · sin ${BE}`],
  ["It is the same height. So the two are equal.", `${sa} · sin ${BE} = ${sb} · sin ${A}`],
  ["Divide both sides of the equation by sin A and by sin B.", `${bruch(sa, "sin " + A)} = ${bruch(sb, "sin " + BE)}`]]);
figur("g1", loes({ b: 7 }, { a: 48, b: 62 }), { farbig: ["a", "b"], bogenAn: ["a", "b"], seiten: { a: "a = ?", b: "b = 7 cm" }, winkel: { a: "48°", b: "62°" } });
$("heft-g1").innerHTML = heftSchritte([
  ["You know both b and B: a complete pair. a goes with A. Write each pair as a fraction.", `${bruch(sa, "sin " + A)} = ${bruch(sb, "sin " + BE)}`],
  ["Put in the numbers.", `${bruch("a", "sin 48°")} = ${bruch("7", "sin 62°")}`],
  ["Multiply both sides of the equation by sin 48°. Then a is by itself.", `a = ${bruch("7 · sin 48°", "sin 62°")}`],
  ["Type it in all at once: 7 · sin(48) ÷ sin(62). Round to one decimal place.", "a ≈ 5.9 cm"],
  ["Check: 48° is smaller than 62°. So a has to be shorter than b.", "5.9 cm &lt; 7 cm ✓"]]);
const DB = loes({ c: 150 }, { a: 65, b: 55 });
function strand(t, dritter = "") {
  const add = leer("m1", 520), m = 3, y = 432, A = [135, y], B = [A[0] + 150 * m, y], C = [A[0] + DB.s.b * m * cos(65), y - DB.s.b * m * sin(65)];
  rechteck(add, 0, 0, 720, 520, "#7cc0e6"); rechteck(add, 0, 386, 720, 140, "#f3dfae"); add(el("path", { d: "M0 386q60-12 120 0t120 0t120 0t120 0t120 0t120 0", fill: "none", stroke: "#fff", "stroke-width": 6 }));
  bogen(add, A, B, C, { r: 46, text: "65°", farbe: FEST.a, hell: true, k: "a" }); bogen(add, B, A, C, { r: 46, text: "55°", farbe: FEST.b, hell: true, k: "b" }); if (dritter) bogen(add, C, A, B, { r: 62, text: dritter, farbe: FEST.c, hell: true, k: "c", weit: 88 });
  add(linie(A, B, { stroke: FEST.c, "stroke-width": 6, "data-s": "c" })); add(linie(A, C, { stroke: FEST.b, "stroke-width": 6, "data-s": "b" })); add(linie(B, C, { stroke: T0, "stroke-width": 3, "stroke-dasharray": "8 8" }));
  for (const [p, n] of [[A, "A"], [B, "B"]]) { rechteck(add, p[0] - 17, p[1] - 17, 34, 34, "#d6402b", { stroke: "#fff", "stroke-width": 4 }); add(bunt([p[0], p[1] + 46], n, T0)); }
  setz(add, '<path d="M-34 0Q-24-15 6-15Q30-13 42 0Q30 13 6 15Q-24 15-34 0Z" fill="#8a5a2b" stroke="#fff" stroke-width="3"/><path d="M-20-8v16M-4-11v22M12-11v22" stroke="#f3dfae" stroke-width="5"/>', C[0], C[1], 1.05);
  add(bunt([(A[0] + B[0]) / 2, y + 44], "150 m", FEST.c)); const q = mitte(A, C); add(bunt([q[0] - 18, q[1] - 14], t, FEST.b, "end"));
}
strand("?");
zweiSchritte("a-boot", { frage: "How big is the third angle, the one at the boat?", einheit: "°", wert: 60, tol: .01, ok: "180° − 65° − 55° = 60°. It is across from the 150 m. Now you have a complete pair: 150 m and 60°.", dann: () => bewegung($("m1"), 1900, t => { strand("?", "60°"); nameFliegt([...$("m1").querySelectorAll("text")].find(e => e.textContent === "60°"), t, 100, [360, 300], [...$("m1").querySelectorAll('[data-w="c"],[data-s="c"]')]); }, 92),
  fehler: [{ wert: 120, text: "65° + 55° = 120° is the sum of the two known angles. How much is missing to get to 180°?" }, { wert: 90, text: "There is no right angle at the boat. All three angles together make 180°." }], sonst: "All three angles of a triangle add up to 180°.",
  hilfen: ["You know the distance of 150 m. The angle across from it is at the boat. It is still missing.", "All three angles add up to 180°: 180° − 65° − 55°.", "180 − 120 = 60."] },
{ frage: "How far is the boat from tower A? Round to the nearest meter.", ...genau(DB.s.b), ok: "150 · sin 55° ÷ sin 60° = 141.8…, which rounds to 142 m. The 55° is across from this distance.", dann: () => fliegt("m1", () => strand("142 m", "60°"), "142 m", '[data-s="b"],[data-w="b"]', { von: [480, 60], links: 92 }),
  fehler: [{ wert: DB.s.a, tol: .6, text: "That is the distance from tower B to the boat. The 55° is across from the distance you want." }, { wert: 150 * sin(60) / sin(55), tol: .6, text: "You swapped the two angles. Across from the distance you want is 55°, across from 150 m is 60°." }, { wert: 137.5, tol: .6, text: "You calculated with the angles themselves. Take the sine of each angle." },
    { wert: 150 * sin(55), tol: .6, text: "150 · sin 55° only works in a right triangle. Here you also have to divide by sin 60°." }, { wert: 150 / sin(60), tol: .6, text: "That is only 150 ÷ sin 60°. Now multiply it by sin 55°." }, { wert: Math.abs(150 * Math.sin(55) / Math.sin(60)), tol: .6, text: DEG }],
  sonst: "Which angle is across from the distance you want? Use it to make the second pair.", hilfen: ["The distance you want goes from A to the boat. Across from it is the angle at B: 55°.", "Law of sines: distance ÷ sin 55° = 150 ÷ sin 60°.", "Distance = 150 · sin 55° ÷ sin 60° = 141.8…, which rounds to 142."] });
figur("g2", loes({ a: 5, b: 8 }, { b: 75 }), { farbig: ["a", "b"], bogenAn: ["a", "b"], seiten: { a: "a = 5 cm", b: "b = 8 cm" }, winkel: { a: "A", b: "75°" } });
$("heft-g2").innerHTML = heftSchritte([
  ["b and B are a complete pair. You want an angle, so flip both fractions: the sine goes on top.", `${bruch("sin " + A, sa)} = ${bruch("sin " + BE, sb)}`],
  ["Put in the numbers.", `${bruch("sin A", "5")} = ${bruch("sin 75°", "8")}`],
  ["Multiply both sides of the equation by 5.", `sin A = ${bruch("5 · sin 75°", "8")} ≈ 0.604`],
  ["You are looking for the angle. Go backwards with sin⁻¹.", "A = sin⁻¹(0.604) ≈ 37°"],
  ["Check: a is shorter than b. So A has to be smaller than B.", "37° &lt; 75° ✓"]]);
const DG = loes({ a: 4, b: 6 }, { b: 110 });
const segel = t => figur("m2", DG, { hoehe: 400, farbig: ["a", "b"], bogenAn: ["a", "b"], fuell: 0, seiten: { a: "4 m", b: "6 m" }, winkel: { a: t, b: "110°" }, dreh: 8, dazu: (add, P) => { const v = (p, q, s) => { const M = mitte(p, q), S = [(P.a[0] + P.b[0] + P.c[0]) / 3, (P.a[1] + P.b[1] + P.c[1]) / 3], n = einheit(M, S); return `Q${M[0] + n[0] * s} ${M[1] + n[1] * s} ${q[0]} ${q[1]}`; };
  add(el("path", { d: `M${P.a.join(" ")}L${P.b.join(" ")}L${P.c.join(" ")}Z`, fill: "#f6d27a", opacity: .55 })); for (const k of [.33, .66]) add(linie(mitte(P.a, P.c, k), mitte(P.b, P.c, k), { stroke: "#c99526", "stroke-width": 2, opacity: .7 })); } });
segel("A");
aufgabe($("a-segel"), { frage: "How big is A, the angle across from the 4 m edge? Round to the nearest degree.", einheit: "°", ...genau(DG.w.a), dann: () => fliegt("m2", () => segel("39°"), "39°", '[data-s="a"],[data-w="a"]'),
  ok: "sin⁻¹(4 · sin 110° ÷ 6) = 38.7…, which rounds to 39°. The 4 m and this angle are a pair, and so are the 6 m and the 110°.", fehler: irrWinkelSin(4, 6, 110, "a", "b"),
  sonst: "Which edge and which angle are a complete pair? Start with those.", hilfen: ["6 m and 110° are across from each other: a complete pair. The angle you want goes with the 4 m.", "sin A ÷ 4 = sin 110° ÷ 6. So sin A = 4 · sin 110° ÷ 6 ≈ 0.626.", "sin⁻¹(0.626) ≈ 39°."] });
function zwei(t, dreh = 0, auf = 1) {
  const add = leer("z1", 420), m = 57, y = 352, A = [70, y], C = [A[0] + 8 * m * cos(40), y - 8 * m * sin(40)], h = 8 * sin(40), e = Math.sqrt(36 - h * h) * m, B = [C[0] - e, y], D = [C[0] + e, y];
  add(linie(A, [700, y], { stroke: "var(--leise)", "stroke-width": 3 })); add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .2 }));
  const neu = add(el("g", { opacity: auf })), dazu = e => (neu.append(e), e); if (auf) { dazu(el("polygon", { points: punkte([B, D, C]), fill: FARBE.a, opacity: .13 })); dazu(linie(C, D, { stroke: FARBE.a, "stroke-width": 4, "stroke-dasharray": "10 9" })); for (const [p, q] of [[B, D], [D, B]]) bogen(dazu, p, q, C, { r: 44, text: "59°", farbe: "var(--text)", k: "g" }); }
  bogen(add, A, B, C, { r: 56, text: "40°", farbe: FARBE.a, k: "a" }); bogen(add, B, A, C, { r: 44, farbe: FARBE.b, k: "b" }); add(schrift([B[0], y + 34], t)).style.fill = FARBE.b;
  add(linie(A, C, { stroke: FARBE.b, "stroke-width": 6, "data-s": "b" })); add(linie(A, B, { stroke: "var(--text)", "stroke-width": 6 }));
  const w = Math.atan2(e, h * m), u = w * (2 * dreh - 1), Z = [C[0] + 6 * m * Math.sin(u), C[1] + 6 * m * Math.cos(u)]; add(linie(C, B, { stroke: FARBE.a, "stroke-width": 6, "data-s": "a" })); if (dreh) add(linie(C, Z, { stroke: FARBE.a, "stroke-width": 9, opacity: .75 }));
  const q = mitte(A, C); add(schrift([q[0] - 14, q[1] - 24], "b = 8 cm", "", "end")).style.fill = FARBE.b; const r = mitte(C, D); if (auf) dazu(schrift([r[0] + 16, r[1] - 18], "6 cm", "", "start")).style.fill = FARBE.a; const g = mitte(C, B, .5); add(schrift([g[0] + (auf ? 14 : 16), g[1] + 4], auf ? "6 cm" : "a = 6 cm", "", "start")).style.fill = FARBE.a;
}
zwei("B = ?", 0, 0);
waehle($("a-zwei"), { frage: "Step 1 of 2: Does the 59° fit B in the picture?", antworten: [
  ["Yes, B is 59°", false, "59° is smaller than a right angle. Compare B in the picture with a corner of your notebook."],
  ["No, B is smaller than 59°", false, "Compare B in the picture with a corner of your notebook. The corner is 90°."],
  ["No, B is bigger than 90°", true, "The sine of the big angle is also 0.857. The calculator only gives you the small one."]], dann: () => {
  $("zwei-text").hidden = false; bewegung($("z1"), 5000, t => { zwei("B = ?", weich(t, 300, 1500) * (t < 4800 ? 1 : 0), weich(t, 1500, 700)); for (const e of $("z1").querySelectorAll('[data-w="g"]')) blinkt(e, t, 2300); });
  aufgabe($("a-zwei-b"), { frage: "Step 2 of 2: How big is B on the left in the blue triangle?", einheit: "°", wert: 121, tol: .3, dann: () => bewegung($("z1"), 5200, t => zwei("B = 121°", weich(t, 400, 1100) * (1 - weich(t, 4000, 1100)))),
  ok: "B and the 59° next to it lie on a straight line: 180° − 59° = 121°. <strong>When do you need to watch out?</strong> When you are looking for the angle across from the longer of two known sides. This is the ambiguous case (SSA): if the angle is bigger than 90° in the picture, take 180° minus the display. If not, the display is right.",
  fehler: [{ wert: 59, text: "59° is smaller than 90°. B is bigger than 90° in the picture. The 59° is to the right of B." }, { wert: 81, text: "That is the third angle of the big triangle. You want B." }, { wert: 31, text: "You calculated 90 − 59. But a straight line has 180°." }, { wert: 140, text: "180° − 40° is the sum of the other two angles, B and the angle at the top." }, { wert: 149, text: "You calculated 90 + 59. Look at the straight line at the bottom: it has 180°." }],
  sonst: "Both orange segments are 6 cm long. Which angles in the triangle between them are equal?", hilfen: ["Both orange segments are 6 cm long. So the triangle between them has two equal angles at the bottom: the left one is also 59°.", "This angle and B are next to each other on a straight line. Together they make 180°.", "B = 180° − 59° = 121°."] }); inSicht($("a-zwei-b")); } });
function balken(w, text = true) {
  const add = leer("k1", 410), m = 43, A = [270, 252], c = 4 * m, b = 5 * m, B = [A[0] + c, A[1]], C = [A[0] + b * cos(w), A[1] - b * sin(w)], q = 41 - 40 * cos(w), k = q - 41, px = 5.6, x0 = 128, y1 = 306, y2 = 356;
  add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .07 })); bogen(add, A, B, C, { r: 44, farbe: FARBE.a, k: "a" }); add(schrift([A[0] - 10, A[1] + 26], "A = " + w + "°", "", "end")).style.fill = FARBE.a;
  add(linie(A, B, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(A, C, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(B, C, { stroke: FARBE.a, "stroke-width": 7, "data-s": "a" }));
  const M = mitte(A, C, .62); add(schrift([M[0] - 14 - 4 * sin(w), M[1] - 14 * Math.max(0, cos(w)) + 10 * Math.max(0, -cos(w))], "b = 5 cm", "", "end")); add(schrift([A[0] + c / 2 + 6, A[1] + 26], "c = 4 cm")); const N = mitte(B, C); add(schrift([N[0] + 16, N[1] - 14], "a", "", "start")).style.fill = FARBE.a;
  add(schrift([x0 - 12, y1 + 16], "b² + c²", "", "end")); add(schrift([x0 - 12, y2 + 16], "a²", "", "end")).style.fill = FARBE.a;
  rechteck(add, x0, y1, 41 * px, 34, "var(--leise)", { opacity: .55 }); rechteck(add, x0, y2, Math.min(q, 41) * px, 34, FARBE.a, { opacity: .7 });
  if (Math.abs(k) > .05) { rechteck(add, x0 + Math.min(q, 41) * px, k > 0 ? y2 : y1, Math.abs(k) * px, 34, k > 0 ? FARBE.a : "var(--papier)", { stroke: FARBE.a, "stroke-width": 4, "stroke-dasharray": "7 6", "fill-opacity": k > 0 ? .25 : .75 });
    if (Math.abs(k) > 9) add(schrift([x0 + (Math.min(q, 41) + Math.abs(k) / 2) * px, (k > 0 ? y2 : y1) + 18], (k > 0 ? "+" : "−") + zahl(Math.abs(rund(k, 0))))); }
  add(linie([x0 + 41 * px, y1 - 6], [x0 + 41 * px, y2 + 42], { stroke: "var(--text)", "stroke-width": 2, "stroke-dasharray": "5 6" }));
  add(schrift([x0 + 41 * px + 14, y1 + 18], "41 cm²", "", "start")); add(schrift([x0 + Math.max(q, 41) * px + 14, y2 + 18], zahl(rund(q, 0)) + " cm²", "", "start")).style.fill = FARBE.a;
  return { q, k };
}
{
  let teil = 1; const AUF = { 1: "Part 1 of 2: Set the angle so that a² is 20 cm² <strong>less</strong> than b² + c².", 2: "Part 2 of 2: Now a² should be 20 cm² <strong>more</strong> than b² + c²." };
  $("k1-auftrag").innerHTML = AUF[1];
  $("winkel").oninput = () => {
    if (teil === 3) return void balken(+$("winkel").value); const w = +$("winkel").value, { k } = balken(w), t = $("k1-text"), z = zahl(Math.abs(rund(k, 1))); $("winkel").setAttribute("aria-valuetext", w + " degrees"); t.className = "meldung";
    t.textContent = w === 90 ? "90°: a² is exactly as big as b² + c². That is the Pythagorean theorem." : `${w}°: a² is ${z} cm² ${k < 0 ? "less" : "more"} than b² + c².`;
  };
  $("winkel").onchange = () => {
    const w = +$("winkel").value, t = $("k1-text");
    if (teil === 1 && w === 60) { teil = 2; $("k1-auftrag").innerHTML = AUF[2]; t.classList.add("gut"); t.textContent = "Part 1 is right: at 60°, a² = 21 cm², which is 20 cm² less than 41 cm²."; return; }
    if (teil === 2 && w === 120) { teil = 3; $("k1-auftrag").innerHTML = "With other angles, the Pythagorean theorem needs a correction."; t.className = "antwort ok";
      t.innerHTML = "<p><strong>Correct.</strong> At 120°, a² = 61 cm², which is 20 cm² more than 41 cm². If the angle is less than 90°, the correction is subtracted. If it is bigger, the correction is added. At 90° it is 0, and you are left with the Pythagorean theorem.</p>"; geloest($("winkel"), t); $("winkel").disabled = true; inSicht(t);
      return void bewegung($("k1"), 6000, x => balken(Math.round(120 - 60 * weich(x, 300, 2400) + 60 * weich(x, 3300, 2400))), 92); }
  };
  $("winkel").oninput();
}
function kosPaar(t) {
  const add = leer("k2", 350); for (const [x, w, s] of [[90, 60, "cos 60° = 0.5"], [500, 120, "cos 120° = " + t]]) {
    const m = 40, A = [x, 236], B = [x + 4 * m, 236], C = [x + 5 * m * cos(w), 236 - 5 * m * sin(w)]; add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .07 })); bogen(add, A, B, C, { r: 42, farbe: FARBE.a, k: "w" + w }); add(schrift([A[0] - 4, A[1] + 26], w + "°", "", "end")).style.fill = FARBE.a;
    add(linie(A, B, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(A, C, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(B, C, { stroke: FARBE.a, "stroke-width": 6 })); const M = mitte(A, C); add(schrift([M[0] - 14, M[1]], "5 cm", "", "end")); add(schrift([A[0] + 2 * m + 6, A[1] + 26], "4 cm")); add(schrift([w === 60 ? 175 : 530, 316], s)); }
}
kosPaar("?");
auswahl($("a-k2"), { frage: "What does your calculator show for cos 120?", antworten: [
  ["−0.5 or −½", true, "For angles over 90°, the cosine is negative. Plug it in with the minus sign: 41 − 40 · (−0.5) = 41 + 20 = 61. That is why a² gets bigger with big angles."],
  ["0.5 or ½", false, "Look at the display again. Is there a minus sign in front of the number?"],
  ["0.814…", false, "Your calculator is in RAD mode. Set it to degrees, DEG or D. Then type cos 120 again."],
  ["Something else", false, "First check the setting: sin 30 must give 0.5. If not, set it to DEG or D. Then type cos 120 again."]], dann: () => fliegt("k2", () => kosPaar("−0.5"), "cos 120° = −0.5", '[data-w="w120"]') });
figur("s2", loes({ b: 5, c: 4 }, { a: 60 }), { seiten: { a: "a", b: "b", c: "c" }, winkel: NAME, hoehe: 400 });
{ const add = leer("s2b", 400), m = 52, A = [90, 340], C = [A[0] + 6.4 * m * cos(52), A[1] - 6.4 * m * sin(52)], B = [A[0] + 9.6 * m, 340], F = [C[0], 340]; add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .07 })); rechtsZeichen(add, F, B, C); bogen(add, A, B, C, { r: 50, text: "A", farbe: FARBE.a }); add(linie(C, F, { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 8" })); add(linie(A, B, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(A, C, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(B, C, { stroke: FARBE.a, "stroke-width": 6 }));
  add(schrift([mitte(A, C)[0] - 16, mitte(A, C)[1] - 14], "b", "", "end")); add(schrift([mitte(B, C)[0] + 14, mitte(B, C)[1] - 16], "a", "", "start")).style.fill = FARBE.a; add(schrift([F[0] + 14, 240], "h", "", "start")); add(schrift([mitte(A, F)[0] - 10, 374], "b · cos A")); add(schrift([mitte(F, B)[0], 374], "c − b · cos A")); }
$("heft-s2").innerHTML = heftSchritte([
  ["The height h splits c into two pieces. In the left triangle, you use the cosine and the Pythagorean theorem.", "h² = b² − (b · cos A)²"],
  ["The Pythagorean theorem holds in the right triangle too.", "a² = h² + (c − b · cos A)²"],
  ["Multiply out the parentheses.", "(c − b · cos A)² = c² − 2 · b · c · cos A + (b · cos A)²"],
  ["Plug in h². (b · cos A)² appears once with a minus and once with a plus, so it cancels.", "a² = b² + c² − 2 · b · c · cos A"]]);
figur("g3", loes({ b: 6, c: 9 }, { a: 50 }), { farbig: ["a"], bogenAn: ["a"], seiten: { a: "a = ?", b: "b = 6 cm", c: "c = 9 cm" }, winkel: { a: "50°" } });
$("heft-g3").innerHTML = heftSchritte([
  ["No complete pair is known. The angle is between the two sides. So use the law of cosines.", "a² = b² + c² − 2 · b · c · cos A"],
  ["Put in the numbers.", "a² = 6² + 9² − 2 · 6 · 9 · cos 50°"],
  ["Add the squares and work out 2 · 6 · 9. The cosine belongs only to the 108.", "a² = 117 − 108 · cos 50°"],
  ["Multiplication comes before subtraction: first calculate 108 · cos 50°. Then subtract.", "a² ≈ 117 − 69.4 = 47.6"],
  ["That is only a². Take the square root.", "a ≈ √47.6 ≈ 6.9 cm"]]);
function berg(t) {
  const add = leer("m3", 450), m = 38, A = [92, 388], d = 4, B = [A[0] + 8 * m * cos(60 + d), A[1] - 8 * m * sin(60 + d)], C = [A[0] + 15 * m * cos(d), A[1] - 15 * m * sin(d)];
  rechteck(add, 0, 0, 720, 450, "#b5d99a"); const M = mitte(B, C); for (const [r, f] of [[1, "#9aa58c"], [.7, "#b3b5a8"], [.38, "#e9ecec"]]) add(el("path", { d: "M-247 0C-200-130 200-130 247 0C170 52-170 52-247 0Z", fill: f, transform: `translate(${M[0]} ${M[1]}) rotate(28.2) translate(0 ${-24 * (1 - r)}) scale(${r})` }));
  for (const P of [B, C]) { add(linie(A, P, { stroke: "#fff", "stroke-width": 14 })); add(linie(A, P, { stroke: "#5d6672", "stroke-width": 7 })); } bogen(add, A, C, B, { r: 62, text: "60°", farbe: FEST.a, hell: true, k: "a", weit: 96 });
  add(linie(B, C, { stroke: FEST.a, "stroke-width": 7, "stroke-dasharray": "16 10", "data-s": "a" }));
  for (const [P, n, v] of [[A, "A", [-34, 14]], [B, "B", [-30, -16]], [C, "C", [32, 26]]]) { add(el("circle", { cx: P[0], cy: P[1], r: 11, fill: T0, stroke: "#fff", "stroke-width": 3 })); add(bunt([P[0] + v[0], P[1] + v[1]], n, T0)); }
  const q = mitte(A, B); add(bunt([q[0] - 20, q[1] - 12], "8 km", T0, "end")); add(bunt([mitte(A, C)[0] + 10, mitte(A, C)[1] + 38], "15 km", T0)); add(bunt([M[0] + 28, M[1] - 40], t, FEST.a, "start"));
}
berg("a = ?");
zweiSchritte("a-tunnel", { frage: "The length you want is called a. First calculate a².", einheit: "km²", wert: 169, ok: "a² = 8² + 15² − 2 · 8 · 15 · 0.5 = 64 + 225 − 120 = 169. That is only a².",
  fehler: [{ wert: 289, text: "That is 8² + 15², the Pythagorean theorem without the correction. But the angle at the village is 60°, not 90°." }, { wert: 24.5, text: "You calculated 289 − 240 first. But the cosine belongs only to the 240. First calculate 240 · 0.5." }, { wert: 409, text: "You added the correction. The law has a minus sign there." }, { wert: 229, text: "Did you forget the 2? The correction is 2 · 8 · 15 · cos 60°." }, { wert: 49, text: "That is 289 − 240. First multiply the 240 by cos 60° = 0.5." }],
  sonst: "Plug into the law of cosines: b = 8, c = 15, A = 60°. First calculate 2 · 8 · 15 · 0.5.", hilfen: ["You know two sides and the included angle: law of cosines. a² = 8² + 15² − 2 · 8 · 15 · cos 60°.", "8² + 15² = 289. The correction is 240 · 0.5 = 120.", "289 − 120 = 169."] },
{ frage: "How long will the tunnel be?", einheit: "km", wert: 13, ok: "√169 = 13. The tunnel will be 13 km long. By road through the village it would be 8 + 15 = 23 km.", dann: () => fliegt("m3", () => berg("a = 13 km"), "a = 13 km", '[data-s="a"]', { von: [380, 420], links: 92 }),
  fehler: [{ wert: 169, text: "169 is a². For the length a you still need the square root." }, { wert: 84.5, text: "You divided by 2. You want the number that gives 169 when multiplied by itself." }, { wert: 17, text: "17 is √289. You need √169." }], sonst: "Which number times itself gives 169?", hilfen: ["a² = 169. You are looking for the number that gives 169 when multiplied by itself.", "Take the square root: a = √169.", "13 · 13 = 169. So 13."] });
const DN = loes({ b: 4, c: 7 }, { a: 110 });
const namen = (t, rollen = false) => figur("n1", DN, { hoehe: 400, farbig: rollen ? ["a"] : [], bogenAn: ["a"], ecken: { a: "E", b: "D", c: "F" }, seiten: { a: rollen ? `a: ${t}` : t, b: rollen ? "b: 4 cm" : "4 cm", c: rollen ? "c: 7 cm" : "7 cm" }, winkel: { a: "110°" }, dreh: 200 });
namen("?");
{ const s = n => `${n}`, rest = (x, y) => `${s(x)}² + ${s(y)}² − 2 · ${s(x)} · ${s(y)} · cos 110°`;
waehle($("a-namen"), { frage: "Step 1 of 2: Which equation fits?", hilfe: "First find the known angle. Use the side across from it as a. Use the two sides that start at the angle as b and c.", antworten: [
  [`${s("DE")}² = ${rest("DF", "EF")}`, false, "On the left you need the side across from the 110°. The angle is at E. Which side does not touch E?"],
  [`${s("DF")}² = ${rest("DE", "EF")}`, true, `The 110° is at E. Across from it is ${s("DF")}, so that is a. ${s("DE")} and ${s("EF")} start at E, so they are b and c.`],
  [`${s("DF")}² = ${s("DE")}² + ${s("EF")}²`, false, "That is the Pythagorean theorem. It only works at 90°. Here it is 110°, so the correction is missing."]],
  dann: () => { bewegung($("n1"), 1500, t => { namen("?", true); $("n1").querySelectorAll("[data-t]").forEach((e, i) => nameFliegt(e, t, i * 200, [360, 200], [...$("n1").querySelectorAll(`[data-s="${e.dataset.t}"]`)])); });
    aufgabe($("a-namen-b"), { frage: "Step 2 of 2: How long is the segment from D to F? Round to one decimal place.", einheit: "cm", ...genau(DN.s.a, 1), ok: "49 + 16 − 56 · cos 110° ≈ 65 + 19.2 = 84.2 and √84.2 ≈ 9.2 cm. cos 110° is negative, so you get more than 65.", dann: () => fliegt("n1", () => namen("9.2 cm", true), "a: 9.2 cm", '[data-s="a"]', { von: [360, 200] }),
      fehler: irrSeiteCos(7, 4, 110, "|DF|"), sonst: "Plug 7 and 4 into the equation. First calculate 2 · 7 · 4 · cos 110°.", hilfen: ["Plug in: 7² + 4² − 2 · 7 · 4 · cos 110° = 65 − 56 · cos 110°.", "56 · cos 110° ≈ −19.2. Subtracting a negative number means adding: 65 + 19.2 = 84.2.", "√84.2 = 9.17…, which rounds to 9.2."] }); inSicht($("a-namen-b")); } }); }
figur("g4", loes({ a: 7, b: 5, c: 6 }, {}), { farbig: ["a"], bogenAn: ["a"], seiten: { a: "a = 7 cm", b: "b = 5 cm", c: "c = 6 cm" }, winkel: { a: "A" } });
$("heft-g4").innerHTML = heftSchritte([
  ["No angle is known, so there is no pair either. Write down the law of cosines with cos A.", "a² = b² + c² − 2 · b · c · cos A"],
  ["Plug in the three sides.", "49 = 25 + 36 − 60 · cos A"],
  ["Calculate 25 + 36.", "49 = 61 − 60 · cos A"],
  ["The 61 has to go from the right side. Subtract 61 from both sides of the equation.", "−12 = −60 · cos A"],
  ["Divide both sides of the equation by −60.", "cos A = 0.2"],
  ["Go backwards with cos⁻¹.", "A = cos⁻¹(0.2) ≈ 78°"]]);
const DR = loes({ a: 8, b: 4, c: 6 }, {});
const kasten = t => figur("m4", DR, { hoehe: 400, farbig: ["a"], bogenAn: ["a"], fuell: 0, weg: 24, seiten: { a: "8 m", b: "4 m", c: "6 m" }, winkel: { a: t }, dazu: (add, P) => { add(el("polygon", { points: punkte([P.a, P.b, P.c]), fill: "#e3c69c", stroke: "#a8641e", "stroke-width": 22, "stroke-linejoin": "round" })); add(el("polygon", { points: punkte([P.a, P.b, P.c]), fill: "#e3c69c" })); } });
const sand = t => { kasten(t); $("m4").querySelectorAll("text").forEach(e => { if (e.textContent === t) { e.style.fill = FEST.a; e.style.stroke = "#fff"; } }); };
sand("A");
aufgabe($("a-rahmen"), { frage: "How big is A, the angle between the 4 m board and the 6 m board? Round to the nearest degree.", einheit: "°", ...genau(DR.w.a), dann: () => fliegt("m4", () => sand("104°"), "104°", '[data-s="a"],[data-w="a"]', { von: [480, 40], links: 92 }),
  ok: "cos A = −0.25 and cos⁻¹(−0.25) = 104.4…, which rounds to 104°. The cosine is negative, so the angle is bigger than 90°. The law of cosines tells you that all by itself.", fehler: irrWinkelCos(8, 4, 6, "A"),
  sonst: "Across from the angle you want is the 8 m board. Put that 8 on the left.", hilfen: ["Across from the angle you want is the 8 m. So: 8² = 4² + 6² − 2 · 4 · 6 · cos A.", "64 = 52 − 48 · cos A. Subtract 52: 12 = −48 · cos A. Divide by −48: cos A = −0.25.", "Type in cos⁻¹(−0.25) with the minus sign: 104.4…, which rounds to 104."] });
{
  const cm = n => zahl(n) + " cm", F = [
    { d: loes({ b: 9 }, { b: 80, a: 45 }), zeig: { seiten: { b: "9 cm", a: "?" }, winkel: { a: "45°", b: "80°" }, bogenAn: ["a", "b"] }, satz: "S", paar: "b", ja: "9 cm and 80° are across from each other: a complete pair.", nein: "Look across from the 9 cm. Is there an angle?", aria: "One side is 9 centimeters long, the angle across from it is 80 degrees. The side you want is across from 45 degrees." },
    { d: loes({ b: 6, c: 8 }, { a: 65 }), zeig: { seiten: { b: "6 cm", c: "8 cm", a: "?" }, winkel: { a: "65°" }, bogenAn: ["a"], dreh: 160 }, satz: "K", ja: "The side you want is across from the 65°. The angles across from 6 cm and 8 cm are missing. No complete pair.", nein: "Which side is across from the 65°? Do you know it?", aria: "Two sides are 6 and 8 centimeters long, with 65 degrees between them. You want the third side." },
    { d: loes({ a: 9, b: 7, c: 5 }, {}), zeig: { seiten: { a: "9 cm", b: "7 cm", c: "5 cm" }, winkel: { a: "?" }, bogenAn: ["a"], dreh: 40, spiegel: true }, satz: "K", ja: "All three sides are known, but not a single angle. So there is no complete pair.", nein: "A pair needs an angle. Do you know one here?", aria: "The three sides are 9, 7 and 5 centimeters long. You want the angle across from 9 centimeters." },
    { d: loes({ c: 10 }, { a: 40, b: 75 }), zeig: { seiten: { c: "10 cm", b: "?" }, winkel: { a: "40°", b: "75°" }, bogenAn: ["a", "b"], dreh: -20 }, nach: { winkel: { a: "40°", b: "75°", c: "65°" }, bogenAn: ALLE }, satz: "S", paar: "c", ja: "Two angles are known. The third is 180° − 40° − 75° = 65°. It is across from the 10 cm: a complete pair.", nein: "Two angles are known. Work out the third one and see what is across from it.", aria: "One side is 10 centimeters long, with 40 degrees and 75 degrees at its ends. You want the side across from 75 degrees." }]; let i = 0;
  const los = () => {
    const f = F[i], ziel = $("a-welcher"); figur("w1", f.d, { hoehe: 390, farbig: [], ...f.zeig }); $("w1").setAttribute("aria-label", "A triangle. " + f.aria);
    waehle(ziel, { frage: `Triangle ${i + 1} of 4: Which law fits?`, klasse: "zweier", antworten: [["Law of sines", f.satz === "S", f.satz === "S" ? f.ja : f.nein], ["Law of cosines", f.satz === "K", f.satz === "K" ? f.ja : f.nein]], dann: aus => {
      bewegung($("w1"), 1800, t => { figur("w1", f.d, { hoehe: 390, farbig: f.paar ? [f.paar] : [], ...f.zeig, ...f.nach }); for (const e of $("w1").querySelectorAll(f.paar ? `[data-s="${f.paar}"],[data-w="${f.paar}"]` : f.satz === "K" && i === 1 ? '[data-s="a"],[data-w="a"]' : "[data-s]")) blinkt(e, t, 300); });
      if (++i < F.length) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt"; w.textContent = "Next triangle"; w.onclick = () => { $("w1").closest(".rahmen").querySelector(".ecke")?.remove(); los(); $("w1").scrollIntoView({ block: "center" }); }; aus.append(w); } else geloest(ziel, aus); } });
  };
  los();
}
const flaecheBild = (h, u = null, unten = "a = 8 cm") => {
  const add = leer("f1", 390), m = 50, C = [62, 310], B = [C[0] + 8 * m, 310], P = [C[0] + 5 * m * cos(30), 310 - 5 * m * sin(30)], F = [P[0], 310], M = mitte(P, B);
  if (u !== null) { const g = add(el("g", { transform: `rotate(${180 * u} ${M[0]} ${M[1]})` })); g.append(el("polygon", { points: punkte([C, B, P]), fill: FARBE.c, "fill-opacity": .28, stroke: FARBE.c, "stroke-width": 3, "stroke-linejoin": "round" })); }
  add(el("polygon", { points: punkte([C, B, P]), fill: FARBE.a, "fill-opacity": .22 })); bogen(add, C, B, P, { r: 54, farbe: "var(--text)", k: "c" }); add(schrift([C[0] + 26, 346], "C = 30°")); rechtsZeichen(add, F, C, P, "var(--text)", 20); add(linie(P, F, { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 8", "data-h": 1 }));
  add(linie(P, B, { stroke: "var(--text)", "stroke-width": 5 })); add(linie(C, P, { stroke: FARBE.b, "stroke-width": 6 })); add(linie(C, B, { stroke: FARBE.a, "stroke-width": 6 })); const q = mitte(C, P, .5); add(schrift([q[0] - 8, q[1] - 26], "b = 5 cm", "", "end")).style.fill = FARBE.b; add(schrift([mitte(C, B)[0] + 40, 346], unten)).style.fill = FARBE.a; add(schrift([F[0] + 9, 273], h, "", "start"));
};
flaecheBild("h = ?");
const FORMEL = `<span class="formel">Area = ${bruch("1", "2")} · a · b · sin C</span>`;
zweiSchritte("a-flaeche", { frage: "How long is h?", einheit: "cm", wert: 2.5, ok: "h is across from 30°, b is the hypotenuse: h = 5 · sin 30° = 2.5 cm.", dann: () => bewegung($("f1"), 1900, t => { flaecheBild("2.5 cm"); nameFliegt([...$("f1").querySelectorAll("text")].pop(), t, 100, [520, 50], [...$("f1").querySelectorAll("[data-h]")]); }, 92),
  fehler: [{ wert: 4, text: "The height h is perpendicular to a. On the left you get a triangle with a right angle, where b = 5 cm is the hypotenuse." }, { wert: 5 * cos(30), text: "You used the cosine. h is across from the 30°, so the sine fits." }, { wert: 5 * Math.abs(Math.sin(30)), text: DEG }], sonst: "Look only at the left triangle with the right angle. h is across from the 30°.", hilfen: ["On the left is a triangle with a right angle. b = 5 cm is the hypotenuse, h is across from the 30°.", "h = 5 · sin 30°.", "5 · 0.5 = 2.5."] },
{ frage: "How big is the area?", einheit: "cm²", wert: 10, ok: `Area = ½ · 8 · 2.5 = 10 cm². Two triangles like this make a parallelogram with 8 · 2.5 = 20 cm². In one step it looks like this: ${FORMEL} The angle must be between the two sides.`, dann: () => bewegung($("f1"), 2300, t => flaecheBild("2.5 cm", weich(t, 400, 1500)), 92),
  fehler: [{ wert: 20, text: "8 · 2.5 = 20 is the whole parallelogram. The triangle is only half as big." }, { wert: 6.25, text: "You calculated 5 · 2.5 ÷ 2. h is perpendicular to a, so use the 8 cm." }, { wert: 40, text: "You calculated 8 · 5. Side b is slanted. Use the height h." }], sonst: "Area of a triangle: base times height, divided by 2.", hilfen: ["Area = base · height ÷ 2. The base is a = 8 cm, the height is h = 2.5 cm.", "8 · 2.5 ÷ 2.", "20 ÷ 2 = 10."] });
let richtig = 0, nr = 0, fig = null; const PLAN = ["sSeite", "kSeite", "kWinkel"];
const ganz = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), BELEGT = ["7 48 62", "150 55 60", "5 8 75", "4 6 110", "6 9 50", "8 15 60", "7 4 110", "4 7 110", "5 6 7", "4 6 8", "8 5 30", "5 8 30", "6 7 40", "3 5 120"];
const sicher = (x, st) => { const q = Math.abs(x * 10 ** st % 1); return Math.abs(q - .5) > .1; };
function neueZahlen(art) {
  for (let n = 0; n < 4000; n++) {
    const [x, y, z] = wuerfel([["a", "b", "c"], ["b", "a", "c"], ["c", "a", "b"], ["a", "c", "b"], ["b", "c", "a"], ["c", "b", "a"]]); let d, l, st = 0, merk;
    if (art === "sSeite") { const s = ganz(4, 14), X = ganz(35, 100), Y = ganz(35, 100); if (X === Y) continue; d = loes({ [y]: s }, { [x]: X, [y]: Y }); l = d.s[x]; st = 1; merk = [s, X, Y]; }
    if (art === "sWinkel") { const s = ganz(6, 15), t = ganz(4, 14), Y = ganz(45, 115); if (t >= s - 1) continue; d = loes({ [y]: s, [x]: t }, { [y]: Y }); l = d.w[x]; merk = [t, s, Y]; }
    if (art === "kSeite" || art === "flaeche") { const s = ganz(4, 14), t = ganz(4, 14), X = ganz(35, 125); d = loes({ [y]: s, [z]: t }, { [x]: X }); l = art === "kSeite" ? d.s[x] : s * t * sin(X) / 2; st = 1; merk = [Math.min(s, t), Math.max(s, t), X]; }
    if (art === "kWinkel") { const s = [ganz(4, 14), ganz(4, 14), ganz(4, 14)]; d = loes({ [x]: s[0], [y]: s[1], [z]: s[2] }, {}); l = d.w[x]; merk = [...s].sort((p, q) => p - q); }
    const w = Object.values(d.w); if (w.some(v => !(v > 29 && v < 126) || Math.abs(v - 90) < 3) || !sicher(l, st) || BELEGT.includes(merk.join(" "))) continue;
    if (st === 0 && art === "kWinkel" && Math.abs(l - 60) < .1) continue;
    return { art, d, x, y, z, l: rund(l, st), g: l, st, schluessel: art + merk.join(" ") };
  }
}
function ueben(versuch = 0) {
  const art = PLAN[nr] || wuerfel(["sSeite", "sWinkel", "kSeite", "kWinkel", "flaeche"]), gefuehrt = nr < 2, q = neueZahlen(art); if (q.schluessel === fig?.schluessel && versuch < 20) return ueben(versuch + 1);
  const { d, x, y, z } = q, s = d.s, w = d.w, X = NAME[x], Y = NAME[y], cm = n => zahl(n) + " cm", grad = n => zahl(n) + "°";
  const lage = { dreh: gefuehrt ? 0 : wuerfel([0, 20, 90, 150, 180, 200, 270, 330]), spiegel: Math.random() < .5, hoehe: 430 };
  const mal = (t, fertig = false) => {
    const S = {}, W = {}; if (art === "sSeite") { S[y] = `${y} = ${cm(s[y])}`; S[x] = `${x} = ${t}`; W[x] = grad(w[x]); W[y] = grad(w[y]); }
    if (art === "sWinkel") { S[y] = `${y} = ${cm(s[y])}`; S[x] = `${x} = ${cm(s[x])}`; W[y] = grad(w[y]); W[x] = t; }
    if (art === "kSeite") { S[y] = `${y} = ${cm(s[y])}`; S[z] = `${z} = ${cm(s[z])}`; S[x] = `${x} = ${t}`; W[x] = grad(w[x]); }
    if (art === "kWinkel") { for (const k of ALLE) S[k] = `${k} = ${cm(s[k])}`; W[x] = t; }
    if (art === "flaeche") { S[y] = `${y} = ${cm(s[y])}`; S[z] = `${z} = ${cm(s[z])}`; W[x] = grad(w[x]); }
    const P = figur("s7", d, { ...lage, farbig: art[0] === "s" ? [x, y] : gefuehrt || fertig ? [x] : [], bogenAn: Object.keys(W), seiten: S, winkel: W, fuell: art === "flaeche" ? .2 : .07 });
    if (art === "flaeche") { const m = [(P.a[0] + P.b[0] + P.c[0]) / 3, (P.a[1] + P.b[1] + P.c[1]) / 3], v = einheit(P[x], m); $("s7").append(schrift([m[0] + v[0] * 26, m[1] + v[1] * 26], fertig ? `Area ≈ ${t}` : "Area = ?")); }
  };
  const erg = zahl(q.l), eh = { sSeite: " cm", kSeite: " cm", flaeche: " cm²" }[art] || "°";
  mal(erg + eh, true); const knapp = zuEng($("s7")); mal("?"); if ((knapp || zuEng($("s7"))) && versuch < 40) return ueben(versuch + 1);
  nr++; fig = q; $("ueb-neu").classList.remove("haupt");
  const gegeben = { sSeite: `Given: ${y} = ${cm(s[y])}, ${Y} = ${grad(w[y])}, ${X} = ${grad(w[x])}. Find ${x}.`, sWinkel: `Given: ${x} = ${cm(s[x])}, ${y} = ${cm(s[y])}, ${Y} = ${grad(w[y])}. Find ${X}.`, kSeite: `Given: ${y} = ${cm(s[y])}, ${z} = ${cm(s[z])}, ${X} = ${grad(w[x])}. Find ${x}.`,
    kWinkel: `Given: a = ${cm(s.a)}, b = ${cm(s.b)}, c = ${cm(s.c)}. Find ${X}, the angle across from ${x}.`, flaeche: `Given: ${y} = ${cm(s[y])}, ${z} = ${cm(s[z])}, ${X} = ${grad(w[x])}. Find the area.` }[art];
  $("ueb-gegeben").textContent = (art === "kWinkel" && nr === 3 ? "Backwards: this time you know all the sides and want an angle. " : "") + gegeben; $("s7").setAttribute("aria-label", "A triangle. " + gegeben);
  const ende = letzte => (versuche, stufe) => {
    if (stufe >= letzte) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const z2 = n => zahl(Math.floor(n * 100) / 100) + "…", p = s[y] ** 2 + s[z] ** 2, k = 2 * s[y] * s[z], kor = rund(k * cos(w[x]), 1), qx = s[x] ** 2;
  const T = {
    sSeite: { satz: "S", frage: `How long is ${x}? Round to one decimal place.`, einheit: "cm", ok: `${x} = ${s[y]} · sin ${grad(w[x])} ÷ sin ${grad(w[y])} ≈ ${erg} cm.`, fehler: () => irrSeiteSin(s[y], w[x], w[y], x, y), warum: `You know both ${y} and ${Y}: a complete pair.`,
      hilfen: [`${y} and ${Y} are a complete pair: law of sines. ${x} ÷ sin ${X} = ${y} ÷ sin ${Y}.`, `${x} = ${s[y]} · sin ${grad(w[x])} ÷ sin ${grad(w[y])}.`, `The calculator shows ${z2(q.g)}, which rounds to ${erg}.`], sonst: `Make the pairs: ${x} with ${X} and ${y} with ${Y}.` },
    sWinkel: { satz: "S", frage: `How big is ${X}? Round to the nearest degree.`, einheit: "°", ok: `sin ${X} = ${s[x]} · sin ${grad(w[y])} ÷ ${s[y]} and ${X} ≈ ${erg}°. ${x} is shorter than ${y}, so ${X} is smaller than ${Y}. The display is right.`, fehler: () => irrWinkelSin(s[x], s[y], w[y], x, y),
      hilfen: [`${y} and ${Y} are a complete pair: law of sines. sin ${X} ÷ ${x} = sin ${Y} ÷ ${y}.`, `sin ${X} = ${s[x]} · sin ${grad(w[y])} ÷ ${s[y]} ≈ ${zahl(rund(sin(w[x]), 3))}.`, `With sin⁻¹ the calculator shows ${z2(q.g)}, which rounds to ${erg}.`], sonst: `${y} and ${Y} are a complete pair. Write both fractions with the sine on top.` },
    kSeite: { satz: "K", frage: `How long is ${x}? Round to one decimal place.`, einheit: "cm", ok: `${x}² = ${p} − ${k} · cos ${grad(w[x])} ≈ ${zahl(rund(qx, 1))} and ${x} ≈ ${erg} cm.`, fehler: () => irrSeiteCos(s[y], s[z], w[x], x), warum: `The side you want is across from ${X}. There is no complete pair.`,
      hilfen: [`${X} is between ${y} and ${z}: law of cosines. ${x}² = ${y}² + ${z}² − 2 · ${y} · ${z} · cos ${X}.`, `${x}² = ${p} − ${k} · cos ${grad(w[x])}. First calculate ${k} · cos ${grad(w[x])} ≈ ${zahl(kor)}. So ${x}² ≈ ${zahl(rund(qx, 1))}.`, `Take the square root: ${z2(q.g)}, which rounds to ${erg}.`], sonst: `Plug in: ${x}² = ${s[y]}² + ${s[z]}² − 2 · ${s[y]} · ${s[z]} · cos ${grad(w[x])}. Multiply before you subtract.` },
    kWinkel: { satz: "K", frage: `How big is ${X}? Round to the nearest degree.`, einheit: "°", ok: `cos ${X} = (${s[y]}² + ${s[z]}² − ${s[x]}²) ÷ (2 · ${s[y]} · ${s[z]}) = ${zahl(p - qx)} ÷ ${k} and ${X} ≈ ${erg}°.`, fehler: () => irrWinkelCos(s[x], s[y], s[z], X),
      hilfen: [`On the left is the side across from ${X}, which is ${x}: ${s[x]}² = ${s[y]}² + ${s[z]}² − 2 · ${s[y]} · ${s[z]} · cos ${X}.`, `${zahl(qx)} = ${p} − ${k} · cos ${X}. Subtract ${p} and divide by −${k}: cos ${X} = ${zahl(p - qx)} ÷ ${k}.`, `With cos⁻¹ the calculator shows ${z2(q.g)}, which rounds to ${erg}.`], sonst: `Across from ${X} is ${x} = ${cm(s[x])}. That side goes on the left in the law of cosines.` },
    flaeche: { frage: "How big is the area? Round to one decimal place.", einheit: "cm²", ok: `Area = ½ · ${s[y]} · ${s[z]} · sin ${grad(w[x])} ≈ ${erg} cm².`, fehler: () => sauber([{ wert: s[y] * s[z] * sin(w[x]), text: "That is the whole parallelogram. For the triangle you take half." }, { wert: s[y] * s[z] / 2, text: `${s[y]} · ${s[z]} ÷ 2 only works with a right angle. Here you still need sin ${grad(w[x])}.` }, { wert: Math.abs(s[y] * s[z] * cos(w[x]) / 2), text: "You used the cosine. The area formula has the sine." }, { wert: Math.abs(s[y] * s[z] * Math.sin(w[x]) / 2), text: DEG }], q.g, .06),
      hilfen: [`${X} is between ${y} and ${z}. So the area is ½ · ${y} · ${z} · sin ${X}.`, `Area = ½ · ${s[y]} · ${s[z]} · sin ${grad(w[x])}.`, `The calculator shows ${z2(q.g)}, which rounds to ${erg}.`], sonst: "Two sides and the included angle: ½ times side times side times the sine of the angle." }
  }[art];
  const rechnen = schritt => aufgabe($("a-ueben"), { frage: schritt + T.frage, einheit: T.einheit, offen: true, ...genau(q.g, q.st), ok: T.ok, hilfen: T.hilfen, fehler: T.fehler(), sonst: n => Math.abs(n - q.g) <= (q.st ? .25 : 1.6) ? "Almost. Check your rounding again. Round only at the very end." : T.sonst, dann: (v, u) => { mal(erg + eh, true); ende(3)(v, u); } });
  if (!gefuehrt) return rechnen("");
  const satz = k => k === T.satz, nein = art === "sSeite" ? `Look across from ${y}. Do you know the angle there?` : `Look across from ${X}. Do you know the side there?`;
  waehle($("a-ueben"), { frage: "Step 1 of 2: Which law fits?", klasse: "zweier", antworten: [["Law of sines", satz("S"), satz("S") ? "" : nein], ["Law of cosines", satz("K"), satz("K") ? "" : nein]],
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> ${T.warum} ${gegeben}`; rechnen("Step 2 of 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(() => ueben());
window.pruefLoesung = () => fig.l;
function leine(id, t, prof, nah = 0) {
  const add = leer(id, 430), m = 50, H = [prof ? 236 : 330, 392], w0 = 72, C = [H[0] + 7 * m * cos(w0), H[1] - 7 * m * sin(w0)], B = [H[0] + 6 * m * cos(w0 + 40), H[1] - 6 * m * sin(w0 + 40)];
  rechteck(add, 0, 0, 720, 430, prof ? "#cdeafc" : "#b5d99a"); if (prof) { rechteck(add, 0, 372, 720, 60, "#8cc36c"); rechteck(add, 14, 10, 500, 410, "#fffdf6", { stroke: "#8d6538", "stroke-width": 4, rx: 6 }); }
  const M = mitte(B, C); const u = Math.atan2(C[1] - B[1], C[0] - B[0]) / RAD; add(el("ellipse", { rx: 86, ry: 30, fill: "#4a9ad0", transform: `translate(${M[0]} ${M[1]}) rotate(${u})` }));
  bogen(add, H, C, B, { r: 74, text: "40°", farbe: FEST.a, hell: true, k: "a", weit: 112 }); add(linie(H, B, { stroke: T0, "stroke-width": 5 })); add(linie(H, C, { stroke: T0, "stroke-width": 5 })); add(linie(B, C, { stroke: FEST.a, "stroke-width": 6, "data-s": "a" }));
  rechteck(add, H[0] - 66, H[1], 132, 26, "#c98d5b", { stroke: "#7a4b2a", "stroke-width": 3 }); add(linie([H[0] - 66, H[1] + 13], [H[0] + 66, H[1] + 13], { stroke: "#7a4b2a", "stroke-width": 2 })); add(el("circle", { cx: H[0], cy: H[1], r: 8, fill: T0, stroke: "#fff", "stroke-width": 3 })); pfosten(add, B); pfosten(add, C);
  const q = mitte(H, B); add(bunt([q[0] - 18, q[1] + 6], "6 m", T0, "end")); const r = mitte(H, C); add(bunt([r[0] + 18, r[1] + 6], "7 m", T0, "start")); add(bunt([M[0] - 14, M[1] - 52], t, FEST.a));
  if (prof && profAn) setz(add, profBild(["steht", { arm: [92, 96], gesicht: "stolz" }]), 622, 408, 1.3);
}
beimZeigen["erwisch-1"] = () => leine("e1", "a", true);
erwisch([["a² = 6² + 7² − 2 · 6 · 7 · cos 40°", "This line is correct. He plugged into the law of cosines correctly."], ["a² = 85 − 84 · cos 40°", "This line is correct: 36 + 49 = 85 and 2 · 6 · 7 = 84."], ["a² = 1 · cos 40°", null], ["a² ≈ 0.77", "This number is wrong too. But the mistake happens earlier."], ["a ≈ 0.9 m", "This number is wrong too. But the mistake happens earlier."]],
  { richtig: { 3: "Multiplication comes before subtraction. First I calculate 84 · cos 40° and subtract that from 85.", 4: "", 5: "" }, tipp: "What do you calculate first, the multiplication or the subtraction?", ok: "He calculated 85 − 84 first. But multiplication comes before subtraction. The cosine belongs only to the 84." });
const DE = loes({ b: 6, c: 7 }, { a: 40 }); leine("e2", "?", false);
aufgabe($("a-erwisch"), { frage: "How long does the clothesline need to be? Round to one decimal place.", ...genau(DE.s.a, 1), dann: () => fliegt("e2", () => leine("e2", "4.5 m", false), "4.5 m", '[data-s="a"]', { von: [600, 390] }),
  ok: "84 · cos 40° ≈ 64.3 and 85 − 64.3 = 20.7. √20.7 ≈ 4.5 m.", fehler: [{ wert: .9, tol: .03, text: "That is the professor’s mistake. The cosine belongs only to the 84. First calculate 84 · cos 40°." }, ...irrSeiteCos(6, 7, 40)],
  sonst: "First calculate 84 · cos 40°. Subtract the result from 85. Then take the square root.", hilfen: ["a² = 85 − 84 · cos 40°. Do the multiplication first: 84 · cos 40° ≈ 64.3.", "85 − 64.3 = 20.7. That is a².", "√20.7 = 4.54…, which rounds to 4.5."] });
const maulFrage = t => maul.aufgabe($("x1"), t);
maulFrage("a = ?");
async function szeneHeil() {
  const bl = $("blase-ende"), svg = $("x1"), nr = ++filmLauf, alt = () => nr !== filmLauf; $("ende-merke").hidden = false;
  svg.setAttribute("aria-label", "The new stick is 7 decimeters long and reaches from tip to tip. It holds the mouth open. Professor Thumb brushes the hippo’s teeth while the duckling watches."); svg.closest(".rahmen").classList.add("klebt");
  if (!ruhig) { await warte(1900); if (alt()) return; const t0 = performance.now(); await new Promise(g => (function s(t) { const v = Math.min(Math.max(t - t0, 0), 4400); maul.heil(svg, v, profAn); v < 4400 && !alt() ? requestAnimationFrame(s) : g(); })(t0)); if (alt()) return; }
  maul.heil(svg, 4400, profAn); if (!profAn) return; bl.textContent = "“7 dm. Made to order.”"; bl.hidden = false;
  const rahmen = svg.closest(".rahmen"); if (ruhig || rahmen.querySelector(".ecke")) return; const e = document.createElement("div"); e.className = "ecke"; e.innerHTML = `<button type="button" class="rund" aria-label="Noch mal ansehen" title="Noch mal ansehen">${symbol("arrow-clockwise")}</button>`; e.firstChild.onclick = () => { bl.hidden = true; maulFrage("a = 7 dm"); szeneHeil(); }; rahmen.append(e);
}
zweiSchritte("a-ende", { frage: "The length you want is called a. First calculate a².", einheit: "dm²", wert: 49, ok: "a² = 3² + 5² − 2 · 3 · 5 · cos 120° = 34 − 30 · (−0.5) = 34 + 15 = 49.",
  fehler: [{ wert: 34, text: "That is what the professor did: 3² + 5² without the correction. But the mouth is at 120°." }, { wert: 19, text: "cos 120° is negative: −0.5. Subtracting a negative number means adding. So the correction is added." }, { wert: -2, text: "You calculated 34 − 30 first. The cosine belongs only to the 30." }, { wert: 41.5, text: "Did you forget the 2? The correction is 2 · 3 · 5 · cos 120°." }, { wert: 64, text: "That is (3 + 5)². The law of cosines starts with 3² + 5²." }],
  sonst: "Plug into the law of cosines: b = 3, c = 5, A = 120°. First calculate 2 · 3 · 5 · cos 120°.", hilfen: ["Two sides and the included angle: law of cosines. a² = 3² + 5² − 2 · 3 · 5 · cos 120°.", "3² + 5² = 34. And 30 · cos 120° = 30 · (−0.5) = −15.", "34 − (−15) = 34 + 15 = 49."] },
{ frage: "Law of sines and cosines: How long does the stick need to be?", einheit: "dm", wert: 7, ok: "√49 = 7. From tip to tip it is 7 dm. The professor’s stick was 5.8 dm long, so it was more than 1 dm too short.", dann: () => { maulFrage("a = 7 dm"); szeneHeil(); },
  fehler: [{ wert: 49, text: "49 is a². For the length a you still need the square root." }, { wert: 24.5, text: "You divided by 2. You want the number that gives 49 when multiplied by itself." }], sonst: "Which number times itself gives 49?", hilfen: ["a² = 49. You are looking for the number that gives 49 when multiplied by itself.", "Take the square root: a = √49.", "7 · 7 = 49. So 7."] });
nachHilfe("a-hoehe", { seite: "links" });
nachAntwort("a-tunnel-b", { gesicht: "erschrocken", satz: "“With the Pythagorean theorem it would have been 17 km. I would have drilled way past C.”" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“0.9 m is enough for one sock. I have two.”" });
starten();

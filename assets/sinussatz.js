"use strict";
/* Lektion Sinussatz und Kosinussatz. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js, Bewegung in bewegung.js.
   Farben: Ein Paar aus Seite und gegenüberliegendem Winkel hat dieselbe Farbe. a/α orange, b/β lila, c/γ blau.
   Alle Dreiecke werden aus den Zahlen der Aufgabe gerechnet (loes), nie von Hand gesetzt. */
const FARBE = { a: "var(--klein)", b: "var(--z)", c: "var(--gross)" }, TON = { a: "t-klein", b: "t-z", c: "t-gross" }, KL = { a: "t1", b: "t2", c: "t3" };
const FEST = { a: "#b84a00", b: "#8a1660", c: "#1259a8", rot: "#c2261a", text: "#24221f" }; // draußen ist es immer hell
const RAD = Math.PI / 180, sin = w => Math.sin(w * RAD), cos = w => Math.cos(w * RAD), asin = x => Math.asin(x) / RAD, acos = x => Math.acos(x) / RAD;
const NAME = { a: "α", b: "β", c: "γ" }, ALLE = ["a", "b", "c"], andere = (...x) => ALLE.filter(k => !x.includes(k));

/* ---------- Rechnen ---------- */
/* Ergänzt ein Dreieck. s: Seiten, w: Winkel in Grad, w.a liegt gegenüber von s.a. Zwei Seiten und ein Gegenwinkel: der spitze Winkel wird genommen. */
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
/* Der genaue Wert und der gerundete zählen beide */
const genau = (x, st = 0) => { const r = rund(x, st); return { wert: (r + x) / 2, tol: Math.abs(r - x) / 2 + .006, auch: r }; };

/* ---------- Zeichnen ---------- */
const bunt = (p, t, f, anker) => { const e = schrift(p, t, "", anker); e.style.fill = f; e.style.stroke = "#fff"; return e; };
const rechteck = (add, x, y, b, h, f, mehr = {}) => add(el("rect", { x, y, width: b, height: h, fill: f, ...mehr }));
const leer = (id, h, b = 720) => { const s = $(id); s.setAttribute("viewBox", `0 0 ${b} ${h}`); s.replaceChildren(); return e => (s.append(e), e); };
const einheit = (P, Q) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l]; };
const mitte = (P, Q, u = .5) => [P[0] + (Q[0] - P[0]) * u, P[1] + (Q[1] - P[1]) * u];
const breit = t => String(t).length * 17 + 4; // Schrift 33 am Handy
/* Winkel bei P zwischen den Richtungen nach A und B. Der Text steht so weit innen, dass er keine Linie berührt. */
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
/* Dreieck auf Papier, so groß wie möglich. d: aus loes. seiten/winkel: Text je Buchstabe, ecken: Namen an A, B, C (gegenüber von a, b, c).
   bunt: welche Paare farbig sind. Gibt die Eckpunkte in Pixeln zurück: P.a ist die Ecke mit dem Winkel α. */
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
/* Das Ergebnis fliegt an seinen Platz im Bild, das Ding dazu blinkt. ding: Suche im Bild */
const fliegt = (id, zeichne, wert, ding, { von = [360, 40], links = null } = {}) => bewegung($(id), 1900, t => { zeichne(); nameFliegt([...$(id).querySelectorAll("text")].filter(e => e.textContent === wert).pop(), t, 100, von, ding ? [...$(id).querySelectorAll(ding)] : []); }, links);
const gleiten = (ms, f, alt = () => false) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u * u * (3 - 2 * u)); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });

/* ---------- Aufgaben ---------- */
/* Auswahl, nach der auf derselben Seite noch gerechnet wird (auswahl aus kurs.js gibt sofort den Pfeil) */
function waehle(ziel, { frage, antworten, dann, klasse = "auswahl", hilfe = "" }) {
  ziel.hidden = false; ziel.innerHTML = `<div class="aufgabe"><p>${frage}</p><div class="${klasse}"></div>${hilfe ? `<button type="button" class="hilfe">${symbol("lightbulb")}<span>Hilf mir</span></button>` : ""}<div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), hm = box.querySelector(".hilfe"); if (hm) hm.onclick = () => { aus.className = "antwort hinweis"; aus.innerHTML = `<p>${hilfe}</p>`; hm.hidden = true; inSicht(aus); };
  antworten.forEach(([t, stimmt, rueck]) => {
    const b = document.createElement("button"); b.type = "button"; b.innerHTML = t;
    b.onclick = () => {
      if (box.classList.contains("geloest")) return;
      aus.className = "antwort " + (stimmt ? "ok" : "hinweis"); aus.innerHTML = `<p>${stimmt ? "<strong>Richtig.</strong> " : ""}${rueck}</p>`; inSicht(aus);
      if (stimmt) { hm?.remove(); box.classList.add("geloest"); b.style.borderColor = "var(--gut)"; dann(aus); }
    };
    box.querySelector("." + klasse).append(b);
  });
}
/* Zwei Teilaufgaben in #id und #id-b. Wer bei Schritt 1 schon das Endergebnis eintippt, ist fertig. */
function zweiSchritte(id, eins, zwei) {
  const z = $(id); aufgabe(z, { ...eins, frage: "Schritt 1 von 2: " + eins.frage, auch: zwei.auch ?? zwei.wert, offen: true, dann: () => {
    const n = lies(z.querySelector("input").value);
    if (!nahe(n, eins.wert, eins.tol ?? .05)) { const aus = z.querySelector(".antwort"); aus.innerHTML = `<p><strong>Richtig.</strong> Das ist schon das Endergebnis. ${zwei.ok}</p>`; geloest(z, aus); zwei.dann(); return; }
    eins.dann?.(); aufgabe($(id + "-b"), { ...zwei, frage: "Schritt 2 von 2: " + zwei.frage }); inSicht($(id + "-b"));
  } });
}
const DEG = "Dein Rechner steht auf RAD. Stell ihn auf Grad, also DEG oder D. Probe: sin 30° = 0,5.";
const sauber = (liste, wert, tol, st) => liste.filter(f => isFinite(f.wert) && f.wert > -1e4).map(f => ({ tol: st === undefined ? .06 : st, ...f })).filter(f => Math.abs(f.wert - wert) > f.tol + tol);
/* Typische Irrwege. x gesucht, y das ganze Paar. X, Y sind die Winkel. */
const irrSeiteSin = (y, X, Y, nx, ny) => sauber([
  { wert: y * sin(Y) / sin(X), text: `Du hast die beiden Winkel vertauscht. ${NAME[nx]} gehört zu ${nx}, darum steht sin ${zahl(X)}° beim Malnehmen und sin ${zahl(Y)}° beim Teilen.` },
  { wert: y * X / Y, text: "Du hast mit den Winkeln selbst gerechnet. Nimm von jedem Winkel den Sinus." },
  { wert: y * sin(X), text: `${zahl(y)} · sin ${zahl(X)}° passt nur im rechtwinkligen Dreieck. Hier musst du noch durch sin ${zahl(Y)}° teilen.` },
  { wert: y / sin(Y), text: `Das ist erst ${ny} : sin ${NAME[ny]}. Nimm es noch mal sin ${zahl(X)}°.` },
  { wert: Math.abs(y * Math.sin(X) / Math.sin(Y)), text: DEG }], y * sin(X) / sin(Y), .06);
const irrWinkelSin = (y, x, X, ny, nx) => { const v = y * sin(X) / x, g = asin(v); return sauber([
  { wert: v, tol: .006, text: `Das ist erst sin ${NAME[ny]}. Den Winkel bekommst du daraus mit sin⁻¹.` },
  { wert: asin(y / x), text: `Du hast nur ${zahl(y)} : ${zahl(x)} geteilt. Das passt nur, wenn gegenüber von ${zahl(x)} ein rechter Winkel ist. Hier sind es ${zahl(X)}°, also fehlt noch mal sin ${zahl(X)}°.` },
  { wert: X * y / x, text: "Du hast mit dem Winkel selbst gerechnet. Nimm den Sinus vom Winkel." },
  { wert: 180 - g, text: `Dieser Winkel hätte denselben Sinus. Er liegt aber gegenüber der kürzeren Seite, also muss er kleiner als ${zahl(X)}° sein.` },
  { wert: 180 - X - g, text: "Das ist der dritte Winkel im Dreieck. Welcher ist gesucht?" },
  { wert: g * RAD, tol: .012, text: DEG }], g, .55, .55); };
const irrSeiteCos = (y, z, X, nx = "a") => { const p = y * y + z * z, k = 2 * y * z, x = Math.sqrt(p - k * cos(X)); return sauber([
  { wert: x * x, tol: .6, text: `Das ist erst ${nx}². Für ${nx} fehlt noch die Wurzel.` },
  { wert: Math.sqrt(p), text: `Das ist Pythagoras ohne Korrektur. Er passt nur bei 90°. Hier sind es ${zahl(X)}°, also zieh noch 2 · ${zahl(y)} · ${zahl(z)} · cos ${zahl(X)}° ab.` },
  { wert: Math.abs((p - k) * cos(X)), text: `Du hast zuerst ${zahl(p)} − ${zahl(k)} gerechnet. Der Kosinus gehört aber nur zu ${zahl(k)}. Rechne zuerst ${zahl(k)} · cos ${zahl(X)}°.` },
  { wert: Math.sqrt(Math.abs((p - k) * cos(X))), text: `Du hast zuerst ${zahl(p)} − ${zahl(k)} gerechnet. Der Kosinus gehört aber nur zu ${zahl(k)}. Rechne zuerst ${zahl(k)} · cos ${zahl(X)}°.` },
  { wert: Math.sqrt(p - k * cos(X) / 2), text: `Hast du die 2 vergessen? Die Korrektur ist 2 · ${zahl(y)} · ${zahl(z)} · cos ${zahl(X)}°.` },
  { wert: Math.sqrt(p + k * cos(X)), text: X > 90 ? `cos ${zahl(X)}° ist negativ. Minus eine negative Zahl wird plus: Die Seite muss länger werden als bei 90°.` : "Du hast die Korrektur dazugezählt. Im Satz steht ein Minus davor." },
  { wert: Math.sqrt(Math.max(p - k * sin(X), 0)), text: "Du hast den Sinus genommen. Im Kosinussatz steht cos." },
  { wert: Math.sqrt(p - k * Math.cos(X)), text: DEG }], x, .06); };
const irrWinkelCos = (x, y, z, nx) => { const v = (y * y + z * z - x * x) / (2 * y * z), g = acos(v), q = "Das ist ein anderer Winkel im Dreieck. Links im Kosinussatz muss die Seite gegenüber vom gesuchten Winkel stehen: "; return sauber([
  { wert: v, tol: .006, text: `Das ist erst cos ${nx}. Den Winkel bekommst du daraus mit cos⁻¹.` },
  { wert: -v, tol: .006, text: "Da ist das Vorzeichen falsch. Zieh erst auf beiden Seiten der Gleichung ab, dann teile durch die negative Zahl." },
  { wert: 180 - g, text: "Da ist ein Minus verloren gegangen. Achte auf das Vorzeichen, bevor du cos⁻¹ drückst." },
  { wert: acos((x * x + z * z - y * y) / (2 * x * z)), text: q + zahl(x) + "." }, { wert: acos((x * x + y * y - z * z) / (2 * x * y)), text: q + zahl(x) + "." },
  { wert: 90 - g > 0 ? 90 - g : g - 90, text: "Hast du sin⁻¹ gedrückt? Hier brauchst du cos⁻¹." },
  { wert: g * RAD, tol: .012, text: DEG }], g, .55, .55); };

/* ---------- Das Nilpferd beim Zahnarzt ----------
   Drehbuch: entwurf/drehbuecher/sinussatz.md. Gezeichnet in Bögen von 390 Punkten Breite.
   Dreieck im Maul: Unterkiefer 5 dm liegt still, Oberkiefer 3 dm dreht sich, immer mit u Punkten je dm. Der Stab ist √34 ≈ 5,8 dm lang.
   Im Film nie zu sehen: 120° und 7 dm. */
const T0 = "#24221f";
const setz = (add, innen, x, y, s, w = 0, spiegel = 1) => { const g = add(el("g", { transform: `translate(${x} ${y}) rotate(${w}) scale(${s * spiegel} ${s})`, "stroke-linecap": "round", "stroke-linejoin": "round" })); g.innerHTML = innen; return g; };
const pfosten = (add, p) => { add(el("circle", { cx: p[0], cy: p[1], r: 11, fill: "#7a4b2a", stroke: "#fff", "stroke-width": 3 })); };
const maul = (() => {
  const RAND = "#3b2c21", D = T0, LILA = "#8a1660", ROT = "#c22a22", LANG = Math.sqrt(34), TH = 218;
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
const pfeil = (d, ende, winkel, farbe = GELB, w = 4) => gruppe({}, zug(d, farbe, w), flaeche("M0 0L-11-7.5V7.5Z", farbe, { transform: `translate(${ende}) rotate(${winkel}) translate(6 0) scale(${w / 4})`, stroke: farbe, "stroke-width": 1, "stroke-linejoin": "round" }));
const kreisend = (cx, cy, r, von, bis) => { const P = w => [cx + r * Math.sin(w * Math.PI / 180), cy - r * Math.cos(w * Math.PI / 180)].map(v => v.toFixed(1)).join(" "); return `M${P(von)}A${r} ${r} 0 ${Math.abs(bis - von) > 180 ? 1 : 0} ${bis > von ? 1 : 0} ${P(bis)}`; };
const kreispfeil = (cx, cy, r, von, bis, farbe = LILA, w = 4) => { const a = bis * Math.PI / 180; return pfeil(kreisend(cx, cy, r, von, bis - Math.sign(bis - von) * 4), [cx + r * Math.sin(a), cy - r * Math.cos(a)], bis > von ? bis : bis + 180, farbe, w); };
function badeente({ x, y, m = 1, spiegel = false, blick = [-.4, 0], lid = .35, dreh = 0, spur = false }) {
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh})`, stroke: "#6b4a08", "stroke-width": 1.8, "stroke-linejoin": "round", "stroke-linecap": "round" });
  g.append(flaeche("M-24-14Q-28 5-8 6H12Q30 4 30-24Q20-14 8-18Q-8-24-24-14Z", "#f7c600"), flaeche("M-2-10Q10-16 19-10Q14 0 4-1Q-2-3-2-10Z", "#e8ae00"), el("circle", { cx: -13, cy: -29, r: 15.5, fill: "#f7c600" }), zug("M-14-44q-3-7 3-9M-11-44q3-5 8-4", "#6b4a08", 2));
  g.append(flaeche("M-26-27Q-40-30-42-24Q-36-22-28-22Q-36-20-37-17Q-28-15-23-21Z", "#e8730c"));
  for (const ex of [-20, -9]) { g.append(el("ellipse", { cx: ex, cy: -34, rx: 5, ry: 6, fill: "#fff" }), el("circle", { cx: ex + blick[0] * 2.4, cy: -34 + blick[1] * 3, r: 2.3, fill: "#1d1a19", stroke: "none" })); if (lid) g.append(flaeche(`M${ex - 5.4} -34Q${ex - 5} -40.6 ${ex} -40.6Q${ex + 5} -40.6 ${ex + 5.4} -34V${-40 + 12 * lid}H${ex - 5.4}Z`.replace(/V.*Z/, `L${ex + 5.4} ${-40.4 + 11 * lid}H${ex - 5.4}Z`), "#e8ae00", { "stroke-width": 1.2 })); }
  if (spur) g.append(zug("M36 2h12M38 7h18", "#fff", 2)); return g;
}
/* Gesichter: „fragend“ = Augen zurück zum fallenden Stab (nach hinten unten, er schaut dabei ins Maul), eine Braue hoch, schiefes Lächeln. „schaum“ = Augen halb zu, Lippen schmal */
Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779", a = x => `<ellipse cx="${x}" cy="-115.6" rx="6.2" ry="7.6" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="${x + 2.9}" cy="-111.8" r="2.3" fill="#1d1a19"/>`;
  return { fragend: a(-10.2) + a(4.6) + s("M-17-121.6l8.6-1.4M0-126.4q5.4-4.6 10.6-1", G, 3) + `<path d="M-9.6-99.6Q-1-95.6 9.6-104.4Q9-92.4-.6-91.6Q-7.6-92-9.6-99.6Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-8.4-96.6Q-.6-93.8 8.4-99", R, .9) + s("M10.6-105.6l1.4 2.6", R, 1.4),
    schaum: `<ellipse cx="-9.8" cy="-116" rx="4.8" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="-9.8" cy="-114.6" r="2" fill="#1d1a19"/><ellipse cx="4" cy="-116" rx="4.8" ry="5.6" fill="#fff" stroke="${R}" stroke-width="1.1"/><circle cx="4" cy="-114.6" r="2" fill="#1d1a19"/>` + s("M-15-116.6h10M-1.2-116.6h10.4", R, 2) + s("M-8-97.6H4.6", R, 1.9) }; })());
/* ---- Nilpferd, Blick nach links. x, y = Maulwinkel K, u = Punkte je dm, w = Öffnung in Grad. Unterkiefer 5 dm (liegt fest, 25° geneigt), Oberkiefer 3 dm (geht auf).
   maulpunkte gibt die drei Ecken vom Dreieck: K, U (unten), O (oben), dazu a = Länge gegenüber in dm. ---- */
const KIEFER = 25;
function maulpunkte({ x, y, u, w }) { const r = v => v * Math.PI / 180, U = [x - 5 * u * Math.cos(r(KIEFER)), y + 5 * u * Math.sin(r(KIEFER))], O = [x - 3 * u * Math.cos(r(w - KIEFER)), y - 3 * u * Math.sin(r(w - KIEFER))]; return { K: [x, y], U, O, a: Math.hypot(U[0] - O[0], U[1] - O[1]) / u }; }
/* innen: was im Maul ist (liegt zwischen den Kiefern). blick, lid: Auge. froh: zufriedenes Auge */
function nilpferd({ x, y, u = 30, w = 90, blick = [-.5, .3], lid = .3, froh = false }, ...innen) {
  const m = u / 30, G = "#9d90ae", D = "#857798", S = "#3a3046", Z = "#fffbe9", RS = "#e58c9b", R = { stroke: S, "stroke-width": 2.6, "stroke-linejoin": "round", "stroke-linecap": "round" }, P = maulpunkte({ x, y, u, w }), T = r => `translate(${x} ${y}) scale(${m}) rotate(${r})`;
  const g = gruppe({});
  const leib = el("g", { transform: T(0) }); leib.append(flaeche("M60 90V176H96V90ZM186 90V176H222V90Z", D, R), flaeche("M-4-20Q30-72 110-74Q250-76 256 40Q256 132 150 136H70Q14 132-6 84Q-18 40-4-20Z", G, R), flaeche("M22 100V178H60V108ZM140 110V178H178V108Z", G, R)); for (const X of [26, 38, 50, 144, 156, 168]) leib.append(zug(`M${X} 177v-6`, S, 2)); g.append(leib);
  // Rachen
  const q = v => [v[0] * .9 + x * .1, v[1] * .9 + y * .1]; if (w > 30) g.append(flaeche(`M${q(P.U)}Q${x - 26 * m} ${y - 8 * m} ${q(P.O)}L${x + 12 * m} ${y - 6 * m}L${x + 6 * m} ${y + 16 * m}Z`, "#a8455c", R));
  const oben = el("g", { transform: T(w - KIEFER) }), unten = el("g", { transform: T(-KIEFER) }), zahnU = (X, h, b) => flaeche(`M${X - b} 6V${-h + b}Q${X - b} ${-h} ${X} ${-h}Q${X + b} ${-h} ${X + b} ${-h + b}V6Z`, Z, { ...R, "stroke-width": 2 }), zahnO = (X, h, b) => flaeche(`M${X - b} -6V${h - b}Q${X - b} ${h} ${X} ${h}Q${X + b} ${h} ${X + b} ${h - b}V-6Z`, Z, { ...R, "stroke-width": 2 });
  oben.append(zahnO(-72, 13, 6), zahnO(-54, 9, 5), zahnO(-39, 9, 5), flaeche("M22 14L2 1H-86Q-108-4-108-28Q-106-56-76-58Q-54-58-44-44Q-26-62 4-60Q46-54 50 6Z", G, R), zug("M2 1H-86", RS, 5), el("ellipse", { cx: -84, cy: -44, rx: 4.5, ry: 7, fill: S, transform: "rotate(-30 -84 -44)" }), el("ellipse", { cx: -98, cy: -28, rx: 4, ry: 6.5, fill: S, transform: "rotate(-20 -98 -28)" }));
  const kopf = el("g", { transform: T(w - KIEFER) }); kopf.append(flaeche("M24-48Q22-78 38-76Q50-66 38-40Z", G, R), flaeche("M29-55Q29-70 37-69Q43-62 36-50Z", RS, { opacity: .8 }));
  const a = el("g", { transform: `translate(-15 -59) rotate(${KIEFER - w})` }); a.append(el("circle", { r: 15, fill: G, ...R })); if (froh) a.append(zug("M-9 2Q0-9 9 2", S, 3)); else a.append(el("circle", { r: 9.5, fill: "#fff", stroke: S, "stroke-width": 1.8 }), el("circle", { cx: blick[0] * 5, cy: blick[1] * 5, r: 4, fill: "#1d1a19" }), flaeche(`M-9.8 0Q-9.8 -10 0 -10Q9.8 -10 9.8 0L9.8 ${-9.6 + 19 * lid}H-9.8Z`, D, { stroke: S, "stroke-width": 1.6 })); kopf.append(a);
  unten.append(zahnU(-131, 17, 7), zahnU(-112, 10, 5), flaeche("M-4 6V-2H-136Q-158-4-160 16Q-160 48-124 52Q-60 60 8 62Q36 50 26 14Z", G, R), zug("M-2-1H-138", RS, 6), flaeche("M-6-3Q-30-15-62-11Q-92-9-98-3Z", "#f2a5b1", { ...R, "stroke-width": 2 }));
  const im = gruppe({}, ...innen); if (w > 60) g.append(oben, im, unten); else g.append(im, unten, oben); g.append(el("circle", { cx: x + 33 * m, cy: y + 11 * m, r: 29 * m, fill: G }), kopf); return g;
}
/* Das Dreieck im Maul: beide Kiefer als Linien mit Länge. winkel: "rechts" (rechter Winkel) oder "bogen" (nur Bogen, ohne Zahl) */
function mauldreieck({ x, y, u, w, winkel, zahlen = true }) {
  const P = maulpunkte({ x, y, u, w }), g = gruppe({}), r = u * .95, l = (A, B) => [linie(A, B, { stroke: "#fff", "stroke-width": 7 }), linie(A, B, { stroke: "#24221f", "stroke-width": 4 })]; g.append(...l(P.K, P.U), ...l(P.K, P.O));
  if (winkel) { const e = (A, q) => [x + (A[0] - x) * q / Math.hypot(A[0] - x, A[1] - y), y + (A[1] - y) * q / Math.hypot(A[0] - x, A[1] - y)], a = e(P.U, r), b = e(P.O, r), d = `M${a}A${r} ${r} 0 0 1 ${b}`; g.append(zug(d, "#fff", 7), zug(d, "#c22a22", 4)); if (winkel === "rechts") { const p = [x + (a[0] + b[0] - 2 * x) * .4, y + (a[1] + b[1] - 2 * y) * .4]; g.append(el("circle", { cx: p[0], cy: p[1], r: u * .13, fill: "#c22a22" })); } }
  const t = (X, Y, s) => [kasten(X - 27, Y - 12, 54, 24, "#fff", { rx: 5, stroke: "#24221f", "stroke-width": 1.8 }), schrift2(X, Y + .5, s, 17)]; if (zahlen) g.append(...t((x + P.U[0]) / 2 + u * .5, (y + P.U[1]) / 2 + u * .95, "5 dm"), ...t(...(q => [x + (P.O[0] - x) * .74 + q[0], y + (P.O[1] - y) * .74 + q[1]])([(y - P.O[1]) / 3 * .98 + 6, (P.O[0] - x) / 3 * .98]), "3 dm")); return g;
}
/* Holzstab von A nach B, text: Länge auf einem Schild daran */
const holzstab = (A, B, text, d = 9, ab = [0, 0]) => gruppe({}, linie(A, B, { stroke: "#5c3a18", "stroke-width": d }), linie(A, B, { stroke: "#d6a163", "stroke-width": d - 3.6 }), ...(text ? [kasten((A[0] + B[0]) / 2 + ab[0] - 34, (A[1] + B[1]) / 2 + ab[1] - 12, 68, 24, "#fff7e6", { rx: 5, stroke: "#5c3a18", "stroke-width": 2 }), schrift2((A[0] + B[0]) / 2 + ab[0], (A[1] + B[1]) / 2 + ab[1] + .5, text, 17)] : []));
/* Zahnbürste, x, y = wo die Hand greift, w: Drehung, Borsten nach links. */
const zahnbuerste = (x, y, w = 0, m = 1) => gruppe({ transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` }, zug("M0 16V-34", "#1259a8", 6), kasten(-4, -58, 8, 26, "#1259a8", { rx: 3 }), flaeche("M-4-57H-15V-34H-4Z", "#fff", { stroke: "#24221f", "stroke-width": 1.6 }), zug("M-4-49H-14M-4-42H-14", "#8fc7e8", 1.6));
const schaum = (...p) => gruppe({}, ...p.map(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: "#fff", stroke: "#8fb9cf", "stroke-width": 1.5 })), ...p.map(([x, y, r]) => el("circle", { cx: x - r * .3, cy: y - r * .3, r: r * .25, fill: "#d3ecf7" })));
/* Säge, Blatt nach links */
const saege = (x, y, w = 0, m = 1) => gruppe({ transform: `translate(${x} ${y}) rotate(${w}) scale(${m})` }, flaeche("M0-8L-56-2V3L-50 7L-44 3L-38 7L-32 4L-26 8L-20 5L-14 9L-8 6L0 10Z", "#c9d2da", { stroke: "#24221f", "stroke-width": 1.6, "stroke-linejoin": "round" }), flaeche("M-2-11H12Q20-10 20 2Q18 13 8 13H-2Z", "#a86b32", { stroke: "#24221f", "stroke-width": 1.8 }), el("ellipse", { cx: 9, cy: 1, rx: 4.5, ry: 5.5, fill: "#fff" }));

/* ---- Wahre Größe: Der Kopf vom Professor ist mit Haaren rund 3 dm breit. Man sieht ihn nur bis zum Gürtel, der Rest ist hinter der Theke.
   kopf: [x, y] Mitte vom Kopf, u: Punkte je dm wie beim Nilpferd, beuge: so weit lehnt er sich nach rechts ins Maul ---- */
function zahnarzt({ kopf, u, beuge = 40, ...p }) { const gr = 7 * u, m = gr / 160, r = beuge * Math.PI / 180, hx = kopf[0] - 74 * m * Math.sin(r), hy = kopf[1] + 74 * m * Math.cos(r); return gebueckt({ x: hx, y: hy + 46 * m, gr, beuge, spiegel: true, ...p }); }
const theke6 = (y, h = 260 - y) => gruppe({}, kasten(-4, y, 398, h + 4, "#f4f8fa", { stroke: "#5d7685", "stroke-width": 2.5 }), kasten(-4, y, 398, 7, "#b8cfd8", { stroke: "#5d7685", "stroke-width": 1.5 }));
/* Wo der Oberkiefer bei 90° war: blasser gestrichelter Umriss. nurWinkel: nur die alte Kante */
function altmaul({ x, y, u, nurWinkel = false }) {
  const m = u / 30, P = maulpunkte({ x, y, u, w: 90 }), g = gruppe({});
  if (!nurWinkel) g.append(el("path", { d: "M2 1H-86Q-108-4-108-28Q-106-56-76-58Q-54-58-44-44Q-26-62 4-60", fill: "#9d90ae", "fill-opacity": .18, stroke: "#3a3046", "stroke-width": 2, "stroke-dasharray": "6 5", opacity: .75, transform: `translate(${x} ${y}) scale(${m}) rotate(${90 - KIEFER})` }));
  g.append(zug(`M${P.K}L${P.O}`, "#fff", 6, { opacity: .7 }), zug(`M${P.K}L${P.O}`, "#24221f", 3.4, { "stroke-dasharray": "7 6", opacity: .8 })); return g;
}
const gradschild = (x, y, t = "90°") => gruppe({}, kasten(x - 21, y - 12, 42, 24, "#fff", { rx: 5, stroke: "#c22a22", "stroke-width": 2 }), schrift2(x, y + .5, t, 17, "#c22a22"));
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...t) { const g = gruppe({ opacity: op }); gedankenblase(e => g.append(gruppe({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...t); return g; }
  const mix = (a, b, u) => a + (b - a) * u, mix2 = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)], entlang = (A, B, l) => mix2(A, B, l / Math.hypot(B[0] - A[0], B[1] - A[1])), blass = (op, ...t) => gruppe({ opacity: op }, ...t);
  /* Punkt in der Mitte vom Maul, q dm vom Maulwinkel */
  const innen = (N, q) => { const r = (N.w / 2 - KIEFER) * Math.PI / 180; return [N.x - q * N.u * Math.cos(r), N.y - q * N.u * Math.sin(r)]; };
  const schildchen = (x, y, t = "5,8 dm") => gruppe({}, kasten(x - 34, y - 12, 68, 24, "#fff7e6", { rx: 5, stroke: "#5c3a18", "stroke-width": 2 }), schrift2(x, y + .5, t, 17));
  const praxis = () => { const g = gruppe({}, kasten(0, 0, 390, 300, "#dcf1ee")); for (let i = 1; i < 10; i++) g.append(linie([i * 40, 0], [i * 40, 214], { stroke: "#c4e2de", "stroke-width": 1.5 })); for (let i = 1; i < 6; i++) g.append(linie([0, i * 40], [390, i * 40], { stroke: "#c4e2de", "stroke-width": 1.5 })); g.append(kasten(0, 214, 390, 90, "#b8cfd8")); return g; };
  const endchen = (N, o = {}) => badeente({ x: N.x + 2.5 * N.u, y: N.y - 2.1 * N.u, m: N.u * .021, blick: [-.8, .7], lid: .25, ...o });
  const arzt = o => { const g = zahnarzt(o); g.classList.add("prof-da"); return g; }, lager = {};
  /* hoch: Höhe vom Bild in Punkten der 720er-Breite */
  function buehne(svg, hoch = 552) { svg.setAttribute("viewBox", `0 0 720 ${hoch}`); const g = gruppe({ transform: `scale(${720 / 390})` }), add = e => (g.append(e), e); svg.replaceChildren(g); add(svg.wand ||= praxis()); return add; }
  const M0 = { x: 292, y: 120, u: 26, w: 90 }, IN = { x: 284, y: 132, u: 30, w: 90 };
  const tafel = (o1, o2) => { const p = maulpunkte({ x: 134, y: 48, u: 12, w: 90 }), W = (A, B) => linie(A, B, { stroke: "#fff", "stroke-width": 3.5 }); return gruppe({ opacity: o1 }, kasten(8, 5, 190, 76, "#2c5446", { rx: 5, stroke: "#8a5a32", "stroke-width": 6 }), W(p.K, p.U), W(p.K, p.O), linie(p.U, p.O, { stroke: "#ffd84a", "stroke-width": 4 }), zug("M120.4 54.3A15 15 0 0 1 127.7 34.4", "#ff8f80", 3), el("circle", { cx: 126.4, cy: 45.6, r: 2.2, fill: "#ff8f80" }), schrift2(161, 50, "90°", 18, "#ff8f80"), gruppe({ opacity: o2 }, schrift2(62, 32, "5,8 dm", 18, "#ffd84a"))); };
  return {
    LANG,
    frage(svg, op1, op2) { // Ein Stab soll das Maul offen halten. Wie lang?
      const add = buehne(svg); add(nilpferd({ ...M0, blick: [-.8, .4] })); add(blass(op1, mauldreieck(M0))); add(endchen(M0)); add(arzt({ kopf: [76, 146], u: 26, beuge: 0, gesicht: "augenhoch", greift: [122, 170] })); add(zahnbuerste(123, 166, 12, 1)); add(theke6(TH, 90)); if (!op2) return;
      const v = el("svg", { x: 34, y: 8, width: 170, height: 84, viewBox: "0 0 170 84", style: "clip-path:ellipse(82px 46px at 78px 42px)" }), N = { x: 100, y: 48, u: 13, w: 90 }, p = maulpunkte(N); v.append(nilpferd({ ...N, blick: [-.8, .4] }), linie(p.U, p.O, { stroke: "#fff", "stroke-width": 8 }), linie(p.U, p.O, { stroke: LILA, "stroke-width": 5, "stroke-dasharray": "7 5" }), schrift2(30, 26, "? dm", 18, LILA));
      add(denkblase({ x: 14, y: 0, b: 206, h: 98, kopf: [92, 106], op: op2 }, v));
    },
    saegen(svg, t) { // Er zeichnet einen rechten Winkel hinein und sägt 5,8 dm
      const add = buehne(svg), w = weich(t, 150, 350), z = t > 1300 && t < 2350 ? Math.sin(t / 55) * 12 : 0, ab = weich(t, 2350, 300); add(nilpferd({ ...M0, blick: [-.9, .6], lid: .2 })); add(mauldreieck(M0)); add(blass(w, mauldreieck({ ...M0, winkel: "rechts" }), gradschild(M0.x + 24, M0.y + 14))); add(endchen(M0)); if (t > 600) add(tafel(weich(t, 600, 250), weich(t, 950, 250)));
      add(arzt({ kopf: [66, 144], u: 26, beuge: 0, greift: [118, 190 + z], gesicht: t > 2350 ? "stolz" : "freundlich" })); add(theke6(TH, 90)); add(holzstab([10, 212], [10 + LANG * 26, 212])); if (ab < 1) add(blass(1 - ab, holzstab([10 + LANG * 26 + 3 + 14 * ab, 212 + 26 * ab], [196 + 14 * ab, 212 + 34 * ab]))); if (t < 2400) add(saege(10 + LANG * 26 - 36, 192 + z, 82, .9)); add(holzstab([10, 212], [114, 212]));
    },
    passt(svg, t) { // Der Stab klickt ein, er steckt den Kopf hinein
      const add = buehne(svg), p = maulpunkte(IN), k = innen(IN, 1.6), e = weich(t, 0, 320), v = [-46 * (1 - e), 12 * (1 - e)], w = weich(t, 550, 450), K = mix2([k[0] - 105, k[1] + 6], k, w), r = t > 320 && t < 520 ? Math.sin(t / 14) * 1.6 : 0, H = mix2([K[0] + 40, K[1] + 50], [k[0] + 14, k[1] + 55], w);
      add(nilpferd({ ...IN, blick: [-.6, .8] }, arzt({ kopf: K, u: 30, beuge: mix(8, 40, w), gesicht: "stolz", greift: H }), zahnbuerste(H[0] + 2, H[1], 62, .75), holzstab([p.U[0] + v[0] + r, p.U[1] + v[1]], [p.O[0] + v[0] + r, p.O[1] + v[1]], null, 10))); add(mauldreieck({ ...IN, winkel: "rechts", zahlen: false })); add(gradschild(IN.x + 30, IN.y + 18)); add(endchen(IN)); add(theke6(TH, 90)); add(schildchen((p.U[0] + p.O[0]) / 2 - 42 + v[0], (p.U[1] + p.O[1]) / 2 - 24 + v[1]));
    },
    putzt(svg, t) { // Dem Nilpferd gefällt es, das Maul geht weiter auf. Der Unterkiefer liegt still
      const add = buehne(svg), auf = weich(t, 550, 1300), N = { ...IN, w: 90 + 17 * auf }, p = maulpunkte(N), k = innen(IN, 1.6), b = Math.sin(t / 60) * 6, s = weich(t, 150, 900);
      add(nilpferd({ ...N, froh: t > 350, blick: [-.6, .8] }, arzt({ kopf: k, u: 30, greift: [k[0] + 14 + b, k[1] + 55 - b * .5], gesicht: "freundlich" }), zahnbuerste(k[0] + 16 + b, k[1] + 55 - b * .5, 62, .75), holzstab(p.U, entlang(p.U, p.O, LANG * 30), null, 10), schaum(...[[54, 38, 7], [42, 46, 8], [62, 48, 6], [30, 34, 5]].map(([x, y, r]) => [k[0] + x + b * .3, k[1] + y, r * s + .1])))); add(altmaul(IN)); add(endchen(IN)); add(theke6(TH, 90)); if (auf > .05) add(blass(Math.min(1, auf * 3), kreispfeil(IN.x, IN.y, 121, -44, mix(-36, -2, auf), ROT, 5)));
    },
    faellt(svg, t) { // Der Stab fällt draußen herunter, er schaut ihm nach
      const add = buehne(svg), N = { x: 338, y: 146, u: 48, w: 120 }, k = innen(N, 2.3), f = Math.max(0, t - 250) / 750, y = 330 * f * f - 60, z = 2.5 * Math.sin(t / 130); add(nilpferd({ ...N, froh: true }, altmaul({ ...N, nurWinkel: true }), arzt({ kopf: k, u: 48, gesicht: t > 620 ? "fragend" : "stolz", greift: [k[0] - 100, k[1] + 14 + (t > 900 ? z : 0)] }), zahnbuerste(k[0] - 101, k[1] + 12 + (t > 900 ? z : 0), -14, 1.15)));
      if (f < 1.3) { const g = gruppe({ transform: `rotate(${mix(16, -6, Math.min(f, 1))} 40 ${y})` }, holzstab([24, y - 74], [56, y + 74], null, 13), schildchen(42, y - 20)); add(g); } add(theke6(236, 70)); const r = Math.max(0, Math.min(1, (t - 1050) / 300)); if (r > 0 && r < 1) add(zug("M22 228l-10-13M44 226V210M66 228l10-13", D, 3, { opacity: 1 - r }));
    },
    zu(svg, t) { // Das Maul geht sanft zu, die Bürste winkt
      const add = buehne(svg), w = mix(78, 24, weich(t, 0, 550)), N = { x: 284, y: 128, u: 34, w }, z = t > 350 ? Math.sin((t - 350) / 75) : 0, H = [84 + 11 * z, 84 - 2 * Math.abs(z)]; add(nilpferd({ ...N, froh: true }, arzt({ kopf: [226, 136], u: 34, beuge: 62, greift2: H, greift: [104, 206] }))); add(zahnbuerste(H[0], H[1] - 4, -8 + 14 * z, 1)); if (t > 500) for (const d of ["M50 44q-8 10-4 22", "M38 42q-9 14-3 28", "M118 40q8 10 4 22", "M130 38q9 14 3 28"]) add(zug(d, D, 3));
      add(badeente({ x: 236, y: 76 - 34 * (w - 24) / 54, m: .74, blick: [-.9, .8], lid: .15 })); add(theke6(TH, 90)); add(holzstab([190, 236], [190 + LANG * 34, 236], null, 9));
    },
    schaumig(svg, t) { // Es geht wieder auf: der Kopf voller Schaum
      const add = buehne(svg), N = { x: 318, y: 160, u: 40, w: mix(62, 120, weich(t, 0, 450)) }, k = innen({ ...N, w: 120 }, 2.5), [X, Y] = k, q = 1 + .03 * Math.sin(t / 110);
      add(nilpferd({ ...N, froh: true }, arzt({ kopf: k, u: 40, beuge: 34, gesicht: "schaum" }), schaum(...[[-44, -20, 16], [-50, 6, 15], [-42, 30, 13], [44, -22, 14], [-28, -42, 19], [30, -40, 17], [0, -50, 21], [-22, 46, 11], [2, 50, 12], [22, 44, 9], [66, 40, 12], [86, 50, 9], [58, 56, 8]].map(([a, c, r]) => [X + a, Y + c, r * q])))); add(badeente({ x: X, y: Y - 62 - 2 * Math.sin(t / 110), m: .74, blick: [.5, .9], lid: .3 })); add(theke6(234, 70));
    },
    schluss(svg, op = 1) { // Der Stab ist zu kurz. Wie lang muss er sein?
      const add = buehne(svg), N = { x: 262, y: 128, u: 34, w: 120 }, p = maulpunkte(N), E = entlang(p.U, p.O, LANG * 34), n = [-.63 * 36, -.77 * 36], v = (A, q = 1) => [A[0] + n[0] * q, A[1] + n[1] * q]; add(nilpferd({ ...N, blick: [-.8, .5] }, altmaul({ ...N, nurWinkel: true }))); add(mauldreieck({ ...N, winkel: "bogen" })); add(linie(p.U, p.O, { stroke: "#fff", "stroke-width": 7 })); add(linie(E, p.O, { stroke: LILA, "stroke-width": 5, "stroke-dasharray": "6 6" })); add(endchen(N, { x: 366, y: 50 })); add(theke6(TH + 8, 90)); add(holzstab(p.U, E, "5,8 dm", 10, [0, 4]));
      const g = blass(op, linie(v(p.U), v(p.O), { stroke: LILA, "stroke-width": 4, "stroke-dasharray": "3 7" }), schrift2(104, 50, "? dm", 36, LILA)); for (const A of [p.U, p.O]) g.append(linie(v(A, .75), v(A, 1.25), { stroke: LILA, "stroke-width": 4 })); add(g);
    },
    /* Selbst probieren: Der Stab beginnt an der unteren Spitze und zeigt zur oberen */
    probe(svg, w) {
      const add = buehne(svg, 430), N = { x: 252, y: 140, u: 30, w }, p = maulpunkte(N), a = p.a, E = entlang(p.U, p.O, LANG * 30); add(nilpferd({ ...N, blick: [-.8, .5] })); add(endchen(N, { x: 352, y: 72 })); add(theke6(214, 30)); add(mauldreieck({ ...N, winkel: w === 90 ? "rechts" : "bogen" })); if (a > LANG + .02) { add(linie(E, p.O, { stroke: "#fff", "stroke-width": 7 })); add(linie(E, p.O, { stroke: FEST.rot, "stroke-width": 4.5, "stroke-dasharray": "2 6" })); } add(holzstab(p.U, E, null, 9)); add(schildchen((p.U[0] + E[0]) / 2 - 44, (p.U[1] + E[1]) / 2 - 20)); add(gradschild(N.x + 32, N.y + 18, w + "°"));
    },
    /* Ende: Gesucht ist a, der Abstand der Spitzen */
    aufgabe(svg, t) {
      const add = buehne(svg, 390), N = { x: 262, y: 124, u: 29, w: 120 }, p = maulpunkte(N); add(nilpferd({ ...N, blick: [-.8, .5] })); add(endchen(N, { x: 360, y: 58 })); add(theke6(195, 30)); add(mauldreieck({ ...N, winkel: "bogen" })); add(linie(p.U, p.O, { stroke: "#fff", "stroke-width": 7 })); add(linie(p.U, p.O, { stroke: FEST.a, "stroke-width": 4.5, "stroke-dasharray": "8 6", "data-s": "a" })); add(gradschild(N.x + 32, N.y + 18, "120°")); add(schrift2(128, 82, t, 22, FEST.a));
    },
    heil(svg, t, mitProf = true) { // Der 7 dm lange Stab hält
      const add = buehne(svg, 390), N = { x: 286, y: 128, u: 27, w: 120 }, p = maulpunkte(N), k = innen(N, 1.75), e = weich(t, 0, 400), v = [-50 * (1 - e), 0], w = weich(t, 700, 600), K = mix2([k[0] - 110, k[1] + 14], k, w), b = w === 1 && t < 4400 ? Math.sin(t / 65) * 6 : 0, H = mix2([K[0] + 36, K[1] + 46], [k[0] + 14, k[1] + 48], w), s = weich(t, 1400, 1500);
      add(nilpferd({ ...N, froh: t > 1300, blick: [-.8, .5] }, ...(mitProf ? [arzt({ kopf: K, u: 27, beuge: mix(8, 38, w), gesicht: "stolz", greift: [H[0] + b, H[1] - b * .5] }), zahnbuerste(H[0] + 2 + b, H[1] - b * .5, 62, .7), schaum(...[[48, 36, 7], [38, 43, 7], [57, 44, 5], [28, 33, 5]].map(([x, y, r]) => [k[0] + x, k[1] + y, r * s + .1]))] : []), holzstab([p.U[0] + v[0], p.U[1]], [p.O[0] + v[0], p.O[1]], null, 9))); add(endchen(N, { x: 366, y: 62 })); add(theke6(195, 30)); add(schildchen(mix(p.U[0], p.O[0], .3) - 44 + v[0], mix(p.U[1], p.O[1], .3) - 8, "7 dm"));
    }
  };
})();
async function szeneStab(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Professor Daumen zeichnet in das offene Maul eines Nilpferds einen rechten Winkel ein und sägt einen 5,8 Dezimeter langen Stab. Der Stab passt. Beim Putzen geht das Maul weiter auf, und der Stab fällt heraus. Am Ende ist sein Kopf voller Schaum. Das Schlussbild zeigt: Der Stab ist zu kurz, die gesuchte Länge hat ein Fragezeichen."></svg>'; const svg = ziel.firstChild;
  if (ruhig) { maul.schluss(svg); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const v = Math.min(Math.max(t - t0, 0), ms); f(v); v < ms && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  for (const [ms, f] of [[3000, t => maul.frage(svg, weich(t, 200, 300), weich(t, 700, 250))], [2800, t => maul.saegen(svg, t)], [1700, t => maul.passt(svg, t)], [2200, t => maul.putzt(svg, t)], [2600, t => maul.faellt(svg, t)], [1300, t => maul.zu(svg, t)], [1500, t => maul.schaumig(svg, t)], [1700, t => maul.schluss(svg, weich(t, 150, 250))]]) { await lauf(ms, f); if (alt()) return; }
  fertig(); inSicht($("zwischen"));
}
$("ecke").oninput = () => {
  const w = +$("ecke").value, t = $("ecke-text"), ja = w === 90; maul.probe($("b1"), w);
  $("ecke").setAttribute("aria-valuetext", w + " Grad"); t.classList.toggle("gut", ja);
  t.textContent = ja ? "Passt. Der Stab reicht nur, wenn im Maul 90° sind. Pythagoras gilt also nur beim rechten Winkel. Das Maul geht aber weiter auf, bis 120°." : w > 90 ? `${w}°: Der Stab ist zu kurz.` : `${w}°: Der Stab ist zu lang.`;
};
$("ecke").onchange = () => { if (+$("ecke").value === 90) fertigMit($("stab-1")); };
$("ecke").oninput();
beimZeigen["stab-1"] = einmal(filmBuehne($("stab-1"), szeneStab));

/* Ein rechter Winkel aus Pappe wird an jede Ecke gelegt. Er passt nirgends. */
const D2 = loes({ c: 10 }, { a: 50, b: 60 }), b2 = t => {
  let P; const o = { farbig: [], winkel: { a: "50°", b: "60°", c: "70°" }, hoehe: 390 }; P = figur("b2", D2, o); if (t === undefined) return;
  const n = Math.min(Math.floor(t / 1300), 2), k = ALLE[n], u = Math.min((t % 1300) / 350, 1); if (t >= 3900) return;
  const [y, z] = andere(k), e = einheit(P[k], P[y]), f = einheit(P[k], P[z]); let q = [-e[1], e[0]]; if (q[0] * f[0] + q[1] * f[1] < 0) q = q.map(v => -v);
  const r = 150, V = P[k], g = el("g", { opacity: u }); g.append(el("polygon", { points: punkte([V, [V[0] + e[0] * r, V[1] + e[1] * r], [V[0] + q[0] * r, V[1] + q[1] * r]]), fill: "#d6382b", "fill-opacity": .28, stroke: "#d6382b", "stroke-width": 4, "stroke-linejoin": "round" })); $("b2").append(g); rechtsZeichen(x => (g.append(x), x), V, P[y], [V[0] + q[0], V[1] + q[1]], "#d6382b", 30);
};
b2();
auswahl($("a-b2"), { frage: "Welche Seite ist die Hypotenuse?", antworten: [
  ["Die linke Seite", false, "Gegenüber von der linken Seite sind 60°. Die Hypotenuse liegt gegenüber von 90°. Such zuerst den rechten Winkel."],
  ["Die rechte Seite", false, "Gegenüber von der rechten Seite sind 50°. Die Hypotenuse liegt gegenüber von 90°. Such zuerst den rechten Winkel."],
  ["Die untere Seite", false, "Die untere Seite ist die längste, aber gegenüber sind nur 70°. Hypotenuse heißt sie nur, wenn dort 90° sind."],
  ["Keine", true, "Die Hypotenuse liegt gegenüber vom rechten Winkel. Hier sind es 50°, 60° und 70°, ein rechter Winkel ist nicht dabei. Darum passen Pythagoras und Sinus = Gegenkathete : Hypotenuse hier nicht. Du bekommst jetzt zwei neue Sätze."]], dann: () => bewegung($("b2"), 4000, b2) });

/* ---------- Paare ---------- */
{
  const D = loes({ c: 10 }, { a: 48, b: 66 }), REIHE = ["a", "c", "b"]; let i = 0, da = [];
  const bild = (t = 9e3, neu = null) => {
    const P = figur("p1", D, { hoehe: 400, farbig: da, winkel: NAME, seiten: { ...Object.fromEntries(ALLE.map(k => [k, da.includes(k) ? k : " "])) } });
    $("p1").querySelectorAll("[data-w]").forEach(e => { const k = e.dataset.w; e.setAttribute("stroke", FARBE[k]); e.previousSibling.setAttribute("fill", FARBE[k]); const x = e.nextSibling; if (x?.tagName === "text") x.style.fill = FARBE[k]; });
    if (neu) { const e = $("p1").querySelector(`text[data-t="${neu}"]`); nameFliegt(e, t, 0, P[neu], [...$("p1").querySelectorAll(`[data-s="${neu}"],[data-w="${neu}"]`)]); }
    if (i < 3) for (const k of ALLE) { const [y, z] = andere(k), e = linie(P[y], P[z], { class: "tippbar", "stroke-width": 54, tabindex: 0, role: "button", "aria-label": `Seite zwischen den Winkeln ${{ a: "Alpha", b: "Beta", c: "Gamma" }[y]} und ${{ a: "Alpha", b: "Beta", c: "Gamma" }[z]}` }); e.dataset.tipp = k; e.onclick = () => tipp(k); e.onkeydown = v => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); tipp(k); } }; $("p1").append(e); }
  };
  const auftrag = () => { $("p1-auftrag").innerHTML = i < 3 ? `Tipp auf die Seite gegenüber von <span class="${KL[REIHE[i]]}">${NAME[REIHE[i]]}</span>.` : "Eine Seite und der Winkel gegenüber heißen ein Paar."; };
  const tipp = k => {
    const m = $("p1-text"), soll = REIHE[i];
    if (k !== soll) { m.className = "antwort hinweis"; m.textContent = `Diese Seite geht vom Winkel ${NAME[soll]} aus. Gesucht ist die Seite, die ${NAME[soll]} nicht berührt.`; return inSicht(m); }
    da.push(k); i++; auftrag(); m.className = "antwort ok";
    m.innerHTML = i < 3 ? `<p><strong>Richtig.</strong> Diese Seite heißt ${k}. ${k} und ${NAME[k]} gehören zusammen.</p>` : "<p><strong>Richtig.</strong> a und α, b und β, c und γ. Jedes Paar hat im Bild eine Farbe. So sind Dreiecke meistens beschriftet.</p>";
    if (i === 3) { geloest($("p1-auftrag"), m); bewegung($("p1"), 5400, t => { const n = Math.min(Math.floor(t / 1800), 2), alle = da; da = ALLE.slice(0, n + 1); bild(t - n * 1800, ALLE[n]); da = alle; }); } else { const lauf = i; if (ruhig) bild(); else { const t0 = performance.now(); bild(0, k); requestAnimationFrame(function s(t) { if (lauf !== i) return; bild(Math.min(t - t0, 1700), t - t0 < 1700 ? k : null); if (t - t0 < 1700) requestAnimationFrame(s); }); } }
    inSicht(m);
  };
  auftrag(); bild();
}

/* Dreieck mit Höhe auf der unteren Seite. zug: so weit rücken die beiden Hälften auseinander */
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
const DH = loes({ b: 10 }, { a: 30, b: 50 }), h1 = (h, a, mehr = {}) => mitHoehe("h1", DH, { seiten: { b: "b = 10 cm", a }, winkel: { a: "α = 30°", b: "β = 50°" }, aussen: true, h, breite: 500, sx: -60, ...mehr });
h1("h = ?", "a = ?");
zweiSchritte("a-hoehe", { frage: "Wie hoch ist h im linken Dreieck?", einheit: "cm", wert: 5, ok: "sin 30° = h : 10, also h = 10 · sin 30° = 5 cm.",
  dann: () => bewegung($("h1"), 1900, t => { h1("h = 5 cm", "a = ?", { hell: [weich(t, 0, 500), 0] }); nameFliegt([...$("h1").querySelectorAll("text")].find(e => e.textContent === "h = 5 cm"), t, 100, [120, 60], [...$("h1").querySelectorAll("[data-h]")]); }),
  fehler: [{ wert: 10 * cos(30), text: "Du hast den Kosinus genommen. h liegt gegenüber von 30°, dazu passt der Sinus." }, { wert: 10 / sin(30), text: "Du hast geteilt. Aus sin 30° = h : 10 wird h = 10 · sin 30°." }, { wert: 10 * Math.abs(Math.sin(30)), text: DEG }, { wert: 10 * sin(50), text: "50° gehört zum rechten Dreieck. Nimm links die 30°." }],
  sonst: "Schau nur auf das linke Dreieck. Es hat einen rechten Winkel, und 10 cm ist seine Hypotenuse.", hilfen: ["Links ist b = 10 cm die Hypotenuse. h liegt gegenüber von 30°.", "sin 30° = h : 10, also h = 10 · sin 30°.", "sin 30° = 0,5. Also ist h = 5 cm."] },
{ frage: "Wie lang ist a? Schau jetzt ins rechte Dreieck. Runde auf eine Stelle nach dem Komma.", einheit: "cm", ...genau(DH.s.a, 1), ok: "sin 50° = 5 : a, also a = 5 : sin 50° ≈ 6,5 cm. Die Höhe h ist in beiden Teildreiecken dieselbe. Über sie kommst du von einer Seite zur anderen.",
  dann: () => bewegung($("h1"), 3200, t => h1("h = 5 cm", "a ≈ 6,5 cm", { hell: [1, weich(t, 0, 500)], ...(() => { const u = weich(t, 700, 700) * (1 - weich(t, 2400, 700)); return { zug: 34 * u, h: u > .02 ? "h" : "h = 5 cm" }; })() })),
  fehler: [{ wert: 5 * sin(50), text: "Du hast malgenommen. a ist die Hypotenuse und steht unten: sin 50° = 5 : a. Also teilen." }, { wert: 5 / cos(50), text: "Du hast den Kosinus genommen. h liegt gegenüber von 50°, dazu passt der Sinus." }, { wert: 5 / Math.abs(Math.sin(50)), text: DEG }, { wert: 10, text: "10 cm ist b, die andere Seite." }],
  sonst: "Im rechten Dreieck ist a die Hypotenuse. h = 5 cm liegt gegenüber von 50°.", hilfen: ["Rechts ist a die Hypotenuse. h = 5 cm liegt gegenüber von 50°.", "sin 50° = 5 : a, also a = 5 : sin 50°.", "5 : 0,766… = 6,52…, gerundet 6,5."] });

/* ---------- Sinussatz ---------- */
const DS = loes({ c: 10 }, { a: 50, b: 64 });
const satz1 = () => bewegung($("s1"), 4600, t => { const u = weich(t, 2400, 800) * (1 - weich(t, 3700, 700)), l = t < 1200 ? weich(t, 200, 400) : 1 - weich(t, 1200, 300), r = t < 2300 ? weich(t, 1300, 400) : 1 - weich(t, 3900, 400);
  mitHoehe("s1", DS, { seiten: { a: "a", b: "b", c: "c" }, winkel: { a: "α", b: "β" }, h: "h", zug: 44 * u, hell: [Math.max(l, t > 2300 ? r : 0), r], hoehe: 430 }); for (const e of $("s1").querySelectorAll("[data-h]")) blinkt(e, t, 2900); });
beimZeigen["satz-1"] = () => { satz1(); $("satz-1").querySelector(".rahmen").classList.remove("klebt"); $("satz-1").querySelector(".ecke")?.remove(); }; $("s1-nochmal").onclick = beimZeigen["satz-1"];
const A = '<span class="t1">α</span>', BE = '<span class="t2">β</span>', sa = '<span class="t1">a</span>', sb = '<span class="t2">b</span>';
$("heft-s1").innerHTML = heftSchritte([
  ["Im linken Dreieck liegt h gegenüber von α. b ist die Hypotenuse.", `h = ${sb} · sin ${A}`],
  ["Im rechten Dreieck liegt h gegenüber von β. a ist die Hypotenuse.", `h = ${sa} · sin ${BE}`],
  ["Es ist dieselbe Höhe. Also ist beides gleich.", `${sa} · sin ${BE} = ${sb} · sin ${A}`],
  ["Teile beide Seiten der Gleichung durch sin α und durch sin β.", `${bruch(sa, "sin " + A)} = ${bruch(sb, "sin " + BE)}`]]);
figur("g1", loes({ b: 7 }, { a: 48, b: 62 }), { farbig: ["a", "b"], bogenAn: ["a", "b"], seiten: { a: "a = ?", b: "b = 7 cm" }, winkel: { a: "48°", b: "62°" } });
$("heft-g1").innerHTML = heftSchritte([
  ["b und β sind beide bekannt: ein ganzes Paar. a gehört zu α. Schreib beide Paare als Bruch.", `${bruch(sa, "sin " + A)} = ${bruch(sb, "sin " + BE)}`],
  ["Setz die Zahlen ein.", `${bruch("a", "sin 48°")} = ${bruch("7", "sin 62°")}`],
  ["Nimm beide Seiten der Gleichung mal sin 48°. Dann steht a allein.", `a = ${bruch("7 · sin 48°", "sin 62°")}`],
  ["Tipp es in einem Stück ein: 7 · sin(48) : sin(62). Runde auf eine Stelle nach dem Komma.", "a ≈ 5,9 cm"],
  ["Probe: 48° ist kleiner als 62°. Dann muss auch a kürzer als b sein.", "5,9 cm &lt; 7 cm ✓"]]);

/* Strand von oben: Turm A links, Turm B rechts */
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
zweiSchritte("a-boot", { frage: "Wie groß ist der dritte Winkel, der am Boot?", einheit: "°", wert: 60, tol: .01, ok: "180° − 65° − 55° = 60°. Er liegt gegenüber von den 150 m. Jetzt hast du ein ganzes Paar: 150 m und 60°.", dann: () => bewegung($("m1"), 1900, t => { strand("?", "60°"); nameFliegt([...$("m1").querySelectorAll("text")].find(e => e.textContent === "60°"), t, 100, [360, 300], [...$("m1").querySelectorAll('[data-w="c"],[data-s="c"]')]); }, 92),
  fehler: [{ wert: 120, text: "65° + 55° = 120° sind die beiden bekannten Winkel zusammen. Was fehlt noch bis 180°?" }, { wert: 90, text: "Am Boot ist kein rechter Winkel. Alle drei Winkel zusammen sind 180°." }], sonst: "Alle drei Winkel in einem Dreieck ergeben zusammen 180°.",
  hilfen: ["Bekannt ist die Strecke 150 m. Der Winkel gegenüber liegt am Boot. Er fehlt noch.", "Alle drei Winkel ergeben zusammen 180°: 180° − 65° − 55°.", "180 − 120 = 60."] },
{ frage: "Wie weit ist das Boot vom Turm A weg? Runde auf ganze Meter.", ...genau(DB.s.b), ok: "150 · sin 55° : sin 60° = 141,8…, gerundet 142 m. Die 55° liegen gegenüber von dieser Strecke.", dann: () => fliegt("m1", () => strand("142 m", "60°"), "142 m", '[data-s="b"],[data-w="b"]', { von: [480, 60], links: 92 }),
  fehler: [{ wert: DB.s.a, tol: .6, text: "Das ist die Strecke vom Turm B zum Boot. Gegenüber von der gesuchten Strecke liegen die 55°." }, { wert: 150 * sin(60) / sin(55), tol: .6, text: "Du hast die beiden Winkel vertauscht. Gegenüber von der gesuchten Strecke liegen 55°, gegenüber von 150 m liegen 60°." }, { wert: 137.5, tol: .6, text: "Du hast mit den Winkeln selbst gerechnet. Nimm von jedem Winkel den Sinus." },
    { wert: 150 * sin(55), tol: .6, text: "150 · sin 55° passt nur im rechtwinkligen Dreieck. Hier musst du noch durch sin 60° teilen." }, { wert: 150 / sin(60), tol: .6, text: "Das ist erst 150 : sin 60°. Nimm es noch mal sin 55°." }, { wert: Math.abs(150 * Math.sin(55) / Math.sin(60)), tol: .6, text: DEG }],
  sonst: "Welcher Winkel liegt gegenüber von der gesuchten Strecke? Bilde damit das zweite Paar.", hilfen: ["Die gesuchte Strecke geht von A zum Boot. Gegenüber liegt der Winkel bei B: 55°.", "Sinussatz: Strecke : sin 55° = 150 : sin 60°.", "Strecke = 150 · sin 55° : sin 60° = 141,8…, gerundet 142."] });

figur("g2", loes({ a: 5, b: 8 }, { b: 75 }), { farbig: ["a", "b"], bogenAn: ["a", "b"], seiten: { a: "a = 5 cm", b: "b = 8 cm" }, winkel: { a: "α", b: "75°" } });
$("heft-g2").innerHTML = heftSchritte([
  ["b und β sind ein ganzes Paar. Gesucht ist ein Winkel. Dann schreibst du beide Brüche umgekehrt, mit dem Sinus oben.", `${bruch("sin " + A, sa)} = ${bruch("sin " + BE, sb)}`],
  ["Setz die Zahlen ein.", `${bruch("sin α", "5")} = ${bruch("sin 75°", "8")}`],
  ["Nimm beide Seiten der Gleichung mal 5.", `sin α = ${bruch("5 · sin 75°", "8")} ≈ 0,604`],
  ["Du suchst den Winkel. Geh rückwärts mit sin⁻¹.", "α = sin⁻¹(0,604) ≈ 37°"],
  ["Probe: a ist kürzer als b. Dann muss α kleiner als β sein.", "37° &lt; 75° ✓"]]);

const DG = loes({ a: 4, b: 6 }, { b: 110 });
const segel = t => figur("m2", DG, { hoehe: 400, farbig: ["a", "b"], bogenAn: ["a", "b"], fuell: 0, seiten: { a: "4 m", b: "6 m" }, winkel: { a: t, b: "110°" }, dreh: 8, dazu: (add, P) => { const v = (p, q, s) => { const M = mitte(p, q), S = [(P.a[0] + P.b[0] + P.c[0]) / 3, (P.a[1] + P.b[1] + P.c[1]) / 3], n = einheit(M, S); return `Q${M[0] + n[0] * s} ${M[1] + n[1] * s} ${q[0]} ${q[1]}`; };
  add(el("path", { d: `M${P.a.join(" ")}L${P.b.join(" ")}L${P.c.join(" ")}Z`, fill: "#f6d27a", opacity: .55 })); for (const k of [.33, .66]) add(linie(mitte(P.a, P.c, k), mitte(P.b, P.c, k), { stroke: "#c99526", "stroke-width": 2, opacity: .7 })); } });
segel("α");
aufgabe($("a-segel"), { frage: "Wie groß ist α, der Winkel gegenüber von der 4 m langen Kante? Runde auf ganze Grad.", einheit: "°", ...genau(DG.w.a), dann: () => fliegt("m2", () => segel("39°"), "39°", '[data-s="a"],[data-w="a"]'),
  ok: "sin⁻¹(4 · sin 110° : 6) = 38,7…, gerundet 39°. Die 4 m und dieser Winkel sind ein Paar, die 6 m und die 110° auch.", fehler: irrWinkelSin(4, 6, 110, "a", "b"),
  sonst: "Welche Kante und welcher Winkel sind ein ganzes Paar? Fang damit an.", hilfen: ["6 m und 110° liegen sich gegenüber: ein ganzes Paar. Der gesuchte Winkel gehört zu den 4 m.", "sin α : 4 = sin 110° : 6. Also sin α = 4 · sin 110° : 6 ≈ 0,626.", "sin⁻¹(0,626) ≈ 39°."] });

/* Zwei Dreiecke passen: Die Seite a hängt an C und trifft die untere Linie zweimal */
function zwei(t, dreh = 0, auf = 1) {
  const add = leer("z1", 420), m = 57, y = 352, A = [70, y], C = [A[0] + 8 * m * cos(40), y - 8 * m * sin(40)], h = 8 * sin(40), e = Math.sqrt(36 - h * h) * m, B = [C[0] - e, y], D = [C[0] + e, y];
  add(linie(A, [700, y], { stroke: "var(--leise)", "stroke-width": 3 })); add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .2 }));
  const neu = add(el("g", { opacity: auf })), dazu = e => (neu.append(e), e); if (auf) { dazu(el("polygon", { points: punkte([B, D, C]), fill: FARBE.a, opacity: .13 })); dazu(linie(C, D, { stroke: FARBE.a, "stroke-width": 4, "stroke-dasharray": "10 9" })); for (const [p, q] of [[B, D], [D, B]]) bogen(dazu, p, q, C, { r: 44, text: "59°", farbe: "var(--text)", k: "g" }); }
  bogen(add, A, B, C, { r: 56, text: "40°", farbe: FARBE.a, k: "a" }); bogen(add, B, A, C, { r: 44, farbe: FARBE.b, k: "b" }); add(schrift([B[0], y + 34], t)).style.fill = FARBE.b;
  add(linie(A, C, { stroke: FARBE.b, "stroke-width": 6, "data-s": "b" })); add(linie(A, B, { stroke: "var(--text)", "stroke-width": 6 }));
  const w = Math.atan2(e, h * m), u = w * (2 * dreh - 1), Z = [C[0] + 6 * m * Math.sin(u), C[1] + 6 * m * Math.cos(u)]; add(linie(C, B, { stroke: FARBE.a, "stroke-width": 6, "data-s": "a" })); if (dreh) add(linie(C, Z, { stroke: FARBE.a, "stroke-width": 9, opacity: .75 }));
  const q = mitte(A, C); add(schrift([q[0] - 14, q[1] - 24], "b = 8 cm", "", "end")).style.fill = FARBE.b; const r = mitte(C, D); if (auf) dazu(schrift([r[0] + 16, r[1] - 18], "6 cm", "", "start")).style.fill = FARBE.a; const g = mitte(C, B, .5); add(schrift([g[0] + (auf ? 14 : 16), g[1] + 4], auf ? "6 cm" : "a = 6 cm", "", "start")).style.fill = FARBE.a;
}
zwei("β = ?", 0, 0);
waehle($("a-zwei"), { frage: "Schritt 1 von 2: Passen die 59° zu β im Bild?", antworten: [
  ["Ja, β hat 59°", false, "59° ist kleiner als ein rechter Winkel. Vergleich β im Bild mit einer Ecke von deinem Heft."],
  ["Nein, β ist kleiner als 59°", false, "Vergleich β im Bild mit einer Ecke von deinem Heft. Die Ecke hat 90°."],
  ["Nein, β ist größer als 90°", true, "Auch der Sinus vom großen Winkel ist 0,857. Der Rechner nennt nur den kleinen."]], dann: () => {
  $("zwei-text").hidden = false; bewegung($("z1"), 3900, t => { zwei("β = ?", weich(t, 300, 1500) * (t < 2400 ? 1 : 0), weich(t, 1500, 700)); for (const e of $("z1").querySelectorAll('[data-w="g"]')) blinkt(e, t, 2300); });
  aufgabe($("a-zwei-b"), { frage: "Schritt 2 von 2: Wie groß ist β links im blauen Dreieck?", einheit: "°", wert: 121, tol: .3, dann: () => bewegung($("z1"), 3400, t => zwei("β = 121°", weich(t, 400, 1100) * (1 - weich(t, 1900, 1100)))),
  ok: "β und die 59° daneben liegen auf einer geraden Linie: 180° − 59° = 121°. <strong>Wann musst du aufpassen?</strong> Wenn du den Winkel gegenüber der längeren von zwei bekannten Seiten suchst. Ist er im Bild größer als 90°, rechne 180° minus Anzeige. Sonst stimmt die Anzeige.",
  fehler: [{ wert: 59, text: "59° ist kleiner als 90°. β ist im Bild größer als 90°. Die 59° liegen rechts neben β." }, { wert: 81, text: "Das ist der dritte Winkel im großen Dreieck. Gesucht ist β." }, { wert: 31, text: "Du hast 90 − 59 gerechnet. Auf der geraden Linie sind es aber 180°." }, { wert: 140, text: "180° − 40° sind die beiden anderen Winkel zusammen, β und der Winkel oben." }, { wert: 149, text: "Du hast 90 + 59 gerechnet. Schau auf die gerade Linie unten: Sie hat 180°." }],
  sonst: "Beide orangen Strecken sind 6 cm lang. Welche Winkel sind in dem Dreieck zwischen ihnen gleich groß?", hilfen: ["Beide orangen Strecken sind 6 cm lang. Das Dreieck zwischen ihnen hat darum unten zwei gleiche Winkel: links auch 59°.", "Dieser Winkel und β liegen nebeneinander auf einer geraden Linie. Zusammen sind sie 180°.", "β = 180° − 59° = 121°."] }); inSicht($("a-zwei-b")); } });

/* ---------- Kosinussatz ---------- */
function balken(w, text = true) {
  const add = leer("k1", 410), m = 43, A = [270, 252], c = 4 * m, b = 5 * m, B = [A[0] + c, A[1]], C = [A[0] + b * cos(w), A[1] - b * sin(w)], q = 41 - 40 * cos(w), k = q - 41, px = 5.6, x0 = 128, y1 = 306, y2 = 356;
  add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .07 })); bogen(add, A, B, C, { r: 44, farbe: FARBE.a, k: "a" }); add(schrift([A[0] - 10, A[1] + 26], "α = " + w + "°", "", "end")).style.fill = FARBE.a;
  add(linie(A, B, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(A, C, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(B, C, { stroke: FARBE.a, "stroke-width": 7, "data-s": "a" }));
  const M = mitte(A, C, .62); add(schrift([M[0] - 14 - 4 * sin(w), M[1] - 14 * Math.max(0, cos(w)) + 10 * Math.max(0, -cos(w))], "b = 5 cm", "", "end")); add(schrift([A[0] + c / 2 + 6, A[1] + 26], "c = 4 cm")); const N = mitte(B, C); add(schrift([N[0] + 16, N[1] - 14], "a", "", "start")).style.fill = FARBE.a;
  add(schrift([x0 - 12, y1 + 16], "b² + c²", "", "end")); add(schrift([x0 - 12, y2 + 16], "a²", "", "end")).style.fill = FARBE.a;
  rechteck(add, x0, y1, 41 * px, 34, "var(--leise)", { opacity: .55 }); rechteck(add, x0, y2, Math.min(q, 41) * px, 34, FARBE.a, { opacity: .7 });
  if (Math.abs(k) > .05) { rechteck(add, x0 + Math.min(q, 41) * px, k > 0 ? y2 : y1, Math.abs(k) * px, 34, k > 0 ? FARBE.a : "var(--papier)", { stroke: FARBE.a, "stroke-width": 4, "stroke-dasharray": "7 6", "fill-opacity": k > 0 ? .25 : .75 });
    if (Math.abs(k) > 9) add(schrift([x0 + (Math.min(q, 41) + Math.abs(k) / 2) * px, (k > 0 ? y2 : y1) + 18], (k > 0 ? "+" : "−") + zahl(Math.abs(rund(k, 0))))); }
  add(linie([x0 + 41 * px, y1 - 6], [x0 + 41 * px, y2 + 42], { stroke: "var(--text)", "stroke-width": 2, "stroke-dasharray": "5 6" }));
  add(schrift([x0 + 41 * px + 14, y1 + 18], "41 cm²", "", "start")); add(schrift([x0 + Math.max(q, 41) * px + 14, y2 + 18], zahl(rund(q, 0)) + " cm²", "", "start")).style.fill = FARBE.a;
  return { q, k };
}
{
  let teil = 1; const AUF = { 1: "Teil 1 von 2: Stell den Winkel so ein, dass a² um 20 cm² <strong>kleiner</strong> ist als b² + c².", 2: "Teil 2 von 2: Jetzt soll a² um 20 cm² <strong>größer</strong> sein als b² + c²." };
  $("k1-auftrag").innerHTML = AUF[1];
  $("winkel").oninput = () => {
    if (teil === 3) return void balken(+$("winkel").value); const w = +$("winkel").value, { k } = balken(w), t = $("k1-text"), z = zahl(Math.abs(rund(k, 1))); $("winkel").setAttribute("aria-valuetext", w + " Grad"); t.className = "meldung";
    t.textContent = w === 90 ? "90°: a² ist genau so groß wie b² + c². Das ist Pythagoras." : `${w}°: a² ist um ${z} cm² ${k < 0 ? "kleiner" : "größer"} als b² + c².`;
  };
  /* Gewertet wird erst beim Loslassen, sonst löst man die Aufgabe im Vorbeiziehen */
  $("winkel").onchange = () => {
    const w = +$("winkel").value, t = $("k1-text");
    if (teil === 1 && w === 60) { teil = 2; $("k1-auftrag").innerHTML = AUF[2]; t.classList.add("gut"); t.textContent = "Teil 1 stimmt: Bei 60° ist a² = 21 cm², das sind 20 cm² weniger als 41 cm²."; return; }
    if (teil === 2 && w === 120) { teil = 3; $("k1-auftrag").innerHTML = "Pythagoras braucht bei anderen Winkeln eine Korrektur."; t.className = "antwort ok";
      t.innerHTML = "<p><strong>Richtig.</strong> Bei 120° ist a² = 61 cm², das sind 20 cm² mehr als 41 cm². Ist der Winkel kleiner als 90°, geht die Korrektur weg. Ist er größer, kommt sie dazu. Bei 90° ist sie 0, dann bleibt Pythagoras.</p>"; geloest($("winkel"), t); $("winkel").disabled = true; inSicht(t);
      return void bewegung($("k1"), 6000, x => balken(Math.round(120 - 60 * weich(x, 300, 2400) + 60 * weich(x, 3300, 2400))), 92); }
  };
  $("winkel").oninput();
}
function kosPaar(t) {
  const add = leer("k2", 350); for (const [x, w, s] of [[90, 60, "cos 60° = 0,5"], [500, 120, "cos 120° = " + t]]) {
    const m = 40, A = [x, 236], B = [x + 4 * m, 236], C = [x + 5 * m * cos(w), 236 - 5 * m * sin(w)]; add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .07 })); bogen(add, A, B, C, { r: 42, farbe: FARBE.a, k: "w" + w }); add(schrift([A[0] - 4, A[1] + 26], w + "°", "", "end")).style.fill = FARBE.a;
    add(linie(A, B, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(A, C, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(B, C, { stroke: FARBE.a, "stroke-width": 6 })); const M = mitte(A, C); add(schrift([M[0] - 14, M[1]], "5 cm", "", "end")); add(schrift([A[0] + 2 * m + 6, A[1] + 26], "4 cm")); add(schrift([w === 60 ? 175 : 530, 316], s)); }
}
kosPaar("?");
auswahl($("a-k2"), { frage: "Was zeigt dein Rechner bei cos 120?", antworten: [
  ["−0,5 oder −½", true, "Bei Winkeln über 90° ist der Kosinus negativ. Setz ihn mit dem Minus ein: 41 − 40 · (−0,5) = 41 + 20 = 61. Darum wird a² bei großen Winkeln größer."],
  ["0,5 oder ½", false, "Schau noch einmal genau auf die Anzeige. Steht vor der Zahl ein Minus?"],
  ["0,814…", false, "Dein Rechner steht auf RAD. Stell ihn auf Grad, also DEG oder D. Tipp dann noch einmal cos 120 ein."],
  ["Etwas anderes", false, "Prüf zuerst die Einstellung: sin 30 muss 0,5 ergeben. Wenn nicht, stell auf DEG oder D. Tipp dann noch einmal cos 120 ein."]], dann: () => fliegt("k2", () => kosPaar("−0,5"), "cos 120° = −0,5", '[data-w="w120"]') });
figur("s2", loes({ b: 5, c: 4 }, { a: 60 }), { seiten: { a: "a", b: "b", c: "c" }, winkel: NAME, hoehe: 400 });
{ const add = leer("s2b", 400), m = 52, A = [90, 340], C = [A[0] + 6.4 * m * cos(52), A[1] - 6.4 * m * sin(52)], B = [A[0] + 9.6 * m, 340], F = [C[0], 340]; add(el("polygon", { points: punkte([A, B, C]), fill: "var(--gross)", opacity: .07 })); rechtsZeichen(add, F, B, C); bogen(add, A, B, C, { r: 50, text: "α", farbe: FARBE.a }); add(linie(C, F, { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 8" })); add(linie(A, B, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(A, C, { stroke: "var(--text)", "stroke-width": 6 })); add(linie(B, C, { stroke: FARBE.a, "stroke-width": 6 }));
  add(schrift([mitte(A, C)[0] - 16, mitte(A, C)[1] - 14], "b", "", "end")); add(schrift([mitte(B, C)[0] + 14, mitte(B, C)[1] - 16], "a", "", "start")).style.fill = FARBE.a; add(schrift([F[0] + 14, 240], "h", "", "start")); add(schrift([mitte(A, F)[0] - 10, 374], "b · cos α")); add(schrift([mitte(F, B)[0], 374], "c − b · cos α")); }
$("heft-s2").innerHTML = heftSchritte([
  ["Die Höhe h teilt c in zwei Stücke. Im linken Dreieck gilt der Kosinus und Pythagoras.", "h² = b² − (b · cos α)²"],
  ["Im rechten Dreieck gilt auch Pythagoras.", "a² = h² + (c − b · cos α)²"],
  ["Rechne die Klammer aus.", "(c − b · cos α)² = c² − 2 · b · c · cos α + (b · cos α)²"],
  ["Setz h² ein. (b · cos α)² kommt einmal mit minus und einmal mit plus vor und fällt weg.", "a² = b² + c² − 2 · b · c · cos α"]]);
figur("g3", loes({ b: 6, c: 9 }, { a: 50 }), { farbig: ["a"], bogenAn: ["a"], seiten: { a: "a = ?", b: "b = 6 cm", c: "c = 9 cm" }, winkel: { a: "50°" } });
$("heft-g3").innerHTML = heftSchritte([
  ["Kein ganzes Paar bekannt. Der Winkel liegt zwischen den beiden Seiten. Also Kosinussatz.", "a² = b² + c² − 2 · b · c · cos α"],
  ["Setz die Zahlen ein.", "a² = 6² + 9² − 2 · 6 · 9 · cos 50°"],
  ["Rechne die Quadrate zusammen und 2 · 6 · 9 aus. Der Kosinus gehört nur zur 108.", "a² = 117 − 108 · cos 50°"],
  ["Mal kommt vor Minus: Rechne zuerst 108 · cos 50°. Dann zieh ab.", "a² ≈ 117 − 69,4 = 47,6"],
  ["Das ist erst a². Zieh die Wurzel.", "a ≈ √47,6 ≈ 6,9 cm"]]);

/* Berg von oben */
function berg(t) {
  const add = leer("m3", 450), m = 38, A = [92, 388], d = 4, B = [A[0] + 8 * m * cos(60 + d), A[1] - 8 * m * sin(60 + d)], C = [A[0] + 15 * m * cos(d), A[1] - 15 * m * sin(d)];
  rechteck(add, 0, 0, 720, 450, "#b5d99a"); const M = mitte(B, C); for (const [r, f] of [[1, "#9aa58c"], [.7, "#b3b5a8"], [.38, "#e9ecec"]]) add(el("path", { d: "M-247 0C-200-130 200-130 247 0C170 52-170 52-247 0Z", fill: f, transform: `translate(${M[0]} ${M[1]}) rotate(28.2) translate(0 ${-24 * (1 - r)}) scale(${r})` }));
  for (const P of [B, C]) { add(linie(A, P, { stroke: "#fff", "stroke-width": 14 })); add(linie(A, P, { stroke: "#5d6672", "stroke-width": 7 })); } bogen(add, A, C, B, { r: 62, text: "60°", farbe: FEST.a, hell: true, k: "a", weit: 96 });
  add(linie(B, C, { stroke: FEST.a, "stroke-width": 7, "stroke-dasharray": "16 10", "data-s": "a" }));
  for (const [P, n, v] of [[A, "A", [-34, 14]], [B, "B", [-30, -16]], [C, "C", [32, 26]]]) { add(el("circle", { cx: P[0], cy: P[1], r: 11, fill: T0, stroke: "#fff", "stroke-width": 3 })); add(bunt([P[0] + v[0], P[1] + v[1]], n, T0)); }
  const q = mitte(A, B); add(bunt([q[0] - 20, q[1] - 12], "8 km", T0, "end")); add(bunt([mitte(A, C)[0] + 10, mitte(A, C)[1] + 38], "15 km", T0)); add(bunt([M[0] + 28, M[1] - 40], t, FEST.a, "start"));
}
berg("a = ?");
zweiSchritte("a-tunnel", { frage: "Die gesuchte Länge heißt a. Rechne zuerst a² aus.", einheit: "km²", wert: 169, ok: "a² = 8² + 15² − 2 · 8 · 15 · 0,5 = 64 + 225 − 120 = 169. Das ist erst a².",
  fehler: [{ wert: 289, text: "Das ist 8² + 15², also Pythagoras ohne Korrektur. Am Dorf sind aber 60°, nicht 90°." }, { wert: 24.5, text: "Du hast zuerst 289 − 240 gerechnet. Der Kosinus gehört aber nur zur 240. Rechne zuerst 240 · 0,5." }, { wert: 409, text: "Du hast die Korrektur dazugezählt. Im Satz steht ein Minus davor." }, { wert: 229, text: "Hast du die 2 vergessen? Die Korrektur ist 2 · 8 · 15 · cos 60°." }, { wert: 49, text: "Das ist 289 − 240. Nimm die 240 zuerst mal cos 60° = 0,5." }],
  sonst: "Setz in den Kosinussatz ein: b = 8, c = 15, α = 60°. Rechne zuerst 2 · 8 · 15 · 0,5.", hilfen: ["Bekannt sind zwei Seiten und der Winkel dazwischen: Kosinussatz. a² = 8² + 15² − 2 · 8 · 15 · cos 60°.", "8² + 15² = 289. Die Korrektur ist 240 · 0,5 = 120.", "289 − 120 = 169."] },
{ frage: "Wie lang wird der Tunnel?", einheit: "km", wert: 13, ok: "√169 = 13. Der Tunnel wird 13 km lang. Auf der Straße über das Dorf wären es 8 + 15 = 23 km.", dann: () => fliegt("m3", () => berg("a = 13 km"), "a = 13 km", '[data-s="a"]', { von: [380, 420], links: 92 }),
  fehler: [{ wert: 169, text: "169 ist a². Für die Länge a fehlt noch die Wurzel." }, { wert: 84.5, text: "Du hast halbiert. Gesucht ist die Zahl, die mal sich selbst 169 ergibt." }, { wert: 17, text: "17 ist √289. Du brauchst √169." }], sonst: "Welche Zahl ergibt mal sich selbst 169?", hilfen: ["a² = 169. Du suchst die Zahl, die mal sich selbst 169 ergibt.", "Zieh die Wurzel: a = √169.", "13 · 13 = 169. Also 13."] });

/* Andere Buchstaben. Die Rollen a, b, c kommen nach der Antwort dazu. */
const DN = loes({ b: 4, c: 7 }, { a: 110 });
const namen = (t, rollen = false) => figur("n1", DN, { hoehe: 400, farbig: rollen ? ["a"] : [], bogenAn: ["a"], ecken: { a: "E", b: "D", c: "F" }, seiten: { a: rollen ? `a: ${t}` : t, b: rollen ? "b: 4 cm" : "4 cm", c: rollen ? "c: 7 cm" : "7 cm" }, winkel: { a: "110°" }, dreh: 200 });
namen("?");
{ const s = n => `|<span class="ol">${n}</span>|`, rest = (x, y) => `${s(x)}² + ${s(y)}² − 2 · ${s(x)} · ${s(y)} · cos 110°`;
waehle($("a-namen"), { frage: "Schritt 1 von 2: Welche Gleichung passt?", hilfe: "Such zuerst den bekannten Winkel. Die Seite gegenüber setzt du für a ein. Die beiden Seiten, die am Winkel anfangen, setzt du für b und c ein.", antworten: [
  [`${s("DE")}² = ${rest("DF", "EF")}`, false, "Links muss die Seite gegenüber von den 110° stehen. Der Winkel liegt bei E. Welche Seite berührt E nicht?"],
  [`${s("DF")}² = ${rest("DE", "EF")}`, true, `Die 110° liegen bei E. Gegenüber liegt ${s("DF")}, das ist a. ${s("DE")} und ${s("EF")} gehen von E aus, das sind b und c.`],
  [`${s("DF")}² = ${s("DE")}² + ${s("EF")}²`, false, "Das ist Pythagoras. Er gilt nur bei 90°. Hier sind es 110°, die Korrektur fehlt."]],
  dann: () => { bewegung($("n1"), 1500, t => { namen("?", true); $("n1").querySelectorAll("[data-t]").forEach((e, i) => nameFliegt(e, t, i * 200, [360, 200], [...$("n1").querySelectorAll(`[data-s="${e.dataset.t}"]`)])); });
    aufgabe($("a-namen-b"), { frage: "Schritt 2 von 2: Wie lang ist die Strecke von D nach F? Runde auf eine Stelle nach dem Komma.", einheit: "cm", ...genau(DN.s.a, 1), ok: "49 + 16 − 56 · cos 110° ≈ 65 + 19,2 = 84,2 und √84,2 ≈ 9,2 cm. cos 110° ist negativ, darum wird es mehr als 65.", dann: () => fliegt("n1", () => namen("9,2 cm", true), "a: 9,2 cm", '[data-s="a"]', { von: [360, 200] }),
      fehler: irrSeiteCos(7, 4, 110, "|DF|"), sonst: "Setz 7 und 4 in die Gleichung ein. Rechne zuerst 2 · 7 · 4 · cos 110°.", hilfen: ["Setz ein: 7² + 4² − 2 · 7 · 4 · cos 110° = 65 − 56 · cos 110°.", "56 · cos 110° ≈ −19,2. Minus eine negative Zahl wird plus: 65 + 19,2 = 84,2.", "√84,2 = 9,17…, gerundet 9,2."] }); inSicht($("a-namen-b")); } }); }

figur("g4", loes({ a: 7, b: 5, c: 6 }, {}), { farbig: ["a"], bogenAn: ["a"], seiten: { a: "a = 7 cm", b: "b = 5 cm", c: "c = 6 cm" }, winkel: { a: "α" } });
$("heft-g4").innerHTML = heftSchritte([
  ["Kein Winkel ist bekannt, also auch kein Paar. Schreib den Kosinussatz mit cos α auf.", "a² = b² + c² − 2 · b · c · cos α"],
  ["Setz die drei Seiten ein.", "49 = 25 + 36 − 60 · cos α"],
  ["Rechne 25 + 36 aus.", "49 = 61 − 60 · cos α"],
  ["Die 61 soll rechts weg. Zieh auf beiden Seiten der Gleichung 61 ab.", "−12 = −60 · cos α"],
  ["Teile beide Seiten der Gleichung durch −60.", "cos α = 0,2"],
  ["Geh rückwärts mit cos⁻¹.", "α = cos⁻¹(0,2) ≈ 78°"]]);

const DR = loes({ a: 8, b: 4, c: 6 }, {});
const kasten = t => figur("m4", DR, { hoehe: 400, farbig: ["a"], bogenAn: ["a"], fuell: 0, weg: 24, seiten: { a: "8 m", b: "4 m", c: "6 m" }, winkel: { a: t }, dazu: (add, P) => { add(el("polygon", { points: punkte([P.a, P.b, P.c]), fill: "#f3dfae", stroke: "#a8641e", "stroke-width": 22, "stroke-linejoin": "round" })); add(el("polygon", { points: punkte([P.a, P.b, P.c]), fill: "#f3dfae" })); } });
/* Auf dem Sand ist es immer hell */
const sand = t => { kasten(t); $("m4").querySelectorAll("text").forEach(e => { if (e.textContent === t) { e.style.fill = FEST.a; e.style.stroke = "#fff"; } }); };
sand("α");
aufgabe($("a-rahmen"), { frage: "Wie groß ist α, der Winkel zwischen dem 4 m und dem 6 m langen Brett? Runde auf ganze Grad.", einheit: "°", ...genau(DR.w.a), dann: () => fliegt("m4", () => sand("104°"), "104°", '[data-s="a"],[data-w="a"]', { von: [480, 40], links: 92 }),
  ok: "cos α = −0,25 und cos⁻¹(−0,25) = 104,4…, gerundet 104°. Der Kosinus ist negativ, also ist der Winkel größer als 90°. Der Kosinussatz verrät das von selbst.", fehler: irrWinkelCos(8, 4, 6, "α"),
  sonst: "Gegenüber vom gesuchten Winkel liegt das 8 m lange Brett. Setz diese 8 links ein.", hilfen: ["Gegenüber vom gesuchten Winkel liegen die 8 m. Also: 8² = 4² + 6² − 2 · 4 · 6 · cos α.", "64 = 52 − 48 · cos α. Zieh 52 ab: 12 = −48 · cos α. Teile durch −48: cos α = −0,25.", "Tipp cos⁻¹(−0,25) mit dem Minus ein: 104,4…, gerundet 104."] });

/* ---------- Welcher Satz? ---------- */
{
  const cm = n => zahl(n) + " cm", F = [
    { d: loes({ b: 9 }, { b: 80, a: 45 }), zeig: { seiten: { b: "9 cm", a: "?" }, winkel: { a: "45°", b: "80°" }, bogenAn: ["a", "b"] }, satz: "S", paar: "b", ja: "9 cm und 80° liegen sich gegenüber: ein ganzes Paar.", nein: "Schau gegenüber von den 9 cm. Steht dort ein Winkel?", aria: "Eine Seite ist 9 Zentimeter lang, gegenüber sind 80 Grad. Die gesuchte Seite liegt gegenüber von 45 Grad." },
    { d: loes({ b: 6, c: 8 }, { a: 65 }), zeig: { seiten: { b: "6 cm", c: "8 cm", a: "?" }, winkel: { a: "65°" }, bogenAn: ["a"], dreh: 160 }, satz: "K", ja: "Gegenüber von den 65° liegt die gesuchte Seite. Zu 6 cm und zu 8 cm fehlt der Winkel gegenüber. Kein ganzes Paar.", nein: "Welche Seite liegt gegenüber von den 65°? Ist sie bekannt?", aria: "Zwei Seiten sind 6 und 8 Zentimeter lang, dazwischen sind 65 Grad. Die dritte Seite ist gesucht." },
    { d: loes({ a: 9, b: 7, c: 5 }, {}), zeig: { seiten: { a: "9 cm", b: "7 cm", c: "5 cm" }, winkel: { a: "?" }, bogenAn: ["a"], dreh: 40, spiegel: true }, satz: "K", ja: "Alle drei Seiten sind bekannt, aber kein einziger Winkel. Also kein ganzes Paar.", nein: "Zu einem Paar gehört ein Winkel. Ist hier einer bekannt?", aria: "Die drei Seiten sind 9, 7 und 5 Zentimeter lang. Der Winkel gegenüber von 9 Zentimetern ist gesucht." },
    { d: loes({ c: 10 }, { a: 40, b: 75 }), zeig: { seiten: { c: "10 cm", b: "?" }, winkel: { a: "40°", b: "75°" }, bogenAn: ["a", "b"], dreh: -20 }, nach: { winkel: { a: "40°", b: "75°", c: "65°" }, bogenAn: ALLE }, satz: "S", paar: "c", ja: "Zwei Winkel sind bekannt. Der dritte ist 180° − 40° − 75° = 65°. Er liegt gegenüber von den 10 cm: ein ganzes Paar.", nein: "Zwei Winkel sind bekannt. Rechne den dritten aus und schau, was gegenüber liegt.", aria: "Eine Seite ist 10 Zentimeter lang, an ihren Enden sind 40 Grad und 75 Grad. Die Seite gegenüber von 75 Grad ist gesucht." }]; let i = 0;
  const los = () => {
    const f = F[i], ziel = $("a-welcher"); figur("w1", f.d, { hoehe: 390, farbig: [], ...f.zeig }); $("w1").setAttribute("aria-label", "Ein Dreieck. " + f.aria);
    waehle(ziel, { frage: `Dreieck ${i + 1} von 4: Welcher Satz passt?`, klasse: "zweier", antworten: [["Sinussatz", f.satz === "S", f.satz === "S" ? f.ja : f.nein], ["Kosinussatz", f.satz === "K", f.satz === "K" ? f.ja : f.nein]], dann: aus => {
      bewegung($("w1"), 1800, t => { figur("w1", f.d, { hoehe: 390, farbig: f.paar ? [f.paar] : [], ...f.zeig, ...f.nach }); for (const e of $("w1").querySelectorAll(f.paar ? `[data-s="${f.paar}"],[data-w="${f.paar}"]` : f.satz === "K" && i === 1 ? '[data-s="a"],[data-w="a"]' : "[data-s]")) blinkt(e, t, 300); });
      if (++i < F.length) { const w = document.createElement("button"); w.type = "button"; w.className = "haupt"; w.textContent = "Nächstes Dreieck"; w.onclick = () => { $("w1").closest(".rahmen").querySelector(".ecke")?.remove(); los(); $("w1").scrollIntoView({ block: "center" }); }; aus.append(w); } else geloest(ziel, aus); } });
  };
  los();
}

/* ---------- Fläche ---------- */
const flaecheBild = (h, u = null, unten = "a = 8 cm") => {
  const add = leer("f1", 390), m = 50, C = [62, 310], B = [C[0] + 8 * m, 310], P = [C[0] + 5 * m * cos(30), 310 - 5 * m * sin(30)], F = [P[0], 310], M = mitte(P, B);
  if (u !== null) { const g = add(el("g", { transform: `rotate(${180 * u} ${M[0]} ${M[1]})` })); g.append(el("polygon", { points: punkte([C, B, P]), fill: FARBE.c, "fill-opacity": .28, stroke: FARBE.c, "stroke-width": 3, "stroke-linejoin": "round" })); }
  add(el("polygon", { points: punkte([C, B, P]), fill: FARBE.a, "fill-opacity": .22 })); bogen(add, C, B, P, { r: 54, farbe: "var(--text)", k: "c" }); add(schrift([C[0] + 26, 346], "γ = 30°")); rechtsZeichen(add, F, C, P, "var(--text)", 20); add(linie(P, F, { stroke: "var(--text)", "stroke-width": 4, "stroke-dasharray": "9 8", "data-h": 1 }));
  add(linie(P, B, { stroke: "var(--text)", "stroke-width": 5 })); add(linie(C, P, { stroke: FARBE.b, "stroke-width": 6 })); add(linie(C, B, { stroke: FARBE.a, "stroke-width": 6 })); const q = mitte(C, P, .5); add(schrift([q[0] - 8, q[1] - 26], "b = 5 cm", "", "end")).style.fill = FARBE.b; add(schrift([mitte(C, B)[0] + 40, 346], unten)).style.fill = FARBE.a; add(schrift([F[0] + 9, 273], h, "", "start"));
};
flaecheBild("h = ?");
const FORMEL = `<span class="formel">A = ${bruch("1", "2")} · a · b · sin γ</span>`;
zweiSchritte("a-flaeche", { frage: "Wie hoch ist h?", einheit: "cm", wert: 2.5, ok: "h liegt gegenüber von 30°, b ist die Hypotenuse: h = 5 · sin 30° = 2,5 cm.", dann: () => bewegung($("f1"), 1900, t => { flaecheBild("2,5 cm"); nameFliegt([...$("f1").querySelectorAll("text")].pop(), t, 100, [520, 50], [...$("f1").querySelectorAll("[data-h]")]); }, 92),
  fehler: [{ wert: 4, text: "Die Höhe h steht senkrecht auf a. Links entsteht ein Dreieck mit rechtem Winkel, dort ist b = 5 cm die Hypotenuse." }, { wert: 5 * cos(30), text: "Du hast den Kosinus genommen. h liegt gegenüber von 30°, dazu passt der Sinus." }, { wert: 5 * Math.abs(Math.sin(30)), text: DEG }], sonst: "Schau nur auf das linke Dreieck mit dem rechten Winkel. h liegt gegenüber von 30°.", hilfen: ["Links ist ein Dreieck mit rechtem Winkel. b = 5 cm ist die Hypotenuse, h liegt gegenüber von 30°.", "h = 5 · sin 30°.", "5 · 0,5 = 2,5."] },
{ frage: "Wie groß ist die Fläche A?", einheit: "cm²", wert: 10, ok: `A = ½ · 8 · 2,5 = 10 cm². Zwei solche Dreiecke sind zusammen ein Parallelogramm mit 8 · 2,5 = 20 cm². In einem Schritt geht es so: ${FORMEL} Der Winkel muss zwischen den beiden Seiten liegen.`, dann: () => bewegung($("f1"), 2300, t => flaecheBild("2,5 cm", weich(t, 400, 1500)), 92),
  fehler: [{ wert: 20, text: "8 · 2,5 = 20 ist das ganze Parallelogramm. Das Dreieck ist nur halb so groß." }, { wert: 6.25, text: "Du hast 5 · 2,5 : 2 gerechnet. h steht senkrecht auf a, also nimm die 8 cm." }, { wert: 40, text: "Du hast 8 · 5 gerechnet. Die Seite b ist schräg. Nimm die Höhe h." }], sonst: "Dreiecksfläche: Grundseite mal Höhe, geteilt durch 2.", hilfen: ["Fläche = Grundseite · Höhe : 2. Die Grundseite ist a = 8 cm, die Höhe ist h = 2,5 cm.", "8 · 2,5 : 2.", "20 : 2 = 10."] });

/* ---------- Üben ---------- */
let richtig = 0, nr = 0, fig = null; const PLAN = ["sSeite", "kSeite", "kWinkel"]; // die ersten zwei geführt, die dritte rückwärts: aus drei Seiten der Winkel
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
    if (art === "flaeche") { const m = [(P.a[0] + P.b[0] + P.c[0]) / 3, (P.a[1] + P.b[1] + P.c[1]) / 3], v = einheit(P[x], m); $("s7").append(schrift([m[0] + v[0] * 26, m[1] + v[1] * 26], fertig ? `A ≈ ${t}` : "A = ?")); }
  };
  const erg = zahl(q.l), eh = { sSeite: " cm", kSeite: " cm", flaeche: " cm²" }[art] || "°";
  mal(erg + eh, true); const knapp = zuEng($("s7")); mal("?"); if ((knapp || zuEng($("s7"))) && versuch < 40) return ueben(versuch + 1); // auch mit dem Ergebnis muss alles Platz haben
  nr++; fig = q; $("ueb-neu").classList.remove("haupt");
  const gegeben = { sSeite: `Gegeben: ${y} = ${cm(s[y])}, ${Y} = ${grad(w[y])}, ${X} = ${grad(w[x])}. Gesucht: ${x}.`, sWinkel: `Gegeben: ${x} = ${cm(s[x])}, ${y} = ${cm(s[y])}, ${Y} = ${grad(w[y])}. Gesucht: ${X}.`, kSeite: `Gegeben: ${y} = ${cm(s[y])}, ${z} = ${cm(s[z])}, ${X} = ${grad(w[x])}. Gesucht: ${x}.`,
    kWinkel: `Gegeben: a = ${cm(s.a)}, b = ${cm(s.b)}, c = ${cm(s.c)}. Gesucht: ${X}, gegenüber von ${x}.`, flaeche: `Gegeben: ${y} = ${cm(s[y])}, ${z} = ${cm(s[z])}, ${X} = ${grad(w[x])}. Gesucht: die Fläche A.` }[art];
  $("ueb-gegeben").textContent = (art === "kWinkel" && nr === 3 ? "Rückwärts: Diesmal kennst du alle Seiten und suchst einen Winkel. " : "") + gegeben; $("s7").setAttribute("aria-label", "Ein Dreieck. " + gegeben);
  const ende = letzte => (versuche, stufe) => {
    if (stufe >= letzte) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  };
  const z2 = n => zahl(Math.floor(n * 100) / 100) + "…", p = s[y] ** 2 + s[z] ** 2, k = 2 * s[y] * s[z], kor = rund(k * cos(w[x]), 1), qx = s[x] ** 2;
  const T = {
    sSeite: { satz: "S", frage: `Wie lang ist ${x}? Runde auf eine Stelle nach dem Komma.`, einheit: "cm", ok: `${x} = ${s[y]} · sin ${grad(w[x])} : sin ${grad(w[y])} ≈ ${erg} cm.`, fehler: () => irrSeiteSin(s[y], w[x], w[y], x, y), warum: `${y} und ${Y} sind beide bekannt: ein ganzes Paar.`,
      hilfen: [`${y} und ${Y} sind ein ganzes Paar: Sinussatz. ${x} : sin ${X} = ${y} : sin ${Y}.`, `${x} = ${s[y]} · sin ${grad(w[x])} : sin ${grad(w[y])}.`, `Der Rechner zeigt ${z2(q.g)}, gerundet ${erg}.`], sonst: `Bilde die Paare: ${x} mit ${X} und ${y} mit ${Y}.` },
    sWinkel: { satz: "S", frage: `Wie groß ist ${X}? Runde auf ganze Grad.`, einheit: "°", ok: `sin ${X} = ${s[x]} · sin ${grad(w[y])} : ${s[y]} und ${X} ≈ ${erg}°. ${x} ist kürzer als ${y}, also ist ${X} kleiner als ${Y}. Die Anzeige stimmt.`, fehler: () => irrWinkelSin(s[x], s[y], w[y], x, y),
      hilfen: [`${y} und ${Y} sind ein ganzes Paar: Sinussatz. sin ${X} : ${x} = sin ${Y} : ${y}.`, `sin ${X} = ${s[x]} · sin ${grad(w[y])} : ${s[y]} ≈ ${zahl(rund(sin(w[x]), 3))}.`, `Mit sin⁻¹ zeigt der Rechner ${z2(q.g)}, gerundet ${erg}.`], sonst: `${y} und ${Y} sind ein ganzes Paar. Schreib beide Brüche mit dem Sinus oben.` },
    kSeite: { satz: "K", frage: `Wie lang ist ${x}? Runde auf eine Stelle nach dem Komma.`, einheit: "cm", ok: `${x}² = ${p} − ${k} · cos ${grad(w[x])} ≈ ${zahl(rund(qx, 1))} und ${x} ≈ ${erg} cm.`, fehler: () => irrSeiteCos(s[y], s[z], w[x], x), warum: `Gegenüber von ${X} liegt die gesuchte Seite. Es gibt kein ganzes Paar.`,
      hilfen: [`${X} liegt zwischen ${y} und ${z}: Kosinussatz. ${x}² = ${y}² + ${z}² − 2 · ${y} · ${z} · cos ${X}.`, `${x}² = ${p} − ${k} · cos ${grad(w[x])}. Rechne zuerst ${k} · cos ${grad(w[x])} ≈ ${zahl(kor)}. Also ${x}² ≈ ${zahl(rund(qx, 1))}.`, `Zieh die Wurzel: ${z2(q.g)}, gerundet ${erg}.`], sonst: `Setz ein: ${x}² = ${s[y]}² + ${s[z]}² − 2 · ${s[y]} · ${s[z]} · cos ${grad(w[x])}. Mal kommt vor Minus.` },
    kWinkel: { satz: "K", frage: `Wie groß ist ${X}? Runde auf ganze Grad.`, einheit: "°", ok: `cos ${X} = (${s[y]}² + ${s[z]}² − ${s[x]}²) : (2 · ${s[y]} · ${s[z]}) = ${zahl(p - qx)} : ${k} und ${X} ≈ ${erg}°.`, fehler: () => irrWinkelCos(s[x], s[y], s[z], X),
      hilfen: [`Links steht die Seite gegenüber von ${X}, also ${x}: ${s[x]}² = ${s[y]}² + ${s[z]}² − 2 · ${s[y]} · ${s[z]} · cos ${X}.`, `${zahl(qx)} = ${p} − ${k} · cos ${X}. Zieh ${p} ab und teile durch −${k}: cos ${X} = ${zahl(p - qx)} : ${k}.`, `Mit cos⁻¹ zeigt der Rechner ${z2(q.g)}, gerundet ${erg}.`], sonst: `Gegenüber von ${X} liegt ${x} = ${cm(s[x])}. Diese Seite steht im Kosinussatz links.` },
    flaeche: { frage: "Wie groß ist die Fläche? Runde auf eine Stelle nach dem Komma.", einheit: "cm²", ok: `A = ½ · ${s[y]} · ${s[z]} · sin ${grad(w[x])} ≈ ${erg} cm².`, fehler: () => sauber([{ wert: s[y] * s[z] * sin(w[x]), text: "Das ist das ganze Parallelogramm. Für das Dreieck nimmst du die Hälfte." }, { wert: s[y] * s[z] / 2, text: `${s[y]} · ${s[z]} : 2 passt nur beim rechten Winkel. Hier fehlt noch mal sin ${grad(w[x])}.` }, { wert: Math.abs(s[y] * s[z] * cos(w[x]) / 2), text: "Du hast den Kosinus genommen. In der Flächenformel steht der Sinus." }, { wert: Math.abs(s[y] * s[z] * Math.sin(w[x]) / 2), text: DEG }], q.g, .06),
      hilfen: [`${X} liegt zwischen ${y} und ${z}. Also ist die Fläche A = ½ · ${y} · ${z} · sin ${X}.`, `A = ½ · ${s[y]} · ${s[z]} · sin ${grad(w[x])}.`, `Der Rechner zeigt ${z2(q.g)}, gerundet ${erg}.`], sonst: "Zwei Seiten und der Winkel dazwischen: ½ mal Seite mal Seite mal Sinus vom Winkel." }
  }[art];
  const rechnen = schritt => aufgabe($("a-ueben"), { frage: schritt + T.frage, einheit: T.einheit, offen: true, ...genau(q.g, q.st), ok: T.ok, hilfen: T.hilfen, fehler: T.fehler(), sonst: n => Math.abs(n - q.g) <= (q.st ? .25 : 1.6) ? "Fast. Schau noch einmal auf das Runden. Runde erst ganz am Ende." : T.sonst, dann: (v, u) => { mal(erg + eh, true); ende(3)(v, u); } });
  if (!gefuehrt) return rechnen("");
  const satz = k => k === T.satz, nein = art === "sSeite" ? `Schau gegenüber von ${y}. Ist der Winkel dort bekannt?` : `Schau gegenüber von ${X}. Ist die Seite dort bekannt?`;
  waehle($("a-ueben"), { frage: "Schritt 1 von 2: Welcher Satz passt?", klasse: "zweier", antworten: [["Sinussatz", satz("S"), satz("S") ? "" : nein], ["Kosinussatz", satz("K"), satz("K") ? "" : nein]],
    dann: () => { $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${T.warum} ${gegeben}`; rechnen("Schritt 2 von 2: "); $("a-ueben").querySelector("input").focus({ preventScroll: true }); } });
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(() => ueben());
window.pruefLoesung = () => fig.l; // für tools/pruefen.mjs

/* ---------- Erwisch ihn ---------- */
/* Von oben: Haus unten, zwei Pfosten, ein kleiner Teich dazwischen. Gemessen wird von einem Punkt an der Hauswand. Der Professor steht neben seinem Plan. */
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
erwisch([["a² = 6² + 7² − 2 · 6 · 7 · cos 40°", "Diese Zeile stimmt. Er hat richtig in den Kosinussatz eingesetzt."], ["a² = 85 − 84 · cos 40°", "Diese Zeile stimmt: 36 + 49 = 85 und 2 · 6 · 7 = 84."], ["a² = 1 · cos 40°", null], ["a² ≈ 0,77", "Diese Zahl ist auch falsch. Der Fehler passiert aber schon vorher."], ["a ≈ 0,9 m", "Diese Zahl ist auch falsch. Der Fehler passiert aber schon vorher."]],
  { tipp: "Was rechnet man zuerst, mal oder minus?", ok: "Er hat zuerst 85 − 84 gerechnet. Mal kommt aber vor Minus. Der Kosinus gehört nur zur 84." });
const DE = loes({ b: 6, c: 7 }, { a: 40 }); leine("e2", "?", false);
aufgabe($("a-erwisch"), { frage: "Wie lang muss die Wäscheleine sein? Runde auf eine Stelle nach dem Komma.", ...genau(DE.s.a, 1), dann: () => fliegt("e2", () => leine("e2", "4,5 m", false), "4,5 m", '[data-s="a"]', { von: [600, 390] }),
  ok: "84 · cos 40° ≈ 64,3 und 85 − 64,3 = 20,7. √20,7 ≈ 4,5 m.", fehler: [{ wert: .9, tol: .03, text: "Das ist der Fehler vom Professor. Der Kosinus gehört nur zur 84. Rechne zuerst 84 · cos 40°." }, ...irrSeiteCos(6, 7, 40)],
  sonst: "Rechne zuerst 84 · cos 40°. Zieh das Ergebnis von 85 ab. Dann die Wurzel.", hilfen: ["a² = 85 − 84 · cos 40°. Rechne zuerst das Mal: 84 · cos 40° ≈ 64,3.", "85 − 64,3 = 20,7. Das ist a².", "√20,7 = 4,54…, gerundet 4,5."] });

/* ---------- Ende ---------- */
const maulFrage = t => maul.aufgabe($("x1"), t);
maulFrage("a = ?");
async function szeneHeil() {
  const bl = $("blase-ende"), svg = $("x1"), nr = ++filmLauf, alt = () => nr !== filmLauf; $("ende-merke").hidden = false;
  svg.setAttribute("aria-label", "Der neue Stab ist 7 Dezimeter lang und reicht von Spitze zu Spitze. Er hält das Maul offen. Professor Daumen putzt dem Nilpferd die Zähne, das Entchen schaut zu."); svg.closest(".rahmen").classList.add("klebt");
  if (!ruhig) { await warte(1900); if (alt()) return; const t0 = performance.now(); await new Promise(g => (function s(t) { const v = Math.min(Math.max(t - t0, 0), 4400); maul.heil(svg, v, profAn); v < 4400 && !alt() ? requestAnimationFrame(s) : g(); })(t0)); if (alt()) return; }
  maul.heil(svg, 4400, profAn); if (!profAn) return; bl.textContent = "„Heute geht das Maul 7 dm weit auf. Wie bestellt.“"; bl.hidden = false;
  const rahmen = svg.closest(".rahmen"); if (ruhig || rahmen.querySelector(".ecke")) return; const e = document.createElement("div"); e.className = "ecke"; e.innerHTML = `<button type="button" class="rund" aria-label="Noch mal ansehen" title="Noch mal ansehen">${symbol("arrow-clockwise")}</button>`; e.firstChild.onclick = () => { bl.hidden = true; maulFrage("a = 7 dm"); szeneHeil(); }; rahmen.append(e);
}
zweiSchritte("a-ende", { frage: "Die gesuchte Länge heißt a. Rechne zuerst a² aus.", einheit: "dm²", wert: 49, ok: "a² = 3² + 5² − 2 · 3 · 5 · cos 120° = 34 − 30 · (−0,5) = 34 + 15 = 49.",
  fehler: [{ wert: 34, text: "So hat der Professor gerechnet: 3² + 5² ohne Korrektur. Im Maul sind aber 120°." }, { wert: 19, text: "cos 120° ist negativ: −0,5. Minus eine negative Zahl wird plus. Die Korrektur kommt also dazu." }, { wert: -2, text: "Du hast zuerst 34 − 30 gerechnet. Der Kosinus gehört nur zur 30." }, { wert: 41.5, text: "Hast du die 2 vergessen? Die Korrektur ist 2 · 3 · 5 · cos 120°." }, { wert: 64, text: "Das ist (3 + 5)². Der Kosinussatz beginnt mit 3² + 5²." }],
  sonst: "Setz in den Kosinussatz ein: b = 3, c = 5, α = 120°. Rechne zuerst 2 · 3 · 5 · cos 120°.", hilfen: ["Zwei Seiten und der Winkel dazwischen: Kosinussatz. a² = 3² + 5² − 2 · 3 · 5 · cos 120°.", "3² + 5² = 34. Und 30 · cos 120° = 30 · (−0,5) = −15.", "34 − (−15) = 34 + 15 = 49."] },
{ frage: "Wie lang muss der Stab sein?", einheit: "dm", wert: 7, ok: "√49 = 7. Von Spitze zu Spitze sind es 7 dm. Der Stab vom Professor war 5,8 dm lang, also mehr als 1 dm zu kurz.", dann: () => { maulFrage("a = 7 dm"); szeneHeil(); },
  fehler: [{ wert: 49, text: "49 ist a². Für die Länge a fehlt noch die Wurzel." }, { wert: 24.5, text: "Du hast halbiert. Gesucht ist die Zahl, die mal sich selbst 49 ergibt." }], sonst: "Welche Zahl ergibt mal sich selbst 49?", hilfen: ["a² = 49. Du suchst die Zahl, die mal sich selbst 49 ergibt.", "Zieh die Wurzel: a = √49.", "7 · 7 = 49. Also 7."] });

/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-hoehe", { seite: "links" });
nachAntwort("a-tunnel-b", { gesicht: "erschrocken", satz: "„Mit Pythagoras wären es 17 km gewesen. Ich hätte bis hinter C gebohrt.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„An 0,9 m passt eine Socke. Ich habe zwei.“" });
starten();

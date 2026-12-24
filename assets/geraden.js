"use strict";
/* Lektion Geraden: Hebebühne und Koordinatensystem. Gerüst in kurs.js, Grundformen in figuren.js, Professor in professor.js.
   Farben durchgehend: Startwert t orange, Steigung m lila, Gerade blau, Tarif B grün. */
const OR = "var(--klein)", LI = "var(--z)", BL = "var(--gross)", GR = "var(--gut)";
const gross = (p, t, kl = "", anker = "middle", px = 38) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };

/* ---------- Koordinatensystem ----------
   xm, ym: Ende der Achsen, dy: Wert je Kästchen nach oben, ly: Abstand der Zahlen an der y-Achse, zy: Höhe eines Kästchens.
   geraden: [{ m, t, farbe, name, strich, anteil }], anteil: 0 bis 1, so weit ist sie schon gezeichnet, punkte: [[x, y, Farbe, Text]], ringe: ebenso, drei: { x, dx, m, t, tx, ty } = Steigungsdreieck,
   yu: unteres Ende der y-Achse, wenn es negative Werte gibt,
   marke: [x, y] mit Hilfslinien zu den Achsen, weg: dasselbe mit Pfeilen, vor/nach: eigene Zeichnung hinter/vor den Linien. */
function koord(svg, o) {
  const { xm = 6, ym = 10, yu = 0, dy = 1, ly = dy, zy = 50, xn = "x-Achse", yn = "y-Achse", geraden = [], punkte: ps = [], ringe = [], drei, marke } = o;
  const X0 = 92, T = 74, zx = (720 - X0 - 62) / xm, Y0 = T + ym / dy * zy, H = Y0 + (yu ? 40 - yu / dy * zy : 92), P = (a, b) => [X0 + a * zx, Y0 - b / dy * zy];
  svg.setAttribute("viewBox", `0 0 720 ${H}`); svg.replaceChildren(); svg._k = { X0, Y0, zx, zy, dy, xm, ym };
  const add = e => svg.append(e);
  for (let i = 0; i <= xm; i++) add(linie(P(i, yu), P(i, ym), { stroke: "var(--linie)", "stroke-width": 2 }));
  for (let j = yu; j <= ym; j += dy) add(linie(P(0, j), P(xm, j), { stroke: "var(--linie)", "stroke-width": 2 }));
  if (o.halb) { const f = { stroke: "var(--linie)", "stroke-width": 1.5, opacity: .8 }; for (let i = .5; i < xm; i++) add(linie(P(i, 0), P(i, ym), f)); for (let j = .5; j < ym; j++) add(linie(P(0, j), P(xm, j), f)); }
  o.vor?.(add, P);
  const a = { stroke: "var(--text)", "stroke-width": 4 };
  add(linie(P(0, 0), [P(xm, 0)[0] + 34, Y0], a)); add(linie(P(0, yu), [X0, T - 26], a));
  add(el("path", { d: `M${P(xm, 0)[0] + 46} ${Y0}l-18 -10v20zM${X0} ${T - 38}l-10 18h20z`, fill: "var(--text)" }));
  for (let i = 0; i <= xm; i++) add(schrift([P(i, 0)[0], Y0 + 28], i));
  for (let j = ly; j <= ym; j += ly) add(schrift([X0 - 24, P(0, j)[1] + 2], j, "", "end"));
  for (let j = -ly; j >= yu; j -= ly) add(schrift([X0 - 24, P(0, j)[1] + 2], zahl(j), "", "end"));
  add(schrift([X0 + 26, 24], yn, "", "start")); add(schrift([712, yu ? Y0 - 30 : Y0 + 70], yu ? "x" : xn, "", "end"));
  for (const g of geraden) {
    const yb = ym + .3 * dy, xe = xm + .25, bis = (g.m > 0 ? Math.min(xe, (yb - g.t) / g.m) : g.m < 0 ? Math.min(xe, ((yu && yu - .3 * dy) - g.t) / g.m) : xe) * (g.anteil ?? 1);
    add(linie(P(0, g.t), P(bis, g.m * bis + g.t), { stroke: g.farbe || BL, "stroke-width": 6, ...(g.strich ? { "stroke-dasharray": "4 15" , "stroke-width": 9 } : {}) }));
    if (g.name) { const [q, dxx, dyy] = g.name.slice(1), e = P(q, g.m * q + g.t), s = gross([e[0] + dxx, e[1] + dyy], g.name[0], "", "middle", 34); s.style.fill = g.farbe || BL; add(s); }
  }
  if (drei) {
    const { x, dx, m, t, tx, ty, hoch = 1 } = drei, y = m * x + t, A = P(x, y), B = P(x + dx, y), C = P(x + dx, y + m * dx * hoch), s = { "stroke-width": 7 };
    add(linie(A, B, { ...s, stroke: "var(--text)" })); add(linie(B, C, { ...s, stroke: LI }));
    if (tx) add(tx.length > 2 ? schrift([A[0] + 16, A[1] + 28], tx, "", "start") : schrift([(A[0] + B[0]) / 2, A[1] + (m < 0 ? -26 : 28)], tx)); if (ty) add(schrift([B[0] + 14, (B[1] + C[1]) / 2], ty, "t-z", "start"));
  }
  for (const [z, weg] of [[o.weg, true], [marke, false]]) if (z) {
    const [x, y] = z, f = weg ? OR : LI, s = { stroke: f, "stroke-width": 5, "stroke-dasharray": "3 11" };
    add(linie(P(0, 0), P(x, 0), weg ? { ...s, "stroke-dasharray": "none" } : { "stroke-width": 0 })); add(linie(P(x, 0), P(x, y), weg ? { ...s, "stroke-dasharray": "none" } : s));
    if (!weg) add(linie(P(0, y), P(x, y), s)); add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 13, fill: f }));
    if (weg) add(schrift([P(x, y)[0] + 22, P(x, y)[1] - 24], `(${x}|${y})`, "t-klein", "start"));
  }
  for (const [x, y, f] of ringe) add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 17, fill: "none", stroke: f || OR, "stroke-width": 6 }));
  for (const [x, y, f, t] of ps) { add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 10, fill: f || BL })); if (t) { const e = schrift([P(x, y)[0] + 20, P(x, y)[1] + 24], t, "", "start"); e.style.fill = f || BL; add(e); } }
  o.nach?.(add, P);
}
/* Preisschild: [[links, rechts, Farbklasse], …], die letzte Zeile ist die Frage */
function schild(svg, titel, zeilen) {
  svg.setAttribute("viewBox", `0 0 720 ${100 + zeilen.length * 66}`); svg.replaceChildren(); const add = e => svg.append(e), H = 100 + zeilen.length * 66;
  add(el("rect", { x: 60, y: 12, width: 600, height: H - 24, rx: 16, fill: "var(--papier)", stroke: "var(--leise)", "stroke-width": 4 }));
  add(gross([360, 52], titel, "", "middle", 40)); add(linie([84, 84], [636, 84], { stroke: "var(--linie)", "stroke-width": 3 }));
  zeilen.forEach(([l, r, k], i) => { const y = 122 + i * 66; if (i === zeilen.length - 1) add(linie([84, y - 33], [636, y - 33], { stroke: "var(--text)", "stroke-width": 3 })); add(gross([92, y], l, k, "start")); add(gross([628, y], r, k, "end")); });
}
function tabelle(svg, { kopf, xs, ys, plus }) {
  const L = 205, w = (704 - L) / xs.length; svg.setAttribute("viewBox", "0 0 720 250"); svg.replaceChildren(); const add = e => svg.append(e);
  for (const [i, y] of [[0, 12], [1, 86]]) {
    add(el("rect", { x: 10, y, width: 694, height: 74, fill: i ? "none" : "var(--tipp)", stroke: "var(--leise)", "stroke-width": 3 })); add(schrift([24, y + 38], kopf[i], "", "start"));
    [xs, ys][i].forEach((v, j) => { add(linie([L + j * w, y], [L + j * w, y + 74], { stroke: "var(--leise)", "stroke-width": 3 })); add(gross([L + (j + .5) * w, y + 38], v, i && !j ? "t-klein" : i ? "t-gross" : "")); });
  }
  if (plus) for (let j = 0; j < xs.length - 1; j++) { const a = L + (j + .5) * w, b = a + w; add(el("path", { d: `M${a + 10} 168Q${(a + b) / 2} 204 ${b - 12} 172m-14 -4l14 4l-6 14`, fill: "none", stroke: LI, "stroke-width": 4 })); add(schrift([(a + b) / 2, 220], plus, "t-z")); }
}

/* ---------- Punkt antippen und prüfen ----------
   schritte: [{ frage, soll: [x, y], fehler: [[x, y, Text]], sonst, hilfen, ok, bild }]; bild = zusätzliche Zeichnung ab diesem Schritt */
function tippen(ziel, svg, basis, schritte) {
  let n = 0, cur = null, stufe = 0, versuche = 0, zu = false;
  const zeichne = extra => koord(svg, { ...basis, ...schritte[n]?.bild, marke: cur, ...extra });
  ziel.innerHTML = `<div class="aufgabe"><p></p><div class="knoepfe"><button type="button" class="haupt">${symbol("check")} Prüfen</button><button type="button" class="hilfe">${symbol("lightbulb")} <span>Hilf mir</span></button></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), pr = box.querySelector(".haupt");
  const zeig = (t, art) => { aus.className = "antwort " + art; aus.innerHTML = t; inSicht(aus); }, hilfe = () => schritte[n].hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, schritte[n].hilfen.length); if (stufe === schritte[n].hilfen.length) h.hidden = true; else h.lastChild.textContent = "Noch ein Schritt"; };
  const start = () => { box.querySelector("p").innerHTML = schritte[n].frage; stufe = versuche = 0; h.hidden = false; h.lastChild.textContent = "Hilf mir"; zeichne(); };
  h.onclick = () => { mehr(); zeig(hilfe(), "hinweis"); };
  svg.classList.add("tippbar"); svg.tabIndex = 0;
  const setz = (x, y) => { const k = svg._k; cur = [Math.max(0, Math.min(k.xm, x)), Math.max(0, Math.min(k.ym, y))]; zeichne(); };
  svg.addEventListener("click", e => { if (zu) return; const r = svg.getBoundingClientRect(), s = 720 / r.width, k = svg._k; setz(Math.round(((e.clientX - r.left) * s - k.X0) / k.zx), k.dy * Math.round((k.Y0 - (e.clientY - r.top) * s) / k.zy)); });
  svg.addEventListener("keydown", e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (zu) return; if (e.key === "Enter") return pr.click(); if (!d) return; e.preventDefault(); setz((cur?.[0] ?? 0) + d[0], (cur?.[1] ?? 0) + d[1] * svg._k.dy); });
  pr.onclick = () => {
    if (!cur) return zeig("<p>Tipp zuerst im Bild auf eine Stelle, an der sich zwei Linien kreuzen.</p>", "hinweis");
    const s = schritte[n], [x, y] = cur;
    if (x === s.soll[0] && y === s.soll[1]) {
      cur = null; n++;
      if (n < schritte.length) { start(); return zeig(`<p><strong>Richtig.</strong> ${s.ok}</p>`, "ok"); }
      zu = true; box.classList.add("geloest"); pr.parentNode.hidden = true; svg.classList.remove("tippbar"); svg.removeAttribute("tabindex"); koord(svg, { ...basis, ...s.nachher });
      zeig(`<p><strong>Richtig.</strong> ${s.ok}</p>`, "ok"); geloest(ziel, aus); s.dann?.(); return;
    }
    versuche++; const f = s.fehler.find(q => q[0] === x && q[1] === y); let t = `<p>${f ? f[2] : typeof s.sonst === "function" ? s.sonst(x, y) : s.sonst}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Wir gehen es zusammen durch:</strong></p>" + hilfe(); }
    zeig(t, "hinweis");
  };
  start();
}

/* ---------- Die Hebebühne ----------
   hoch: 0 = unten, 1 = oben. brille: "baum" | "kopf". nurA: Tarif B weglassen. wahl: "A" | "B" ist gedrückt. anzeige: [Text, Farbe]. muenzen: [[x, y], …] */
const UNTEN = 392, OBEN = 238;
function hebebuehne(svg, { hoch = 0, brille = "baum", nurA = false, wahl = "", anzeige = ["", "#9df29d"], muenzen = [], kipp = 0, wackel = 0, wie = "steht" }) {
  svg.setAttribute("viewBox", "0 0 720 540"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e), y = UNTEN + (OBEN - UNTEN) * hoch, B = 430, mx = 272 + wackel;
  add(el("rect", { width: 720, height: 540, fill: "#cdeafc" })); add(el("path", { d: "M0 424Q200 412 420 424T720 420V540H0Z", fill: "#8cc36c" }));
  add(el("rect", { x: 78, y: 370, width: 24, height: 62, fill: "#7a4b2a" })); add(el("path", { d: "M4 384L90 246L176 384ZM22 296L90 160L158 296ZM40 206L90 64L140 206Z", fill: "#2f7d46" }));
  add(linie([112, 156], [204, 140], { stroke: "#7a4b2a", "stroke-width": 7 })); add(el("path", { d: "M176 145l12 -20M190 142l16 12", stroke: "#2f7d46", "stroke-width": 7, "stroke-linecap": "round" }));
  const glas = g => { g.innerHTML = '<g fill="#cfe8ff" fill-opacity=".7" stroke="#222" stroke-width="3.5"><circle cx="-10" cy="0" r="9"/><circle cx="11" cy="0" r="9"/><path d="M-1 0h3M20 -2l8 -8" fill="none"/></g>'; return g; };
  if (brille === "baum") add(glas(el("g", { transform: "translate(188 153) rotate(12)" })));
  // Schere: drei Kreuze übereinander
  const h = (B - 14 - y) / 3, b = Math.sqrt(Math.max(0, 128 * 128 - h * h)) / 2 * .95;
  for (let i = 0; i < 3; i++) { const u = B - 14 - i * h; for (const s of [1, -1]) add(linie([272 + wackel * (i / 3) - s * b, u], [272 + wackel * ((i + 1) / 3) + s * b, u - h], { stroke: s > 0 ? "#e08a00" : "#b86f00", "stroke-width": 9 })); }
  add(el("rect", { x: 196, y: B - 14, width: 152, height: 20, rx: 5, fill: "#5d6470" })); for (const x of [220, 324]) add(el("circle", { cx: x, cy: B + 8, r: 11, fill: "#24221f" }));
  add(el("rect", { x: mx - 76, y: y - 6, width: 152, height: 13, rx: 3, fill: "#e08a00" }));
  const p = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${mx + 6} ${y - 6}) rotate(${kipp}) scale(.8)` })); p.innerHTML = profBild(wie);
  if (brille !== "kopf") p.querySelector('g[fill="#cfe8ff88"]').remove();
  add(el("path", { d: `M${mx - 72} ${y - 6}v-46h144v46M${mx} ${y - 6}v-46M${mx - 72} ${y - 30}h144`, fill: "none", stroke: "#b86f00", "stroke-width": 6, "stroke-linejoin": "round" }));
  // Automat
  add(el("rect", { x: 412, y: 104, width: 300, height: 336, rx: 14, fill: "#3d4a63" }));
  const tafel = (yy, zeilen, an) => { add(el("rect", { x: 424, y: yy, width: 276, height: 116, rx: 8, fill: an ? "#ffe9a8" : "#fff", stroke: an ? "#e08a00" : "#fff", "stroke-width": 6 })); zeilen.forEach((t, i) => { const e = gross([436, yy + 23 + i * 35], t, i === 1 ? "t-klein" : i ? "t-z" : "", "start", i ? 32 : 30); e.style.strokeWidth = 0; add(e); }); };
  tafel(116, ["Tarif A", "Startbetrag 10 €", "jede Minute 2 €"], wahl === "A"); if (!nurA) tafel(242, ["Tarif B", "Startbetrag 0 €", "jede Minute 4 €"], wahl === "B");
  const dy = nurA ? 262 : 368, dh = nurA ? 100 : 60; add(el("rect", { x: 424, y: dy, width: 276, height: dh, rx: 6, fill: "#10151c" }));
  const zz = anzeige[0].split("\n"); zz.forEach((t, i) => { const e = gross([562, dy + dh / 2 + 2 + (i - (zz.length - 1) / 2) * 44], t, "", "middle", 36); e.style.cssText += `;fill:${anzeige[1]};stroke:none`; add(e); });
  add(el("rect", { x: 540, y: nurA ? 390 : 431, width: 44, height: 7, rx: 3, fill: "#10151c" }));
  for (const [x, yy] of muenzen) add(el("circle", { cx: x, cy: yy, r: 11, fill: "#ffd23f", stroke: "#8a6a00", "stroke-width": 3 }));
}
const HELL = "#9df29d", ROT = "#ff9a8a";
const verlauf = (ms, f, alt) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const sanft = u => u * u * (3 - 2 * u);
/* ---------- Die Hebebühne (Film) ----------
   Gezeichnet in Bögen von 390 Punkten Breite. Türme maßstäblich, 8 Punkte je Euro: A = 10 € und 2 € je Minute, B = 4 € je Minute.
   Er vergleicht nur 2 € mit 4 €. Nie zu lesen: 16 € und die 5 Minuten, bei denen beide gleich viel kosten. */
const tarifefilm = (() => {
  const RAND = "#3b2c21", LILA = "#8a1660", D = "#24221f", BLAU = "#1259a8", ROT = "#c22a22";
  const gruppe = (attr, ...t) => { const g = el("g", attr); g.append(...t); return g; }, flaeche = (d, fill, a = {}) => el("path", { d, fill, ...a }), zug = (d, st = RAND, w = 2, a = {}) => el("path", { d, fill: "none", stroke: st, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round", ...a });
  const kasten = (x, y, b, h, fill, a = {}) => el("rect", { x, y, width: b, height: h, fill, ...a }), schrift2 = (x, y, t, gr = 16, f = D) => { const e = el("text", { x, y, "text-anchor": "middle", "dominant-baseline": "central" }, t); e.style.cssText = `font-size:${gr}px;font-weight:700;fill:${f};stroke:none`; return e; };
  const striche = (farbe, w, ...d) => gruppe({}, ...d.map(p => zug(p, farbe, w)));
  { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, G = "#8f8779", br = d => s(d, "#8f8779", 2.6), a = x => `<ellipse cx="${x}" cy="-116.5" rx="4.3" ry="5" fill="#fff" stroke="${R}" stroke-width="1.1"/>`; Object.assign(PROFFIGUR.GESICHT, { augenhoch: a(-9.8) + a(3.8) + `<circle cx="-9.6" cy="-119.4" r="2"/><circle cx="4" cy="-119.4" r="2"/>` + br("M-13.6-124.6q3-2 6-.8M.6-125.2q4-2.4 7.2.4") + s("M-6-98H1.6", R, 1.7), gruebelt: a(-10.2, -3.8, .4) + a(4.6, -3.8, .4) + s("M-17-122.6l9.4-1.4M.2-128.6q5.4-4.4 10.6-.4", G, 3) + s("M-8-97.4q3.4-2.6 6-.6t6-2.4", R, 2) }); }
function professor({ x, y, gr = 160, haltung = "steht", gesicht, greift, greift2, spiegel = false, dreh = 0, um = [0, 0], mehr = {} }) {
  const m = gr / 160, o = { ...(typeof haltung === "string" ? PROFFIGUR.HALTUNG[haltung] : haltung), ...mehr }; if (gesicht) o.gesicht = gesicht;
  const arm = (ziel, sx) => { const r = dreh * Math.PI / 180, px = (ziel[0] - x) / m * (spiegel ? -1 : 1) - um[0], py = (ziel[1] - y) / m - um[1], qx = px * Math.cos(r) + py * Math.sin(r) + um[0], qy = -px * Math.sin(r) + py * Math.cos(r) + um[1], dx = qx - sx, dy = qy + 86, w = Math.atan2(-dx, dy) * 180 / Math.PI; return [w - 6, w + 6, Math.hypot(dx, dy) / 43.8]; };
  if (greift) o.arm = arm(greift, -10); if (greift2) o.arm2 = arm(greift2, 12);
  const g = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m}) rotate(${dreh} ${um[0]} ${um[1]})`, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.innerHTML = profBild(o); return g;
}
const HEMD = ["#2f9c57", "#e8730c", "#3f8fd2", "#b04a9c", "#d6402b", "#2a9a9a"], HAAR = ["#6d431a", "#2b211b", "#c98a2c", "#8b3a1c"];
function mensch({ x, y, gr = 100, nr = 0, helfer = false, zeigt = false, spiegel = false, mund = "froh", haelt = false, arm }) {
  const m = gr / (helfer ? 112 : 102), k = el("g", { transform: `translate(${x} ${y}) scale(${spiegel ? -m : m} ${m})`, "stroke-linecap": "round", "stroke-linejoin": "round", stroke: RAND, "stroke-width": Math.max(1.6, .55 / m) });
  k.append(zug("M-7 0V-34M7 0V-34", helfer ? "#37312e" : "#2f4870", 9), flaeche("M-14-36Q-14-68 0-70Q14-68 14-36Z", helfer ? "#f3f1ec" : HEMD[nr % 6]));
  if (helfer) k.append(flaeche("M-14-36Q-14-66-5-69L-3-36ZM14-36Q14-66 5-69L3-36Z", "#ff7a1a"));
  k.append(zug(`M-11-60L${arm || (haelt ? "-2-46L34-54" : "-24-42")}M11-60L${zeigt ? "36-84" : haelt ? "36-62" : "24-42"}`, "#f2c6a0", 7), el("circle", { cy: -84, r: 15, fill: "#f2c6a0" }));
  k.append(helfer ? flaeche("M-15-88Q-14-108 0-108Q14-108 15-88H24Q25-83 18-83H-15Z", "#d6402b") : flaeche("M-15-86Q-14-103 0-102Q14-103 15-86Q0-95-15-86Z", HAAR[(nr * 7 + 1) % 4]));
  for (const p of [-5, 5]) k.append(el("circle", { cx: p + (zeigt ? 2 : 0), cy: -82, r: 1.7, fill: "#1d1a19", stroke: "none" })); k.append(zug({ froh: "M-5-75.5Q0-72 5-75.5", ernst: "M-4-75H5", traurig: "M-5-74Q0-77.5 5-74", offen: "M-1-75.5a2.4 2.6 0 1 0 3 0z" }[mund], RAND, 1.6));
  return k;
}
function kind({ blick = [0, 0], spiegel = false, ...o }) {
  const m = (o.gr || 100) / 102, g = gruppe({ transform: `translate(${o.x} ${o.y}) scale(${spiegel ? -m : m} ${m})` });
  for (const p of [-5.6, 5.6]) g.append(el("circle", { cx: p + (o.zeigt ? 1 : 0), cy: -83, r: 4.3, fill: "#fff", stroke: RAND, "stroke-width": 1 }), el("circle", { cx: p + (o.zeigt ? 1 : 0) + blick[0] * 2.4, cy: -83 + blick[1] * 2.4, r: 2, fill: "#1d1a19" }));
  g.append(...[-7, 7].map(p => zug(`M${p}-2H${p - 6}`, "#37312e", 7)));
  return gruppe({}, mensch({ ...o, spiegel }), g);
}
const FARBEN = ["#e2453b"];
const ballon = (x, y, r = 15, f = 0, farbe) => gruppe({}, flaeche(`M${x} ${y + r * .92}l${-r * .2} ${r * .28}h${r * .4}z`, farbe || FARBEN[f % 6], { stroke: RAND, "stroke-width": Math.min(1.6, r * .11) }), el("ellipse", { cx: x, cy: y, rx: r * .9, ry: r, fill: farbe || FARBEN[f % 6], stroke: RAND, "stroke-width": Math.min(1.8, r * .12) }), el("circle", { cx: x - r * .3, cy: y - r * .35, r: r * .2, fill: "#fff", "fill-opacity": .7 }));
const vogel = (x, y, m = 1, kopf = false) => gruppe({ transform: `translate(${x} ${y}) scale(${m} ${kopf ? -m : m})` }, zug("M-2 0v-5M3 0v-5", "#7a4b2a", 1.8), flaeche("M-14-12Q-10-23 1-21Q10-20 12-10L20-12L13-5Q2 0-8-5Q-13-8-14-12Z", "#3f8fd2", { stroke: RAND, "stroke-width": 1.8 }), flaeche("M-14-14L-21-11L-13-9Z", "#f7a600", { stroke: RAND, "stroke-width": 1.2 }), el("circle", { cx: -8, cy: -15, r: 1.7, fill: "#1d1a19" }));
  function denkblase({ x, y, b, h, kopf, op = 1 }, ...t) { const g = gruppe({ opacity: op }); gedankenblase(e => g.append(gruppe({ transform: "scale(.5)" }, e)), { x: 2 * x, y: 2 * y, b: 2 * b, h: 2 * h, kopf: kopf.map(v => 2 * v) }); g.append(...t); return g; }
  const mix = (a, b, u) => a + (b - a) * u, blass = (op, ...t) => gruppe({ opacity: op }, ...t);
  function buehne(svg) { svg.setAttribute("viewBox", "0 0 720 552"); const g = gruppe({ transform: `scale(${720 / 390})` }); svg.replaceChildren(g); return e => (g.append(e), e); }
  Object.assign(PROFFIGUR.GESICHT, (() => { const R = PROFFIGUR.PF.rand, s = PROFFIGUR.strich, a = x => `<ellipse cx="${x}" cy="-116" rx="6.8" ry="8.6" fill="#fff" stroke="${R}" stroke-width="1.2"/><circle cx="${x + .3}" cy="-110.4" r="2.6" fill="#1d1a19"/>`;
    return { gefroren: a(-10.4) + a(4.6) + s("M-17-128.6q4-3.6 9-1.6M1.4-129.8q5-3.2 10 .8", "#8f8779", 2.6) + `<path d="M-11.4-101.4Q-2-97.6 10-103.8Q8.6-90.6-1.6-90.6Q-10-91-11.4-101.4Z" fill="#fff" stroke="${R}" stroke-width="1.4"/>` + s("M-10-96.4Q-1.6-93.6 8.6-97.4M-6.4-99.8V-92.4M-1.6-99.4V-90.8M3.6-100.6V-91.4", R, .9) + `<path d="M-19-122q-3.6 5.6 0 7q3.8-1.4 0-7z" fill="#a9dcf5" stroke="#3f8fd2" stroke-width="1"/>` }; })());
  const EU = 8, FA = "#e8730c", FB = "#2a8a52", BODEN = 238;
  const wiese = () => gruppe({}, kasten(0, 0, 390, 300, "#cdeafc"), kasten(0, BODEN - 6, 390, 80, "#8cc36c"));
  const brille = (x, y, w = 12) => gruppe({ transform: `translate(${x} ${y}) rotate(${w})` }, ...[-7, 7].map(p => el("circle", { cx: p, cy: 0, r: 6, fill: "#cfe8ff", stroke: D, "stroke-width": 2.4 })), zug("M-1 0h2M13-1l5-6", D, 2.4));
  const er = ({ mit = false, ...o }) => { const g = professor(o); g.classList.add("prof-figur"); if (!mit) g.querySelectorAll('g[fill="#cfe8ff88"]').forEach(e => e.remove()); return g; };
  /* Ast vom Rand herein. rechts: der Baum steht rechts */
  const ast = (x, y, rechts) => gruppe({ transform: `translate(${x} ${y}) scale(${rechts ? -1 : 1} 1)` }, zug("M-90 14Q-40 8 0 0M-34 6l12 12M-14 3l10-10", "#7a4b2a", 6), ...[[-88, 4, 34], [-62, -10, 26], [-44, 4, 18], [-76, 26, 24]].map(([p, q, r]) => el("circle", { cx: p, cy: q, r, fill: "#2f7d46" })));
  const preis = (x, y, T, start, minute, f, an) => gruppe({ transform: `translate(${x} ${y})` }, zug("M58 92V130", "#5d6470", 6), kasten(0, 0, 116, 94, "#fff", { rx: 7, stroke: f, "stroke-width": 4 }), kasten(0, 0, 116, 27, f, { rx: 5 }), schrift2(58, 14.5, "Tarif " + T, 18, "#fff"), schrift2(58, 45, "Start " + start, 18), an ? kasten(6, 58, 104, 29, "#ffe45c", { rx: 5 }) : "", schrift2(58, 73, "Minute " + minute, 18, an ? LILA : D));
  /* Hebebühne, x = Mitte, y = Standfläche */
  const heber = (x, y, T, f) => { const g = gruppe({}), u = BODEN - 10, h = (u - y) / 3, b = Math.sqrt(Math.max(0, 62 * 62 - h * h)) / 2; for (let i = 0; i < 3; i++) for (const s of [1, -1]) g.append(linie([x - s * b, u - i * h], [x + s * b, u - (i + 1) * h], { stroke: s > 0 ? "#e08a00" : "#b86f00", "stroke-width": 5 })); g.append(kasten(x - 38, u - 3, 76, 13, "#5d6470", { rx: 3 }), ...[-26, 26].map(p => el("circle", { cx: x + p, cy: u + 11, r: 6, fill: D })), kasten(x - 38, y - 3, 76, 7, "#e08a00", { rx: 2 }), el("circle", { cx: x, cy: u + 1, r: 11, fill: f, stroke: "#fff", "stroke-width": 2 }), schrift2(x, u + 1.5, T, 15, "#fff")); return g; };
  const gelaender = (x, y) => zug(`M${x - 36} ${y}v-24h72v24M${x} ${y}v-24`, "#b86f00", 3.4);
  /* Turm aus Beträgen. n: so viele Minuten, der letzte Block fällt gerade (Nachkommateil). start: 0 bis 1 */
  const turm = (x, { t, m, n, start = 1, f, b = 54 }) => { const g = gruppe({}, kasten(x - b / 2 - 5, BODEN - 4, b + 10, 6, "#5d6470", { rx: 2 })); let y = BODEN - 4; const block = (w, u, stark) => { if (u <= 0) return; const h = w * EU, v = (1 - u * u) * -60; y -= h; g.append(gruppe({ opacity: Math.min(1, u * 3), transform: `translate(0 ${v})` }, kasten(x - b / 2, y, b, h - 1, stark ? f : "#fff", { rx: 2, stroke: f, "stroke-width": 2 }), schrift2(x, y + h / 2, w + " €", stark ? 21 : 14, stark ? "#fff" : D))); }; if (t) block(t, start, 1); for (let i = 0; i < Math.ceil(n); i++) block(m, Math.min(1, n - i), 0); return g; };
  const zeit = (x, y, n, frage) => gruppe({}, el("circle", { cx: x, cy: y, r: 21, fill: "#fff", stroke: D, "stroke-width": 3 }), kasten(x - 4, y - 29, 8, 7, D, { rx: 2 }), frage ? schrift2(x, y + 1, "?", 30, LILA) : zug(`M${x} ${y}L${x + 14 * Math.sin(n * Math.PI / 3)} ${y - 14 * Math.cos(n * Math.PI / 3)}`, ROT, 3.4), frage ? "" : el("circle", { cx: x, cy: y, r: 3, fill: ROT }));
  const minuten = (n, x = 195, y = 66) => schrift2(x, y, n + (n === 1 ? " Minute" : " Minuten"), 17);
  const AX = 52, BX = 338, TA = 134, TB = 256, AST = 28, hoch = u => mix(206, 118, u);
  const paar = (add, { ya, yb, a, b, geholt = 0, sack = 1, clock, prof = {}, kind1 = {} }) => { add(wiese()); add(ast(38, 30)); add(ast(352, 26, true)); if (!geholt) { add(brille(46, 38)); add(ballon(346, 60, 13, 0)); }
    add(heber(AX, ya, "A", FA)); add(er({ x: AX, y: ya - 3, gr: 82, spiegel: true, mit: !!geholt, ...prof })); add(gelaender(AX, ya)); if (sack) { add(geldsack(AX + 24, ya - 12, .8)); } add(heber(BX, yb, "B", FB)); add(kind({ x: BX, y: yb - 3, gr: 68, nr: 0, blick: [-.6, -.4], ...kind1 })); if (geholt) add(ballon(BX - 20, yb - 82, 13, 0)), add(zug(`M${BX - 20} ${yb - 69}L${BX - 16} ${yb - 32}`, D, 1.4)); add(gelaender(BX, yb)); if (sack) add(geldsack(BX - 24, yb - 12, .8)); if (a) add(turm(TA, { t: 10, m: 2, f: FA, ...a })); if (b) add(turm(TB, { t: 0, m: 4, f: FB, ...b })); if (clock !== undefined) add(zeit(195, 34, clock)); };
  const geldsack = (x, y, u = 1) => gruppe({ transform: `translate(${x} ${y}) scale(${u})` }, flaeche("M-14-18Q-32 14-18 18H18Q32 14 14-18Q0-12-14-18Z", "#d9a860", { stroke: RAND, "stroke-width": 2 }), zug("M-13-19Q0-13 13-19", RAND, 4), schrift2(0, 3, "12 €", 17));
  const nest = (x, y, u = 1) => blass(Math.min(1, u * 2), flaeche(`M${x - 17} ${y - 6}Q${x} ${y + 14} ${x + 17} ${y - 6}Q${x} ${y + 1} ${x - 17} ${y - 6}Z`, "#a8743c", { stroke: "#5e3413", "stroke-width": 1.6 }), zug(`M${x - 19} ${y - 4}l9 4M${x + 19} ${y - 5}l-10 6M${x - 8} ${y + 5}l12-5M${x + 9} ${y + 4}l-9-6`, "#5e3413", 1.6));
  return {
    frage(svg, t) { // Die Brille hängt im Baum. Welcher Tarif kostet weniger?
      const add = buehne(svg), op = weich(t, 600, 250); add(wiese()); add(ast(306, 26, true)); add(brille(300, 38)); add(preis(136, 108, "A", "10 €", "2 €", FA)); add(preis(264, 108, "B", "0 €", "4 €", FB)); add(er({ x: 62, y: 248, gr: 138, spiegel: true, gesicht: "augenhoch" })); if (op) add(denkblase({ x: 4, y: 8, b: 206, h: 84, kopf: [70, 108], op }, brille(40, 50), schrift2(84, 37, "A", 31, FA), schrift2(118, 38, "oder", 17), schrift2(152, 37, "B", 31, FB), schrift2(118, 65, "billiger?", 21, LILA)));
    },
    waehlt(svg, t) { // Er schaut nur auf den Preis je Minute
      const add = buehne(svg), an = t > 250, op = weich(t, 500, 220); add(wiese()); add(ast(306, 26, true)); add(brille(300, 38)); add(preis(136, 108, "A", "10 €", "2 €", FA, an)); add(preis(264, 108, "B", "0 €", "4 €", FB, an)); add(er({ x: 62, y: 248, gr: 138, spiegel: true, gesicht: "stolz", greift: [138, 182] })); if (op) add(denkblase({ x: 22, y: 8, b: 170, h: 78, kopf: [70, 108], op }, schrift2(66, 47, "2 €", 30, LILA), schrift2(107, 47, "<", 28), schrift2(149, 47, "4 €", 30, LILA)));
    },
    start(svg, t) { // Bei A sind sofort 10 € fällig, noch bevor er fährt
      const add = buehne(svg), u = Math.min(1, Math.max(0, (t - 500) / 330)), da = t > 830, z = da && t < 1250 ? Math.sin(t / 18) * 3 : 0; paar(add, { ya: 206 + z * .6, yb: 206, a: { n: 0, start: u }, b: { n: 0 }, clock: 0, prof: { gesicht: da ? "erschrocken" : "stolz" }, kind1: da ? { blick: [-1, .1] } : {} }); add(minuten(0)); if (da && t < 1350) add(striche(D, 3, `M${TA - 36} 234l-11-5`, `M${TA + 36} 234l11-5`, `M${TA - 33} 146l-10-7`, `M${TA + 33} 146l10-7`));
    },
    fahrt(svg, t) { // Jede Minute kommt bei beiden etwas dazu
      const add = buehne(svg), n = Math.min(3, t / 900), z = Math.floor(n) + Math.max(0, (n % 1 - .6) / .4), y = hoch(weich(t, 100, 2200)); paar(add, { ya: y, yb: y, a: { n: z }, b: { n: z }, geholt: t > 2350, clock: n, prof: t > 2350 ? { gesicht: "stolz" } : { greift: [mix(66, 56, weich(t, 1200, 800)), y - 62 - 14 * weich(t, 1200, 800)] } }); add(minuten(Math.floor(n)));
    },
    zahlen(svg, t) { // Beide zahlen 12 €. Das Kind fährt hinunter, er bleibt oben
      const add = buehne(svg), u = weich(t, 150, 550), runter = weich(t, 950, 900), y = hoch(1), zu = t > 850; paar(add, { ya: y, yb: mix(y, 206, runter), a: { n: 3 }, b: { n: 3 }, geholt: 1, sack: 0, prof: { gesicht: t > 1300 ? "erschrocken" : "stolz" }, kind1: { zeigt: runter > .1, blick: [-.9, runter > .2 ? -.6 : 0] } }); add(minuten(3, 195, 14));
      for (const [x0, x1, y1, ok] of [[AX + 24, TA, 74, 0], [BX - 24, TB, 106, 1]]) { add(geldsack(mix(x0, x1, u), mix(y - 12, y1, u) - 20 * Math.sin(u * Math.PI), mix(.8, .92, u))); } if (zu) { add(kasten(TA - 44, 96 - 70, 88, 25, ROT, { rx: 6 })); add(schrift2(TA, 39.5, "zu wenig", 18, "#fff")); add(kasten(TB - 32, 58, 64, 25, FB, { rx: 6 })); add(schrift2(TB, 71.5, "reicht", 18, "#fff")); }
    },
    nisten(svg, t) { // Er sitzt fest. Ein Vogel baut in seinem Haar ein Nest
      const add = buehne(svg), g = weich(t, 150, 750), da = t > 900, n = weich(t, 950, 500), k = Math.sin(t / 900) * 6; add(kasten(0, 0, 390, 300, "#cdeafc")); for (const [x, y, m] of [[330, 60, 1], [40, 150, .8], [350, 190, .7]]) add(flaeche("M-30 10q-14-10 4-18q12-18 28-6q16-12 28 4q18 2 12 20z", "#fff", { transform: `translate(${x + k} ${y}) scale(${m})` })); add(ast(50, 34)); add(gruppe({ transform: `translate(${195 - AX * 2.3} ${-6}) scale(2.3)` }, heber(AX, 100, "A", FA), er({ x: AX, y: 97, gr: 66, spiegel: true, mit: true, gesicht: da ? "gefroren" : "verlegen" }), gelaender(AX, 100))); const kx = 200, ky = 72; if (n) add(nest(kx, ky, n)); add(vogel(mix(360, kx + 2, g), mix(20, ky + 1, g) - 18 * Math.sin(g * Math.PI), 1.25)); if (g < 1) add(zug(`M${mix(360, kx + 2, g) - 28} ${mix(20, ky + 1, g) - 18 * Math.sin(g * Math.PI) - 13}l-14 6`, "#7a4b2a", 2.4));
    },
    schluss(svg, t = 9e3) { // Nach 3 Minuten ist A teurer. Ab wann ist A billiger?
      const add = buehne(svg), op = weich(t, 350, 250), y = hoch(1); add(wiese()); add(heber(AX, y, "A", FA)); add(er({ x: AX, y: y - 3, gr: 82, spiegel: true, mit: true, gesicht: "gruebelt" })); add(gelaender(AX, y)); add(nest(AX + 3, y - 80)); add(vogel(AX + 4, y - 79, .8)); add(turm(TA + 6, { t: 10, m: 2, n: 3, f: FA })); add(turm(TB - 40, { t: 0, m: 4, n: 3, f: FB })); for (const [x, T, f] of [[TA + 6, "A", FA], [TB - 40, "B", FB]]) { const h = T === "A" ? 128 : 96; add(schrift2(x, BODEN - 4 - h - 16, T, 24, f)); } add(schrift2(178, 26, "nach 3 Minuten", 18));
      if (op) add(blass(op, kasten(258, 52, 124, 150, "#fff", { rx: 10, stroke: LILA, "stroke-width": 3 }), schrift2(320, 74, "A billiger", 20, FA), schrift2(320, 97, "ab", 18), zeit(320, 139, 0, true), schrift2(320, 182, "Minuten", 19)));
    }
  };
})();
async function szeneBuehne(ziel, blase, fertig = () => {}) {
  const nr = ++filmLauf, alt = () => nr !== filmLauf; blase.hidden = true;
  ziel.innerHTML = '<svg role="img" aria-label="Die Brille von Professor Daumen hängt im Baum. Er vergleicht Tarif A und Tarif B und schaut nur auf den Preis je Minute: 2 Euro sind weniger als 4 Euro. Er nimmt A, ein Kind nimmt B. Bei A fallen sofort 10 Euro an, dann kommen jede Minute 2 Euro dazu. Bei B sind es jede Minute 4 Euro. Nach 3 Minuten zahlen beide 12 Euro. Bei B reicht das, das Kind fährt hinunter. Bei A ist es zu wenig, der Professor bleibt oben, und ein Vogel baut ein Nest in seinem Haar. Die Frage bleibt offen, ab wann A billiger ist."></svg>'; const svg = ziel.firstChild;
  if (ruhig) { tarifefilm.schluss(svg); return fertig(); }
  const lauf = (ms, f) => new Promise(g => { const t0 = performance.now(); (function s(t) { const v = Math.min(Math.max(t - t0, 0), ms); f(v); v < ms && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
  for (const [ms, bild] of [[3400, "frage"], [2100, "waehlt"], [1700, "start"], [2900, "fahrt"], [2300, "zahlen"], [2200, "nisten"], [2200, "schluss"]]) { await lauf(ms, t => tarifefilm[bild](svg, t)); if (alt()) return; }
  fertig();
}

/* ---------- 1 Die Hebebühne ---------- */
const L1 = p => hebebuehne($("l1"), { hoch: 1, brille: "kopf", nurA: true, wahl: "A", anzeige: ["3 Minuten:\n" + p, HELL] });
L1("? €"); beimZeigen["buehne-1"] = einmal(filmBuehne($("buehne-1"), szeneBuehne));
aufgabe($("a-film"), { frage: "Was kosten 3 Minuten mit Tarif A?", einheit: "€", wert: 16, dann: () => L1("16 €"),
  ok: "10 + 3 · 2 = 16. Der Punkt · heißt „mal“. Der Startbetrag gehört dazu. Darum sind 12 € zu wenig.",
  fehler: [{ wert: 6, text: "6 € hat auch der Professor gerechnet. Aber da fehlt etwas: der Startbetrag." }, { wert: 36, text: "Du hast den Startbetrag dreimal bezahlt. Man zahlt ihn nur einmal." }, { wert: 12, text: "So viel kostet 1 Minute: 10 € Startbetrag und 2 €. Er war aber 3 Minuten oben." }, { wert: 15, text: "Du hast alle Zahlen zusammengezählt. Die 2 € zahlt er aber in jeder Minute." }, { wert: 32, text: "Du hast 10 € für jede Minute gerechnet. Den Startbetrag von 10 € zahlt er nur einmal, danach 2 € für jede Minute." }],
  sonst: "Wie hoch ist der Startbetrag? Was zahlt er für die 3 Minuten?", hilfen: ["Den Startbetrag zahlt er einmal: 10 €.", "3 Minuten kosten 3 · 2 = 6 €.", "Zusammen: 10 + 6 = 16."] });

const TAB = (s, plus) => tabelle($("b2"), { kopf: ["Minuten", "Preis in €"], xs: [0, 1, 2, 3], ys: [s, 12, 14, 16], plus });
TAB("?"); aufgabe($("a-start"), { frage: "Der Professor ist gerade eingestiegen. Es sind 0 Minuten vorbei. Wie viel muss er schon zahlen?", einheit: "€", wert: 10, dann: () => TAB(10, "+ 2"),
  ok: "Mit 10 € geht es los. Das ist der Startbetrag. Danach kommen in jeder Minute 2 € dazu.",
  fehler: [{ wert: 0, text: "0 Minuten sind vorbei. Aber den Startbetrag zahlt er sofort." }, { wert: 2, text: "2 € kostet jede Minute. Es ist aber noch keine Minute vorbei." }, { wert: 12, text: "12 € sind es erst nach 1 Minute." }],
  sonst: "Was zahlt er schon beim Einsteigen?", hilfen: ["Schau auf die Tabelle: Jede Minute kommen 2 € dazu.", "Geh von 12 € eine Minute zurück, also 2 € weniger.", "12 − 2 = 10. So hoch ist der Startbetrag."] });

tippen($("a-p1"), $("p1"), { xm: 6, ym: 6, zy: 78, weg: [4, 3] }, [{ frage: "Tipp im Bild auf den Punkt (2|5). Drück dann auf „Prüfen“.", soll: [2, 5],
  fehler: [[5, 2, "Das ist (5|2). Du hast die beiden Zahlen vertauscht. Die erste Zahl geht nach rechts, die zweite nach oben."], [4, 3, "Das ist der Punkt aus dem Beispiel. Gesucht ist (2|5)."]],
  sonst: (x, y) => `Du hast (${x}|${y}) angetippt. Die erste Zahl geht nach rechts, die zweite nach oben.`,
  hilfen: ["Beginne unten links bei 0. Geh auf der x-Achse 2 nach rechts.", "Geh von dort 5 nach oben. Tipp dort hin."], ok: "2 nach rechts, 5 nach oben.", nachher: { weg: [2, 5] } }]);

const HB = { xm: 5, ym: 20, dy: 2, zy: 48, xn: "Minuten", yn: "Preis in €" }, vier = [[0, 10, OR], [1, 12], [2, 14], [3, 16]];
tippen($("a-p2"), $("p2"), { ...HB, punkte: vier }, [{ frage: "Wo liegt der nächste Punkt, der für 4 Minuten? Tipp dort hin. Drück dann auf „Prüfen“.", soll: [4, 18],
  fehler: [[4, 16, "16 € kosten schon 3 Minuten. Eine Minute mehr kostet auch mehr."], [4, 8, "Du hast den Startbetrag vergessen: 4 · 2 = 8, aber es geht bei 10 € los."], [4, 20, "Ein Kästchen nach oben sind hier schon 2 €. Lies an der y-Achse ab."]],
  sonst: (x, y) => x !== 4 ? `Dein Punkt steht über ${x} ${x === 1 ? "Minute" : "Minuten"}. Gesucht sind 4 Minuten. Die Minuten stehen unten.` : `Dein Punkt heißt: 4 Minuten kosten ${y} €. 3 Minuten kosten 16 €. Wie viel kommt dazu?`,
  hilfen: ["Geh unten auf der Achse bis zur 4.", "3 Minuten kosten 16 €. Jede Minute kommen 2 € dazu.", "16 + 2 = 18. Geh von der 4 nach oben, bis links 18 steht."], ok: "4 Minuten kosten 18 €. Verbindest du die Punkte, entsteht eine Linie ohne Knick, weil in jeder Minute gleich viel dazukommt. Diese Linie heißt <strong>Gerade</strong>.",
  nachher: { punkte: [...vier, [4, 18]] }, dann: () => bewegung($("p2"), 4300, t => { // Die Linie läuft durch alle Punkte, dann bekommt sie ihren Namen
    const u = weich(t, 400, 2300), name = P => schrift([P(2.75, 0)[0], P(0, 13.4)[1]], "Gerade", "t-gross", "start");
    koord($("p2"), { ...HB, geraden: u ? [{ m: 2, t: 10, anteil: u }] : [], punkte: [...vier, [4, 18], ...(5.25 * u >= 5 ? [[5, 20]] : [])], nach: (add, P) => { const e = name(P); add(e); nameFliegt(e, t, 2800, [560, 360], [$("p2").querySelector(`line[stroke="${BL}"]`)].filter(Boolean)); } });
  }, 60) }]);

/* ---------- 2 m und t ---------- */
const ZIEL = { m: 2, t: 3 };
const regler = () => {
  const t = +$("rt").value, m = +$("rm").value, a = t === ZIEL.t, b = m === ZIEL.m, aus = $("regler-text");
  koord($("g1"), { xm: 5, ym: 10, xn: "Stunden", yn: "Preis in €", geraden: [{ ...ZIEL, farbe: "var(--text)", strich: true }, { m, t }], ringe: [[0, t]] });
  $("rt-wert").textContent = t + " €"; $("rm-wert").textContent = m + " €"; $("rt").setAttribute("aria-valuetext", t + " Euro"); $("rm").setAttribute("aria-valuetext", m + " Euro");
  aus.classList.toggle("gut", a && b);
  aus.textContent = a && b ? "Passt! Der Startbetrag schiebt die Gerade nach oben oder unten. Je mehr Euro pro Stunde dazukommen, desto steiler ist sie." : a ? "Der Anfang links passt schon. Jetzt fehlt noch der andere Regler." : b ? "Deine Gerade ist schon so steil wie die gepunktete. Jetzt fehlt noch der andere Regler." : "Noch liegen die Geraden nicht aufeinander.";
  if (a && b) fertigMit($("mt-1"));
};
$("rt").oninput = $("rm").oninput = regler; regler();
const KL = { xm: 5, ym: 10, xn: "Stunden", yn: "Preis in €", geraden: [{ m: 3, t: 1 }] }, KD = { x: 1, dx: 1, m: 3, t: 1, tx: "1 Stunde" };
const steig = ty => koord($("g2"), { ...KL, drei: { ...KD, ty }, punkte: [[1, 4], [2, 7]] });
steig("? €"); aufgabe($("a-steig"), { frage: "Du kletterst 1 Stunde länger. Wie viel Euro kommen dazu?", einheit: "€", wert: 3, dann: () => bewegung($("g2"), 4000, t => { // von 4 € auf 7 €, Kästchen für Kästchen, dann der Name
    const u = weich(t, 400, 1900); koord($("g2"), { ...KL, drei: { ...KD, hoch: u, ty: Math.floor(3 * u + .001) + " €" }, punkte: [[1, 4], [2, 7]], nach: (add, P) => { const e = schrift([P(2, 0)[0] + 14, P(0, 4.75)[1]], "Steigung", "t-z", "start"); add(e); nameFliegt(e, t, 2500, [560, 420], [$("g2").querySelector(`line[stroke="${LI}"]`)]); } });
  }, 92),
  ok: "Von 4 € auf 7 € sind es 3 €. So viel kommt in jeder Stunde dazu. Das ist die <strong>Steigung</strong>. Je mehr dazukommt, desto steiler ist die Gerade.",
  fehler: [{ wert: 7, text: "7 € kosten 2 Stunden insgesamt. Gefragt ist nur, wie viel dazukommt." }, { wert: 4, text: "4 € kostet 1 Stunde insgesamt, mit Startbetrag. Gefragt ist nur, wie viel in der nächsten Stunde dazukommt." }, { wert: 1, text: "Bei 1 € beginnt die Gerade. Gefragt ist die lila Strecke: Wie lang ist sie?" }, { wert: 1 / 3, tol: .04, text: "Du hast das Dreieck andersherum gelesen. Gefragt ist, wie weit es nach oben geht." }],
  sonst: "Wie viele Kästchen geht die lila Strecke nach oben?", hilfen: ["Such 1 Stunde: Dort steht die Gerade bei 4 €.", "Such 2 Stunden: Dort steht die Gerade bei 7 €.", "7 − 4 = 3."] });
koord($("g3a"), { ...KL, xn: "x: Stunden", yn: "y: Preis in €", drei: { ...KD, ty: "3 €" }, ringe: [[0, 1]], nach: (add, P) => add(schrift([P(0, 1)[0] + 28, P(0, 1)[1] + 22], "1 €", "t-klein", "start")) });
koord($("g3"), { ...KL, xn: "x: Stunden", yn: "y: Preis in €", drei: { ...KD, tx: "1", ty: "m = 3" }, ringe: [[0, 1]], nach: (add, P) => add(schrift([P(0, 1)[0] + 28, P(0, 1)[1] + 22], "t = 1", "t-klein", "start")) });
koord($("g4"), { xm: 5, ym: 10, geraden: [{ m: 2, t: 4 }], punkte: [[0, 4], [1, 6], [2, 8], [3, 10]] });
auswahl($("a-lesen"), { frage: "Welche Gleichung gehört zu dieser Geraden?", antworten: [
  ["y = 4x + 2", false, "Hier sind m und t vertauscht. Die Zahl vor dem x sagt, wie viel es nach oben geht. Die Zahl hinten sagt, wo die Gerade beginnt."],
  ["y = 2x", false, "Hier fehlt der Startwert. Bei x = 0 ist die Gerade nicht bei 0. Wo trifft sie die y-Achse?"],
  ["y = 2x + 4", true, "Die Gerade trifft die y-Achse bei 4, also t = 4. Und 1 nach rechts geht es 2 nach oben, also m = 2."],
  ["y = x + 4", false, "Der Startwert 4 stimmt. Aber geh 1 nach rechts: Wie viele Kästchen geht es dann nach oben?"]] });

/* ---------- 3 Rechnen ---------- */
const BOOT = z => [["Startbetrag", "5 €", "t-klein"], ["jede Stunde", "3 €", "t-z"], z];
schild($("s1"), "Tretboot", BOOT(["x Stunden", "y €", "t-gross"]));
auswahl($("a-text"), { frage: "x ist die Anzahl der Stunden, y ist der Preis in €. Welche Gleichung passt zum Tretboot?", antworten: [
  ["y = 5x + 3", false, "Dann würde jede Stunde 5 € kosten. Schau, welcher Preis jede Stunde dazukommt."],
  ["y = 3x", false, "Hier fehlt der Startbetrag von 5 €."],
  ["y = 3x + 5", true, "3 € kommen in jeder Stunde dazu, also 3 mal x. Dazu einmal 5 € Startbetrag."],
  ["y = 8x", false, "Dann würdest du den Startbetrag in jeder Stunde bezahlen. Du zahlst ihn aber nur einmal."]] });
const S2 = y => schild($("s2"), "Tretboot", BOOT(["4 Stunden", y, "t-gross"])), S3 = x => schild($("s3"), "Tretboot", BOOT([x, "23 €", "t-gross"]));
$("heft-y").innerHTML = heftSchritte([["Setz 2 für x ein. 3x heißt 3 mal x.", "y = 3 · 2 + 5"], ["Rechne zuerst mal.", "y = 6 + 5"], ["Dann plus. 2 Stunden kosten 11 €.", "y = 11"]]);
S2("? €"); aufgabe($("a-y"), { frage: "Was kosten 4 Stunden?", einheit: "€", wert: 17, dann: () => S2("17 €"), ok: "y = 3 · 4 + 5 = 12 + 5 = 17.",
  fehler: [{ wert: 12, text: "12 € kosten die 4 Stunden. Der Startbetrag fehlt noch." }, { wert: 23, text: "Du hast 5 · 4 + 3 gerechnet. Jede Stunde kostet aber 3 €, der Startbetrag ist 5 €." }, { wert: 32, text: "Du hast den Startbetrag in jeder Stunde bezahlt. Du zahlst ihn nur einmal." }, { wert: 27, text: "Mal kommt vor plus. Rechne zuerst 3 · 4, dann plus 5." }],
  sonst: "Mach es wie im Beispiel, aber mit 4 statt 2.", hilfen: ["x steht für die Stunden. Setz 4 ein: y = 3 · 4 + 5.", "Zuerst mal: 3 · 4 = 12.", "12 + 5 = 17."] });
schild($("s4"), "Hebebühne, Tarif A", [["Startbetrag", "10 €", "t-klein"], ["jede Minute", "2 €", "t-z"], ["x Minuten", "24 €", "t-gross"]]);
$("heft-x").innerHTML = heftSchritte([["Schreib die Gleichung auf. y ist der Preis in €, x ist die Anzahl der Minuten.", "y = 2x + 10"], ["Der Preis ist bekannt: 24 €. Setz 24 für y ein.", "24 = 2x + 10"],
  ["Der Startbetrag ist kein Geld für Minuten. Zieh auf beiden Seiten 10 ab.", "14 = 2x"], ["Jede Minute kostet 2 €. Teile beide Seiten durch 2.", "7 = x"], ["Mach die Probe: 7 Minuten einsetzen.", "2 · 7 + 10 = 24 ✓"]]);
S3("? Stunden"); aufgabe($("a-x"), { frage: "Du hast 23 € bezahlt. Wie viele Stunden hast du bezahlt?", einheit: "Stunden", wert: 6, dann: () => S3("6 Stunden"), ok: "23 = 3x + 5. Minus 5: 18 = 3x. Geteilt durch 3: x = 6.",
  fehler: [{ wert: 23 / 3, tol: .07, text: "Du hast alles durch 3 geteilt. 5 € davon waren aber der Startbetrag. Zieh sie zuerst ab." }, { wert: 18, text: "18 € bleiben für die Stunden. Wie viele Stunden sind das, wenn jede 3 € kostet?" }, { wert: 74, text: "Du hast 3 · 23 + 5 gerechnet. 23 € ist aber schon der Preis. Gesucht sind die Stunden." }, { wert: 4, text: "Du hast 5 und 3 vertauscht. Der Startbetrag ist 5 €, jede Stunde kostet 3 €." }, { wert: 28 / 3, tol: .07, text: "Du hast 5 dazugezählt. Zieh den Startbetrag ab." }],
  sonst: "Wie viel Geld bleibt ohne den Startbetrag?", hilfen: ["23 = 3x + 5. Zieh zuerst den Startbetrag ab.", "23 − 5 = 18. Also 18 = 3x.", "18 : 3 = 6."] });

/* ---------- 4 Zeichnen ---------- */
koord($("z1"), { xm: 6, ym: 6, zy: 566 / 6, halb: true, geraden: [{ m: 2, t: 1 }], drei: { x: 0, dx: 1, m: 2, t: 1, tx: "1", ty: "2" }, ringe: [[0, 1]], punkte: [[0, 1, OR], [1, 3, BL, "(1|3)"], [2, 5, BL, "(2|5)"]] });
$("heft-z").innerHTML = heftSchritte([["Lies m und t ab: m steht vor dem x, t steht hinten.", "m = 2, t = 1"], ["Beginne mit t. Geh auf der y-Achse zur 1 und mach einen Punkt.", "(0|1)"],
  ["Jetzt kommt m. Geh vom Punkt aus 1 Einheit (2 Kästchen) nach rechts und 2 Einheiten (4 Kästchen) nach oben. Mach wieder einen Punkt.", "(1|3)"], ["Mach dasselbe noch einmal: 1 Einheit nach rechts, 2 Einheiten nach oben.", "(2|5)"], ["Leg das Lineal an und zieh die Gerade durch alle drei Punkte.", "y = 2x + 1"]]);
tippen($("a-zeichnen"), $("z2"), { xm: 6, ym: 6, zy: 566 / 6, halb: true }, [
  { frage: "Zuerst der Startwert: Tipp auf den Punkt, an dem die Gerade y = 3x + 2 die y-Achse trifft. Drück dann auf „Prüfen“.", soll: [0, 2], ok: "t = 2, also beginnt die Gerade bei (0|2).",
    fehler: [[0, 3, "3 ist die Steigung m. Den Startwert t liest du hinten in der Gleichung ab."], [2, 0, "Das ist die 2 auf der x-Achse. Die y-Achse geht nach oben."], [3, 0, "Du bist auf der x-Achse. Die y-Achse geht nach oben. Und der Startwert steht hinten in der Gleichung."]],
    sonst: "Der Startwert t steht hinten in y = 3x + 2. Such ihn auf der y-Achse.", hilfen: ["In y = 3x + 2 ist t = 2.", "Die y-Achse ist die Linie links, die nach oben geht. Tipp dort auf die 2."] },
  { frage: "Jetzt die Steigung in y = 3x + 2: Geh vom orangen Punkt aus 1 Einheit nach rechts. Tipp auf den Punkt der Geraden, der dort liegt, und drück auf „Prüfen“.", soll: [1, 5], bild: { punkte: [[0, 2, OR]], ringe: [[0, 2]] },
    ok: "1 nach rechts, 3 nach oben. Jetzt hast du zwei Punkte und kannst die Gerade ziehen. Zeichne sie auch auf Papier.",
    fehler: [[3, 3, "Du bist 3 nach rechts und 1 nach oben gegangen. Umgekehrt: 1 nach rechts, 3 nach oben."], [1, 3, "Du bist von 0 aus 3 nach oben gegangen. Beginne beim orangen Punkt."], [1, 4, "Du bist 2 nach oben gegangen. 2 ist der Startwert. Wie groß ist die Steigung m?"], [0, 5, "Du bist nur nach oben gegangen. Geh zuerst 1 nach rechts."], [1, 0, "Du bist auf der x-Achse. Beginne beim orangen Punkt."]],
    sonst: (x, y) => 3 * x + 2 === y ? "Der Punkt liegt auch auf der Geraden. Gesucht ist hier der Punkt 1 weiter rechts." : "Geh vom orangen Punkt aus 1 nach rechts. m sagt dir, wie viel es dann nach oben geht.", hilfen: ["In y = 3x + 2 ist m = 3.", "Geh vom orangen Punkt aus 1 nach rechts und 3 nach oben. Dort steht links 5."],
    nachher: { geraden: [{ m: 3, t: 2 }], drei: { x: 0, dx: 1, m: 3, t: 2, tx: "1", ty: "3" }, punkte: [[0, 2, OR], [1, 5]] } }]);

/* ---------- 5 Minus und Bruch ---------- */
const kerzen = (add, P) => { for (let i = 0; i < 5; i++) { const [x, y] = P(i, 10 - 2 * i), u = P(0, 0)[1]; add(el("rect", { x: x - 17, y, width: 34, height: u - y, fill: "#f3c96b", opacity: .55, rx: 3 })); add(el("path", { d: `M${x} ${y - 32}q12 16 0 24q-12 -8 0 -24z`, fill: "#e8730c", opacity: .55 })); } };
const kerze = ty => koord($("m1"), { xm: 6, ym: 10, zy: 52, xn: "Stunden", yn: "Höhe in cm", vor: kerzen, geraden: [{ m: -2, t: 10 }], drei: { x: 2, dx: 1, m: -2, t: 10, tx: "1", ty }, punkte: [[2, 6], [3, 4]] });
kerze("m = ?"); aufgabe($("a-minus"), { frage: "Wie groß ist die Steigung m?", einheit: "", wert: -2, tol: .01, dann: () => kerze("m = −2"),
  ok: "Jede Stunde kommen 2 cm weg, also m = −2. Am Anfang sind es 10 cm. Die Gleichung heißt y = −2x + 10.",
  fehler: [{ wert: 2, text: "Es sind 2 cm in jeder Stunde. Aber die Kerze wird kürzer. Weniger werden heißt: Vor die Zahl kommt ein Minus." }, { wert: 10, text: "10 ist der Startwert t: So hoch ist die Kerze am Anfang." }, { wert: -10, text: "10 cm brennen erst in 5 Stunden ab. m gilt für 1 Stunde." }, { wert: -.5, text: "Du hast das Dreieck andersherum gelesen. Geh 1 nach rechts: Wie weit geht es nach unten?" }, { wert: .5, text: "Du hast das Dreieck andersherum gelesen. Geh 1 nach rechts: Wie weit geht es nach unten?" }],
  sonst: "Geh 1 nach rechts. Wie viele Kästchen geht es nach unten?", hilfen: ["Nach 2 Stunden ist die Kerze 6 cm hoch, nach 3 Stunden 4 cm.", "In 1 Stunde kommen 2 cm weg.", "Es wird weniger, also kommt vor die Zahl ein Minus: m = −2."] });
const tonne = (add, P) => { for (let i = 0; i <= 8; i += 2) { const [x, y] = P(i, .5 * i + 3), u = P(0, 0)[1], o = P(0, 8)[1]; add(el("rect", { x: x - 15, y, width: 30, height: u - y, fill: "#4a9ad0", opacity: .4 })); add(el("path", { d: `M${x - 15} ${o}V${u}H${x + 15}V${o}M${x - 15} ${o}h30M${x - 15} ${P(0, 7)[1]}h30`, fill: "none", stroke: "#8a5a2b", "stroke-width": 4, opacity: .6 })); } };
const regen = o => koord($("m2"), { xm: 8, ym: 8, zy: 60, xn: "Stunden", yn: "Höhe in cm", vor: tonne, geraden: [{ m: .5, t: 3 }], punkte: [[2, 4], [4, 5]], ...o });
regen({ drei: { x: 2, dx: 2, m: .5, t: 3, tx: "2 Stunden", ty: "1 cm" } }); aufgabe($("a-bruch"), { frage: "In 2 Stunden steigt das Wasser um 1 cm. Teile das auf die 2 Stunden auf: Um wie viele cm steigt es in 1 Stunde?", einheit: "cm", wert: .5, tol: .01, dann: () => bewegung($("m2"), 2600, t => { // dieselbe Gerade, das Dreieck wird halb so breit und halb so hoch
    const u = weich(t, 500, 1700); regen({ drei: { x: 2, dx: 2 - u, m: .5, t: 3, tx: u === 0 ? "2 Stunden" : u < 1 ? "" : "1 Stunde", ty: u === 0 ? "1 cm" : u < 1 ? "" : "0,5 cm" } });
  }, 61),
  ok: `1 cm verteilt sich auf 2 Stunden: 1 : 2 = ${bruch(1, 2)}. Also <span class="nowrap">m = ${bruch(1, 2)}</span>. Du kannst jedes Steigungsdreieck nehmen: „nach oben“ geteilt durch „nach rechts“.`,
  fehler: [{ wert: 2, text: "Du hast 2 : 1 gerechnet, also andersherum. In 2 Stunden steigt es nur um 1 cm. In 1 Stunde ist es weniger als 1 cm." }, { wert: 1, text: "1 cm sind es in 2 Stunden. Wie viel ist es in 1 Stunde?" }, { wert: 3, text: "3 cm hoch steht das Wasser am Anfang. Gefragt ist, wie viel in 1 Stunde dazukommt." }, { wert: 3.5, text: "So hoch steht das Wasser nach 1 Stunde. Gefragt ist nur, wie viel dazukommt." }],
  sonst: "In 2 Stunden steigt das Wasser um 1 cm. 1 Stunde ist die Hälfte davon.", hilfen: ["Schau auf das Dreieck: In 2 Stunden steigt das Wasser um 1 cm.", "1 Stunde ist halb so lang wie 2 Stunden. Also steigt es halb so viel.", "Die Hälfte von 1 cm: 1 : 2 = 0,5."] });

/* ---------- 5b Nullstelle und nach y umstellen ---------- */
/* Mehrere Zahlenfragen an derselben Stelle. s.bild zeichnet, was dieser Schritt fragt. Nur die letzte schließt die Seite ab. */
function folge(ziel, liste, i = 0, vorher = "") {
  const s = liste[i], letzter = i === liste.length - 1; s.bild?.();
  aufgabe(ziel, { ...s, offen: !letzter, frage: `${vorher ? `<span class="schon"><strong>Richtig.</strong> ${vorher}</span>` : ""}Schritt ${i + 1} von ${liste.length}: ${s.frage}`,
    dann: (...a) => { s.dann?.(...a); if (letzter) return; folge(ziel, liste, i + 1, s.ok); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel.firstChild); } });
}
const nw = t => `<span class="nowrap">${t}</span>`, mx = m => (m === 1 ? "" : m === -1 ? "−" : zahl(m)) + "x", plus = t => t ? ` ${t > 0 ? "+" : "−"} ${zahl(Math.abs(t))}` : "";
/* Die ganze x-Achse leuchtet: Hier liegt die Nullstelle */
const xAchse = xm => (add, P) => add(el("rect", { x: P(0, 0)[0], y: P(0, 0)[1] - 13, width: P(xm, 0)[0] - P(0, 0)[0], height: 26, rx: 12, fill: LI, opacity: .3 }));
const ringText = (x, t, oben = true) => (add, P) => { const e = gross([P(x, 0)[0] + 20, P(x, 0)[1] - (oben ? 34 : -70)], t, "t-z", "start", 36); e.style.strokeWidth = "9px"; add(e); };
const kerzen3 = (add, P) => { for (let i = 0; i < 4; i++) { const [x, y] = P(i, 12 - 3 * i), u = P(0, 0)[1]; add(el("rect", { x: x - 17, y, width: 34, height: u - y, fill: "#f3c96b", opacity: .55, rx: 3 })); add(el("path", { d: `M${x} ${y - 32}q12 16 0 24q-12 -8 0 -24z`, fill: "#e8730c", opacity: .55 })); } };
const KERZE = { xm: 6, ym: 12, zy: 42, ly: 2, xn: "x: Stunden", yn: "y: Höhe in cm", vor: kerzen3 };
/* u: so weit ist die Gerade, .75 = bis 3 Stunden. name: Ring an der Nullstelle mit Schrift */
const aus = (svg, u, name = "") => koord(svg, { ...KERZE, geraden: [{ m: -3, t: 12, anteil: u }], ...(name ? { ringe: [[4, 0, LI]], nach: ringText(4, name) } : {}) });
koord($("n1"), { ...KERZE, geraden: [{ m: -3, t: 12, anteil: .75 }], nach: (add, P) => { add(gross(P(4.2, 9.5), "Ganz weg nach", "t-z", "middle", 36)); add(gross(P(4.2, 8.3), "? Stunden", "t-z", "middle", 36)); } });
aufgabe($("a-null1"), { frage: "Nach wie vielen Stunden ist die Kerze ganz abgebrannt?", einheit: "Stunden", wert: 4, dann: () => bewegung($("n1"), 2700, t => { aus($("n1"), .75 + .25 * weich(t, 200, 1100), t > 1500 ? "Nullstelle" : ""); if (t > 1500) blinkt($("n1").querySelector(`circle[stroke="${LI}"]`), t, 1600); }, 60),
  ok: `Nach 4 Stunden ist die Kerze 0 cm hoch, also ${nw("y = 0")}. Dort trifft die Gerade die x‑Achse. Diese Stelle heißt <strong>Nullstelle</strong>. Hier ist sie bei ${nw("x = 4")}.`,
  fehler: [{ wert: 12, text: "12 cm ist die Höhe am Anfang. Gefragt ist die Zeit, die Stunden stehen unten." }, { wert: 0, text: "Bei 0 Stunden ist die Kerze noch 12 cm hoch. Wann ist die Höhe 0?" }, { wert: 3, text: "Nach 3 Stunden ist sie noch 3 cm hoch." }], sonst: "Ganz abgebrannt heißt: Die Höhe ist 0. Wo trifft die Gerade die Achse unten?", hilfen: ["Ganz abgebrannt heißt: Die Höhe y ist 0.", "Geh auf der Geraden nach unten, bis sie die Achse mit den Stunden trifft.", "Dort steht 4."] });
aus($("n2"), 1, "Nullstelle");
$("heft-null").innerHTML = heftSchritte([["An der Nullstelle ist y = 0. Setz 0 für y ein.", "0 = −3x + 12"], ["Zieh auf beiden Seiten der Gleichung 12 ab.", "−12 = −3x"], ["Teile beide Seiten durch −3. Minus geteilt durch minus ergibt plus.", "4 = x"], ["Mach die Probe: 4 einsetzen, es muss 0 herauskommen.", "−3 · 4 + 12 = 0 ✓"]]);
const N2 = { xm: 7, ym: 4, yu: -10, dy: 2, zy: 60 };
koord($("n3"), { ...N2, vor: xAchse(7), ringe: [[0, -10]], nach: (add, P) => { ringText(3.2, "x = ?")(add, P); const s = gross([P(0, -10)[0] + 28, P(0, -10)[1] - 22], "t = −10", "t-klein", "start", 34); s.style.strokeWidth = "9px"; add(s); } });
aufgabe($("a-null2"), { frage: `Wo hat die Gerade ${nw("y = 2x − 10")} ihre Nullstelle?`, einheit: "", wert: 5, dann: () => bewegung($("n3"), 2400, t => koord($("n3"), { ...N2, ringe: [[0, -10], ...(t > 1500 ? [[5, 0, LI]] : [])], geraden: [{ m: 2, t: -10, anteil: weich(t, 200, 1300) }], nach: t > 1500 ? ringText(5, "x = 5", false) : null }), 60),
  ok: "0 = 2x − 10. Plus 10: 10 = 2x. Geteilt durch 2: x = 5. Bei x = 5 trifft die Gerade die x-Achse. Als Punkt: (5|0).",
  fehler: [{ wert: -10, text: "−10 ist der Startwert t: Dort trifft die Gerade die y-Achse. Gesucht ist die Stelle auf der x-Achse." }, { wert: -5, text: "In 0 = 2x − 10 rechnest du auf beiden Seiten plus 10. Dann steht links 10, nicht −10." }, { wert: 10, text: "10 = 2x stimmt. Teile noch durch 2." }, { wert: 8, text: "Du hast 2 abgezogen. 2x heißt aber 2 mal x, also teilst du." }, { wert: 20, text: "10 = 2x: Hier wird geteilt, nicht malgenommen." }, { wert: 0, text: "Null ist y, nicht x. Setz 0 für y ein und rechne x aus." }],
  sonst: "Setz 0 für y ein und rechne x aus.", hilfen: ["An der Nullstelle ist y = 0: 0 = 2x − 10.", "Rechne auf beiden Seiten plus 10: 10 = 2x.", "Teile durch 2: x = 5."] });

/* Oben die Gleichung, wie sie gegeben ist, darunter die Form y = mx + t mit Platz für m und t */
function karte(svg, gl, m = "?", t = "?", x = "") {
  const h = x ? 330 : 250; svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); const add = e => (svg.append(e), e);
  add(gross([360, 56], gl, "", "middle", 56)); add(linie([360, 96], [360, 138], { stroke: "var(--leise)", "stroke-width": 5 })); add(el("path", { d: "M346 130l14 18l14-18", fill: "none", stroke: "var(--leise)", "stroke-width": 5, "stroke-linecap": "round" })); add(gross([384, 122], "nach y umstellen", "", "start", 28));
  const e = add(gross([360, 200], "", "", "middle", 56)), teil = (s, f) => { const u = el("tspan", {}, s); if (f) u.style.fill = f; e.append(u); }, neg = String(t).startsWith("−"); e.setAttribute("xml:space", "preserve");
  teil("y = "); teil(m, LI); teil(`x ${neg ? "−" : "+"} `); teil(neg ? t.slice(1) : t, OR); if (x) add(gross([360, 284], x, "t-z", "middle", 44));
}
karte($("u1"), "3y + 6x = 12");
$("heft-um").innerHTML = heftSchritte([["Schreib die Gleichung ab. y soll am Ende allein links stehen.", "3y + 6x = 12"], ["6x muss weg. Zieh auf beiden Seiten der Gleichung 6x ab. Schreib −6x vor die 12.", "3y = −6x + 12"], ["Vor dem y steht noch 3. Teile durch 3, und zwar jedes Glied: −6x und auch 12.", "y = −2x + 4"], ["Jetzt kannst du ablesen.", "m = −2, t = 4"]]);
const U2 = "2y − 6x = 8";
folge($("a-um"), [
  { frage: "Stell nach y um. Welche Zahl steht dann vor dem x? Das ist m.", bild: () => karte($("u2"), U2), einheit: "", wert: 3, tol: .01, ok: "Plus 6x: 2y = 6x + 8. Dann durch 2: Aus 6x wird 3x, also m = 3.",
    fehler: [{ wert: 6, text: "2y = 6x + 8 stimmt. Vor dem y steht aber noch 2. Teile jedes Glied durch 2." }, { wert: -6, text: "Links stört −6x. Rechne auf beiden Seiten plus 6x. Teile dann jedes Glied durch 2." }, { wert: -3, text: "Achte auf das Vorzeichen: −6x bringst du mit plus 6x weg. Rechts steht dann +6x." }, { wert: 4, text: "4 ist schon t. Gefragt ist die Zahl vor dem x." }, { wert: 12, text: "Vor dem y steht mal 2. Das hebst du mit geteilt durch 2 auf." }, { wert: 8, text: "8 steht ohne x da. Gefragt ist die Zahl vor dem x." }], sonst: "Links stört −6x. Rechne auf beiden Seiten plus 6x. Teile dann jedes Glied durch 2.", hilfen: ["Rechne auf beiden Seiten plus 6x: 2y = 6x + 8.", "Teile jedes Glied durch 2.", "6x : 2 = 3x. Also m = 3."] },
  { frage: "Und welche Zahl steht hinten? Das ist t.", bild: () => karte($("u2"), U2, "3"), einheit: "", wert: 4, tol: .01, dann: () => karte($("u2"), U2, "3", "4"), ok: `8 : 2 = 4. Die Gleichung heißt ${nw("y = 3x + 4")}. Jetzt kannst du sie zeichnen oder die Nullstelle ausrechnen.`,
    fehler: [{ wert: 8, text: "Auch die 8 musst du durch 2 teilen, nicht nur 6x." }, { wert: 6, text: "Du hast 2 abgezogen. Teile durch 2." }, { wert: -4, text: "Die 8 stand schon rechts. Ihr Vorzeichen ändert sich nicht." }, { wert: 16, text: "Teile durch 2, nicht mal 2." }], sonst: "Was wird aus der 8, wenn du jedes Glied durch 2 teilst?", hilfen: ["2y = 6x + 8. Jedes Glied wird durch 2 geteilt, auch die 8.", "8 : 2 = 4."] }]);

/* ---------- 6 Tarife ---------- */
const TAR = { xm: 8, ym: 28, dy: 2, ly: 4, zy: 38, xn: "Minuten", yn: "Preis in €", geraden: [{ m: 2, t: 10, name: ["A", 7.6, 0, 34] }, { m: 4, t: 0, farbe: GR, name: ["B", 6.6, -36, 4] }] };
const SCHNITT = (add, P) => add(schrift([P(5.2, 0)[0], P(0, 17.4)[1]], "Schnittpunkt", "t-z", "start"));
const farbig = (svg, an) => koord($(svg), { ...TAR, nach: an ? SCHNITT : null, ...(an > 1 ? { vor: (add, P) => { const [x, y] = P(5, 28), u = P(0, 0)[1]; add(el("rect", { x: P(0, 0)[0], y, width: x - P(0, 0)[0], height: u - y, fill: GR, opacity: .13 })); add(el("rect", { x, y, width: P(8, 0)[0] - x, height: u - y, fill: BL, opacity: .13 })); },
  nach: (add, P) => { const a = schrift([P(2.5, 0)[0], P(0, 26)[1]], "B günstiger"), b = schrift([P(6.55, 0)[0], P(0, 3)[1]], "A günstiger"); a.style.fill = GR; b.style.fill = BL; add(a); add(b); SCHNITT(add, P); } } : {}), ...(an ? { ringe: [[5, 20, LI]] } : {}) });
farbig("t1", 0); farbig("t2", 1);
aufgabe($("a-gleich"), { frage: "Nach wie vielen Minuten kosten beide Tarife gleich viel?", einheit: "Minuten", wert: 5, dann: () => bewegung($("t1"), 3700, t => { // Beide Preise laufen Minute für Minute mit, bis sie gleich hoch sind
    const u = weich(t, 400, 2700), x = 5 * u, da = u === 1; koord($("t1"), { ...TAR, ...(da ? { marke: [5, 20], ringe: [[5, 20, LI]] } : { punkte: [[x, 2 * x + 10], [x, 4 * x, GR]], vor: (add, P) => add(linie(P(x, 2 * x + 10), P(x, 4 * x), { stroke: LI, "stroke-width": 5 })) }) });
    if (da) for (const e of $("t1").querySelectorAll("circle")) blinkt(e, t, 3100 - 300);
  }, 60),
  ok: "Dort schneiden sich die Geraden. Nach 5 Minuten kosten beide Tarife 20 €.",
  fehler: [{ wert: 20, text: "20 € ist der Preis an dieser Stelle. Gefragt sind die Minuten. Sie stehen unten." }, { wert: 10, text: "Bei 10 € beginnt Tarif A. Such die Stelle, an der sich beide Geraden treffen." }, { wert: 0, text: "Am Anfang kostet A schon 10 €, B noch nichts. Such die Stelle, an der sich beide Geraden treffen." }],
  sonst: "Such die Stelle, an der sich beide Geraden treffen. Geh von dort gerade nach unten.", hilfen: ["Gleich teuer heißt: Beide Geraden sind auf derselben Höhe. Das ist da, wo sie sich schneiden.", "Geh von dieser Stelle gerade nach unten zur x-Achse.", "Unten steht 5."] });
auswahl($("a-ab"), { frage: "Bei welcher Dauer ist Tarif A günstiger?", antworten: [
  ["bei jeder Dauer, denn 2 € sind weniger als 4 €", false, "So hat der Professor auch gedacht. Tarif A kostet aber schon am Anfang 10 €. Welche Gerade liegt bei 1 Minute tiefer?"],
  ["weniger als 5 Minuten", false, "Schau links vom Schnittpunkt: Welche Gerade liegt dort tiefer? Tiefer heißt: weniger Euro."],
  ["mehr als 5 Minuten", true, "Rechts vom Schnittpunkt liegt A tiefer, also ist A günstiger. Links davon ist B günstiger."],
  ["bei keiner Dauer, denn der Startbetrag ist 10 €", false, "Der Startbetrag ist hoch, aber dann kommt bei A jede Minute weniger dazu. Schau ganz rechts: Welche Gerade liegt tiefer?"]], dann: () => farbig("t2", 2) });

/* ---------- 7 Üben ---------- */
const DINGE = [["Fahrrad leihen", "jede Stunde", "Stunden"], ["Taxi", "jeder Kilometer", "Kilometer"], ["Bowling", "jede Stunde", "Stunden"], ["E-Roller", "jeder Kilometer", "Kilometer"], ["Hüpfburg", "jede Stunde", "Stunden"]];
// Die ersten drei: rückwärts rechnen, Tarife, Bruch
const PLAN = ["x", "schnitt", "bruch", "null", "um", "neg", "y", "graph", "yneg"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), zm = m => zahl(m, 2);
let richtig = 0, nr = 0, fig = null;
/* Gleiche Zahl wie die Lösung oder doppelt: weg damit */
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .06 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < .06));
function ueben(wunsch = "") { // wunsch: Aufgabenart über den Knopf „Nullstelle und Umstellen“
  const alt = fig, art = wunsch || PLAN[nr] || wuerfel([...PLAN, "graph"].filter(a => a !== alt?.art)), gefuehrt = !wunsch && nr < 3, svg = $("s7"); if (!wunsch) nr++; $("ueb-neu").classList.remove("haupt");
  let m, t, n, l, schritte, geg = "", titel = "";
  const letzte = (o, i, alle) => aufgabe($("a-ueben"), { offen: true, ...o, fehler: sauber(o.fehler, o.wert), dann: (v, stufe) => {
    o.nach?.(); fig.hilfe ||= stufe >= o.hilfen.length;
    if (i + 1 < alle.length) { fig.nr = i + 1; $("ueb-gegeben").innerHTML = `<strong>Richtig.</strong> ${o.ok}`; letzte(alle[i + 1], i + 1, alle); $("a-ueben").querySelector("input").focus({ preventScroll: true }); return; }
    if (fig.hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `Diese stand schon in der Hilfe. Probier noch eine. ${richtig} von 3 Aufgaben richtig.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} richtig. Das reicht. Wenn du magst, mach noch weiter.` : `${richtig} von 3 Aufgaben richtig.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
  if (["graph", "neg", "bruch"].includes(art)) {
    let nenner = 1;
    do { if (art === "graph") { m = zwischen(2, 3); t = zwischen(1, 5); } else if (art === "neg") { m = -zwischen(1, 3); t = zwischen(5, 9); } else { nenner = wuerfel([2, 2, 3]); m = (nenner === 2 ? wuerfel([1, 3]) : wuerfel([1, 2])) / nenner; t = zwischen(1, 4); } } while (Math.abs(m) === t || (alt && alt.m === m && alt.t === t) || t + 2 * m > 10);
    const xm = nenner === 3 ? 9 : 6, up = Math.round(m * nenner), hoch = Math.abs(up), wohin = m < 0 ? "unten" : "oben", gitter = []; for (let x = 0; x <= xm; x += nenner) { const y = Math.round(m * x + t); if (y >= 0 && y <= 10) gitter.push([x, y]); }
    const bild = o => koord(svg, { xm, ym: 10, zy: 50, geraden: [{ m, t }], punkte: gitter, ...o }), D = { x: 0, dx: nenner, m, t, tx: String(nenner) };
    bild({}); geg = "Die Gerade hat die Gleichung y = mx + t. Lies zuerst t ab, dann m."; titel = `Koordinatensystem mit einer Geraden durch die Punkte ${gitter.map(p => `(${p[0]}|${p[1]})`).join(", ")}.`;
    const mText = nenner > 1 ? `${up}/${nenner}` : zm(m);
    schritte = [{ frage: "Zuerst der Startwert: Wie groß ist t?", einheit: "", wert: t, ok: `Die Gerade trifft die y-Achse bei ${t}, also t = ${t}.`, nach: () => bild({ ringe: [[0, t]], ...(gefuehrt ? { drei: { ...D, ty: "?" } } : {}) }),
      fehler: [{ wert: m, text: "Das ist die Steigung m. t ist die Stelle, an der die Gerade die y-Achse trifft." }, { wert: Math.abs(m), text: "So viel ändert sich bei jedem Schritt. t ist die Stelle, an der die Gerade die y-Achse trifft." }, { wert: 0, text: "Bei x = 0 ist die Gerade nicht bei 0. Geh auf der y-Achse nach oben, bis du auf die Gerade triffst." }], sonst: "Wo trifft die Gerade die y-Achse?", hilfen: ["Die y-Achse ist die Linie links, die nach oben geht.", `Die Gerade trifft sie bei ${t}.`] },
    { frage: "Jetzt die Steigung: Wie groß ist m?" + (nenner === 3 ? " Du darfst einen Bruch eintippen, zum Beispiel 3/4." : ""), einheit: "", wert: m, tol: .008, ok: `${nenner} nach rechts, ${hoch} nach ${wohin}: m = ${mText}${nenner === 2 ? " = " + zm(m) : ""}. Die Gleichung heißt <span class="nowrap">y = ${nenner > 1 ? `${mText} · x` : m === -1 ? "−x" : zm(m) + "x"} + ${t}</span>.`, nach: () => bild({ ringe: [[0, t]], drei: { ...D, ty: (m < 0 ? "−" : "") + hoch } }),
      fehler: [{ wert: -m, text: m < 0 ? "Die Gerade geht nach unten. Was fehlt vor der Zahl?" : "Die Gerade geht nach oben. Dann steht vor m kein Minus." }, { wert: t, text: "Das ist der Startwert t. m sagt, wie viel es bei 1 nach rechts nach oben oder unten geht." }, { wert: 1 / m, tol: .02, text: "Du hast das Dreieck andersherum gelesen. Rechne „nach oben“ geteilt durch „nach rechts“." }, { wert: m + t, text: "So hoch ist die Gerade bei x = 1. Gefragt ist nur, wie viel sich von x = 0 bis x = 1 ändert." }, ...(nenner > 1 ? [{ wert: up, text: `So viel geht es bei ${nenner} nach rechts nach oben. m gilt für 1 nach rechts.` }] : [])],
      sonst: "Geh von einem dicken Punkt zum nächsten. Wie viel nach rechts? Wie viel nach oben oder unten?", hilfen: ["Beginne dort, wo die Gerade die y-Achse trifft. Geh zum nächsten dicken Punkt.", `Es geht ${nenner} nach rechts und ${hoch} nach ${wohin}.`, nenner > 1 ? `Nach oben geteilt durch nach rechts: ${up} : ${nenner}. Du darfst ${mText} eintippen.` : `Also m = ${mText}.`] }];
  } else if (art === "schnitt") {
    const [m1, m2, t1, xs] = wuerfel([[1, 2, 2, 2], [1, 2, 3, 3], [1, 2, 4, 4], [1, 2, 5, 5], [1, 3, 4, 2], [1, 3, 6, 3], [2, 3, 3, 3], [2, 3, 2, 2]].filter(q => q[3] !== alt?.n)); n = xs; const ys = m2 * xs;
    const bild = o => koord(svg, { xm: 6, ym: 10, zy: 50, xn: "Stunden", yn: "Preis in €", geraden: [{ m: m1, t: t1, name: m1 * 5.7 + t1 <= 9.4 ? ["A", 5.7, 0, 36] : ["A", (9.6 - t1) / m1, 30, 30] }, { m: m2, t: 0, farbe: GR, name: ["B", 1, 30, 22] }], ...o });
    bild({}); geg = "Zwei Tarife zum Ausleihen."; titel = `Zwei Geraden A und B. Sie schneiden sich bei (${xs}|${ys}).`;
    schritte = [{ frage: "Nach wie vielen Stunden kosten A und B gleich viel?", einheit: "Stunden", wert: xs, nach: () => bild({ ringe: [[xs, ys, LI]] }), ok: `Die Geraden schneiden sich bei ${xs} Stunden und ${ys} €. Davor ist B günstiger, danach A.`,
      fehler: [{ wert: ys, text: `${ys} € ist der Preis an dieser Stelle. Die Stunden stehen unten.` }, { wert: t1, text: "Bei diesem Preis beginnt Tarif A. Such die Stelle, an der sich beide Geraden treffen." }, { wert: 0, text: "Am Anfang ist B billiger. Such die Stelle, an der sich beide Geraden treffen." }], sonst: "Such den Schnittpunkt und geh von dort gerade nach unten.", hilfen: ["Gleich viel heißt: Die Geraden schneiden sich.", `Geh vom Schnittpunkt gerade nach unten. Dort steht ${xs}.`] }];
  } else if (art === "null" || art === "um") {
    let x0; do { m = zwischen(2, 5) * wuerfel([1, -1]); x0 = zwischen(1, 6) * (art === "um" && Math.random() < .3 ? -1 : 1); if (m % 2 === 0 && Math.random() < .3) x0 += .5; t = -m * x0; } while (Math.abs(t) > 16 || !x0 || Math.abs(t) === Math.abs(x0) || t === m || (m === 2 && t === -10) || (m === -3 && t === 12) || (alt?.m === m && alt?.t === t)); n = x0;
    const g = `y = ${mx(m)}${plus(t)}`, dazu = t > 0 ? `minus ${t}` : `plus ${-t}`, dy = Math.abs(t) > 9 ? 2 : 1, a = Math.ceil(Math.abs(t) / dy) * dy, bild = da => koord(svg, { xm: 7, ym: t > 0 ? a : 2 * dy, yu: t > 0 ? -2 * dy : -a, dy, ly: a / dy > 6 ? 2 * dy : dy, zy: 400 / (a / dy + 2), ...(da ? { geraden: [{ m, t }], ringe: [[0, t], [x0, 0, LI]], nach: ringText(x0, zahl(x0), t > 0) } : { vor: xAchse(7), ringe: [[0, t]], nach: ringText(3.2, "x = ?") }) });
    const nullFrage = { frage: `Rechne die Nullstelle aus. Bei welchem x ist y = 0?`, einheit: "", wert: x0, tol: .01, ok: `0 = ${mx(m)}${plus(t)}, ${dazu}: ${zahl(-t)} = ${mx(m)}. Geteilt durch ${zahl(m)}: x = ${zahl(x0)}.`,
      fehler: [{ wert: t, text: "Das ist der Startwert t. Dort trifft die Gerade die y-Achse. Gesucht ist die Stelle auf der x-Achse." }, { wert: -x0, text: `Prüf das Vorzeichen. In 0 = ${mx(m)}${plus(t)} rechnest du auf beiden Seiten ${dazu}.` }, { wert: -t, text: `${zahl(-t)} = ${mx(m)} stimmt. Teile noch durch ${zahl(m)}.` }, { wert: 1 / x0, tol: .01, text: "Du hast andersherum geteilt. Teile durch die Zahl vor dem x." }, { wert: -t - m, text: `${mx(m)} heißt ${zahl(m)} mal x. Also teilst du durch ${zahl(m)}.` }, { wert: 0, text: "0 ist y, nicht x. Setz 0 für y ein und rechne x aus." }], sonst: "Setz 0 für y ein und rechne x aus.", hilfen: [`Setz y = 0 ein: 0 = ${mx(m)}${plus(t)}.`, `Rechne auf beiden Seiten ${dazu}: ${zahl(-t)} = ${mx(m)}.`, `Teile durch ${zahl(m)}: x = ${zahl(x0)}.`] };
    if (art === "null") { bild(false); geg = `Die Gerade hat die Gleichung ${g}.`; titel = `Koordinatensystem mit dem Startwert ${zahl(t)} auf der y-Achse. Gesucht ist die Nullstelle.`; schritte = [{ ...nullFrage, nach: () => bild(true) }]; }
    else { const k = zwischen(2, 4), hoch = -k * m, gl = `${k}y ${hoch < 0 ? "−" : "+"} ${Math.abs(hoch)}x = ${zahl(k * t)}`, weg = `${hoch < 0 ? "plus" : "minus"} ${Math.abs(hoch)}x`, zwei = `${k}y = ${mx(k * m)}${plus(k * t)}`; karte(svg, gl); geg = `Die Gleichung einer Geraden ist ${gl.replace(/ /g, "\u00a0")}. Bring sie in die Form y = mx + t.`; titel = geg;
      schritte = [{ frage: "Wie groß ist m, die Zahl vor dem x?", einheit: "", wert: m, tol: .01, nach: () => karte(svg, gl, zahl(m)), ok: `${weg}: ${zwei}. Durch ${k}: m = ${zahl(m)}.`, fehler: [{ wert: k * m, text: `Vor dem y steht noch ${k}. Teile jedes Glied durch ${k}.` }, { wert: hoch, text: `Links stört noch der Teil mit x. Rechne auf beiden Seiten ${weg}.` }, { wert: -m, text: `Achte auf das Vorzeichen: Rechne auf beiden Seiten ${weg}.` }, { wert: t, text: "Das ist schon t. Gefragt ist die Zahl vor dem x." }], sonst: `Rechne auf beiden Seiten ${weg}. Teile dann durch ${k}.`, hilfen: [`Rechne auf beiden Seiten ${weg}: ${zwei}.`, `Teile jedes Glied durch ${k}. m = ${zahl(m)}.`] },
        { frage: "Wie groß ist t, die Zahl ohne x?", einheit: "", wert: t, tol: .01, nach: () => karte(svg, gl, zahl(m), zahl(t), "Nullstelle: x = ?"), ok: `${zahl(k * t)} : ${k} = ${zahl(t)}. Die Gleichung heißt ${nw(g)}.`, fehler: [{ wert: k * t, text: `Auch diese Zahl teilst du durch ${k}.` }, { wert: -t, text: `${zahl(k * t)} stand schon rechts. Das Vorzeichen bleibt.` }, { wert: k * t - k, text: `Teile durch ${k}, nicht minus ${k}.` }], sonst: `Teile ${zahl(k * t)} durch ${k}.`, hilfen: [`Jedes Glied wird durch ${k} geteilt: ${zahl(k * t)} : ${k} = ${zahl(t)}.`] },
        { ...nullFrage, nach: () => karte(svg, gl, zahl(m), zahl(t), `Nullstelle: x = ${zahl(x0)}`) }]; }
  } else if (art === "yneg") {
    do { m = zwischen(2, 5); n = zwischen(3, 7); t = wuerfel([20, 24, 25, 30, 36, 40]); } while (m * n >= t - 1); l = t - m * n;
    const bild = r => schild(svg, "Kerze", [["am Anfang", `${t} cm`, "t-klein"], ["jede Stunde", `${m} cm weniger`, "t-z"], [`nach ${n} Stunden`, r, "t-gross"]]); bild("? cm"); titel = `Eine Kerze ist ${t} cm hoch. Jede Stunde wird sie ${m} cm kürzer.`; geg = "Eine Kerze brennt ab.";
    schritte = [{ frage: `Wie hoch ist die Kerze nach ${n} Stunden?`, einheit: "cm", wert: l, nach: () => bild(`${l} cm`), ok: `y = −${m} · ${n} + ${t} = −${m * n} + ${t} = ${l}.`,
      fehler: [{ wert: t + m * n, text: "Dann wäre die Kerze gewachsen. Sie wird aber kürzer." }, { wert: m * n, text: "So viel ist abgebrannt. Wie viel ist noch übrig?" }, { wert: -m * n, text: "So viel ist abgebrannt. Wie viel ist noch übrig?" }, { wert: t - m, text: `So hoch ist sie nach 1 Stunde. Gefragt ist: nach ${n} Stunden.` }], sonst: "Wie viel brennt in dieser Zeit ab? Wie viel bleibt übrig?", hilfen: [`In ${n} Stunden brennen ${n} · ${m} = ${n * m} cm ab.`, `Am Anfang waren es ${t} cm: ${t} − ${n * m} = ${l}.`] }];
  } else {
    let ding; do { ding = wuerfel(DINGE); m = zwischen(2, 6); t = zwischen(3, 12); n = zwischen(3, 9); } while (m === t || n === m || n === t || ding[0] === alt?.ding); l = m * n + t; const [name, jede, pl] = ding;
    const bild = (a, b) => schild(svg, name, [["Startbetrag", `${t} €`, "t-klein"], [jede, `${m} €`, "t-z"], [`${a} ${pl}`, `${b} €`, "t-gross"]]); titel = `${name}: Der Startbetrag ist ${t} €, ${jede} kostet ${m} €.`;
    fig = { ding: name };
    if (art === "y") { bild(n, "?"); geg = `Der Startbetrag ist ${t} €. Dazu kostet ${jede} ${m} €.`;
      schritte = [{ frage: `Was kosten ${n} ${pl} zusammen mit dem Startbetrag?`, einheit: "€", wert: l, nach: () => bild(n, l), ok: `y = ${m} · ${n} + ${t} = ${m * n} + ${t} = ${l}.`,
        fehler: [{ wert: m * n, text: "Der Startbetrag fehlt noch." }, { wert: t * n + m, text: "Du hast die beiden Preise vertauscht. Den Startbetrag zahlst du nur einmal." }, { wert: (m + t) * n, text: "Du hast den Startbetrag mehrmals bezahlt. Du zahlst ihn nur einmal." }, { wert: m * (n + t), text: "Mal kommt vor plus. Der Startbetrag kommt erst am Ende dazu." }], sonst: "Wie hoch ist der Startbetrag? Was kommt dazu?", hilfen: [`${n} ${pl} kosten ${n} · ${m} = ${n * m} €.`, `Dazu der Startbetrag: ${n * m} + ${t} = ${l}.`] }];
    } else { bild("?", l); geg = `Der Startbetrag ist ${t} €. Dazu kostet ${jede} ${m} €. Du hast ${l} € bezahlt.`;
      const rest = { frage: `Zuerst: Wie viel Euro bleiben ohne den Startbetrag übrig?`, einheit: "€", wert: m * n, ok: `${l} − ${t} = ${m * n}. ${m * n} € waren für die ${pl}.`, fehler: [{ wert: l + t, text: "Du hast dazugezählt. Der Startbetrag steckt aber schon im Preis. Zieh ihn ab." }, { wert: n, text: `Das ist schon die Zahl der ${pl}. Gefragt ist zuerst, wie viel Euro ohne den Startbetrag übrig bleiben.` }, { wert: l - m, text: `Du hast den Preis für ${jede} abgezogen. Zieh den Startbetrag ab.` }], sonst: "Zieh den Startbetrag vom ganzen Preis ab.", hilfen: [`Bezahlt hast du ${l} €. Davon sind ${t} € der Startbetrag.`, `${l} − ${t} = ${m * n}.`] };
      const ende = { frage: gefuehrt ? `Wie viele ${pl} waren es?` : `Wie viele ${pl} waren es für ${l} €?`, einheit: pl, wert: n, nach: () => bild(n, l), ok: `${gefuehrt ? "" : `${l} − ${t} = ${m * n}. Und `}${m * n} : ${m} = ${n}.`,
        fehler: [{ wert: l / m, text: "Du hast den Startbetrag nicht abgezogen. Er steckt noch in dem Preis." }, { wert: m * n, text: `So viel Euro waren für die ${pl}. Teile sie noch durch den Preis für ${jede.replace("jeder", "jeden")}.` }, { wert: (l - m) / t, text: "Du hast die beiden Preise vertauscht." }, { wert: (l + t) / m, text: "Du hast den Startbetrag dazugezählt. Zieh ihn ab." }, { wert: m * l + t, text: `${l} € ist schon der Preis. Du musst rückwärts rechnen.` }], sonst: "Zieh zuerst den Startbetrag ab. Teile dann.", hilfen: [...(gefuehrt ? [] : [`Ohne den Startbetrag: ${l} − ${t} = ${m * n}.`]), `Durch den Preis für ${jede.replace("jeder", "jeden")} teilen: ${m * n} : ${m} = ${n}.`] };
      schritte = gefuehrt ? [rest, ende] : [ende]; }
  }
  fig = { ...fig, ding: fig?.ding && ["x", "y"].includes(art) ? fig.ding : "", art, m, t, n, nr: 0, hilfe: false, loes: schritte.map(s => s.wert) };
  svg.setAttribute("aria-label", titel); $("ueb-gegeben").textContent = geg; letzte(schritte[0], 0, schritte);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
$("ueb-null").onclick = () => { ueben(fig.art === "null" ? "um" : "null"); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(() => ueben());
window.pruefLoesung = () => fig.loes[fig.nr]; // für tools/pruefen.mjs

/* ---------- 8 Erwisch ihn, Ende ---------- */
const TAXI = [["Startbetrag", "6 €", "t-klein"], ["jeder Kilometer", "3 €", "t-z"], ["4 Kilometer", "? €", "t-gross"]];
schild($("e1"), "Taxi", TAXI); schild($("e2"), "Taxi", TAXI);
erwisch([["Der Startbetrag ist 6 €. Also ist t = 6.", "Diese Zeile stimmt. t ist der Startwert."], ["Jeder Kilometer kostet 3 €. Also ist m = 3.", "Diese Zeile stimmt. m sagt, wie viel in jedem Kilometer dazukommt."], ["Die Gleichung heißt y = 6x + 3.", null], ["4 Kilometer kosten 6 · 4 + 3 = 27 €.", "27 € ist falsch, ja. Aber schon vorher stimmt eine Zeile nicht."]],
  { richtig: { 3: "Die Gleichung heißt y = 3x + 6.", 4: "" }, tipp: "In y = mx + t steht m vor dem x.", ok: "Er hat m und t vertauscht. So würde jeder Kilometer 6 € kosten." });
aufgabe($("a-erwisch"), { frage: "Was kosten 4 Kilometer wirklich?", einheit: "€", wert: 18, dann: () => schild($("e2"), "Taxi", [TAXI[0], TAXI[1], ["4 Kilometer", "18 €", "t-gross"]]), ok: "y = 3x + 6, also 3 · 4 + 6 = 12 + 6 = 18.",
  fehler: [{ wert: 27, text: "Das ist sein Ergebnis. Er hat m und t vertauscht." }, { wert: 12, text: "Der Startbetrag fehlt noch." }, { wert: 36, text: "Du hast den Startbetrag für jeden Kilometer bezahlt. Du zahlst ihn nur einmal." }, { wert: 30, text: "Mal kommt vor plus. Rechne zuerst 3 · 4, dann plus 6." }],
  sonst: "Setz m = 3 und t = 6 in y = mx + t ein.", hilfen: ["Richtig ist: y = 3x + 6.", "Setz 4 für x ein: 3 · 4 = 12.", "12 + 6 = 18."] });
const E = o => hebebuehne($("sz"), o); E({ hoch: 1, brille: "kopf", wahl: "A", anzeige: ["ZU WENIG", ROT], wie: "verlegen" });
async function runter() {
  const nie = () => false, sag = t => { $("blase-ende").textContent = t; $("blase-ende").hidden = false; };
  E({ hoch: 1, brille: "kopf", wahl: "B", anzeige: ["12 € ✓", HELL] }); $("ende-titel").textContent = "Geschafft. Der Professor ist unten."; $("ende-rest").hidden = false; $("ende-lage").hidden = true;
  $("sz").setAttribute("aria-label", "Die Hebebühne ist wieder unten. Professor Daumen steht darauf. Seine Brille hängt wieder im Baum.");
  await warte(1100); $("sz").scrollIntoView({ block: "nearest", behavior: ruhig ? "auto" : "smooth" }); await verlauf(ruhig ? 0 : 2400, u => { const s = sanft(u); E({ hoch: 1 - s, brille: u < .06 ? "kopf" : "baum", wahl: "B", anzeige: ["12 € ✓", HELL] }); }, nie);
  E({ wahl: "B", anzeige: ["DANKE", HELL], wie: "stolz" }); await warte(700); sag("„Unten! Ich sehe nur so schlecht.“");
}
auswahl($("a-ende"), { frage: "Der Professor darf den Tarif noch wechseln. Mit welchem Tarif reichen seine 12 €?", antworten: [
  ["Mit Tarif A", false, "10 + 3 · 2 = 16. Tarif A kostet 16 €, er hat aber nur 12 € eingeworfen."], ["Mit Tarif B", true, "3 · 4 = 12. Genau 12 € hat er eingeworfen. Mit Tarif A wären es 16 €."],
  ["Mit beiden, sie kosten gleich viel", false, "Gleich viel kosten sie nur bei 5 Minuten. Rechne für 3 Minuten nach."]], dann: runter });
/* Der Professor schaut als Gast herein, Regeln in docs/professor.md */
nachHilfe("a-x", { seite: "links" });
nachAntwort("a-minus", { satz: "„Nach 5 Stunden ist sie weg. Dann sitze ich im Dunkeln.“" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "„27 €. Für die 9 € zu viel hätte ich 3 km weiter fahren können.“" });
starten();

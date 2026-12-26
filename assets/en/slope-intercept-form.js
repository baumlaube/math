/* Built by tools/englisch.py from the German lesson. Do not edit. */
"use strict";
const OR = "var(--klein)", LI = "var(--z)", BL = "var(--gross)", GR = "var(--gut)";
const gross = (p, t, kl = "", anker = "middle", px = 38) => { const e = schrift(p, t, kl, anker); e.style.fontSize = px + "px"; return e; };
function koord(svg, o) {
  const { xm = 6, ym = 10, yu = 0, dy = 1, ly = dy, zy = 50, xn = "x-axis", yn = "y-axis", geraden = [], punkte: ps = [], ringe = [], drei, marke } = o;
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
    if (weg) add(schrift([P(x, y)[0] + 22, P(x, y)[1] - 24], `(${x}, ${y})`, "t-klein", "start"));
  }
  for (const [x, y, f] of ringe) add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 17, fill: "none", stroke: f || OR, "stroke-width": 6 }));
  for (const [x, y, f, t] of ps) { add(el("circle", { cx: P(x, y)[0], cy: P(x, y)[1], r: 10, fill: f || BL })); if (t) { const e = schrift([P(x, y)[0] + 20, P(x, y)[1] + 24], t, "", "start"); e.style.fill = f || BL; add(e); } }
  o.nach?.(add, P);
}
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
function tippen(ziel, svg, basis, schritte) {
  let n = 0, cur = null, stufe = 0, versuche = 0, zu = false;
  const zeichne = extra => koord(svg, { ...basis, ...schritte[n]?.bild, marke: cur, ...extra });
  ziel.innerHTML = `<div class="aufgabe"><p></p><div class="knoepfe"><button type="button" class="haupt">${symbol("check")} Check</button><button type="button" class="hilfe">${symbol("lightbulb")} <span>Help me</span></button></div><div class="antwort" role="status"></div></div>`;
  const box = ziel.firstChild, aus = box.querySelector(".antwort"), h = box.querySelector(".hilfe"), pr = box.querySelector(".haupt");
  const zeig = (t, art) => { aus.className = "antwort " + art; aus.innerHTML = t; inSicht(aus); }, hilfe = () => schritte[n].hilfen.slice(0, stufe).map(t => `<p>${t}</p>`).join("");
  const mehr = () => { stufe = Math.min(stufe + 1, schritte[n].hilfen.length); if (stufe === schritte[n].hilfen.length) h.hidden = true; else h.lastChild.textContent = "One more step"; };
  const start = () => { box.querySelector("p").innerHTML = schritte[n].frage; stufe = versuche = 0; h.hidden = false; h.lastChild.textContent = "Help me"; zeichne(); };
  h.onclick = () => { mehr(); zeig(hilfe(), "hinweis"); };
  svg.classList.add("tippbar"); svg.tabIndex = 0;
  const setz = (x, y) => { const k = svg._k; cur = [Math.max(0, Math.min(k.xm, x)), Math.max(0, Math.min(k.ym, y))]; zeichne(); };
  svg.addEventListener("click", e => { if (zu) return; const r = svg.getBoundingClientRect(), s = 720 / r.width, k = svg._k; setz(Math.round(((e.clientX - r.left) * s - k.X0) / k.zx), k.dy * Math.round((k.Y0 - (e.clientY - r.top) * s) / k.zy)); });
  svg.addEventListener("keydown", e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (zu) return; if (e.key === "Enter") return pr.click(); if (!d) return; e.preventDefault(); setz((cur?.[0] ?? 0) + d[0], (cur?.[1] ?? 0) + d[1] * svg._k.dy); });
  pr.onclick = () => {
    if (!cur) return zeig("<p>First tap a spot in the picture where two grid lines cross.</p>", "hinweis");
    const s = schritte[n], [x, y] = cur;
    if (x === s.soll[0] && y === s.soll[1]) {
      cur = null; n++;
      if (n < schritte.length) { start(); return zeig(`<p><strong>Correct.</strong> ${s.ok}</p>`, "ok"); }
      zu = true; box.classList.add("geloest"); pr.parentNode.hidden = true; svg.classList.remove("tippbar"); svg.removeAttribute("tabindex"); koord(svg, { ...basis, ...s.nachher });
      zeig(`<p><strong>Correct.</strong> ${s.ok}</p>`, "ok"); geloest(ziel, aus); s.dann?.(); return;
    }
    versuche++; const f = s.fehler.find(q => q[0] === x && q[1] === y); let t = `<p>${f ? f[2] : typeof s.sonst === "function" ? s.sonst(x, y) : s.sonst}</p>`;
    if (versuche >= 2) { mehr(); t += "<p><strong>Let’s go through it together:</strong></p>" + hilfe(); }
    zeig(t, "hinweis");
  };
  start();
}
function see(svg, { weg = 0, im = false, wahl = "", wie = "steht", geld = true, t = 0 }) {
  svg.setAttribute("viewBox", "0 0 720 540"); svg.replaceChildren(); svg.classList.add("hell"); const add = e => (svg.append(e), e), RA = "#3b2c21", st = { stroke: RA, "stroke-width": 3, "stroke-linejoin": "round", "stroke-linecap": "round" };
  const form = (d, fill, a = {}) => el("path", { d, fill, ...st, ...a }), g = (x, y, m, ...k) => { const q = el("g", { transform: `translate(${x} ${y}) scale(${m})` }); q.append(...k); return q; };
  add(el("rect", { width: 720, height: 540, fill: "#cdeafc" })); add(el("path", { d: "M0 262Q110 214 240 250T500 236T720 254V300H0Z", fill: "#8cc36c" })); add(el("rect", { y: 288, width: 720, height: 252, fill: "#7dbfe0" }));
  for (const [x, y] of [[40, 330], [330, 316], [620, 338], [70, 500], [300, 516], [520, 494], [650, 440]]) add(el("path", { d: `M${x} ${y}q12-9 24 0t24 0`, fill: "none", stroke: "#fff", "stroke-width": 3.5, "stroke-linecap": "round", opacity: .8 }));
  const er = (x, y, sitzt) => { const p = add(el("g", { class: "prof-figur", "stroke-linecap": "round", "stroke-linejoin": "round", transform: `translate(${x} ${y}) scale(.98)` })); p.innerHTML = profBild(wie); if (sitzt) p.querySelectorAll(".bein1, .bein2").forEach(e => e.replaceChildren()); };
  for (const x of [262, 340, 418]) add(el("rect", { x, y: 420, width: 14, height: 76, fill: "#7a5430", ...st })); add(el("rect", { x: 246, y: 408, width: 202, height: 18, fill: "#b98a55", ...st })); for (let i = 1; i < 9; i++) add(linie([246 + i * 22.4, 409], [246 + i * 22.4, 425], { stroke: "#7a5430", "stroke-width": 2.5 }));
  add(el("rect", { x: 256, y: 384, width: 14, height: 26, fill: "#7a5430", ...st })); add(el("path", { d: "M262 396Q236 452 208 428", fill: "none", stroke: "#8a6d3b", "stroke-width": 6, "stroke-linecap": "round" }));
  add(g(118, 446, 1.35, form("M-66-34Q-60-22-40-24H62Q76-30 82-46Q86-4 54 8H-34Q-64 8-68-18Q-70-52-58-66Q-50-80-64-82Q-76-82-78-72L-80-70Q-86-98-62-98Q-36-96-44-68Q-52-50-46-26", "#fff"), form("M-78-80l-12 7 12 5z", "#e8730c", { "stroke-width": 2 }), el("circle", { cx: -66, cy: -86, r: 3, fill: "#1d1a19" }), el("path", { d: "M-6-12q20 10 44-4M8-2q18 6 34-6", fill: "none", stroke: "#b9c4cc", "stroke-width": 3 })));
  const bx = 540 + 82 * weg, by = 440 + 3 * Math.sin(t / 260); if (!im) er(350, 408); else er(bx, by + 34, true);
  add(g(bx, by, 1, form("M-88-16Q0 8 88-22Q78 34 44 36H-50Q-80 32-88-16Z", "#c0702e"), el("path", { d: "M-82 2Q0 24 82-4", fill: "none", stroke: "#8a4a1a", "stroke-width": 4 }))); const w = im && weg > 0 && weg < 1 ? 14 * Math.sin(t / 170) : 0; add(linie([bx - 6, by - 6], [bx - 62 - w, by + 54], { stroke: "#7a4b2a", "stroke-width": 7, "stroke-linecap": "round" })); add(el("ellipse", { cx: bx - 66 - w, cy: by + 60, rx: 9, ry: 17, transform: `rotate(40 ${bx - 66 - w} ${by + 60})`, fill: "#d9a860", ...st }));
  if (geld) { add(el("rect", { x: 302, y: 186, width: 96, height: 46, rx: 10, fill: "#fff", stroke: "#24221f", "stroke-width": 4 })); const e = gross([350, 211], "€12", "", "middle", 34); e.style.strokeWidth = 0; add(e); }
  for (const [x, T, boot, start, std] of [[12, "A", "Swan boat", 10, 2], [402, "B", "Rowboat", 0, 4]]) {
    const an = wahl === T, f = T === "A" ? BL : GR; add(el("rect", { x, y: 12, width: 306, height: 152, rx: 10, fill: an ? "#e4f4e6" : "#fff", stroke: an ? "#1d6b34" : "#5d6470", "stroke-width": an ? 7 : 4 }));
    [[`Plan ${T}`, ""], [boot, ""], [`Starting fee €${start}`, "t-klein"], [`each hour €${std}`, "t-z"]].forEach(([s, k], i) => { const e = gross([x + 153, 34 + i * 35], s, k, "middle", 31); e.style.strokeWidth = 0; if (i < 2) e.style.fill = f; add(e); });
  }
}
const verlauf = (ms, f, alt) => new Promise(g => { const t0 = performance.now(); (function s(t) { const u = Math.min(Math.max((t - t0) / ms, 0), 1); f(u); u < 1 && !alt() ? requestAnimationFrame(s) : g(); })(t0); });
const sanft = u => u * u * (3 - 2 * u);
const FILMTEXT = "Professor Thumb sits in a swan boat at a dock. The boat is tied to the dock with a rope. The price sign says: start 10 euros, each hour 2 euros. He wants to ride for 3 hours and wonders what that costs. He works out 2 plus 2 plus 2 equals 6 euros and tosses three 2-euro coins to the boy at the ticket booth. A sign flips down on the dock: 10 euros short. The professor takes off anyway. The rope pulls tight, and the boat drags the whole dock, with the booth and the boy, across the lake. A card shows that “3 hours cost 6 euros” is wrong and crossed out. The right math is: 10 euros for the start plus 6 euros for 3 hours equals 16 euros. At the end the boat is back at the dock. The professor has 18 euros and wonders how many hours he can ride.";
beimZeigen["buehne-1"] = einmal(filmBuehne($("buehne-1"), szeneFilm("geraden-1", FILMTEXT)));
{ const s = $("l1"); s.setAttribute("viewBox", "0 0 780 520"); s.setAttribute("aria-label", "Professor Thumb sits in the swan boat at the dock. The price sign says: start 10 euros, each hour 2 euros. He thinks: 18 euros, how many hours?"); s.append(el("image", { href: "../../assets/filme/en/geraden-1-ende.jpg", width: 780, height: 520 })); }
aufgabe($("a-film"), { frage: "He has €18. How many hours can he ride?", einheit: "hours", wert: 4,
  ok: "18 − 10 = 8, so €8 is left for the hours. 8 ÷ 2 = 4.",
  fehler: [{ wert: 9, text: "9 is not right. You used all €18 for the hours. €10 of it is already gone at the start." }, { wert: 8, text: "€8 is left for the hours. Each hour costs €2. How many hours is that?" }, { wert: 3, text: "3 hours cost €16. But he has €18. Is that enough for more?" }, { wert: 6, text: "6 hours cost 6 · 2 = €12. Add the €10 at the start, and that is €22. He doesn’t have that much." }, { wert: 1, text: "One hour costs 10 + 2 = €12. After that he still has money for more hours." }, { wert: 1.5, text: "You charged the €10 for every hour. He only pays it once, at the start." }],
  sonst: "What does he pay at the start? Then how much money is left for the hours?", hilfen: ["At the start he pays €10 once. Subtract that from the €18.", "18 − 10 = 8. So €8 is left for the hours.", "Each hour costs €2. 8 ÷ 2 = 4."] });
const TAB = (s, plus) => tabelle($("b2"), { kopf: ["hours", "Price in €"], xs: [0, 1, 2, 3], ys: [s, 12, 14, 16], plus });
TAB("?"); aufgabe($("a-start"), { frage: "The professor has just gotten in. 0 hours have passed. How much does he already have to pay?", einheit: "€", wert: 10, dann: () => TAB(10, "+ 2"),
  ok: "It starts at €10. That is the starting fee. After that, €2 is added every hour.",
  fehler: [{ wert: 0, text: "0 hours have passed. But he pays the starting fee right away." }, { wert: 2, text: "Each hour costs €2. But no hour has passed yet." }, { wert: 12, text: "It is €12 only after 1 hour." }],
  sonst: "What does he pay as soon as he gets in?", hilfen: ["Look at the table: €2 is added every hour.", "Go back one hour from €12, so €2 less.", "12 − 2 = 10. That is the starting fee."] });
tippen($("a-p1"), $("p1"), { xm: 6, ym: 6, zy: 78, weg: [4, 3] }, [{ frage: "Tap the point (2, 5) in the picture. Then press “Check.”", soll: [2, 5],
  fehler: [[5, 2, "That is (5, 2). You swapped the two numbers. The first number goes to the right, the second one goes up."], [4, 3, "That is the point from the example. You are looking for (2, 5)."]],
  sonst: (x, y) => `You tapped (${x}, ${y}). The first number goes to the right, the second one goes up.`,
  hilfen: ["Start at 0 in the bottom left. Go 2 to the right on the x-axis.", "From there, go 5 up. Tap there."], ok: "2 to the right, 5 up.", nachher: { weg: [2, 5] } }]);
const HB = { xm: 5, ym: 20, dy: 2, zy: 48, xn: "hours", yn: "Price in €" }, vier = [[0, 10, OR], [1, 12], [2, 14], [3, 16]];
tippen($("a-p2"), $("p2"), { ...HB, punkte: vier }, [{ frage: "Where is the next point, the one for 4 hours? Tap there. Then press “Check.”", soll: [4, 18],
  fehler: [[4, 16, "3 hours already cost €16. One more hour costs more."], [4, 8, "You forgot the starting fee: 4 · 2 = 8, but it starts at €10."], [4, 20, "Here, one square up is already €2. Read it off the y-axis."]],
  sonst: (x, y) => x !== 4 ? `Your point is above ${x} ${x === 1 ? "hour" : "hours"}. You want 4 hours. The hours are along the bottom.` : `Your point says: 4 hours cost €${y}. 3 hours cost €16. How much gets added?`,
  hilfen: ["Go along the bottom axis to the 4.", "3 hours cost €16. €2 is added every hour.", "16 + 2 = 18. Go up from the 4 until you are level with 18 on the left."], ok: "4 hours cost €18. If you connect the points, you get a path with no bends, because the same amount is added every hour. It is called a <strong>line</strong>.",
  nachher: { punkte: [...vier, [4, 18]] }, dann: () => bewegung($("p2"), 4300, t => {
    const u = weich(t, 400, 2300), name = P => schrift([P(2.75, 0)[0], P(0, 13.4)[1]], "Line", "t-gross", "start");
    koord($("p2"), { ...HB, geraden: u ? [{ m: 2, t: 10, anteil: u }] : [], punkte: [...vier, [4, 18], ...(5.25 * u >= 5 ? [[5, 20]] : [])], nach: (add, P) => { const e = name(P); add(e); nameFliegt(e, t, 2800, [560, 360], [$("p2").querySelector(`line[stroke="${BL}"]`)].filter(Boolean)); } });
  }, 60) }]);
const ZIEL = { m: 2, t: 3 };
const regler = () => {
  const t = +$("rt").value, m = +$("rm").value, a = t === ZIEL.t, b = m === ZIEL.m, aus = $("regler-text");
  koord($("g1"), { xm: 5, ym: 10, xn: "hours", yn: "Price in €", geraden: [{ ...ZIEL, farbe: "var(--text)", strich: true }, { m, t }], ringe: [[0, t]] });
  $("rt-wert").textContent = "€" + t; $("rm-wert").textContent = "€" + m; $("rt").setAttribute("aria-valuetext", t + (t === 1 ? " euro" : " euros")); $("rm").setAttribute("aria-valuetext", m + (m === 1 ? " euro" : " euros"));
  aus.classList.toggle("gut", a && b);
  aus.textContent = a && b ? "That’s it! The starting fee moves the line up or down. The more euros are added per hour, the steeper it is." : a ? "The start on the left is right. Now fix the other slider." : b ? "Your line is already as steep as the dotted one. Now fix the other slider." : "The lines are not on top of each other yet.";
  if (a && b) fertigMit($("mt-1"));
};
$("rt").oninput = $("rm").oninput = regler; regler();
const KL = { xm: 5, ym: 10, xn: "hours", yn: "Price in €", geraden: [{ m: 3, t: 1 }] }, KD = { x: 1, dx: 1, m: 3, t: 1, tx: "1 hour" };
const steig = ty => koord($("g2"), { ...KL, drei: { ...KD, ty }, punkte: [[1, 4], [2, 7]] });
steig("€?"); aufgabe($("a-steig"), { frage: "You climb 1 hour longer. How many more euros is that?", einheit: "€", wert: 3, dann: () => bewegung($("g2"), 4000, t => {
    const u = weich(t, 400, 1900); koord($("g2"), { ...KL, drei: { ...KD, hoch: u, ty: "€" + Math.floor(3 * u + .001) }, punkte: [[1, 4], [2, 7]], nach: (add, P) => { const e = schrift([P(2, 0)[0] + 14, P(0, 4.75)[1]], "Slope", "t-z", "start"); add(e); nameFliegt(e, t, 2500, [560, 420], [$("g2").querySelector(`line[stroke="${LI}"]`)]); } });
  }, 92),
  ok: "From €4 to €7 is €3. That is how much is added every hour. This is the <strong>slope</strong>. The more gets added, the steeper the line.",
  fehler: [{ wert: 7, text: "€7 is the total for 2 hours. The question is only how much gets added." }, { wert: 4, text: "€4 is the total for 1 hour, with the starting fee. The question is only how much gets added in the next hour." }, { wert: 1, text: "The line starts at €1. The question is about the purple segment: How long is it?" }, { wert: 1 / 3, tol: .04, text: "You read the triangle the other way around. The question is how far it goes up." }],
  sonst: "How many squares does the purple segment go up?", hilfen: ["Find 1 hour: The line is at €4 there.", "Find 2 hours: The line is at €7 there.", "7 − 4 = 3."] });
koord($("g3a"), { ...KL, xn: "x: hours", yn: "y: price in €", drei: { ...KD, ty: "€3" }, ringe: [[0, 1]], nach: (add, P) => add(schrift([P(0, 1)[0] + 28, P(0, 1)[1] + 22], "€1", "t-klein", "start")) });
koord($("g3"), { ...KL, xn: "x: hours", yn: "y: price in €", drei: { ...KD, tx: "1", ty: "m = 3" }, ringe: [[0, 1]], nach: (add, P) => add(schrift([P(0, 1)[0] + 28, P(0, 1)[1] + 22], "b = 1", "t-klein", "start")) });
koord($("g4"), { xm: 5, ym: 10, geraden: [{ m: 2, t: 4 }], punkte: [[0, 4], [1, 6], [2, 8], [3, 10]] });
auswahl($("a-lesen"), { frage: "Which equation goes with this line?", antworten: [
  ["y = 4x + 2", false, "m and b are swapped here. The number in front of x tells you how far it goes up. The number at the end tells you where the line starts."],
  ["y = 2x", false, "The y-intercept is missing here. At x = 0 the line is not at 0. Where does it cross the y-axis?"],
  ["y = 2x + 4", true, "The line crosses the y-axis at 4, so b = 4. And for 1 to the right it goes 2 up, so m = 2."],
  ["y = x + 4", false, "The y-intercept 4 is right. But go 1 to the right: How many squares do you go up then?"]] });
const BOOT = z => [["Starting fee", "€5", "t-klein"], ["each hour", "€3", "t-z"], z];
schild($("s1"), "Tandem bike", BOOT(["x hours", "€y", "t-gross"]));
auswahl($("a-text"), { frage: "x is the number of hours, y is the price in euros. Which equation fits the tandem bike?", antworten: [
  ["y = 5x + 3", false, "Then each hour would cost €5. Check which price gets added every hour."],
  ["y = 3x", false, "The starting fee of €5 is missing here."],
  ["y = 3x + 5", true, "€3 is added every hour, so 3 times x. Plus the €5 starting fee, once."],
  ["y = 8x", false, "Then you would pay the starting fee every hour. But you only pay it once."]] });
const S2 = y => schild($("s2"), "Tandem bike", BOOT(["4 hours", y, "t-gross"])), S3 = x => schild($("s3"), "Tandem bike", BOOT([x, "€23", "t-gross"]));
$("heft-y").innerHTML = heftSchritte([["Plug in 2 for x. 3x means 3 times x.", "y = 3 · 2 + 5"], ["Multiply first.", "y = 6 + 5"], ["Then add. 2 hours cost €11.", "y = 11"]]);
S2("€?"); aufgabe($("a-y"), { frage: "How much do 4 hours cost?", einheit: "€", wert: 17, dann: () => S2("€17"), ok: "y = 3 · 4 + 5 = 12 + 5 = 17.",
  fehler: [{ wert: 12, text: "€12 is what the 4 hours cost. The starting fee is still missing." }, { wert: 23, text: "You worked out 5 · 4 + 3. But each hour costs €3, and the starting fee is €5." }, { wert: 32, text: "You paid the starting fee for every hour. You only pay it once." }, { wert: 27, text: "Multiplying comes before adding. First do 3 · 4, then add 5." }],
  sonst: "Do it like in the example, but with 4 instead of 2.", hilfen: ["x stands for the hours. Plug in 4: y = 3 · 4 + 5.", "Multiply first: 3 · 4 = 12.", "12 + 5 = 17."] });
schild($("s4"), "Swan boat", [["Starting fee", "€10", "t-klein"], ["each hour", "€2", "t-z"], ["x hours", "€24", "t-gross"]]);
$("heft-x").innerHTML = heftSchritte([["Write down the equation. y is the price in euros, x is the number of hours.", "y = 2x + 10"], ["You know the price: €24. Put 24 in for y.", "24 = 2x + 10"],
  ["The starting fee doesn’t pay for any hours. Subtract 10 from both sides.", "14 = 2x"], ["Each hour costs €2. Divide both sides by 2.", "7 = x"], ["Check it: Plug in 7 hours.", "2 · 7 + 10 = 24 ✓"]]);
S3("? hours"); aufgabe($("a-x"), { frage: "You paid €23. How many hours did you pay for?", einheit: "hours", wert: 6, dann: () => S3("6 hours"), ok: "23 = 3x + 5. Subtract 5: 18 = 3x. Divide by 3: x = 6.",
  fehler: [{ wert: 23 / 3, tol: .07, text: "You divided everything by 3. But €5 of it was the starting fee. Subtract that first." }, { wert: 18, text: "€18 is left for the hours. How many hours is that at €3 each?" }, { wert: 74, text: "You worked out 3 · 23 + 5. But €23 is already the price. You want the hours." }, { wert: 4, text: "You swapped 5 and 3. The starting fee is €5, and each hour costs €3." }, { wert: 28 / 3, tol: .07, text: "You added 5. Subtract the starting fee instead." }],
  sonst: "How much money is left without the starting fee?", hilfen: ["23 = 3x + 5. Subtract the starting fee first.", "23 − 5 = 18. So 18 = 3x.", "18 ÷ 3 = 6."] });
koord($("z1"), { xm: 6, ym: 6, zy: 566 / 6, halb: true, geraden: [{ m: 2, t: 1 }], drei: { x: 0, dx: 1, m: 2, t: 1, tx: "1", ty: "2" }, ringe: [[0, 1]], punkte: [[0, 1, OR], [1, 3, BL, "(1, 3)"], [2, 5, BL, "(2, 5)"]] });
$("heft-z").innerHTML = heftSchritte([["Read m and b: m is in front of x, b is at the end.", "m = 2, b = 1"], ["Start with b. Go to 1 on the y-axis and make a point.", "(0, 1)"],
  ["Now use m. From that point, go 1 unit (2 squares) to the right and 2 units (4 squares) up. Make another point.", "(1, 3)"], ["Do the same again: 1 unit to the right, 2 units up.", "(2, 5)"], ["Line up your ruler and draw the line through all three points.", "y = 2x + 1"]]);
tippen($("a-zeichnen"), $("z2"), { xm: 6, ym: 6, zy: 566 / 6, halb: true }, [
  { frage: "First the y-intercept: Tap the point where the line y = 3x + 2 crosses the y-axis. Then press “Check.”", soll: [0, 2], ok: "b = 2, so the line starts at (0, 2).",
    fehler: [[0, 3, "3 is the slope m. You find the y-intercept b at the end of the equation."], [2, 0, "That is the 2 on the x-axis. The y-axis goes up."], [3, 0, "You are on the x-axis. The y-axis goes up. And the y-intercept is at the end of the equation."]],
    sonst: "The y-intercept b is at the end of y = 3x + 2. Find it on the y-axis.", hilfen: ["In y = 3x + 2, b = 2.", "The y-axis is the line on the left that goes up. Tap the 2 there."] },
  { frage: "Now the slope in y = 3x + 2: From the orange point, go 1 unit to the right. Tap the point of the line that is there, and press “Check.”", soll: [1, 5], bild: { punkte: [[0, 2, OR]], ringe: [[0, 2]] },
    ok: "1 to the right, 3 up. Now you have two points and can draw the line. Draw it on paper too.",
    fehler: [[3, 3, "You went 3 to the right and 1 up. It’s the other way around: 1 to the right, 3 up."], [1, 3, "You went 3 up from 0. Start at the orange point."], [1, 4, "You went 2 up. 2 is the y-intercept. What is the slope m?"], [0, 5, "You only went up. First go 1 to the right."], [1, 0, "You are on the x-axis. Start at the orange point."]],
    sonst: (x, y) => 3 * x + 2 === y ? "That point is on the line too. But here you want the point 1 farther to the right." : "From the orange point, go 1 to the right. m tells you how far to go up.", hilfen: ["In y = 3x + 2, m = 3.", "From the orange point, go 1 to the right and 3 up. That is level with 5 on the left."],
    nachher: { geraden: [{ m: 3, t: 2 }], drei: { x: 0, dx: 1, m: 3, t: 2, tx: "1", ty: "3" }, punkte: [[0, 2, OR], [1, 5]] } }]);
const kerzen = (add, P) => { for (let i = 0; i < 5; i++) { const [x, y] = P(i, 10 - 2 * i), u = P(0, 0)[1]; add(el("rect", { x: x - 17, y, width: 34, height: u - y, fill: "#f3c96b", opacity: .55, rx: 3 })); add(el("path", { d: `M${x} ${y - 32}q12 16 0 24q-12 -8 0 -24z`, fill: "#e8730c", opacity: .55 })); } };
const kerze = ty => koord($("m1"), { xm: 6, ym: 10, zy: 52, xn: "hours", yn: "Height in cm", vor: kerzen, geraden: [{ m: -2, t: 10 }], drei: { x: 2, dx: 1, m: -2, t: 10, tx: "1", ty }, punkte: [[2, 6], [3, 4]] });
kerze("m = ?"); aufgabe($("a-minus"), { frage: "What is the slope m?", einheit: "", wert: -2, tol: .01, dann: () => kerze("m = −2"),
  ok: "The candle loses 2 cm every hour, so m = −2. At the start it is 10 cm. The equation is y = −2x + 10.",
  fehler: [{ wert: 2, text: "It is 2 cm every hour. But the candle gets shorter. Getting smaller means: The number gets a minus sign." }, { wert: 10, text: "10 is the y-intercept b: That is how tall the candle is at the start." }, { wert: -10, text: "It takes 5 hours for 10 cm to burn. m is for 1 hour." }, { wert: -.5, text: "You read the triangle the other way around. Go 1 to the right: How far down does it go?" }, { wert: .5, text: "You read the triangle the other way around. Go 1 to the right: How far down does it go?" }],
  sonst: "Go 1 to the right. How many squares do you go down?", hilfen: ["After 2 hours the candle is 6 cm tall, after 3 hours 4 cm.", "In 1 hour the candle loses 2 cm.", "It gets smaller, so the number gets a minus sign: m = −2."] });
const tonne = (add, P) => { for (let i = 0; i <= 8; i += 2) { const [x, y] = P(i, .5 * i + 3), u = P(0, 0)[1], o = P(0, 8)[1]; add(el("rect", { x: x - 15, y, width: 30, height: u - y, fill: "#4a9ad0", opacity: .4 })); add(el("path", { d: `M${x - 15} ${o}V${u}H${x + 15}V${o}M${x - 15} ${o}h30M${x - 15} ${P(0, 7)[1]}h30`, fill: "none", stroke: "#8a5a2b", "stroke-width": 4, opacity: .6 })); } };
const regen = o => koord($("m2"), { xm: 8, ym: 8, zy: 60, xn: "hours", yn: "Height in cm", vor: tonne, geraden: [{ m: .5, t: 3 }], punkte: [[2, 4], [4, 5]], ...o });
regen({ drei: { x: 2, dx: 2, m: .5, t: 3, tx: "2 hours", ty: "1 cm" } }); aufgabe($("a-bruch"), { frage: "In 2 hours the water rises 1 cm. Split that over the 2 hours: How many cm does it rise in 1 hour?", einheit: "cm", wert: .5, tol: .01, dann: () => bewegung($("m2"), 2600, t => {
    const u = weich(t, 500, 1700); regen({ drei: { x: 2, dx: 2 - u, m: .5, t: 3, tx: u === 0 ? "2 hours" : u < 1 ? "" : "1 hour", ty: u === 0 ? "1 cm" : u < 1 ? "" : "0.5 cm" } });
  }, 61),
  ok: `1 cm split over 2 hours: 1 ÷ 2 = ${bruch(1, 2)}. So <span class="nowrap">m = ${bruch(1, 2)}</span>. You can use any slope triangle. Slope is <strong>rise over run</strong>: how far up, divided by how far to the right.`,
  fehler: [{ wert: 2, text: "You worked out 2 ÷ 1, which is the other way around. In 2 hours it rises only 1 cm. In 1 hour it is less than 1 cm." }, { wert: 1, text: "It is 1 cm in 2 hours. How much is it in 1 hour?" }, { wert: 3, text: "The water is 3 cm deep at the start. The question is how much gets added in 1 hour." }, { wert: 3.5, text: "That is how deep the water is after 1 hour. The question is only how much gets added." }],
  sonst: "In 2 hours the water rises 1 cm. 1 hour is half of that.", hilfen: ["Look at the triangle: In 2 hours the water rises 1 cm.", "1 hour is half as long as 2 hours. So it rises half as much.", "Half of 1 cm: 1 ÷ 2 = 0.5."] });
function folge(ziel, liste, i = 0, vorher = "") {
  const s = liste[i], letzter = i === liste.length - 1; s.bild?.();
  aufgabe(ziel, { ...s, offen: !letzter, frage: `${vorher ? `<span class="schon"><strong>Correct.</strong> ${vorher}</span>` : ""}Step ${i + 1} of ${liste.length}: ${s.frage}`,
    dann: (...a) => { s.dann?.(...a); if (letzter) return; folge(ziel, liste, i + 1, s.ok); ziel.querySelector("input").focus({ preventScroll: true }); inSicht(ziel.firstChild); } });
}
const nw = t => `<span class="nowrap">${t}</span>`, mx = m => (m === 1 ? "" : m === -1 ? "−" : zahl(m)) + "x", plus = t => t ? ` ${t > 0 ? "+" : "−"} ${zahl(Math.abs(t))}` : "";
const xAchse = xm => (add, P) => add(el("rect", { x: P(0, 0)[0], y: P(0, 0)[1] - 13, width: P(xm, 0)[0] - P(0, 0)[0], height: 26, rx: 12, fill: LI, opacity: .3 }));
const ringText = (x, t, oben = true) => (add, P) => { const e = gross([P(x, 0)[0] + 20, P(x, 0)[1] - (oben ? 34 : -70)], t, "t-z", "start", 36); e.style.strokeWidth = "9px"; add(e); };
const kerzen3 = (add, P) => { for (let i = 0; i < 4; i++) { const [x, y] = P(i, 12 - 3 * i), u = P(0, 0)[1]; add(el("rect", { x: x - 17, y, width: 34, height: u - y, fill: "#f3c96b", opacity: .55, rx: 3 })); add(el("path", { d: `M${x} ${y - 32}q12 16 0 24q-12 -8 0 -24z`, fill: "#e8730c", opacity: .55 })); } };
const KERZE = { xm: 6, ym: 12, zy: 42, ly: 2, xn: "x: hours", yn: "y: height in cm", vor: kerzen3 };
const aus = (svg, u, name = "") => koord(svg, { ...KERZE, geraden: [{ m: -3, t: 12, anteil: u }], ...(name ? { ringe: [[4, 0, LI]], nach: ringText(4, name) } : {}) });
koord($("n1"), { ...KERZE, geraden: [{ m: -3, t: 12, anteil: .75 }], nach: (add, P) => { add(gross(P(4.2, 9.5), "All gone after", "t-z", "middle", 36)); add(gross(P(4.2, 8.3), "? hours", "t-z", "middle", 36)); } });
aufgabe($("a-null1"), { frage: "After how many hours is the candle completely burned down?", einheit: "hours", wert: 4, dann: () => bewegung($("n1"), 2700, t => { aus($("n1"), .75 + .25 * weich(t, 200, 1100), t > 1500 ? "x-intercept" : ""); if (t > 1500) blinkt($("n1").querySelector(`circle[stroke="${LI}"]`), t, 1600); }, 60),
  ok: `After 4 hours the candle is 0 cm tall, so ${nw("y = 0")}. That is where the line crosses the x‑axis. This spot is called the <strong>x-intercept</strong>. Here it is at ${nw("x = 4")}.`,
  fehler: [{ wert: 12, text: "12 cm is the height at the start. The question is about the time. The hours are along the bottom." }, { wert: 0, text: "At 0 hours the candle is still 12 cm tall. When is the height 0?" }, { wert: 3, text: "After 3 hours it is still 3 cm tall." }], sonst: "Completely burned down means: The height is 0. Where does the line meet the bottom axis?", hilfen: ["Completely burned down means: The height y is 0.", "Follow the line down until it meets the hours axis.", "It says 4 there."] });
aus($("n2"), 1, "x-intercept");
$("heft-null").innerHTML = heftSchritte([["At the x-intercept, y = 0. Put 0 in for y.", "0 = −3x + 12"], ["Subtract 12 from both sides of the equation.", "−12 = −3x"], ["Divide both sides by −3. A negative divided by a negative is positive.", "4 = x"], ["Check it: Plug in 4. You should get 0.", "−3 · 4 + 12 = 0 ✓"]]);
const N2 = { xm: 7, ym: 4, yu: -10, dy: 2, zy: 60 };
koord($("n3"), { ...N2, vor: xAchse(7), ringe: [[0, -10]], nach: (add, P) => { ringText(3.2, "x = ?")(add, P); const s = gross([P(0, -10)[0] + 28, P(0, -10)[1] - 22], "b = −10", "t-klein", "start", 34); s.style.strokeWidth = "9px"; add(s); } });
aufgabe($("a-null2"), { frage: `What is the x-intercept of the line ${nw("y = 2x − 10")}?`, einheit: "", wert: 5, dann: () => bewegung($("n3"), 2400, t => koord($("n3"), { ...N2, ringe: [[0, -10], ...(t > 1500 ? [[5, 0, LI]] : [])], geraden: [{ m: 2, t: -10, anteil: weich(t, 200, 1300) }], nach: t > 1500 ? ringText(5, "x = 5", false) : null }), 60),
  ok: "0 = 2x − 10. Add 10: 10 = 2x. Divide by 2: x = 5. The line crosses the x-axis at x = 5. As a point: (5, 0).",
  fehler: [{ wert: -10, text: "−10 is the y-intercept b: That is where the line crosses the y-axis. You want the spot on the x-axis." }, { wert: -5, text: "In 0 = 2x − 10, you add 10 to both sides. Then the left side is 10, not −10." }, { wert: 10, text: "10 = 2x is right. Now divide by 2." }, { wert: 8, text: "You subtracted 2. But 2x means 2 times x, so you divide." }, { wert: 20, text: "10 = 2x: Here you divide, not multiply." }, { wert: 0, text: "y is what equals zero, not x. Put 0 in for y and solve for x." }],
  sonst: "Put 0 in for y and solve for x.", hilfen: ["At the x-intercept, y = 0: 0 = 2x − 10.", "Add 10 to both sides: 10 = 2x.", "Divide by 2: x = 5."] });
function karte(svg, gl, m = "?", t = "?", x = "") {
  const h = x ? 330 : 250; svg.setAttribute("viewBox", `0 0 720 ${h}`); svg.replaceChildren(); const add = e => (svg.append(e), e);
  add(gross([360, 56], gl, "", "middle", 56)); add(linie([360, 96], [360, 138], { stroke: "var(--leise)", "stroke-width": 5 })); add(el("path", { d: "M346 130l14 18l14-18", fill: "none", stroke: "var(--leise)", "stroke-width": 5, "stroke-linecap": "round" })); add(gross([384, 122], "solve for y", "", "start", 28));
  const e = add(gross([360, 200], "", "", "middle", 56)), teil = (s, f) => { const u = el("tspan", {}, s); if (f) u.style.fill = f; e.append(u); }, neg = String(t).startsWith("−"); e.setAttribute("xml:space", "preserve");
  teil("y = "); teil(m, LI); teil(`x ${neg ? "−" : "+"} `); teil(neg ? t.slice(1) : t, OR); if (x) add(gross([360, 284], x, "t-z", "middle", 44));
}
karte($("u1"), "3y + 6x = 12");
$("heft-um").innerHTML = heftSchritte([["Copy the equation. In the end, y should be alone on the left.", "3y + 6x = 12"], ["6x has to go. Subtract 6x from both sides of the equation. Write −6x in front of the 12.", "3y = −6x + 12"], ["There is still a 3 in front of y. Divide by 3, and divide every term: −6x and also 12.", "y = −2x + 4"], ["Now you can read them off.", "m = −2, b = 4"]]);
const U2 = "2y − 6x = 8";
folge($("a-um"), [
  { frage: "Solve for y. Which number is in front of x then? That is m.", bild: () => karte($("u2"), U2), einheit: "", wert: 3, tol: .01, ok: "Add 6x: 2y = 6x + 8. Then divide by 2: 6x becomes 3x, so m = 3.",
    fehler: [{ wert: 6, text: "2y = 6x + 8 is right. But there is still a 2 in front of y. Divide every term by 2." }, { wert: -6, text: "The −6x on the left is in the way. Add 6x to both sides. Then divide every term by 2." }, { wert: -3, text: "Watch the sign: You get rid of −6x by adding 6x. Then the right side has +6x." }, { wert: 4, text: "4 is b. The question asks for the number in front of x." }, { wert: 12, text: "y is multiplied by 2. You undo that by dividing by 2." }, { wert: 8, text: "8 has no x. The question asks for the number in front of x." }], sonst: "The −6x on the left is in the way. Add 6x to both sides. Then divide every term by 2.", hilfen: ["Add 6x to both sides: 2y = 6x + 8.", "Divide every term by 2.", "6x ÷ 2 = 3x. So m = 3."] },
  { frage: "And which number is at the end? That is b.", bild: () => karte($("u2"), U2, "3"), einheit: "", wert: 4, tol: .01, dann: () => karte($("u2"), U2, "3", "4"), ok: `8 ÷ 2 = 4. The equation is ${nw("y = 3x + 4")}. Now you can graph it or find the x-intercept.`,
    fehler: [{ wert: 8, text: "You have to divide the 8 by 2 too, not just 6x." }, { wert: 6, text: "You subtracted 2. Divide by 2 instead." }, { wert: -4, text: "The 8 was already on the right. Its sign doesn’t change." }, { wert: 16, text: "Divide by 2, don’t multiply by 2." }], sonst: "What happens to the 8 when you divide every term by 2?", hilfen: ["2y = 6x + 8. Every term gets divided by 2, the 8 too.", "8 ÷ 2 = 4."] }]);
const TAR = { xm: 8, ym: 28, dy: 2, ly: 4, zy: 38, xn: "hours", yn: "Price in €", geraden: [{ m: 2, t: 10, name: ["A", 7.6, 0, 34] }, { m: 4, t: 0, farbe: GR, name: ["B", 6.6, -36, 4] }] };
const SCHNITT = (add, P) => add(schrift([P(5.2, 0)[0], P(0, 17.4)[1]], "Intersection", "t-z", "start"));
const farbig = (svg, an) => koord($(svg), { ...TAR, nach: an ? SCHNITT : null, ...(an > 1 ? { vor: (add, P) => { const [x, y] = P(5, 28), u = P(0, 0)[1]; add(el("rect", { x: P(0, 0)[0], y, width: x - P(0, 0)[0], height: u - y, fill: GR, opacity: .13 })); add(el("rect", { x, y, width: P(8, 0)[0] - x, height: u - y, fill: BL, opacity: .13 })); },
  nach: (add, P) => { const a = schrift([P(2.5, 0)[0], P(0, 26)[1]], "B is cheaper"), b = schrift([P(6.55, 0)[0], P(0, 3)[1]], "A is cheaper"); a.style.fill = GR; b.style.fill = BL; add(a); add(b); SCHNITT(add, P); } } : {}), ...(an ? { ringe: [[5, 20, LI]] } : {}) });
farbig("t1", 0); farbig("t2", 1);
aufgabe($("a-gleich"), { frage: "After how many hours do both plans cost the same?", einheit: "hours", wert: 5, dann: () => bewegung($("t1"), 3700, t => {
    const u = weich(t, 400, 2700), x = 5 * u, da = u === 1; koord($("t1"), { ...TAR, ...(da ? { marke: [5, 20], ringe: [[5, 20, LI]] } : { punkte: [[x, 2 * x + 10], [x, 4 * x, GR]], vor: (add, P) => add(linie(P(x, 2 * x + 10), P(x, 4 * x), { stroke: LI, "stroke-width": 5 })) }) });
    if (da) for (const e of $("t1").querySelectorAll("circle")) blinkt(e, t, 3100 - 300);
  }, 60),
  ok: "That is where the lines cross. After 5 hours both plans cost €20.",
  fehler: [{ wert: 20, text: "€20 is the price at that spot. The question asks for the hours. They are along the bottom." }, { wert: 10, text: "Plan A starts at €10. Find the spot where the two lines meet." }, { wert: 0, text: "At the start, A already costs €10 and B costs nothing. Find the spot where the two lines meet." }],
  sonst: "Find the spot where the two lines meet. From there, go straight down.", hilfen: ["Same price means: Both lines are at the same height. That is where they cross.", "From that spot, go straight down to the x-axis.", "It says 5 at the bottom."] });
auswahl($("a-ab"), { frage: "For which ride time is Plan A cheaper?", antworten: [
  ["for any ride time, because €2 is less than €4", false, "That is only true after a long time. Plan A already costs €10 at the start. Which line is lower at 1 hour?"],
  ["less than 5 hours", false, "Look to the left of the intersection: Which line is lower there? Lower means fewer euros."],
  ["more than 5 hours", true, "To the right of the intersection, A is lower, so A is cheaper. To the left of it, B is cheaper."],
  ["never, because the starting fee is €10", false, "The starting fee is high, but after that A adds less every hour. Look all the way to the right: Which line is lower?"]], dann: () => farbig("t2", 2) });
const DINGE = [["Bike rental", "each hour", "hours"], ["Taxi", "each kilometer", "kilometers"], ["Bowling", "each hour", "hours"], ["E-scooter", "each kilometer", "kilometers"], ["Bounce house", "each hour", "hours"]];
const PLAN = ["x", "schnitt", "bruch", "null", "um", "neg", "y", "graph", "yneg"];
const zwischen = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), zm = m => zahl(m, 2);
let richtig = 0, nr = 0, fig = null;
const sauber = (alle, l) => alle.filter((f, i) => Math.abs(f.wert - l) > .06 && !alle.slice(0, i).some(g => Math.abs(g.wert - f.wert) < 1e-6));
function ueben(wunsch = "") {
  const alt = fig, art = wunsch || PLAN[nr] || wuerfel([...PLAN, "graph"].filter(a => a !== alt?.art)), gefuehrt = !wunsch && nr < 3, svg = $("s7"); if (!wunsch) nr++; $("ueb-neu").classList.remove("haupt");
  let m, t, n, l, schritte, geg = "", titel = "";
  const letzte = (o, i, alle) => aufgabe($("a-ueben"), { offen: true, ...o, fehler: sauber(o.fehler, o.wert), dann: (v, stufe) => {
    o.nach?.(); fig.hilfe ||= stufe >= o.hilfen.length;
    if (i + 1 < alle.length) { fig.nr = i + 1; $("ueb-gegeben").innerHTML = `<strong>Correct.</strong> ${o.ok}`; letzte(alle[i + 1], i + 1, alle); $("a-ueben").querySelector("input").focus({ preventScroll: true }); return; }
    if (fig.hilfe) { $("ueb-neu").classList.add("haupt"); $("ueb-stand").textContent = `The help already showed this answer. Try another one. ${richtig} of 3 correct.`; return; }
    richtig++; $("ueb-stand").textContent = richtig >= 3 ? `${richtig} correct. That’s enough. Keep going if you like.` : `${richtig} of 3 correct.`;
    if (richtig >= 3) fertigMit($("ueben")); else $("ueb-neu").classList.add("haupt");
  } });
  if (["graph", "neg", "bruch"].includes(art)) {
    let nenner = 1;
    do { if (art === "graph") { m = zwischen(2, 3); t = zwischen(1, 5); } else if (art === "neg") { m = -zwischen(2, 3); t = zwischen(5, 9); } else { nenner = wuerfel([2, 2, 3]); m = (nenner === 2 ? wuerfel([1, 3]) : wuerfel([1, 2])) / nenner; t = zwischen(1, 4); } } while (Math.abs(m) === t || (alt && alt.m === m && alt.t === t) || t + 2 * m > 10);
    const xm = nenner === 3 ? 9 : 6, up = Math.round(m * nenner), hoch = Math.abs(up), wohin = m < 0 ? "down" : "up", gitter = []; for (let x = 0; x <= xm; x += nenner) { const y = Math.round(m * x + t); if (y >= 0 && y <= 10) gitter.push([x, y]); }
    const bild = o => koord(svg, { xm, ym: 10, zy: 50, geraden: [{ m, t }], punkte: gitter, ...o }), D = { x: 0, dx: nenner, m, t, tx: String(nenner) };
    bild({}); geg = "The line has the equation y = mx + b. First read b, then m."; titel = `Coordinate plane with a line through the points ${gitter.map(p => `(${p[0]}, ${p[1]})`).join(", ")}.`;
    const mText = nenner > 1 ? `${up}/${nenner}` : zm(m);
    schritte = [{ frage: "First the y-intercept: What is b?", einheit: "", wert: t, ok: `The line crosses the y-axis at ${t}, so b = ${t}.`, nach: () => bild({ ringe: [[0, t]], ...(gefuehrt ? { drei: { ...D, ty: "?" } } : {}) }),
      fehler: [{ wert: m, text: "That is the slope m. b is where the line crosses the y-axis." }, { wert: Math.abs(m), text: "That is how much it changes with each step. b is where the line crosses the y-axis." }, { wert: 0, text: "At x = 0 the line is not at 0. Go up the y-axis until you hit the line." }], sonst: "Where does the line cross the y-axis?", hilfen: ["The y-axis is the line on the left that goes up.", `The line crosses it at ${t}.`] },
    { frage: "Now the slope: What is m?" + (nenner === 3 ? " You can type a fraction, for example 3/4." : ""), einheit: "", wert: m, tol: .008, ok: `${nenner} to the right, ${hoch} ${wohin}: m = ${mText}${nenner === 2 ? " = " + zm(m) : ""}. The equation is <span class="nowrap">y = ${nenner > 1 ? `${mText} · x` : m === -1 ? "−x" : zm(m) + "x"} + ${t}</span>.`, nach: () => bild({ ringe: [[0, t]], drei: { ...D, ty: (m < 0 ? "−" : "") + hoch } }),
      fehler: [{ wert: -m, text: m < 0 ? "The line goes down. What is missing in front of the number?" : "The line goes up. So there is no minus sign in front of m." }, { wert: t, text: "That is the y-intercept b. m tells you how far up or down you go for 1 to the right." }, { wert: 1 / m, tol: .02, text: "You read the triangle the other way around. Slope is rise over run: up divided by right." }, { wert: m + t, text: "That is how high the line is at x = 1. The question is only how much it changes from x = 0 to x = 1." }, ...(nenner > 1 ? [{ wert: up, text: `That is how far it goes up for ${nenner} to the right. m is for 1 to the right.` }] : [])],
      sonst: "Go from one big dot to the next. How far to the right? How far up or down?", hilfen: ["Start where the line crosses the y-axis. Go to the next big dot.", `It goes ${nenner} to the right and ${hoch} ${wohin}.`, nenner > 1 ? `Rise over run: ${up} ÷ ${nenner}. You can type ${mText}.` : `So m = ${mText}.`] }];
  } else if (art === "schnitt") {
    const [m1, m2, t1, xs] = wuerfel([[1, 3, 4, 2], [1, 3, 6, 3], [2, 4, 4, 2], [1, 4, 6, 2], [.5, 2, 3, 2], [.5, 2, 6, 4], [1, 1.5, 1, 2], [1, 1.5, 2, 4], [1.5, 2, 2, 4], [.5, 2.5, 4, 2]].filter(q => q[3] !== alt?.n)); n = xs; const ys = m2 * xs;
    const bild = o => koord(svg, { xm: 6, ym: 10, zy: 50, xn: "hours", yn: "Price in €", geraden: [{ m: m1, t: t1, name: m1 * 5.7 + t1 <= 9.4 ? ["A", 5.7, 0, 36] : ["A", (9.6 - t1) / m1, 30, 30] }, { m: m2, t: 0, farbe: GR, name: ["B", 1, 30, 22] }], ...o });
    bild({}); geg = "Two rental plans."; titel = `Two lines A and B. They cross at (${xs}, ${ys}).`;
    schritte = [{ frage: "After how many hours do A and B cost the same?", einheit: "hours", wert: xs, nach: () => bild({ ringe: [[xs, ys, LI]] }), ok: `The lines cross at ${xs} hours and €${ys}. Before that B is cheaper, after that A is.`,
      fehler: [{ wert: ys, text: `€${ys} is the price at that spot. The hours are along the bottom.` }, { wert: t1, text: "Plan A starts at that price. Find the spot where the two lines meet." }, { wert: 0, text: "At the start, B is cheaper. Find the spot where the two lines meet." }], sonst: "Find the intersection and go straight down from there.", hilfen: ["Same price means: The lines cross.", `From the intersection, go straight down. It says ${xs} there.`] }];
  } else if (art === "null" || art === "um") {
    let x0; do { m = zwischen(2, 5) * wuerfel([1, -1]); x0 = zwischen(1, 6) * (art === "um" && Math.random() < .3 ? -1 : 1); if (m % 2 === 0 && Math.random() < .3) x0 += .5; t = -m * x0; } while (Math.abs(t) > 16 || !x0 || Math.abs(x0) === 1 || Math.abs(t) === Math.abs(x0) || -t - m === x0 || t === m || (m === 2 && t === -10) || (m === -3 && t === 12) || (alt?.m === m && alt?.t === t)); n = x0;
    const g = `y = ${mx(m)}${plus(t)}`, dazu = t > 0 ? `subtract ${t}` : `add ${-t}`, dy = Math.abs(t) > 9 ? 2 : 1, a = Math.ceil(Math.abs(t) / dy) * dy, bild = da => koord(svg, { xm: 7, ym: t > 0 ? a : 2 * dy, yu: t > 0 ? -2 * dy : -a, dy, ly: a / dy > 6 ? 2 * dy : dy, zy: 400 / (a / dy + 2), ...(da ? { geraden: [{ m, t }], ringe: [[0, t], [x0, 0, LI]], nach: ringText(x0, zahl(x0), t > 0) } : { vor: xAchse(7), ringe: [[0, t]], nach: ringText(3.2, "x = ?") }) });
    const nullFrage = { frage: `Find the x-intercept. At which x is y = 0?`, einheit: "", wert: x0, tol: .01, ok: `0 = ${mx(m)}${plus(t)}, ${dazu}: ${zahl(-t)} = ${mx(m)}. Divide by ${zahl(m)}: x = ${zahl(x0)}.`,
      fehler: [{ wert: t, text: "That is the y-intercept b. That is where the line crosses the y-axis. You want the spot on the x-axis." }, { wert: -x0, text: `Check the sign. In 0 = ${mx(m)}${plus(t)}, you ${dazu} on both sides.` }, { wert: -t, text: `${zahl(-t)} = ${mx(m)} is right. Now divide by ${zahl(m)}.` }, { wert: 1 / x0, tol: .01, text: "You divided the wrong way around. Divide by the number in front of x." }, { wert: -t - m, text: `${mx(m)} means ${zahl(m)} times x. So you divide by ${zahl(m)}.` }, { wert: 0, text: "y is what equals 0, not x. Put 0 in for y and solve for x." }], sonst: "Put 0 in for y and solve for x.", hilfen: [`Put in y = 0: 0 = ${mx(m)}${plus(t)}.`, `On both sides, ${dazu}: ${zahl(-t)} = ${mx(m)}.`, `Divide by ${zahl(m)}: x = ${zahl(x0)}.`] };
    if (art === "null") { bild(false); geg = `The line has the equation ${g}.`; titel = `Coordinate plane with the y-intercept ${zahl(t)} on the y-axis. Find the x-intercept.`; schritte = [{ ...nullFrage, nach: () => bild(true) }]; }
    else { const k = zwischen(2, 4), hoch = -k * m, gl = `${k}y ${hoch < 0 ? "−" : "+"} ${Math.abs(hoch)}x = ${zahl(k * t)}`, weg = `${hoch < 0 ? "add" : "subtract"} ${Math.abs(hoch)}x`, zwei = `${k}y = ${mx(k * m)}${plus(k * t)}`; karte(svg, gl); geg = `The equation of a line is ${gl.replace(/ /g, "\u00a0")}. Put it into the form y = mx + b.`; titel = geg;
      schritte = [{ frage: "What is m, the number in front of x?", einheit: "", wert: m, tol: .01, nach: () => karte(svg, gl, zahl(m)), ok: `First ${weg}: ${zwei}. Divide by ${k}: m = ${zahl(m)}.`, fehler: [{ wert: k * m, text: `There is still a ${k} in front of y. Divide every term by ${k}.` }, { wert: hoch, text: `The x term on the left is still in the way. On both sides, ${weg}.` }, { wert: -m, text: `Watch the sign: On both sides, ${weg}.` }, { wert: t, text: "That is b. The question asks for the number in front of x." }], sonst: `On both sides, ${weg}. Then divide by ${k}.`, hilfen: [`On both sides, ${weg}: ${zwei}.`, `Divide every term by ${k}. m = ${zahl(m)}.`] },
        { frage: "What is b, the number without x?", einheit: "", wert: t, tol: .01, nach: () => karte(svg, gl, zahl(m), zahl(t), "x-intercept: x = ?"), ok: `${zahl(k * t)} ÷ ${k} = ${zahl(t)}. The equation is ${nw(g)}.`, fehler: [{ wert: k * t, text: `Divide this number by ${k} too.` }, { wert: -t, text: `${zahl(k * t)} was already on the right. The sign stays.` }, { wert: k * t - k, text: `Divide by ${k}, don’t subtract ${k}.` }], sonst: `Divide ${zahl(k * t)} by ${k}.`, hilfen: [`Every term gets divided by ${k}: ${zahl(k * t)} ÷ ${k} = ${zahl(t)}.`] },
        { ...nullFrage, nach: () => karte(svg, gl, zahl(m), zahl(t), `x-intercept: x = ${zahl(x0)}`) }]; }
  } else if (art === "yneg") {
    do { m = zwischen(2, 5); n = zwischen(3, 7); t = wuerfel([20, 24, 25, 30, 36, 40]); } while (m * n >= t - 1 || t === 2 * m * n); l = t - m * n;
    const bild = r => schild(svg, "Candle", [["at the start", `${t} cm`, "t-klein"], ["each hour", `${m} cm less`, "t-z"], [`after ${n} hours`, r, "t-gross"]]); bild("? cm"); titel = `A candle is ${t} cm tall. Every hour it gets ${m} cm shorter.`; geg = "A candle is burning down.";
    schritte = [{ frage: `How tall is the candle after ${n} hours?`, einheit: "cm", wert: l, nach: () => bild(`${l} cm`), ok: `y = −${m} · ${n} + ${t} = −${m * n} + ${t} = ${l}.`,
      fehler: [{ wert: t + m * n, text: "Then the candle would have grown. But it gets shorter." }, { wert: m * n, text: "That is how much has burned. How much is left?" }, { wert: -m * n, text: "That is how much has burned. How much is left?" }, { wert: t - m, text: `That is how tall it is after 1 hour. The question is: after ${n} hours.` }], sonst: "How much burns in that time? How much is left?", hilfen: [`In ${n} hours, ${n} · ${m} = ${n * m} cm burn away.`, `At the start it was ${t} cm: ${t} − ${n * m} = ${l}.`] }];
  } else {
    let ding; do { ding = wuerfel(DINGE); m = zwischen(2, 6); t = zwischen(3, 12); n = zwischen(3, 9); } while (m === t || n === m || n === t || ding[0] === alt?.ding); l = m * n + t; const [name, jede, pl] = ding;
    const bild = (a, b) => schild(svg, name, [["Starting fee", `€${t}`, "t-klein"], [jede, `€${m}`, "t-z"], [`${a} ${pl}`, `€${b}`, "t-gross"]]); titel = `${name}: The starting fee is €${t}, and ${jede} costs €${m}.`;
    fig = { ding: name };
    if (art === "y") { bild(n, "?"); geg = `The starting fee is €${t}. Then ${jede} costs €${m}.`;
      schritte = [{ frage: `What is the total cost for ${n} ${pl}, including the starting fee?`, einheit: "€", wert: l, nach: () => bild(n, l), ok: `y = ${m} · ${n} + ${t} = ${m * n} + ${t} = ${l}.`,
        fehler: [{ wert: m * n, text: "The starting fee is still missing." }, { wert: t * n + m, text: "You swapped the two prices. You pay the starting fee only once." }, { wert: (m + t) * n, text: "You paid the starting fee more than once. You only pay it once." }, { wert: m * (n + t), text: "Multiplying comes before adding. The starting fee is added at the end." }], sonst: "How much is the starting fee? What gets added?", hilfen: [`${n} ${pl} cost ${n} · ${m} = €${n * m}.`, `Plus the starting fee: ${n * m} + ${t} = ${l}.`] }];
    } else { bild("?", l); geg = `The starting fee is €${t}. Then ${jede} costs €${m}. You paid €${l}.`;
      const rest = { frage: `First: How many euros are left without the starting fee?`, einheit: "€", wert: m * n, ok: `${l} − ${t} = ${m * n}. So €${m * n} paid for the ${pl}.`, fehler: [{ wert: l + t, text: "You added. But the starting fee is already part of the price. Subtract it." }, { wert: n, text: `That is already the number of ${pl}. First find how many euros are left without the starting fee.` }, { wert: l - m, text: `You subtracted the price for ${jede}. Subtract the starting fee.` }], sonst: "Subtract the starting fee from the total price.", hilfen: [`You paid €${l}. €${t} of that is the starting fee.`, `${l} − ${t} = ${m * n}.`] };
      const ende = { frage: gefuehrt ? `How many ${pl} was that?` : `How many ${pl} did you get for €${l}?`, einheit: pl, wert: n, nach: () => bild(n, l), ok: `${gefuehrt ? "" : `${l} − ${t} = ${m * n}. And `}${m * n} ÷ ${m} = ${n}.`,
        fehler: [{ wert: l / m, text: "You didn’t subtract the starting fee. It is still in that price." }, { wert: m * n, text: `That is how many euros paid for the ${pl}. Now divide by the price for ${jede.replace("jeder", "jeden")}.` }, { wert: (l - m) / t, text: "You swapped the two prices." }, { wert: (l + t) / m, text: "You added the starting fee. Subtract it." }, { wert: m * l + t, text: `€${l} is already the price. You have to work backward.` }], sonst: "Subtract the starting fee first. Then divide.", hilfen: [...(gefuehrt ? [] : [`Without the starting fee: ${l} − ${t} = ${m * n}.`]), `Divide by the price for ${jede.replace("jeder", "jeden")}: ${m * n} ÷ ${m} = ${n}.`] };
      schritte = gefuehrt ? [rest, ende] : [ende]; }
  }
  fig = { ...fig, ding: fig?.ding && ["x", "y"].includes(art) ? fig.ding : "", art, m, t, n, nr: 0, hilfe: false, loes: schritte.map(s => s.wert) };
  svg.setAttribute("aria-label", titel); $("ueb-gegeben").textContent = geg; letzte(schritte[0], 0, schritte);
}
$("ueb-neu").onclick = () => { ueben(); $("s7").scrollIntoView({ block: "center" }); };
$("ueb-null").onclick = () => { ueben(fig.art === "null" ? "um" : "null"); $("s7").scrollIntoView({ block: "center" }); };
beimZeigen.ueben = einmal(() => ueben());
window.pruefLoesung = () => fig.loes[fig.nr];
const TAXI = [["Starting fee", "€6", "t-klein"], ["each kilometer", "€3", "t-z"], ["4 kilometers", "€?", "t-gross"]];
schild($("e1"), "Taxi", TAXI); schild($("e2"), "Taxi", TAXI);
erwisch([["The starting fee is €6. So b = 6.", "This line is right. b is the y-intercept."], ["Each kilometer costs €3. So m = 3.", "This line is right. m tells you how much gets added for each kilometer."], ["The equation is y = 6x + 3.", null], ["4 kilometers cost 6 · 4 + 3 = €27.", "€27 is wrong, yes. But one line is wrong before that."]],
  { richtig: { 3: "The equation is y = 3x + 6.", 4: "" }, tipp: "In y = mx + b, m is in front of x.", ok: "He swapped m and b. That way each kilometer would cost €6." });
aufgabe($("a-erwisch"), { frage: "What do 4 kilometers really cost?", einheit: "€", wert: 18, dann: () => schild($("e2"), "Taxi", [TAXI[0], TAXI[1], ["4 kilometers", "€18", "t-gross"]]), ok: "y = 3x + 6, so 3 · 4 + 6 = 12 + 6 = 18.",
  fehler: [{ wert: 27, text: "That is his answer. He swapped m and b." }, { wert: 12, text: "The starting fee is still missing." }, { wert: 36, text: "You paid the starting fee for every kilometer. You only pay it once." }, { wert: 30, text: "Multiplying comes before adding. First do 3 · 4, then add 6." }],
  sonst: "Put m = 3 and b = 6 into y = mx + b.", hilfen: ["The right one is: y = 3x + 6.", "Plug in 4 for x: 3 · 4 = 12.", "12 + 6 = 18."] });
const E = o => see($("sz"), o); E({ wie: "verlegen" });
async function los() {
  $("ende-titel").textContent = "You did it. He takes the rowboat."; $("ende-rest").hidden = false; $("ende-lage").hidden = true;
  $("sz").setAttribute("aria-label", "The professor sits in the rowboat and rows away from the dock. The dock and the swan boat stay at the shore. Plan B is chosen.");
  const an = { im: true, wahl: "B", wie: "stolz", geld: false }; E(an); await warte(900); $("sz").scrollIntoView({ block: "nearest", behavior: ruhig ? "auto" : "smooth" });
  await verlauf(ruhig ? 0 : 2600, u => E({ ...an, weg: sanft(u), t: 2600 * u }), () => false); await warte(500);
  $("blase-ende").textContent = "“This time the dock stays here.”"; $("blase-ende").hidden = false;
}
auswahl($("a-ende"), { frage: "With which plan is his €12 enough for 3 hours?", antworten: [
  ["With Plan A", false, "10 + 3 · 2 = 16. With Plan A he pays €16. But he only has €12."], ["With Plan B", true, "3 · 4 = 12. His €12 is exactly enough. With Plan A it would be €16."],
  ["With either one, they cost the same", false, "They only cost the same at 5 hours. Work it out for 3 hours."]], dann: los });
nachHilfe("a-x", { seite: "links" });
nachAntwort("a-minus", { satz: "“In 5 hours it’s gone. Then I’m sitting in the dark.”" });
nachAntwort("a-erwisch", { gesicht: "verlegen", satz: "“€27. With the €9 extra, I could have ridden 3 km farther.”" });
starten();
